import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { getDb, nid, round2, slugify, COLLECTIONS } from '../services/store.js';
import { dashboard, financials, intelligence, aiAnswer, enrichProduct, productStock, nextNumber, postJournal, applyStock, audit, notify } from '../services/logic.js';
import { providers } from '../integrations/providers.js';

const router = express.Router();
const SECRET = () => process.env.JWT_SECRET || 'stockpilot-local-signing-key-change-in-production';
const attempts = new Map();
const idempotency = new Map();
const publicUser = u => u && ({ id:u.id, name:u.name, email:u.email, phone:u.phone, role:u.role, businessId:u.businessId, branchId:u.branchId, customerId:u.customerId, supplierId:u.supplierId, mfaEnabled:u.mfaEnabled, dashboardLayout:u.dashboardLayout, sidebarFavorites:u.sidebarFavorites, recentPages:u.recentPages, notificationPrefs:u.notificationPrefs });
function auth(req,res,next){
  const token = req.cookies?.sp_token || (req.headers.authorization||'').replace('Bearer ','');
  if(!token) return res.status(401).json({ error:'Sign in required' });
  try{ const payload=jwt.verify(token,SECRET()); const user=getDb().users.find(u=>u.id===payload.sub&&u.status==='active');
    if(!user) return res.status(401).json({ error:'Session expired' }); req.user=user; next(); }
  catch{ return res.status(401).json({ error:'Session expired' }); }
}
function requireRoles(...roles){ return (req,res,next)=>{ if(req.user.role==='super_admin'||roles.includes(req.user.role)) return next(); return res.status(403).json({ error:'You do not have permission for this action' }); }; }
const staff = requireRoles('admin','manager','warehouse','sales','accountant');
function setSession(req,res,user,remember=false){
  const db=getDb(); const sid=nid('sess');
  db.sessions.push({ id:sid, userId:user.id, device:req.headers['user-agent']||'Browser', ip:req.ip, createdAt:new Date().toISOString(), expiresAt:new Date(Date.now()+(remember?30:1)*86400000).toISOString(), active:true });
  const token=jwt.sign({ sub:user.id, role:user.role, sid },SECRET(),{ expiresIn:remember?'30d':'1d' });
  res.cookie('sp_token',token,{ httpOnly:true, sameSite:'lax', secure:process.env.NODE_ENV==='production', maxAge:(remember?30:1)*86400000 });
  user.lastLoginAt=new Date().toISOString();
  db.loginHistory.unshift({ id:nid('login'), userId:user.id, userName:user.name, device:req.headers['user-agent']||'Browser', ip:req.ip, success:true, createdAt:new Date().toISOString() });
}
function idempotent(req,res,next){
  const key=req.headers['idempotency-key']||req.body?.idempotencyKey;
  if(key && idempotency.has(key)) return res.json(idempotency.get(key));
  if(key){ const orig=res.json.bind(res); res.json=(body)=>{ if(res.statusCode<300) idempotency.set(key,body); return orig(body); }; }
  next();
}
const wrap = fn => (req,res,next)=>{ try{ fn(req,res,next); }catch(e){ next(e); } };

router.get('/health',(req,res)=>{ const db=getDb(); res.json({ status:'ok', service:'StockPilot API', version:'1.0.0', mode:process.env.MONGODB_URI?'mongodb':'seeded-store', products:db.products.length, customers:db.customers.length, suppliers:db.suppliers.length }); });
router.get('/public/site',(req,res)=>{ const db=getDb(); const d=dashboard(db);
  res.json({ business:db.businesses[0], stats:{ products:d.kpis.totalProducts, warehouses:db.warehouses.length, branches:db.branches.length, categories:db.categories.length },
    featuredProducts:db.products.slice(0,6).map(p=>enrichProduct(db,p)), dashboardPreview:{ kpis:d.kpis, monthly:d.monthly } }); });
router.post('/contact',(req,res)=>{ const {name,email,message}=req.body||{}; if(!name||!email||!message) return res.status(400).json({error:'Name, email and message are required'});
  notify(getDb(),'contact','New website enquiry',`${name} (${email}): ${message}`); res.status(201).json({ ok:true, message:'Thank you. Our team will reply shortly.' }); });

router.post('/auth/register',wrap((req,res)=>{
  const db=getDb(); const {name,email,password,businessName}=req.body||{};
  if(!name||!email||!password||password.length<8) return res.status(400).json({error:'Name, email and a password of at least 8 characters are required'});
  if(db.users.some(u=>u.email.toLowerCase()===String(email).toLowerCase())) return res.status(409).json({error:'An account with this email already exists'});
  const biz={ id:nid('biz'), name:businessName||`${name} Trading`, legalName:businessName||name, email, phone:'', address:'', city:'Lahore', country:'Pakistan', currency:'PKR', taxNumber:'', registrationNumber:'', website:'', logoText:'SP', brandColor:'#14243A', accentColor:'#16A085', status:'onboarding', createdAt:new Date().toISOString() };
  db.businesses.push(biz);
  const user={ id:nid('user'), businessId:biz.id, branchId:'branch-1', name, email, phone:'', passwordHash:bcrypt.hashSync(password,10), role:'admin', status:'active', mfaEnabled:false, notificationPrefs:{email:true,inApp:true}, dashboardLayout:null, sidebarFavorites:[], recentPages:[], createdAt:new Date().toISOString() };
  db.users.push(user); setSession(req,res,user); audit(db,user,'Registered business','Auth');
  res.status(201).json({ user:publicUser(user), business:biz, onboarding:true });
}));
router.post('/auth/login',wrap((req,res)=>{
  const db=getDb(); const {identifier,password,rememberMe,mfaCode}=req.body||{};
  const key=String(identifier||'').toLowerCase(); const rec=attempts.get(key)||{count:0,until:0};
  if(rec.until>Date.now()) return res.status(429).json({error:'Too many attempts. Try again in a few minutes.'});
  const user=db.users.find(u=>u.email.toLowerCase()===key);
  if(!user||!bcrypt.compareSync(password||'',user.passwordHash)){ rec.count++; if(rec.count>=5){rec.until=Date.now()+5*60000;rec.count=0;} attempts.set(key,rec);
    if(user) db.loginHistory.unshift({id:nid('login'),userId:user.id,userName:user.name,device:req.headers['user-agent']||'Browser',ip:req.ip,success:false,createdAt:new Date().toISOString()});
    return res.status(401).json({error:'Email or password is incorrect'}); }
  attempts.delete(key);
  if(user.mfaEnabled && !mfaCode) return res.status(202).json({ mfaRequired:true, message:'Enter the 6-digit code from your authenticator app.' });
  if(user.mfaEnabled && !verifyTotp(user.mfaSecret,mfaCode)) return res.status(401).json({error:'Authenticator code is incorrect'});
  setSession(req,res,user,!!rememberMe); res.json({ user:publicUser(user) });
}));
function totp(secret, offset=0){ const counter=Math.floor(Date.now()/30000)+offset; const buf=Buffer.alloc(8); buf.writeBigInt64BE(BigInt(counter));
  const hash=crypto.createHmac('sha1',Buffer.from(secret,'base64')).update(buf).digest(); const o=hash[hash.length-1]&0xf;
  return String(((hash.readUInt32BE(o)&0x7fffffff)%1000000)).padStart(6,'0'); }
function verifyTotp(secret,code){ return !!secret && [-1,0,1].some(o=>totp(secret,o)===String(code)); }
router.post('/auth/mfa/setup',auth,(req,res)=>{ req.user.mfaSecret=crypto.randomBytes(20).toString('base64');
  res.json({ secret:req.user.mfaSecret, otpauth:`otpauth://totp/StockPilot:${encodeURIComponent(req.user.email)}?secret=${Buffer.from(req.user.mfaSecret,'base64').toString('hex')}&issuer=StockPilot`, currentCodeHint:'Enter the code from your authenticator app to confirm.' }); });
router.post('/auth/mfa/enable',auth,(req,res)=>{ if(!verifyTotp(req.user.mfaSecret,req.body?.code)) return res.status(400).json({error:'Code does not match. Check your authenticator app.'});
  req.user.mfaEnabled=true; audit(getDb(),req.user,'Enabled MFA','Security'); res.json({ ok:true, user:publicUser(req.user) }); });
router.post('/auth/forgot',(req,res)=>{ const db=getDb(); const user=db.users.find(u=>u.email.toLowerCase()===String(req.body?.email||'').toLowerCase());
  if(user){ user.resetToken=crypto.randomBytes(24).toString('hex'); user.resetExpires=Date.now()+3600000;
    db.notifications.unshift({id:nid('ntf'),businessId:user.businessId,type:'security',title:'Password reset requested',message:`Reset token issued for ${user.email}. Email delivery activates when an email provider is configured.`,read:false,createdAt:new Date().toISOString(),resetToken:user.resetToken}); }
  res.json({ ok:true, message:'If the account exists, password reset instructions have been issued.' }); });
router.post('/auth/reset',(req,res)=>{ const db=getDb(); const user=db.users.find(u=>u.resetToken&&u.resetToken===req.body?.token&&u.resetExpires>Date.now());
  if(!user) return res.status(400).json({error:'Reset link is invalid or expired'});
  if(!req.body?.password||req.body.password.length<8) return res.status(400).json({error:'Password must be at least 8 characters'});
  user.passwordHash=bcrypt.hashSync(req.body.password,10); user.resetToken=null; res.json({ok:true}); });
router.post('/auth/logout',auth,(req,res)=>{ const db=getDb(); db.sessions.forEach(s=>{if(s.userId===req.user.id)s.active=false;}); res.clearCookie('sp_token'); res.json({ok:true}); });
router.post('/auth/logout-all',auth,(req,res)=>{ const db=getDb(); db.sessions.forEach(s=>{if(s.userId===req.user.id)s.active=false;}); res.clearCookie('sp_token'); res.json({ok:true}); });
router.get('/auth/me',auth,(req,res)=>res.json({ user:publicUser(req.user), business:getDb().businesses.find(b=>b.id===req.user.businessId) }));
router.patch('/auth/profile',auth,(req,res)=>{ Object.assign(req.user,{ name:req.body?.name||req.user.name, phone:req.body?.phone??req.user.phone, notificationPrefs:req.body?.notificationPrefs||req.user.notificationPrefs, dashboardLayout:req.body?.dashboardLayout??req.user.dashboardLayout, sidebarFavorites:req.body?.sidebarFavorites||req.user.sidebarFavorites, recentPages:req.body?.recentPages||req.user.recentPages });
  res.json({ user:publicUser(req.user) }); });
router.post('/auth/change-password',auth,(req,res)=>{ if(!bcrypt.compareSync(req.body?.currentPassword||'',req.user.passwordHash)) return res.status(400).json({error:'Current password is incorrect'});
  if(!req.body?.newPassword||req.body.newPassword.length<8) return res.status(400).json({error:'New password must be at least 8 characters'});
  req.user.passwordHash=bcrypt.hashSync(req.body.newPassword,10); audit(getDb(),req.user,'Changed password','Security'); res.json({ok:true}); });
router.post('/onboarding',auth,staff,wrap((req,res)=>{ const db=getDb(); const b=req.body||{};
  const biz=db.businesses.find(x=>x.id===req.user.businessId)||db.businesses[0];
  Object.assign(biz,{ name:b.businessName||biz.name, currency:b.currency||biz.currency, city:b.city||biz.city, address:b.address||biz.address, taxNumber:b.taxNumber||biz.taxNumber, status:'active' });
  const settings=db.businessSettings[0]; settings.currency=biz.currency; settings.taxPercent=Number(b.taxPercent??settings.taxPercent);
  if(b.warehouseName) db.warehouses.push({ id:nid('wh'), businessId:biz.id, branchId:req.user.branchId, name:b.warehouseName, code:'WH-'+slugify(b.warehouseName).slice(0,6).toUpperCase(), city:b.city||'Lahore', address:b.address||'', manager:req.user.name, capacity:10000, status:'active' });
  audit(db,req.user,'Completed onboarding','Settings'); res.json({ ok:true, business:biz }); }));

function bootstrapData(db,user){
  const isPortal=['customer','supplier'].includes(user.role);
  const base={ user:publicUser(user), business:db.businesses.find(b=>b.id===user.businessId)||db.businesses[0], businesses:db.businesses, branches:db.branches,
    warehouses:db.warehouses, categories:db.categories, brands:db.brands, paymentMethods:db.paymentMethods, settings:db.businessSettings[0],
    notifications:db.notifications.slice(0,40), permissions:db.permissions, roles:db.roles, integrations:db.integrations, providers:providers() };
  if(isPortal){
    if(user.role==='customer'){ const cid=user.customerId;
      return { ...base, portal:{ orders:db.salesOrders.filter(o=>o.customerId===cid), invoices:db.salesInvoices.filter(i=>i.customerId===cid), payments:db.payments.filter(p=>p.partyId===cid), documents:db.documents.filter(d=>db.salesInvoices.some(i=>i.id===d.refId&&i.customerId===cid)||db.payments.some(p=>p.id===d.refId&&p.partyId===cid)), customer:db.customers.find(c=>c.id===cid) } };
    }
    const sid=user.supplierId;
    return { ...base, portal:{ purchaseOrders:db.purchaseOrders.filter(p=>p.supplierId===sid), invoices:db.purchaseInvoices.filter(i=>i.supplierId===sid), payments:db.payments.filter(p=>p.partyId===sid), supplier:db.suppliers.find(s=>s.id===sid), products:db.products.filter(p=>p.supplierId===sid).map(p=>enrichProduct(db,p)) } };
  }
  return { ...base,
    products:db.products.map(p=>enrichProduct(db,p)), productVariants:db.productVariants, suppliers:db.suppliers, customers:db.customers,
    stockBalances:db.stockBalances, stockMovements:[...db.stockMovements].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,400),
    stockReservations:db.stockReservations, stockAdjustments:db.stockAdjustments, stockTransfers:db.stockTransfers, stockAudits:db.stockAudits,
    warehouseLocations:db.warehouseLocations, purchaseOrders:db.purchaseOrders, purchaseInvoices:db.purchaseInvoices,
    salesOrders:db.salesOrders, salesInvoices:db.salesInvoices, payments:db.payments, expenses:db.expenses, returns:db.returns, quotations:db.quotations,
    accounts:db.accounts, journalEntries:db.journalEntries.slice(-200), journalLines:db.journalLines.slice(-600),
    documents:[...db.documents].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,300), documentTemplates:db.documentTemplates,
    cashRegisters:db.cashRegisters, bankAccounts:db.bankAccounts, coupons:db.coupons, posShifts:db.posShifts,
    tasks:db.tasks, calendarEvents:db.calendarEvents, users:db.users.map(publicUser), activityLogs:db.activityLogs.slice(0,80), auditLogs:db.auditLogs.slice(0,80),
    loginHistory:db.loginHistory.slice(0,40), sessions:db.sessions.filter(s=>s.userId===user.id), backupRecords:db.backupRecords, savedReports:db.savedReports,
    mediaAssets:db.mediaAssets, contentSources:db.contentSources,
    dashboard:dashboard(db), financials:financials(db), intelligence:intelligence(db)
  };
}
router.get('/bootstrap',auth,(req,res)=>res.json(bootstrapData(getDb(),req.user)));
router.get('/dashboard',auth,staff,(req,res)=>res.json(dashboard(getDb())));
router.get('/financials',auth,staff,(req,res)=>res.json(financials(getDb())));
router.get('/intelligence',auth,staff,(req,res)=>res.json(intelligence(getDb())));
router.post('/ai/query',auth,staff,(req,res)=>res.json(aiAnswer(getDb(),req.body?.question)));
router.get('/products',auth,staff,(req,res)=>{ const db=getDb(); const q=String(req.query.q||'').toLowerCase();
  let items=db.products.map(p=>enrichProduct(db,p));
  if(q) items=items.filter(p=>(p.name+' '+p.sku+' '+p.barcode+' '+p.category+' '+p.brand).toLowerCase().includes(q));
  if(req.query.category) items=items.filter(p=>p.category===req.query.category);
  res.json({ items, total:items.length }); });
router.get('/products/:id',auth,staff,(req,res)=>{ const db=getDb(); const p=db.products.find(x=>x.id===req.params.id||x.sku===req.params.id||x.barcode===req.params.id);
  if(!p) return res.status(404).json({error:'Product not found'});
  res.json({ product:enrichProduct(db,p), movements:db.stockMovements.filter(m=>m.productId===p.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,60),
    purchaseHistory:db.purchaseOrders.filter(o=>o.items.some(i=>i.productId===p.id)).slice(0,20),
    salesHistory:db.salesOrders.filter(o=>o.items.some(i=>i.productId===p.id)).slice(0,20),
    media:db.mediaAssets.filter(m=>m.productId===p.id) }); });

// Generic CRUD for catalogue/admin collections (staff only, audited)
const CRUD = ['products','categories','brands','suppliers','customers','warehouses','branches','tasks','calendarEvents','expenses','coupons','documentTemplates','accounts','cashRegisters','bankAccounts','savedReports','stockAudits','stockAdjustments'];
router.post('/collections/:name',auth,staff,idempotent,wrap((req,res)=>{
  const db=getDb(); const name=req.params.name; if(!CRUD.includes(name)) return res.status(400).json({error:'Collection is not editable here'});
  const body={...req.body}; delete body.idempotencyKey;
  const prefix={products:'prod',categories:'cat',brands:'brand',suppliers:'sup',customers:'cus',warehouses:'wh',branches:'branch',tasks:'task',calendarEvents:'cal',expenses:'exp',coupons:'cpn',documentTemplates:'tpl',accounts:'acc',cashRegisters:'reg',bankAccounts:'bank',savedReports:'rep',stockAudits:'audit',stockAdjustments:'adj'}[name];
  const item={ id:nid(prefix), businessId:'biz-1', status:'active', createdAt:new Date().toISOString(), ...body };
  if(name==='products'){ item.slug=slugify(item.name||'product')+'-'+item.id; item.sku=item.sku||`SP-${String(db.products.length+1).padStart(4,'0')}`;
    item.barcode=item.barcode||`896${String(100000000+db.products.length*137).slice(0,9)}`; item.image=item.image||'https://images.pexels.com/photos/1649771/pexels-photo-1649771.jpeg?auto=compress&cs=tinysrgb&w=900'; item.remoteImage=item.remoteImage||item.image; item.gallery=[item.image];
    if(db.products.some(p=>p.sku===item.sku)) return res.status(409).json({error:'SKU already exists'}); }
  if(name==='expenses'){ item.status='approved'; postJournal(db,req.user,`Expense ${item.category}`,[{code:item.accountCode||'5700',debit:Number(item.amount)},{code:item.paidBy==='Cash'?'1000':'1010',credit:Number(item.amount)}],'expense',item.id); }
  db[name].unshift(item); audit(db,req.user,`Created ${name.slice(0,-1)}`,name,null,item.name||item.title||item.id);
  res.status(201).json({ item: name==='products'?enrichProduct(db,item):item });
}));
router.patch('/collections/:name/:id',auth,staff,wrap((req,res)=>{
  const db=getDb(); const name=req.params.name; if(!CRUD.includes(name)&&!['notifications','integrations','businessSettings','users','purchaseOrders','salesOrders','returns','quotations','documents','posShifts'].includes(name)) return res.status(400).json({error:'Collection is not editable here'});
  const item=db[name].find(x=>x.id===req.params.id); if(!item) return res.status(404).json({error:'Record not found'});
  const prev={...item}; Object.assign(item,req.body,{updatedAt:new Date().toISOString()});
  audit(db,req.user,`Updated ${name}`,name,prev.status||prev.name,item.status||item.name);
  res.json({ item });
}));
router.delete('/collections/:name/:id',auth,requireRoles('admin','manager'),wrap((req,res)=>{
  const db=getDb(); const name=req.params.name; if(!CRUD.includes(name)) return res.status(400).json({error:'Collection is not editable here'});
  const idx=db[name].findIndex(x=>x.id===req.params.id); if(idx<0) return res.status(404).json({error:'Record not found'});
  const [removed]=db[name].splice(idx,1); audit(db,req.user,`Deleted ${name.slice(0,-1)}`,name,removed.name||removed.id,null);
  res.json({ ok:true, removed:removed.id });
}));
router.post('/products/import',auth,staff,wrap((req,res)=>{
  const db=getDb(); const rows=req.body?.rows||[]; let created=0, skipped=0;
  for(const r of rows){ if(!r.name||db.products.some(p=>p.sku===r.sku)){skipped++;continue;}
    const p={ id:nid('prod'), businessId:'biz-1', name:r.name, slug:slugify(r.name)+'-'+created, sku:r.sku||`SP-IMP-${created+1}`, barcode:r.barcode||'', category:r.category||'Electronics', categoryId:db.categories.find(c=>c.name===r.category)?.id||db.categories[4].id, subcategory:r.subcategory||'', brand:r.brand||'NorthPeak', brandId:db.brands[0].id, supplierId:db.suppliers[0].id, description:r.description||'', purchasePrice:Number(r.purchasePrice)||0, sellingPrice:Number(r.sellingPrice)||0, taxPercent:5, minStock:Number(r.minStock)||10, maxStock:500, unit:'Piece', expiryDate:null, batchNumber:'', lotNumber:'', warrantyMonths:12, status:'active', image:r.image||'https://images.pexels.com/photos/1649771/pexels-photo-1649771.jpeg?auto=compress&cs=tinysrgb&w=900', remoteImage:r.image||'', gallery:[r.image||'https://images.pexels.com/photos/1649771/pexels-photo-1649771.jpeg?auto=compress&cs=tinysrgb&w=900'], attributes:{}, createdAt:new Date().toISOString() };
    db.products.unshift(p); created++; }
  audit(db,req.user,`Imported ${created} products`,'products'); res.json({ created, skipped });
}));

// ---- Inventory workflows ----
router.post('/stock/move',auth,staff,idempotent,wrap((req,res)=>{
  const db=getDb(); const {productId,warehouseId,type,quantity,reason}=req.body||{};
  const p=db.products.find(x=>x.id===productId); if(!p) return res.status(404).json({error:'Product not found'});
  const qty=Math.abs(Number(quantity)); if(!qty) return res.status(400).json({error:'Quantity is required'});
  const sign = ['out','damaged','lost','missing'].includes(type)?-1:1;
  const mov=applyStock(db,req.user,p,warehouseId,type,sign*qty,'manual',null,reason||type);
  if(['damaged','lost','missing','adjustment'].includes(type)||sign<0&&type==='adjustment')
    db.stockAdjustments.unshift({ id:nid('adj'), businessId:'biz-1', productId:p.id, productName:p.name, warehouseId, quantity:sign*qty, reason:reason||type, status:'approved', createdBy:req.user.id, createdAt:new Date().toISOString() });
  audit(db,req.user,`Stock ${type} ${qty} × ${p.name}`,'inventory'); notify(db,'stock',`Stock ${type}: ${p.name}`,`${qty} units ${sign>0?'added to':'removed from'} ${db.warehouses.find(w=>w.id===warehouseId)?.name||'warehouse'}.`);
  res.status(201).json({ movement:mov, product:enrichProduct(db,p) });
}));
router.post('/stock/transfer',auth,staff,idempotent,wrap((req,res)=>{
  const db=getDb(); const {productId,fromWarehouseId,toWarehouseId,quantity}=req.body||{};
  const p=db.products.find(x=>x.id===productId); if(!p) return res.status(404).json({error:'Product not found'});
  if(fromWarehouseId===toWarehouseId) return res.status(400).json({error:'Source and destination warehouses must differ'});
  const qty=Math.abs(Number(quantity)); if(!qty) return res.status(400).json({error:'Quantity is required'});
  const tr={ id:nid('trf'), businessId:'biz-1', number:nextNumber(db,'stockTransfers','TRF'), productId:p.id, productName:p.name, fromWarehouseId, toWarehouseId, quantity:qty, status:'completed', approvedBy:req.user.id, createdBy:req.user.id, createdAt:new Date().toISOString() };
  applyStock(db,req.user,p,fromWarehouseId,'transfer_out',-qty,'transfer',tr.id,`Transfer ${tr.number}`);
  applyStock(db,req.user,p,toWarehouseId,'transfer_in',qty,'transfer',tr.id,`Transfer ${tr.number}`);
  db.stockTransfers.unshift(tr); audit(db,req.user,`Transferred ${qty} × ${p.name}`,'inventory');
  res.status(201).json({ transfer:tr, product:enrichProduct(db,p) });
}));
router.post('/stock/reserve',auth,staff,wrap((req,res)=>{
  const db=getDb(); const {productId,warehouseId,quantity,customerName}=req.body||{};
  const p=db.products.find(x=>x.id===productId); if(!p) return res.status(404).json({error:'Product not found'});
  const bal=db.stockBalances.find(b=>b.productId===p.id&&b.warehouseId===warehouseId);
  const qty=Math.abs(Number(quantity));
  if(!bal||bal.quantity-bal.reserved<qty) return res.status(400).json({error:'Insufficient available stock to reserve'});
  bal.reserved+=qty;
  const r={ id:nid('res'), businessId:'biz-1', productId:p.id, productName:p.name, warehouseId, quantity:qty, customerName:customerName||'', status:'active', expiresAt:new Date(Date.now()+7*86400000).toISOString(), createdAt:new Date().toISOString() };
  db.stockReservations.unshift(r); res.status(201).json({ reservation:r, product:enrichProduct(db,p) });
}));

// ---- Purchasing ----
router.post('/purchases',auth,staff,idempotent,wrap((req,res)=>{
  const db=getDb(); const {supplierId,warehouseId,items}=req.body||{};
  const supplier=db.suppliers.find(s=>s.id===supplierId); if(!supplier) return res.status(400).json({error:'Select a supplier'});
  if(!items?.length) return res.status(400).json({error:'Add at least one product line'});
  const lines=items.map(i=>{ const p=db.products.find(x=>x.id===i.productId); if(!p) throw Object.assign(new Error('Product not found'),{status:400});
    const qty=Math.max(1,Number(i.quantity)||1), cost=Number(i.unitCost??p.purchasePrice);
    return { id:nid('poi'), productId:p.id, productName:p.name, sku:p.sku, quantity:qty, receivedQty:0, unitCost:cost, total:round2(qty*cost) }; });
  const subtotal=round2(lines.reduce((s,l)=>s+l.total,0)), tax=round2(subtotal*0.05);
  const po={ id:nid('po'), businessId:'biz-1', number:nextNumber(db,'purchaseOrders','PO'), supplierId, supplierName:supplier.name, warehouseId:warehouseId||db.warehouses[0].id, branchId:req.user.branchId, status:'pending', orderDate:new Date().toISOString(), expectedDate:new Date(Date.now()+supplier.leadTimeDays*86400000).toISOString(), subtotal, tax, total:round2(subtotal+tax), paidAmount:0, items:lines, createdBy:req.user.id, createdAt:new Date().toISOString() };
  db.purchaseOrders.unshift(po); db.purchaseItems.push(...lines.map(l=>({...l,purchaseOrderId:po.id})));
  audit(db,req.user,`Created purchase order ${po.number}`,'purchasing'); notify(db,'purchase',`Purchase order ${po.number} created`,`${supplier.name} — PKR ${po.total.toLocaleString()}`);
  res.status(201).json({ purchaseOrder:po });
}));
router.post('/purchases/:id/receive',auth,staff,idempotent,wrap((req,res)=>{
  const db=getDb(); const po=db.purchaseOrders.find(x=>x.id===req.params.id); if(!po) return res.status(404).json({error:'Purchase order not found'});
  if(po.status==='received') return res.status(400).json({error:'This order has already been fully received'});
  const ratio=Math.min(1,Math.max(0.01,Number(req.body?.ratio??1)));
  let receivedValue=0;
  for(const line of po.items){ const target=Math.floor(line.quantity*ratio); const add=Math.max(0,target-line.receivedQty); if(add>0){ line.receivedQty+=add; receivedValue+=add*line.unitCost;
    applyStock(db,req.user,db.products.find(p=>p.id===line.productId),po.warehouseId,'purchase_in',add,'purchase_order',po.id,`Received against ${po.number}`); } }
  po.status = po.items.every(l=>l.receivedQty>=l.quantity)?'received':'partially_received';
  const tax=round2(receivedValue*0.05), total=round2(receivedValue+tax);
  const pinv={ id:nid('pinv'), businessId:'biz-1', number:nextNumber(db,'purchaseInvoices','PINV'), purchaseOrderId:po.id, supplierId:po.supplierId, supplierName:po.supplierName, date:new Date().toISOString(), dueDate:new Date(Date.now()+30*86400000).toISOString(), subtotal:round2(receivedValue), tax, total, paidAmount:0, status:'unpaid', createdAt:new Date().toISOString() };
  db.purchaseInvoices.unshift(pinv); po.purchaseInvoiceId=pinv.id;
  postJournal(db,req.user,`Purchase ${po.number}`,[{code:'1200',debit:pinv.subtotal},{code:'1300',debit:tax},{code:'2000',credit:total}],'purchase_invoice',pinv.id);
  audit(db,req.user,`Received stock against ${po.number}`,'purchasing');
  res.json({ purchaseOrder:po, purchaseInvoice:pinv });
}));

// ---- Sales / POS ----
function createSale(db,user,{customerId,warehouseId,items,discountPercent=0,couponCode,channel='Retail',payment}){
  const customer=db.customers.find(c=>c.id===customerId)||db.customers[0];
  if(!items?.length) throw Object.assign(new Error('Add at least one product line'),{status:400});
  // Validate stock first so the sale is atomic
  for(const i of items){ const p=db.products.find(x=>x.id===i.productId); if(!p) throw Object.assign(new Error('Product not found'),{status:400});
    const bal=db.stockBalances.find(b=>b.productId===p.id&&b.warehouseId===warehouseId);
    if(!bal||bal.quantity-bal.reserved<Number(i.quantity)) throw Object.assign(new Error(`Insufficient available stock for ${p.name}`),{status:400}); }
  const lines=items.map(i=>{ const p=db.products.find(x=>x.id===i.productId); const qty=Math.max(1,Number(i.quantity)||1); const price=Number(i.unitPrice??p.sellingPrice);
    return { id:nid('soi'), productId:p.id, productName:p.name, sku:p.sku, quantity:qty, fulfilledQty:qty, unitPrice:price, unitCost:p.purchasePrice, total:round2(qty*price) }; });
  const subtotal=round2(lines.reduce((s,l)=>s+l.total,0));
  let discount=round2(subtotal*(Number(discountPercent)||0)/100);
  if(couponCode){ const c=db.coupons.find(x=>x.code===String(couponCode).toUpperCase()&&x.active); if(c&&subtotal>=c.minOrder){ discount=round2(discount+subtotal*c.value/100); c.usedCount++; } }
  const tax=round2((subtotal-discount)*(db.businessSettings[0].taxPercent/100)); const total=round2(subtotal-discount+tax);
  const so={ id:nid('so'), businessId:'biz-1', number:nextNumber(db,'salesOrders','SO'), customerId:customer.id, customerName:customer.name, warehouseId, branchId:user.branchId, channel, status:'delivered', orderDate:new Date().toISOString(), subtotal, discount, tax, total, paidAmount:0, items:lines, createdBy:user.id, createdAt:new Date().toISOString() };
  db.salesOrders.unshift(so); db.salesItems.push(...lines.map(l=>({...l,salesOrderId:so.id})));
  let cogs=0; for(const l of lines){ cogs+=l.quantity*l.unitCost; applyStock(db,user,db.products.find(p=>p.id===l.productId),warehouseId,'sale_out',-l.quantity,'sales_order',so.id,`Sale ${so.number}`); }
  const sinv={ id:nid('sinv'), businessId:'biz-1', number:nextNumber(db,'salesInvoices','INV'), salesOrderId:so.id, customerId:customer.id, customerName:customer.name, date:new Date().toISOString(), dueDate:new Date(Date.now()+15*86400000).toISOString(), subtotal, discount, tax, total, paidAmount:0, status:'unpaid', createdAt:new Date().toISOString() };
  db.salesInvoices.unshift(sinv); so.invoiceId=sinv.id;
  postJournal(db,user,`Sale ${so.number}`,[{code:'1100',debit:total},{code:'4000',credit:round2(subtotal-discount)},{code:'2100',credit:tax}],'sales_invoice',sinv.id);
  postJournal(db,user,`Cost of sale ${so.number}`,[{code:'5000',debit:round2(cogs)},{code:'1200',credit:round2(cogs)}],'sales_invoice',sinv.id);
  const doc={ id:nid('doc'), businessId:'biz-1', type:'Sales Invoice', number:`INV-DOC-${String(db.documents.length+1).padStart(5,'0')}`, date:sinv.date, refId:sinv.id, party:customer.name, total, status:'issued', templateId:'tpl-1', printCount:0, version:1, createdBy:user.id, createdAt:sinv.date };
  db.documents.unshift(doc);
  let pay=null;
  if(payment?.amount>0) pay=recordPayment(db,user,{direction:'in',partyType:'customer',partyId:customer.id,partyName:customer.name,method:payment.method||'Cash',amount:Math.min(Number(payment.amount),total),invoiceId:sinv.id});
  audit(db,user,`Created sale ${so.number}`,'sales');
  return { salesOrder:so, salesInvoice:sinv, payment:pay, document:doc };
}
router.post('/sales',auth,staff,idempotent,wrap((req,res)=>{ res.status(201).json(createSale(getDb(),req.user,req.body||{})); }));
router.post('/pos/checkout',auth,staff,idempotent,wrap((req,res)=>{
  const db=getDb(); const result=createSale(db,req.user,{...req.body,channel:'POS'});
  const shift=db.posShifts.find(s=>s.status==='open'); if(shift) shift.salesTotal=round2((shift.salesTotal||0)+result.salesOrder.total);
  res.status(201).json({ ...result, receipt:{ number:result.salesInvoice.number, total:result.salesOrder.total, paid:result.payment?.amount||0, change:round2(Math.max(0,(req.body?.payment?.tendered||0)-result.salesOrder.total)) } });
}));
router.post('/pos/shift',auth,staff,wrap((req,res)=>{ const db=getDb(); const {action,openingCash,closingCash}=req.body||{};
  if(action==='open'){ const shift={ id:nid('shift'), businessId:'biz-1', branchId:req.user.branchId, cashier:req.user.name, status:'open', openedAt:new Date().toISOString(), openingCash:Number(openingCash)||0, closingCash:null, salesTotal:0 };
    db.posShifts.unshift(shift); return res.status(201).json({shift}); }
  const shift=db.posShifts.find(s=>s.status==='open'); if(!shift) return res.status(400).json({error:'No open shift'});
  shift.status='closed'; shift.closedAt=new Date().toISOString(); shift.closingCash=Number(closingCash)||0;
  shift.expectedCash=round2(shift.openingCash+(shift.salesTotal||0)); shift.variance=round2(shift.closingCash-shift.expectedCash);
  res.json({shift}); }));
router.post('/sales/:id/cancel',auth,staff,wrap((req,res)=>{
  const db=getDb(); const so=db.salesOrders.find(x=>x.id===req.params.id); if(!so) return res.status(404).json({error:'Sales order not found'});
  if(so.status==='cancelled') return res.status(400).json({error:'Order is already cancelled'});
  for(const l of so.items) applyStock(db,req.user,db.products.find(p=>p.id===l.productId),so.warehouseId,'return_in',l.quantity,'sales_cancellation',so.id,`Cancellation reversal ${so.number}`);
  const sinv=db.salesInvoices.find(i=>i.id===so.invoiceId);
  postJournal(db,req.user,`Cancellation reversal ${so.number}`,[{code:'4000',debit:round2(so.subtotal-so.discount)},{code:'2100',debit:so.tax},{code:'1100',credit:so.total}],'sales_cancellation',so.id);
  so.status='cancelled'; if(sinv) sinv.status='cancelled';
  audit(db,req.user,`Cancelled sale ${so.number} with reversal`,'sales'); res.json({ salesOrder:so });
}));
router.post('/returns',auth,staff,idempotent,wrap((req,res)=>{
  const db=getDb(); const {type='sales',refId,productId,quantity,reason}=req.body||{};
  const p=db.products.find(x=>x.id===productId); if(!p) return res.status(404).json({error:'Product not found'});
  const qty=Math.max(1,Number(quantity)||1); const amount=round2(qty*(type==='sales'?p.sellingPrice:p.purchasePrice));
  const ret={ id:nid('ret'), businessId:'biz-1', number:nextNumber(db,'returns','RET'), type, refId:refId||null, refNumber:req.body?.refNumber||'', partyName:req.body?.partyName||'', productId:p.id, productName:p.name, quantity:qty, amount, reason:reason||'', status:'approved', createdAt:new Date().toISOString() };
  db.returns.unshift(ret);
  applyStock(db,req.user,p,req.body?.warehouseId||db.warehouses[0].id,type==='sales'?'return_in':'return_out',type==='sales'?qty:-qty,'return',ret.id,`Return ${ret.number}`);
  if(type==='sales') postJournal(db,req.user,`Sales return ${ret.number}`,[{code:'4000',debit:amount},{code:'1100',credit:amount}],'return',ret.id);
  const doc={ id:nid('doc'), businessId:'biz-1', type:'Credit Note', number:`CN-${String(db.documents.length+1).padStart(5,'0')}`, date:new Date().toISOString(), refId:ret.id, party:ret.partyName, total:amount, status:'issued', templateId:'tpl-1', printCount:0, version:1, createdBy:req.user.id, createdAt:new Date().toISOString() };
  db.documents.unshift(doc); audit(db,req.user,`Recorded return ${ret.number}`,'returns');
  res.status(201).json({ return:ret, document:doc });
}));

// ---- Payments ----
function recordPayment(db,user,{direction,partyType,partyId,partyName,method,amount,invoiceId,reference}){
  amount=round2(amount); if(!(amount>0)) throw Object.assign(new Error('Payment amount must be greater than zero'),{status:400});
  const pay={ id:nid('pay'), businessId:'biz-1', number:nextNumber(db,'payments','PAY'), direction, partyType, partyId, partyName, method:method||'Cash', amount, date:new Date().toISOString(), reference:reference||`TRX-${Math.floor(100000+Math.random()*900000)}`, allocations:invoiceId?[{invoiceId,amount}]:[], status:'completed', createdBy:user.id, createdAt:new Date().toISOString() };
  db.payments.unshift(pay);
  const inv = direction==='in' ? db.salesInvoices.find(i=>i.id===invoiceId) : db.purchaseInvoices.find(i=>i.id===invoiceId);
  if(inv){ inv.paidAmount=round2(inv.paidAmount+amount); inv.status=inv.paidAmount>=inv.total?'paid':'partial';
    const order = direction==='in' ? db.salesOrders.find(o=>o.invoiceId===inv.id) : db.purchaseOrders.find(o=>o.purchaseInvoiceId===inv.id);
    if(order) order.paidAmount=inv.paidAmount; }
  const cashCode = method==='Cash'?'1000':'1010';
  if(direction==='in') postJournal(db,user,`Receipt ${pay.number} from ${partyName}`,[{code:cashCode,debit:amount},{code:'1100',credit:amount}],'payment',pay.id);
  else postJournal(db,user,`Payment ${pay.number} to ${partyName}`,[{code:'2000',debit:amount},{code:cashCode,credit:amount}],'payment',pay.id);
  const doc={ id:nid('doc'), businessId:'biz-1', type:direction==='in'?'Payment Receipt':'Payment Voucher', number:`${direction==='in'?'RCPT':'PV'}-${String(db.documents.length+1).padStart(5,'0')}`, date:pay.date, refId:pay.id, party:partyName, total:amount, status:'issued', templateId:'tpl-1', printCount:0, version:1, createdBy:user.id, createdAt:pay.date };
  db.documents.unshift(doc); audit(db,user,`Recorded ${direction==='in'?'receipt':'payment'} ${pay.number}`,'finance');
  return pay;
}
router.post('/payments',auth,staff,idempotent,wrap((req,res)=>{ res.status(201).json({ payment:recordPayment(getDb(),req.user,req.body||{}) }); }));
router.post('/accounting/journal',auth,requireRoles('admin','accountant','manager'),wrap((req,res)=>{
  const db=getDb(); const {memo,lines}=req.body||{};
  if(!lines?.length) return res.status(400).json({error:'Add journal lines'});
  const je=postJournal(db,req.user,memo||'Manual journal entry',lines,'manual',null);
  audit(db,req.user,`Posted journal ${je.number}`,'accounting'); res.status(201).json({ journalEntry:je });
}));

// ---- Documents, reports, backup, portals ----
const DOC_TYPES=['Sales Invoice','Purchase Invoice','Payment Receipt','Payment Voucher','Quotation','Purchase Order','Sales Order','Delivery Challan','Goods Received Note','Stock Transfer Note','Stock Adjustment Note','Return Note','Credit Note','Debit Note','Proforma Invoice','Inventory Report'];
router.get('/documents/types',auth,staff,(req,res)=>res.json({ types:DOC_TYPES }));
router.post('/documents',auth,staff,wrap((req,res)=>{ const db=getDb(); const {type,party,total,refId}=req.body||{};
  if(!DOC_TYPES.includes(type)) return res.status(400).json({error:'Choose a valid document type'});
  const prefix=type.split(' ').map(w=>w[0]).join('');
  const doc={ id:nid('doc'), businessId:'biz-1', type, number:`${prefix}-${String(db.documents.length+1).padStart(5,'0')}`, date:new Date().toISOString(), refId:refId||null, party:party||db.businesses[0].name, total:round2(total||dashboard(db).kpis.inventoryValue), status:'issued', templateId:req.body?.templateId||'tpl-1', printCount:0, version:1, createdBy:req.user.id, createdAt:new Date().toISOString() };
  db.documents.unshift(doc); audit(db,req.user,`Generated ${type} ${doc.number}`,'documents'); res.status(201).json({ document:doc }); }));
router.post('/documents/:id/print',auth,staff,(req,res)=>{ const db=getDb(); const doc=db.documents.find(d=>d.id===req.params.id);
  if(!doc) return res.status(404).json({error:'Document not found'}); doc.printCount=(doc.printCount||0)+1; doc.lastPrintedAt=new Date().toISOString();
  res.json({ document:doc, paperSize:req.body?.paperSize||'A4' }); });
router.get('/reports/:name',auth,staff,(req,res)=>{ const db=getDb(); const name=req.params.name;
  const reports={
    inventory:()=>db.products.map(p=>{const e=enrichProduct(db,p);return{SKU:p.sku,Product:p.name,Category:p.category,Brand:p.brand,Stock:e.stock,Reserved:e.reservedStock,Available:e.availableStock,UnitCost:p.purchasePrice,Value:e.inventoryValue};}),
    movements:()=>db.stockMovements.slice(0,500).map(m=>({Date:m.createdAt.slice(0,10),Product:m.productName,SKU:m.sku,Type:m.type,Quantity:m.quantity,Balance:m.balanceAfter,Reference:m.refType})),
    sales:()=>db.salesInvoices.map(i=>({Invoice:i.number,Customer:i.customerName,Date:i.date.slice(0,10),Total:i.total,Paid:i.paidAmount,Balance:round2(i.total-i.paidAmount),Status:i.status})),
    purchases:()=>db.purchaseInvoices.map(i=>({Invoice:i.number,Supplier:i.supplierName,Date:i.date.slice(0,10),Total:i.total,Paid:i.paidAmount,Balance:round2(i.total-i.paidAmount),Status:i.status})),
    suppliers:()=>db.suppliers.map(s=>({Supplier:s.name,City:s.city,Orders:db.purchaseOrders.filter(p=>p.supplierId===s.id).length,Purchases:round2(db.purchaseInvoices.filter(i=>i.supplierId===s.id).reduce((a,i)=>a+i.total,0)),Payable:round2(db.purchaseInvoices.filter(i=>i.supplierId===s.id).reduce((a,i)=>a+i.total-i.paidAmount,0))})),
    customers:()=>db.customers.map(c=>({Customer:c.name,City:c.city,Orders:db.salesOrders.filter(o=>o.customerId===c.id).length,Sales:round2(db.salesInvoices.filter(i=>i.customerId===c.id).reduce((a,i)=>a+i.total,0)),Receivable:round2(db.salesInvoices.filter(i=>i.customerId===c.id).reduce((a,i)=>a+i.total-i.paidAmount,0)),Loyalty:c.loyaltyPoints})),
    lowstock:()=>intelligence(db).reorder.map(r=>({Product:r.name,SKU:r.sku,Available:r.available,MonthlyDemand:r.monthlyDemand,ReorderPoint:r.reorderPoint,SuggestedOrder:r.suggestedOrder})),
    expiry:()=>intelligence(db).expiring.map(r=>({Product:r.name,SKU:r.sku,Available:r.available,Expiry:String(r.expiryDate).slice(0,10),Batch:r.batchNumber})),
    warehouse:()=>dashboard(db).warehousePerformance,
    tax:()=>[{OutputTax:round2(db.salesInvoices.reduce((s,i)=>s+i.tax,0)),InputTax:round2(db.purchaseInvoices.reduce((s,i)=>s+i.tax,0)),NetTaxPayable:round2(db.salesInvoices.reduce((s,i)=>s+i.tax,0)-db.purchaseInvoices.reduce((s,i)=>s+i.tax,0))}],
    cashflow:()=>[financials(db).cashFlow],
    profitloss:()=>[financials(db).profitAndLoss],
    transactions:()=>db.payments.map(p=>({Number:p.number,Date:p.date.slice(0,10),Direction:p.direction,Party:p.partyName,Method:p.method,Amount:p.amount,Reference:p.reference})),
    staff:()=>db.activityLogs.map(a=>({User:a.userName,Action:a.action,Entity:a.entity,Date:a.createdAt.slice(0,10)}))
  };
  if(!reports[name]) return res.status(404).json({error:'Report not found'});
  let rows=reports[name]();
  const {from,to,q}=req.query;
  if(from) rows=rows.filter(r=>!r.Date||r.Date>=from); if(to) rows=rows.filter(r=>!r.Date||r.Date<=to);
  if(q) rows=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(String(q).toLowerCase()));
  res.json({ name, rows, total:rows.length, generatedAt:new Date().toISOString() });
});
router.get('/backup/export',auth,requireRoles('admin'),(req,res)=>{ const db=getDb();
  const record={ id:nid('bak'), businessId:'biz-1', type:'manual', status:'completed', sizeKb:Math.round(JSON.stringify(db).length/1024), createdAt:new Date().toISOString(), verified:true };
  db.backupRecords.unshift(record); audit(db,req.user,'Exported backup','backup');
  res.json({ record, exportedAt:record.createdAt, collections:Object.fromEntries(COLLECTIONS.map(c=>[c,db[c]?.length||0])) }); });
router.post('/backup/restore',auth,requireRoles('admin'),(req,res)=>{ if(req.body?.confirm!=='RESTORE') return res.status(400).json({error:'Type RESTORE to confirm. Restore is guarded and never runs automatically.'});
  audit(getDb(),req.user,'Restore confirmed (no destructive overwrite without verified backup file)','backup');
  res.json({ ok:true, message:'Restore request recorded. Upload a verified backup file to complete recovery.' }); });
router.post('/portal/supplier/confirm',auth,(req,res)=>{ const db=getDb();
  if(req.user.role!=='supplier') return res.status(403).json({error:'Supplier portal access only'});
  const po=db.purchaseOrders.find(p=>p.id===req.body?.purchaseOrderId&&p.supplierId===req.user.supplierId);
  if(!po) return res.status(404).json({error:'Purchase order not found for your account'});
  po.supplierConfirmed=true; po.status=po.status==='pending'?'confirmed':po.status;
  notify(db,'purchase',`Supplier confirmed ${po.number}`,`${po.supplierName} confirmed the purchase order.`);
  res.json({ purchaseOrder:po }); });
router.get('/search',auth,staff,(req,res)=>{ const db=getDb(); const q=String(req.query.q||'').toLowerCase(); if(!q) return res.json({results:[]});
  const results=[
    ...db.products.filter(p=>(p.name+p.sku+p.barcode).toLowerCase().includes(q)).slice(0,6).map(p=>({type:'Product',id:p.id,label:p.name,sub:p.sku,page:'products'})),
    ...db.customers.filter(c=>c.name.toLowerCase().includes(q)).slice(0,4).map(c=>({type:'Customer',id:c.id,label:c.name,sub:c.city,page:'customers'})),
    ...db.suppliers.filter(s=>s.name.toLowerCase().includes(q)).slice(0,4).map(s=>({type:'Supplier',id:s.id,label:s.name,sub:s.city,page:'suppliers'})),
    ...db.salesInvoices.filter(i=>i.number.toLowerCase().includes(q)).slice(0,4).map(i=>({type:'Invoice',id:i.id,label:i.number,sub:i.customerName,page:'documents'})),
    ...db.purchaseOrders.filter(p=>p.number.toLowerCase().includes(q)).slice(0,4).map(p=>({type:'Purchase Order',id:p.id,label:p.number,sub:p.supplierName,page:'purchases'}))
  ]; res.json({results}); });

export default router;
