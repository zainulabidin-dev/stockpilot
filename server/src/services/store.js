import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { GROUPS } from './catalog-source.js';

export const slugify = s => String(s).toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const round2 = n => Math.round((Number(n)+Number.EPSILON)*100)/100;
let seq = 5000;
export const nid = p => `${p}-${++seq}`;
// Deterministic PRNG so the seeded business environment is stable between boots.
let seedState = 987654321;
export const rnd = () => { seedState = (seedState*1103515245 + 12345) % 2147483648; return seedState/2147483648; };
export const ri = (min,max) => min + Math.floor(rnd()*(max-min+1));
export const pick = arr => arr[Math.floor(rnd()*arr.length)];
const DAY = 86400000;
export const daysAgo = d => new Date(Date.now()-d*DAY).toISOString();
export const daysAhead = d => new Date(Date.now()+d*DAY).toISOString();
export const pexelsUrl = id => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`;

export const COLLECTIONS = ['users','roles','permissions','sessions','loginHistory','businesses','branches','products','categories','brands','productVariants','suppliers','customers','warehouses','warehouseLocations','stockBalances','stockMovements','stockReservations','stockAdjustments','stockTransfers','purchaseOrders','purchaseItems','purchaseInvoices','salesOrders','salesItems','salesInvoices','payments','paymentMethods','expenses','accounts','journalEntries','journalLines','returns','documents','documentTemplates','notifications','tasks','calendarEvents','auditLogs','activityLogs','integrations','businessSettings','backupRecords','cashRegisters','bankAccounts','coupons','posShifts','stockAudits','quotations','savedReports','mediaAssets','contentSources'];

const CATEGORY_MAP = {
  'Men & Boys':"Men's Apparel", 'Ladies & Girls':"Women's Apparel", 'Baby Boy':'Baby & Kids', 'Baby Girl':'Baby & Kids',
  'Electronics':'Electronics', 'Home & Living':'Home & Living', 'Sports & Fitness':'Sports & Fitness',
  'Beauty & Personal Care':'Beauty & Personal Care', 'Accessories':'Bags & Accessories', 'Travel':'Travel & Luggage'
};
const TAKE = { 'Men & Boys':14,'Ladies & Girls':16,'Baby Boy':8,'Baby Girl':8,'Electronics':16,'Home & Living':14,'Sports & Fitness':8,'Beauty & Personal Care':12,'Accessories':12,'Travel':8 };
const CATEGORIES = ["Men's Apparel","Women's Apparel",'Baby & Kids','Toys & Games','Electronics','Home & Living','Furniture','Lighting & Electrical','Sports & Fitness','Beauty & Personal Care','Watches & Jewellery','Bags & Accessories','Travel & Luggage','Kitchen & Dining','Health & Grooming','Office & Stationery','Automotive','Grocery & Pantry'];
const BRANDS = ['NorthPeak','UrbanThread','Velvetine','Kidora','PlayNest','VoltEdge','SoundWave','HomeCraft','Lumina','FitPro','GlowLab','PureSkin','TimeCraft','CarryOn','TravelMate','KitchenPro','AromaPure','DenimCo','SilkRoute','ActiveLife','SmartGear','CasaLiving','BabySoft','ToyWorld','SportZone','BeautyNest','LeatherWorks','VisionPlus','FreshMart','AutoCare'];
const CITIES = ['Lahore','Karachi','Islamabad','Faisalabad','Rawalpindi','Multan','Peshawar','Gujranwala','Sialkot','Hyderabad'];
const SUPPLIER_NAMES = ['Al-Noor Traders','Punjab Wholesale Co','Karachi Distribution Ltd','City Supply Network','Prime Goods Pakistan','Metro Wholesale','Star Trading Company','National Suppliers','United Merchants','FreshLine Distributors','TechSource Pakistan','HomeStyle Wholesale','FashionHub Suppliers','BabyCare Distributors','SportLine Wholesale','BeautyWorld Traders','TravelGear Supply','KitchenMart Wholesale','ElectroHub Distributors','Garment Source Ltd','KidsZone Supply','WatchWorld Traders','BagHouse Wholesale','Glow Distributors','ActiveGear Supply'];
const CUSTOMER_NAMES = ['Ahmed Raza','Fatima Noor','Bilal Hussain','Ayesha Khan','Usman Tariq','Maryam Aslam','Hassan Ali','Zainab Fatima','Ali Hamza','Hira Shahid','Omar Farooq','Iqra Bibi','Hamza Sheikh','Noor Jahan','Saad Ahmed','Mahnoor Tariq','Imran Khalid','Sana Iqbal','Arslan Mehmood','Kiran Asif','Shahid Nawaz','Amna Tariq','Faisal Iqbal','Rabia Khan','Tahir Mehmood','Nadia Aslam','Waqas Ahmed','Saba Noor','Adnan Raza','Mehwish Ali','Junaid Akhtar','Farah Naz','Kamran Shah','Anum Fatima','Rizwan Ali','Shazia Bibi','Noman Tariq','Hina Asif','Asad Mehmood','Zara Khan','Yasir Arafat','Maria Aslam','Danish Ali','Areeba Noor','Shahzaib Raza','Momina Tariq','Talha Hussain','Eman Fatima','Basit Ali','Laiba Noor','Huzaifa Ahmed','Aiman Khan','Moiz Tariq','Maham Asif','Rayyan Ali','Inaya Noor'];
const BUSINESS_CUSTOMERS = ['StyleHub Retail','City Mart','Fashion Point','Electro City','Home Decor Studio','Kids Corner','Sports Arena Store','Beauty Lounge','Travel World','Gadget Zone'];

function subCategoryFor(group, sub, name){
  if(/Toys|Dolls/.test(sub)) return 'Toys & Games';
  if(/Furniture/.test(sub)) return 'Furniture';
  if(/Lighting/.test(sub)) return 'Lighting & Electrical';
  if(/Kitchen/.test(sub)) return 'Kitchen & Dining';
  if(/Watches|Jewellery/.test(sub)) return 'Watches & Jewellery';
  if(/Keyboards|Tablet|Computer/.test(sub+name)) return 'Office & Stationery';
  if(/Personal care|Haircare/.test(sub)) return 'Health & Grooming';
  return CATEGORY_MAP[group];
}

function seed(){
  seedState = 987654321; seq = 5000;
  const db = {}; for(const c of COLLECTIONS) db[c] = [];
  const now = new Date().toISOString();

  db.businesses = [
    { id:'biz-1', name:'StockPilot Trading Co', legalName:'StockPilot Trading Company (Pvt) Ltd', email:'hello@stockpilot.pk', phone:'+92 42 3577 0100', address:'14-B Main Boulevard, Gulberg III', city:'Lahore', country:'Pakistan', currency:'PKR', taxNumber:'35202-1234567-8', registrationNumber:'REG-2024-8841', website:'https://stockpilot.pk', logoText:'SP', brandColor:'#14243A', accentColor:'#16A085', financialYearStart:'07-01', timezone:'Asia/Karachi', status:'active', createdAt:daysAgo(420) },
    { id:'biz-2', name:'North Retail Group', legalName:'North Retail Group', email:'ops@northretail.pk', phone:'+92 51 280 4400', address:'Blue Area', city:'Islamabad', country:'Pakistan', currency:'PKR', taxNumber:'61101-7654321-2', registrationNumber:'REG-2023-1190', website:'', logoText:'NR', brandColor:'#14243A', accentColor:'#16A085', financialYearStart:'07-01', timezone:'Asia/Karachi', status:'active', createdAt:daysAgo(300) }
  ];
  db.branches = [
    { id:'branch-1', businessId:'biz-1', name:'Lahore Head Office', code:'LHR-HO', city:'Lahore', address:'14-B Main Boulevard, Gulberg III', manager:'Ayesha Khan', phone:'+92 42 3577 0100', status:'active' },
    { id:'branch-2', businessId:'biz-1', name:'Karachi Branch', code:'KHI-01', city:'Karachi', address:'Shahrah-e-Faisal', manager:'Bilal Hussain', phone:'+92 21 3455 2200', status:'active' },
    { id:'branch-3', businessId:'biz-1', name:'Islamabad Branch', code:'ISB-01', city:'Islamabad', address:'Blue Area', manager:'Fatima Noor', phone:'+92 51 280 4400', status:'active' },
    { id:'branch-4', businessId:'biz-2', name:'Rawalpindi Store', code:'RWP-01', city:'Rawalpindi', address:'Murree Road', manager:'Usman Tariq', phone:'+92 51 555 0180', status:'active' }
  ];
  db.warehouses = [
    { id:'wh-1', businessId:'biz-1', branchId:'branch-1', name:'Lahore Central Warehouse', code:'WH-LHR', city:'Lahore', address:'Sundar Industrial Estate', manager:'Hassan Ali', capacity:50000, status:'active' },
    { id:'wh-2', businessId:'biz-1', branchId:'branch-2', name:'Karachi Distribution Centre', code:'WH-KHI', city:'Karachi', address:'Korangi Industrial Area', manager:'Ali Hamza', capacity:42000, status:'active' },
    { id:'wh-3', businessId:'biz-1', branchId:'branch-3', name:'Islamabad Fulfilment Store', code:'WH-ISB', city:'Islamabad', address:'I-9 Industrial Area', manager:'Maryam Aslam', capacity:18000, status:'active' },
    { id:'wh-4', businessId:'biz-1', branchId:'branch-1', name:'Faisalabad Overflow Store', code:'WH-FSD', city:'Faisalabad', address:'Millat Road', manager:'Omar Farooq', capacity:12000, status:'active' }
  ];
  for(const wh of db.warehouses) for(let r=1;r<=4;r++) for(let s=1;s<=3;s++)
    db.warehouseLocations.push({ id:nid('loc'), warehouseId:wh.id, rack:`R${r}`, shelf:`S${s}`, bin:`B${ri(1,24)}`, code:`${wh.code}-R${r}S${s}`, capacity:ri(400,1200) });

  db.roles = ['super_admin','admin','manager','warehouse','sales','accountant','customer','supplier'].map(r=>({ id:nid('role'), name:r, label:r.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()) }));
  db.permissions = [
    { role:'super_admin', pages:['*'], actions:['*'] },
    { role:'admin', pages:['*'], actions:['read','write','approve','delete'] },
    { role:'manager', pages:['dashboard','inventory','purchasing','sales','finance','documents','reports','operations'], actions:['read','write','approve'] },
    { role:'warehouse', pages:['dashboard','inventory','operations'], actions:['read','write'] },
    { role:'sales', pages:['dashboard','sales','inventory','documents'], actions:['read','write'] },
    { role:'accountant', pages:['dashboard','finance','reports','documents'], actions:['read','write','approve'] },
    { role:'customer', pages:['portal-customer'], actions:['read-own'] },
    { role:'supplier', pages:['portal-supplier'], actions:['read-own','write-own'] }
  ];
  const pw = bcrypt.hashSync('Stock@1234', 10);
  const mkUser = (name,email,role,extra={}) => ({ id:nid('user'), businessId:'biz-1', branchId:'branch-1', name, email, phone:'+92 3'+ri(0,4)+ri(0,9)+' '+ri(1000000,9999999), passwordHash:pw, role, status:'active', mfaEnabled:false, mfaSecret:null, rememberMe:false, notificationPrefs:{email:true,sms:false,whatsapp:false,inApp:true}, dashboardLayout:null, sidebarFavorites:[], recentPages:[], createdAt:daysAgo(ri(60,400)), lastLoginAt:daysAgo(ri(0,3)), ...extra });
  db.users = [
    mkUser('Zain Ul Abidin','admin@stockpilot.pk','super_admin'),
    mkUser('Ayesha Khan','manager@stockpilot.pk','manager'),
    mkUser('Hassan Ali','warehouse@stockpilot.pk','warehouse'),
    mkUser('Fatima Noor','sales@stockpilot.pk','sales'),
    mkUser('Bilal Hussain','accounts@stockpilot.pk','accountant'),
    mkUser('Maryam Aslam','ops@stockpilot.pk','admin')
  ];

  db.categories = CATEGORIES.map((name,i)=>({ id:nid('cat'), businessId:'biz-1', name, slug:slugify(name), parentId:null, order:i+1, active:true, description:`${name} inventory, purchasing and sales managed in StockPilot.`, attributes:['Brand','Colour','Size','Material'] }));
  db.brands = BRANDS.map(name=>({ id:nid('brand'), businessId:'biz-1', name, slug:slugify(name), country:'Pakistan', active:true }));
  const catByName = Object.fromEntries(db.categories.map(c=>[c.name,c]));

  // Suppliers & customers
  db.suppliers = SUPPLIER_NAMES.map((name,i)=>({ id:nid('sup'), businessId:'biz-1', name, contactPerson:pick(CUSTOMER_NAMES), email:`orders@${slugify(name)}.pk`, phone:'+92 3'+ri(0,4)+ri(0,9)+' '+ri(1000000,9999999), city:CITIES[i%CITIES.length], address:`${ri(2,90)} Industrial Road`, creditLimit:ri(5,40)*100000, paymentTerms:pick(['Net 15','Net 30','Net 45','Advance']), leadTimeDays:ri(3,14), rating:round2(3.6+rnd()*1.4), status:'active', createdAt:daysAgo(ri(90,400)) }));
  db.customers = [
    ...BUSINESS_CUSTOMERS.map((name,i)=>({ id:nid('cus'), businessId:'biz-1', name, type:'Business', group:'Wholesale', contactPerson:pick(CUSTOMER_NAMES), email:`buying@${slugify(name)}.pk`, phone:'+92 3'+ri(0,4)+ri(0,9)+' '+ri(1000000,9999999), city:CITIES[i%CITIES.length], address:`${ri(2,80)} Main Market`, creditLimit:ri(3,25)*100000, loyaltyPoints:ri(200,9000), discountPercent:pick([0,2,5,7,10]), status:'active', createdAt:daysAgo(ri(60,400)) })),
    ...CUSTOMER_NAMES.map((name,i)=>({ id:nid('cus'), businessId:'biz-1', name, type:'Individual', group:pick(['Retail','Retail','Retail','VIP','Online']), contactPerson:name, email:`${slugify(name)}@mail.pk`, phone:'+92 3'+ri(0,4)+ri(0,9)+' '+ri(1000000,9999999), city:CITIES[i%CITIES.length], address:`House ${ri(1,120)}, Street ${ri(1,30)}`, creditLimit:pick([0,50000,100000,200000]), loyaltyPoints:ri(0,6000), discountPercent:pick([0,0,2,5]), status:'active', createdAt:daysAgo(ri(20,380)) }))
  ];
  // Portal users linked to first customer / supplier
  db.users.push(mkUser(db.customers[0].contactPerson,'customer@stockpilot.pk','customer',{ customerId:db.customers[0].id }));
  db.users.push(mkUser(db.suppliers[0].contactPerson,'supplier@stockpilot.pk','supplier',{ supplierId:db.suppliers[0].id }));

  // Products from curated, category-exact photography
  let pIdx = 0;
  for(const [group, items] of Object.entries(GROUPS)){
    for(const tuple of items.slice(0, TAKE[group]||0)){
      const [name, sub, imgId, priceStr, kind] = tuple.split('|');
      pIdx++;
      const sell = Number(priceStr);
      const cost = round2(sell * (0.52 + rnd()*0.2));
      const catName = subCategoryFor(group, sub, name);
      const brand = db.brands[(pIdx*7) % db.brands.length];
      const supplier = db.suppliers[(pIdx*3) % db.suppliers.length];
      const sku = `SP-${String(pIdx).padStart(4,'0')}`;
      const product = { id:nid('prod'), businessId:'biz-1', name, slug:slugify(name)+'-'+pIdx, sku, barcode:`896${String(100000000+pIdx*137).slice(0,9)}`,
        categoryId:catByName[catName].id, category:catName, subcategory:sub, brandId:brand.id, brand:brand.name, supplierId:supplier.id,
        description:`${name} from ${brand.name}. Stocked for retail and wholesale orders with warehouse-level availability, batch tracking and reorder planning in StockPilot.`,
        purchasePrice:cost, sellingPrice:sell, taxPercent:pick([0,5,10,18]), minStock:ri(8,40), maxStock:ri(200,900),
        unit:pick(['Piece','Piece','Piece','Pack','Set']), expiryDate: rnd()<0.35 ? daysAhead(ri(20,540)) : null,
        batchNumber:`B-${2026}-${String(ri(100,999))}`, lotNumber:`LOT-${ri(1000,9999)}`, warrantyMonths:pick([0,6,12,12,24]),
        status:'active', image:pexelsUrl(imgId), remoteImage:pexelsUrl(imgId), gallery:[pexelsUrl(imgId)],
        attributes:{ Kind:kind, Subcategory:sub }, createdAt:daysAgo(ri(120,400)), updatedAt:daysAgo(ri(0,30)) };
      db.products.push(product);
      db.mediaAssets.push({ id:nid('media'), productId:product.id, sourceName:'Pexels', sourceUrl:`https://www.pexels.com/photo/${imgId}/`, remoteUrl:pexelsUrl(imgId), localPath:`/images/${imgId}.jpg`, creatorName:'Pexels contributor', licenseType:'Pexels License', permissionStatus:'licensed', addedAt:product.createdAt, altText:name });
      db.contentSources.push({ id:nid('src'), productId:product.id, sourceType:'licensed_stock', sourceName:'Pexels', sourceUrl:`https://www.pexels.com/photo/${imgId}/`, licenseType:'Pexels License', permissionStatus:'licensed', contentStatus:'catalogued', verifiedAt:null });
      const variantCount = kind==='clothing'||kind==='dress' ? 3 : (rnd()<0.4?2:1);
      const sizes = kind==='clothing'||kind==='dress' ? ['S','M','L'] : kind==='baby' ? ['0-3 months','6-9 months'] : ['Standard','Standard'];
      for(let v=0;v<variantCount;v++){
        db.productVariants.push({ id:nid('var'), productId:product.id, name:`${sizes[v]||'Standard'}`, size:sizes[v]||'Standard', colour:pick(['As shown','Charcoal','Ivory','Navy']), sku:`${sku}-${v+1}`, barcode:`${product.barcode}${v+1}`, purchasePrice:cost, sellingPrice:sell, status:'active' });
      }
    }
  }

  return { db, now };
}

function seedOperations(db){
  const admin = db.users[0];
  // Chart of accounts
  const accDefs = [['1000','Cash in Hand','Asset'],['1010','Bank — Meezan','Asset'],['1020','Bank — HBL','Asset'],['1100','Accounts Receivable','Asset'],['1200','Inventory','Asset'],['1300','Input Tax','Asset'],['2000','Accounts Payable','Liability'],['2100','Output Tax Payable','Liability'],['3000','Owner Equity','Equity'],['3100','Retained Earnings','Equity'],['4000','Sales Revenue','Income'],['4100','Other Income','Income'],['5000','Cost of Goods Sold','Expense'],['5100','Rent Expense','Expense'],['5200','Salaries Expense','Expense'],['5300','Utilities Expense','Expense'],['5400','Transport Expense','Expense'],['5500','Maintenance Expense','Expense'],['5600','Marketing Expense','Expense'],['5700','General Expense','Expense']];
  db.accounts = accDefs.map(([code,name,type])=>({ id:nid('acc'), businessId:'biz-1', code, name, type, openingBalance: code==='3000'?25000000: code==='1010'?4200000: code==='1000'?650000:0, status:'active' }));
  const acc = code => db.accounts.find(a=>a.code===code);
  db.cashRegisters = [
    { id:nid('reg'), businessId:'biz-1', branchId:'branch-1', name:'Main Cash Register', accountCode:'1000', openingBalance:650000, status:'open' },
    { id:nid('reg'), businessId:'biz-1', branchId:'branch-2', name:'Karachi Cash Register', accountCode:'1000', openingBalance:280000, status:'open' }
  ];
  db.bankAccounts = [
    { id:nid('bank'), businessId:'biz-1', bank:'Meezan Bank', accountTitle:'StockPilot Trading Company', accountNumber:'PK36 MEZN 0001 2345 6789 01', accountCode:'1010', openingBalance:4200000, status:'active' },
    { id:nid('bank'), businessId:'biz-1', bank:'HBL', accountTitle:'StockPilot Trading Company', accountNumber:'PK74 HABB 0002 3456 7890 12', accountCode:'1020', openingBalance:1850000, status:'active' }
  ];
  db.paymentMethods = ['Cash','Bank Transfer','Debit / Credit Card','JazzCash','Easypaisa','Raast','Cheque'].map(name=>({ id:nid('pm'), businessId:'biz-1', name, type:name==='Cash'?'cash':/Jazz|Easypaisa|Raast/.test(name)?'mobile_wallet':'bank', recording:'manual', active:true }));
  db.coupons = [
    { id:nid('cpn'), code:'TRADE5', type:'percent', value:5, minOrder:50000, active:true, expiresAt:daysAhead(90), usageLimit:200, usedCount:0 },
    { id:nid('cpn'), code:'BULK10', type:'percent', value:10, minOrder:200000, active:true, expiresAt:daysAhead(60), usageLimit:100, usedCount:0 }
  ];

  let jeSeq = 0;
  const journal = (date, memo, lines, refType, refId) => {
    const totalDr = round2(lines.reduce((s,l)=>s+(l.debit||0),0)), totalCr = round2(lines.reduce((s,l)=>s+(l.credit||0),0));
    const je = { id:nid('je'), businessId:'biz-1', number:`JE-${String(++jeSeq).padStart(5,'0')}`, date, memo, refType, refId, status:'posted', totalDebit:totalDr, totalCredit:totalCr, createdBy:admin.id, createdAt:date };
    db.journalEntries.push(je);
    for(const l of lines) db.journalLines.push({ id:nid('jl'), journalId:je.id, accountId:acc(l.code).id, accountCode:l.code, accountName:acc(l.code).name, debit:round2(l.debit||0), credit:round2(l.credit||0), date });
    return je;
  };
  journal(daysAgo(400),'Opening equity and bank balances',[{code:'1010',debit:4200000},{code:'1020',debit:1850000},{code:'1000',debit:650000},{code:'3000',credit:6700000}],'opening','biz-1');

  // Stock balances: opening stock per product in 1-3 warehouses
  const balKey = (pid,wid)=>`${pid}|${wid}`;
  const balances = new Map();
  const getBal = (pid,wid) => { const k=balKey(pid,wid); if(!balances.has(k)){ const b={ id:nid('bal'), businessId:'biz-1', productId:pid, warehouseId:wid, quantity:0, reserved:0, locationCode:pick(db.warehouseLocations.filter(l=>l.warehouseId===wid)).code, updatedAt:daysAgo(180) }; balances.set(k,b); db.stockBalances.push(b);} return balances.get(k); };
  const movement = (date, product, warehouseId, type, qty, refType, refId, note='') => {
    const b = getBal(product.id, warehouseId); b.quantity = round2(b.quantity + qty); b.updatedAt = date;
    db.stockMovements.push({ id:nid('mov'), businessId:'biz-1', productId:product.id, productName:product.name, sku:product.sku, warehouseId, type, quantity:qty, balanceAfter:b.quantity, unitCost:product.purchasePrice, value:round2(Math.abs(qty)*product.purchasePrice), refType, refId, note, userId:admin.id, createdAt:date });
    return b;
  };
  for(const p of db.products){
    const whs = [db.warehouses[0], ...(rnd()<0.6?[db.warehouses[1]]:[]), ...(rnd()<0.3?[db.warehouses[2]]:[])];
    const openQty = p.sellingPrice>20000?ri(4,18):p.sellingPrice>5000?ri(15,70):ri(50,240);
    for(const wh of whs) movement(daysAgo(180), p, wh.id, 'opening', openQty, 'opening', 'biz-1', 'Opening inventory count');
  }
  const stockOf = pid => db.stockBalances.filter(b=>b.productId===pid).reduce((s,b)=>s+b.quantity-b.reserved,0);

  let poSeq=0, soSeq=0, sinvSeq=0, pinvSeq=0, paySeq=0, docSeq=0;
  const nextDoc = (type,prefix,date,refId,party,total,status='issued') => {
    const doc = { id:nid('doc'), businessId:'biz-1', type, number:`${prefix}-${String(++docSeq).padStart(5,'0')}`, date, refId, party, total:round2(total), status, templateId:'tpl-1', printCount:0, version:1, createdBy:admin.id, createdAt:date };
    db.documents.push(doc); return doc;
  };

  // Chronological simulation over ~175 days: purchases, sales, payments, expenses
  const expenseCats = [['Rent','5100',180000],['Salaries','5200',420000],['Electricity','5300',65000],['Transportation','5400',48000],['Maintenance','5500',35000],['Marketing','5600',55000],['General','5700',28000]];
  for(let day=175; day>=0; day--){
    const date = daysAgo(day);
    // Purchase orders ~ every 3 days
    if(day % 3 === 0){
      const supplier = pick(db.suppliers); const wh = pick(db.warehouses.slice(0,3));
      const lineCount = ri(2,5); const items=[]; let subtotal=0;
      for(let i=0;i<lineCount;i++){ const p=pick(db.products); const qty=p.sellingPrice>20000?ri(2,8):p.sellingPrice>5000?ri(6,30):ri(20,110); const line={ id:nid('poi'), productId:p.id, productName:p.name, sku:p.sku, quantity:qty, receivedQty:0, unitCost:p.purchasePrice, total:round2(qty*p.purchasePrice) }; items.push(line); subtotal+=line.total; }
      const tax = round2(subtotal*0.05); const total = round2(subtotal+tax);
      const receivedRatio = day<4 ? pick([0,0.5,1]) : 1;
      const po = { id:nid('po'), businessId:'biz-1', number:`PO-${String(++poSeq).padStart(5,'0')}`, supplierId:supplier.id, supplierName:supplier.name, warehouseId:wh.id, branchId:wh.branchId, status: receivedRatio===1?'received':receivedRatio>0?'partially_received':'pending', orderDate:date, expectedDate:new Date(new Date(date).getTime()+supplier.leadTimeDays*DAY).toISOString(), subtotal:round2(subtotal), tax, total, paidAmount:0, items, createdBy:admin.id, createdAt:date };
      db.purchaseOrders.push(po); db.purchaseItems.push(...items.map(i=>({...i,purchaseOrderId:po.id})));
      if(receivedRatio>0){
        for(const line of items){ line.receivedQty = Math.floor(line.quantity*receivedRatio); const p=db.products.find(x=>x.id===line.productId); if(line.receivedQty>0) movement(date,p,wh.id,'purchase_in',line.receivedQty,'purchase_order',po.id,`Received against ${po.number}`); }
        const invTotal = round2(total*receivedRatio);
        const pinv = { id:nid('pinv'), businessId:'biz-1', number:`PINV-${String(++pinvSeq).padStart(5,'0')}`, purchaseOrderId:po.id, supplierId:supplier.id, supplierName:supplier.name, date, dueDate:new Date(new Date(date).getTime()+30*DAY).toISOString(), subtotal:round2(subtotal*receivedRatio), tax:round2(tax*receivedRatio), total:invTotal, paidAmount:0, status:'unpaid', createdAt:date };
        db.purchaseInvoices.push(pinv); po.purchaseInvoiceId = pinv.id;
        journal(date,`Purchase ${po.number} from ${supplier.name}`,[{code:'1200',debit:pinv.subtotal},{code:'1300',debit:pinv.tax},{code:'2000',credit:pinv.total}],'purchase_invoice',pinv.id);
        nextDoc('Purchase Order','PO-DOC',date,po.id,supplier.name,total);
        nextDoc('Goods Received Note','GRN',date,po.id,supplier.name,invTotal);
        // Pay most supplier invoices partially/fully after some days (recorded same cycle for history)
        if(day>10 && rnd()<0.85){
          const payAmt = round2(pinv.total * pick([1,1,0.6,0.5]));
          const pay = { id:nid('pay'), businessId:'biz-1', number:`PAY-${String(++paySeq).padStart(5,'0')}`, direction:'out', partyType:'supplier', partyId:supplier.id, partyName:supplier.name, method:pick(['Bank Transfer','Bank Transfer','Raast','Cheque']), amount:payAmt, date:new Date(new Date(date).getTime()+ri(3,9)*DAY).toISOString(), reference:`TRX-${ri(100000,999999)}`, allocations:[{invoiceId:pinv.id,amount:payAmt}], status:'completed', createdBy:admin.id, createdAt:date };
          db.payments.push(pay); pinv.paidAmount=round2(pinv.paidAmount+payAmt); pinv.status = pinv.paidAmount>=pinv.total?'paid':'partial'; po.paidAmount=pinv.paidAmount;
          journal(pay.date,`Payment to ${supplier.name} ${pay.number}`,[{code:'2000',debit:payAmt},{code:'1010',credit:payAmt}],'payment',pay.id);
          nextDoc('Payment Voucher','PV',pay.date,pay.id,supplier.name,payAmt);
        }
      }
    }
    // Sales orders most days
    const salesToday = day%7===0 ? ri(0,1) : ri(1,3);
    for(let s=0;s<salesToday;s++){
      const customer = pick(db.customers); let wh = pick(db.warehouses.slice(0,3));
      const lineCount = ri(1,4); const items=[]; let subtotal=0, cogs=0;
      for(let i=0;i<lineCount;i++){
        const candidates = db.products.filter(p=>stockOf(p.id)>10); if(!candidates.length) break;
        const p = pick(candidates); const maxQty = p.sellingPrice>20000?2:p.sellingPrice>5000?6:18;
        const balRows = db.stockBalances.filter(b=>b.productId===p.id&&b.quantity-b.reserved>2).sort((a,b)=>(b.quantity-b.reserved)-(a.quantity-a.reserved));
        if(!balRows.length) continue; wh = db.warehouses.find(w=>w.id===balRows[0].warehouseId)||wh;
        const qty = Math.min(ri(1,maxQty), Math.max(1,Math.floor((balRows[0].quantity-balRows[0].reserved)/2)));
        const line = { id:nid('soi'), productId:p.id, productName:p.name, sku:p.sku, quantity:qty, fulfilledQty:qty, unitPrice:p.sellingPrice, unitCost:p.purchasePrice, total:round2(qty*p.sellingPrice) };
        items.push(line); subtotal+=line.total; cogs+=qty*p.purchasePrice;
        movement(date,p,wh.id,'sale_out',-qty,'sales_order','pending',`Sale to ${customer.name}`);
      }
      if(!items.length) continue;
      const discount = round2(subtotal*(customer.discountPercent||0)/100);
      const tax = round2((subtotal-discount)*0.05); const total = round2(subtotal-discount+tax);
      const so = { id:nid('so'), businessId:'biz-1', number:`SO-${String(++soSeq).padStart(5,'0')}`, customerId:customer.id, customerName:customer.name, warehouseId:wh.id, branchId:wh.branchId, channel:pick(['Retail','Wholesale','POS','Online']), status: day<2?pick(['confirmed','processing','delivered']):'delivered', orderDate:date, subtotal:round2(subtotal), discount, tax, total, paidAmount:0, items, createdBy:admin.id, createdAt:date };
      db.salesOrders.push(so); db.salesItems.push(...items.map(i=>({...i,salesOrderId:so.id})));
      for(const m of db.stockMovements.filter(m=>m.refId==='pending'&&m.createdAt===date)) { m.refId=so.id; m.note=`Sale ${so.number} to ${customer.name}`; }
      const sinv = { id:nid('sinv'), businessId:'biz-1', number:`INV-${String(++sinvSeq).padStart(5,'0')}`, salesOrderId:so.id, customerId:customer.id, customerName:customer.name, date, dueDate:new Date(new Date(date).getTime()+15*DAY).toISOString(), subtotal:round2(subtotal), discount, tax, total, paidAmount:0, status:'unpaid', createdAt:date };
      db.salesInvoices.push(sinv); so.invoiceId=sinv.id;
      journal(date,`Sale ${so.number} to ${customer.name}`,[{code:'1100',debit:total},{code:'4000',credit:round2(subtotal-discount)},{code:'2100',credit:tax}],'sales_invoice',sinv.id);
      journal(date,`Cost of sale ${so.number}`,[{code:'5000',debit:round2(cogs)},{code:'1200',credit:round2(cogs)}],'sales_invoice',sinv.id);
      nextDoc('Sales Invoice','INV-DOC',date,sinv.id,customer.name,total);
      customer.loyaltyPoints += Math.floor(total/1000);
      if(day>3 && rnd()<0.88){
        const payAmt = round2(total*pick([1,1,1,0.7,0.5]));
        const method = pick(['Cash','Bank Transfer','JazzCash','Easypaisa','Raast','Debit / Credit Card']);
        const pay = { id:nid('pay'), businessId:'biz-1', number:`PAY-${String(++paySeq).padStart(5,'0')}`, direction:'in', partyType:'customer', partyId:customer.id, partyName:customer.name, method, amount:payAmt, date:new Date(new Date(date).getTime()+ri(0,6)*DAY).toISOString(), reference:`TRX-${ri(100000,999999)}`, allocations:[{invoiceId:sinv.id,amount:payAmt}], status:'completed', createdBy:admin.id, createdAt:date };
        db.payments.push(pay); sinv.paidAmount=round2(sinv.paidAmount+payAmt); sinv.status=sinv.paidAmount>=sinv.total?'paid':'partial'; so.paidAmount=sinv.paidAmount;
        journal(pay.date,`Receipt from ${customer.name} ${pay.number}`,[{code:method==='Cash'?'1000':'1010',debit:payAmt},{code:'1100',credit:payAmt}],'payment',pay.id);
        nextDoc('Payment Receipt','RCPT',pay.date,pay.id,customer.name,payAmt);
      }
    }
    // Monthly expenses
    if(day % 30 === 0){
      for(const [cat,code,base] of expenseCats){
        const amount = round2(base*(0.85+rnd()*0.4));
        const exp = { id:nid('exp'), businessId:'biz-1', branchId:'branch-1', category:cat, accountCode:code, amount, date, description:`${cat} for the month`, vendor:pick(['City Services','Utility Provider','Property Management','Staff Payroll','Logistics Partner']), status:'approved', recurring:['Rent','Salaries'].includes(cat), paidBy:pick(['Cash','Bank Transfer']), createdBy:admin.id, createdAt:date };
        db.expenses.push(exp);
        journal(date,`${cat} expense`,[{code,debit:amount},{code:exp.paidBy==='Cash'?'1000':'1010',credit:amount}],'expense',exp.id);
      }
    }
  }

  // Reservations, adjustments, transfers, returns (recent, auditable)
  for(let i=0;i<14;i++){ const p=pick(db.products); const b=pick(db.stockBalances.filter(x=>x.productId===p.id&&x.quantity>20)); if(!b) continue; const qty=ri(2,12); b.reserved+=qty;
    db.stockReservations.push({ id:nid('res'), businessId:'biz-1', productId:p.id, productName:p.name, warehouseId:b.warehouseId, quantity:qty, customerName:pick(db.customers).name, status:'active', expiresAt:daysAhead(ri(2,10)), createdAt:daysAgo(ri(0,5)) }); }
  for(let i=0;i<10;i++){ const p=pick(db.products); const balRow=pick(db.stockBalances.filter(b=>b.productId===p.id&&b.quantity>10)); if(!balRow) continue; const wh=db.warehouses.find(w=>w.id===balRow.warehouseId); const qty=pick([-3,-2,-1,2,4]); const reason=pick(['Cycle count correction','Damaged stock','Lost stock','Returned stock','Packaging damage']);
    movement(daysAgo(ri(1,40)),p,wh.id,'adjustment',qty,'adjustment','adj',reason);
    db.stockAdjustments.push({ id:nid('adj'), businessId:'biz-1', productId:p.id, productName:p.name, warehouseId:wh.id, quantity:qty, reason, status:'approved', createdBy:admin.id, createdAt:daysAgo(ri(1,40)) }); }
  for(let i=0;i<12;i++){ const p=pick(db.products); const srcRow=db.stockBalances.filter(b=>b.productId===p.id&&b.quantity-b.reserved>35).sort((a,b)=>b.quantity-a.quantity)[0]; if(!srcRow) continue; const from=db.warehouses.find(w=>w.id===srcRow.warehouseId), to=pick(db.warehouses.filter(w=>w.id!==from.id).slice(0,3)); const qty=ri(5,30); const date=daysAgo(ri(1,60));
    const tr={ id:nid('trf'), businessId:'biz-1', number:`TRF-${String(i+1).padStart(4,'0')}`, productId:p.id, productName:p.name, fromWarehouseId:from.id, toWarehouseId:to.id, quantity:qty, status:'completed', approvedBy:admin.id, createdBy:admin.id, createdAt:date };
    db.stockTransfers.push(tr); movement(date,p,from.id,'transfer_out',-qty,'transfer',tr.id,`Transfer ${tr.number}`); movement(date,p,to.id,'transfer_in',qty,'transfer',tr.id,`Transfer ${tr.number}`);
    nextDoc('Stock Transfer Note','STN',date,tr.id,`${from.name} to ${to.name}`,round2(qty*p.purchasePrice)); }
  for(let i=0;i<8;i++){ const so=pick(db.salesOrders); const item=so.items[0]; const qty=Math.min(item.quantity,ri(1,3)); const amount=round2(qty*item.unitPrice); const date=daysAgo(ri(1,45));
    const ret={ id:nid('ret'), businessId:'biz-1', number:`RET-${String(i+1).padStart(4,'0')}`, type:'sales', refId:so.id, refNumber:so.number, partyName:so.customerName, productId:item.productId, productName:item.productName, quantity:qty, amount, reason:pick(['Damaged on arrival','Wrong item','Customer changed mind','Quality issue']), status:pick(['approved','refunded','pending']), createdAt:date };
    db.returns.push(ret); const p=db.products.find(x=>x.id===item.productId); movement(date,p,so.warehouseId,'return_in',qty,'return',ret.id,`Return ${ret.number}`);
    nextDoc('Credit Note','CN',date,ret.id,so.customerName,amount); }
  for(let i=0;i<10;i++){ const c=pick(db.customers); const items=[1,2].map(()=>{const p=pick(db.products);const qty=ri(2,20);return{productId:p.id,productName:p.name,quantity:qty,unitPrice:p.sellingPrice,total:round2(qty*p.sellingPrice)};});
    const total=round2(items.reduce((s,x)=>s+x.total,0)*1.05);
    const q={ id:nid('quo'), businessId:'biz-1', number:`QT-${String(i+1).padStart(4,'0')}`, customerId:c.id, customerName:c.name, items, total, status:pick(['sent','accepted','expired','draft']), validUntil:daysAhead(ri(5,30)), createdAt:daysAgo(ri(1,30)) };
    db.quotations.push(q); nextDoc('Quotation','QT-DOC',q.createdAt,q.id,c.name,total); }

  // Templates, settings, integrations, notifications, tasks, calendar, audits, backups, activity
  db.documentTemplates = [{ id:'tpl-1', businessId:'biz-1', name:'StockPilot Standard', isDefault:true, brandColor:'#14243A', accentColor:'#16A085', font:'Geist', headerText:'StockPilot Trading Co', footerText:'Thank you for your business.', terms:'Payment due within the agreed credit period. Goods remain property of the seller until paid in full.', invoicePrefix:'INV', showTax:true, showQr:true, showSignature:true, paperSize:'A4', bankDetails:'Meezan Bank — PK36 MEZN 0001 2345 6789 01', paymentInstructions:'Please quote the invoice number with your payment.' }];
  db.businessSettings = [{ id:'settings-1', businessId:'biz-1', currency:'PKR', currencies:[{code:'PKR',rate:1},{code:'USD',rate:0.0036},{code:'AED',rate:0.0132}], taxPercent:5, taxInclusive:false, dateFormat:'DD MMM YYYY', language:'en', timezone:'Asia/Karachi', lowStockThreshold:20, invoicePrefix:'INV', numbering:{invoice:sinvSeq,purchaseOrder:poSeq,salesOrder:soSeq}, units:['Piece','Pack','Set','Box','Kg','Litre'], financialYear:'2026-27', businessHours:'09:00-18:00 PKT' }];
  db.integrations = ['WhatsApp Business API','Email Provider','SMS Gateway','Payment Gateway','Accounting Software','E-commerce Platform','Shipping API','Courier API','Barcode Printer','Thermal Printer','Cloud Storage','External Reporting'].map(name=>({ id:nid('int'), businessId:'biz-1', name, status:'not_configured', description:'Add provider credentials in Settings to connect.', lastCheckedAt:null }));
  const low = db.products.map(p=>({p,stock:stockOf(p.id)})).filter(x=>x.stock<=x.p.minStock).slice(0,12);
  for(const {p,stock} of low) db.notifications.push({ id:nid('ntf'), businessId:'biz-1', type:stock<=0?'out_of_stock':'low_stock', title:stock<=0?`Out of stock: ${p.name}`:`Low stock: ${p.name}`, message:`${p.sku} has ${stock} units available. Reorder point is ${p.minStock}.`, read:false, createdAt:daysAgo(ri(0,3)) });
  for(const inv of db.salesInvoices.filter(i=>i.status!=='paid'&&new Date(i.dueDate)<new Date()).slice(0,8))
    db.notifications.push({ id:nid('ntf'), businessId:'biz-1', type:'overdue_invoice', title:`Overdue invoice ${inv.number}`, message:`${inv.customerName} owes PKR ${Math.round(inv.total-inv.paidAmount).toLocaleString()} since ${inv.dueDate.slice(0,10)}.`, read:false, createdAt:daysAgo(ri(0,5)) });
  db.notifications.push({ id:nid('ntf'), businessId:'biz-1', type:'system', title:'Weekly inventory audit scheduled', message:'Cycle counting for Lahore Central Warehouse is scheduled this week.', read:false, createdAt:daysAgo(1) });
  const taskTitles=['Reorder low stock lines','Confirm Karachi deliveries','Follow up overdue receivables','Cycle count — Electronics aisle','Review supplier lead times','Prepare monthly P&L','Verify POS shift closing','Update product photos','Plan seasonal purchasing','Reconcile bank statements'];
  db.tasks = taskTitles.map((title,i)=>({ id:nid('task'), businessId:'biz-1', title, assignee:db.users[i%db.users.length].name, priority:pick(['High','Medium','Medium','Low']), status:pick(['open','in_progress','open','done']), dueDate:daysAhead(ri(-2,14)), createdAt:daysAgo(ri(1,10)) }));
  db.calendarEvents = [
    ...db.purchaseOrders.filter(p=>p.status!=='received').slice(0,6).map(p=>({ id:nid('cal'), businessId:'biz-1', title:`Delivery expected ${p.number}`, type:'purchase_delivery', date:p.expectedDate, refId:p.id })),
    ...db.salesInvoices.filter(i=>i.status!=='paid').slice(0,6).map(i=>({ id:nid('cal'), businessId:'biz-1', title:`Payment due ${i.number}`, type:'payment_due', date:i.dueDate, refId:i.id })),
    { id:nid('cal'), businessId:'biz-1', title:'Stock audit — Lahore Central', type:'stock_audit', date:daysAhead(3), refId:null },
    { id:nid('cal'), businessId:'biz-1', title:'Supplier meeting — Al-Noor Traders', type:'meeting', date:daysAhead(5), refId:null }
  ];
  db.stockAudits = db.warehouses.slice(0,3).map((wh,i)=>({ id:nid('audit'), businessId:'biz-1', warehouseId:wh.id, warehouseName:wh.name, type:i===0?'Cycle count':'Full audit', status:pick(['scheduled','in_progress','completed']), scheduledDate:daysAhead(ri(1,14)), countedItems:ri(20,90), varianceItems:ri(0,6), createdAt:daysAgo(ri(1,20)) }));
  db.backupRecords = [1,2,3].map(i=>({ id:nid('bak'), businessId:'biz-1', type:i===1?'manual':'scheduled', status:'completed', sizeKb:ri(800,2400), createdAt:daysAgo(i*7), verified:true }));
  db.posShifts = [{ id:nid('shift'), businessId:'biz-1', branchId:'branch-1', cashier:'Fatima Noor', status:'open', openedAt:daysAgo(0), openingCash:50000, closingCash:null, salesTotal:0 }];
  for(let i=0;i<24;i++){ const u=pick(db.users.slice(0,6)); db.activityLogs.push({ id:nid('act'), businessId:'biz-1', userId:u.id, userName:u.name, action:pick(['Created sales invoice','Received purchase order','Adjusted stock','Recorded payment','Updated product','Completed stock transfer','Approved expense','Printed document']), entity:pick(['Sales','Purchasing','Inventory','Finance','Products','Documents']), createdAt:daysAgo(ri(0,14)) }); }
  db.auditLogs = db.activityLogs.slice(0,12).map(a=>({ id:nid('aud'), businessId:'biz-1', userId:a.userId, userName:a.userName, action:a.action, entity:a.entity, previousValue:null, newValue:null, createdAt:a.createdAt }));
  db.loginHistory = db.users.slice(0,6).flatMap(u=>[1,2].map(i=>({ id:nid('login'), userId:u.id, userName:u.name, device:pick(['Chrome on Windows','Chrome on Android','Edge on Windows']), ip:`39.${ri(10,90)}.${ri(10,90)}.${ri(10,90)}`, success:true, createdAt:daysAgo(ri(0,6)) })));
  return db;
}

let db;
export function getDb(){ if(!db){ const s=seed(); db=seedOperations(s.db); } return db; }
export { db };
export async function initDb(){
  getDb();
  if(process.env.MONGODB_URI){
    try{ await mongoose.connect(process.env.MONGODB_URI); console.log('MongoDB connected'); }
    catch(e){ console.error('MongoDB connection failed, continuing with seeded store:', e.message); }
  }
  return db;
}
export function stockOfProduct(productId){ return getDb().stockBalances.filter(b=>b.productId===productId).reduce((s,b)=>s+b.quantity-b.reserved,0); }
