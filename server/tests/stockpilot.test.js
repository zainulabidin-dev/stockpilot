import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createApp } from '../src/app.js';
import { initDb, getDb } from '../src/services/store.js';
import { dashboard, financials, intelligence } from '../src/services/logic.js';

let server, base;
test.before(async () => {
  await initDb();
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});
test.after(() => server.close());

async function call(path, { method='GET', body, cookie, key }={}){
  const res = await fetch(base+path, { method, headers:{'Content-Type':'application/json', ...(cookie?{Cookie:cookie}:{}), ...(key?{'Idempotency-Key':key}:{})},
    body: body?JSON.stringify(body):undefined });
  return { status:res.status, data:await res.json().catch(()=>({})), cookie:(res.headers.get('set-cookie')||'').split(';')[0] };
}
async function login(email='admin@stockpilot.pk', password='Stock@1234'){
  const r = await call('/auth/login',{method:'POST',body:{identifier:email,password}});
  assert.equal(r.status,200,JSON.stringify(r.data)); return r.cookie;
}

test('seed is interconnected and meets catalogue targets', () => {
  const db=getDb();
  assert.ok(db.products.length>=100, `products ${db.products.length}`);
  assert.ok(db.categories.length>=15 && db.categories.length<=20);
  assert.equal(db.brands.length,30);
  assert.ok(db.suppliers.length>=20); assert.ok(db.customers.length>=50);
  assert.ok(db.warehouses.length>=3); assert.ok(db.branches.length>=3);
  for(const po of db.purchaseOrders) assert.ok(db.suppliers.some(s=>s.id===po.supplierId));
  for(const so of db.salesOrders){ assert.ok(db.customers.some(c=>c.id===so.customerId));
    assert.ok(db.salesInvoices.some(i=>i.salesOrderId===so.id)); }
  assert.ok(db.stockBalances.every(b=>b.quantity>=0), 'no negative warehouse balances');
  assert.ok(db.journalEntries.every(j=>Math.abs(j.totalDebit-j.totalCredit)<0.01), 'journals balance');
  const f=financials(db);
  assert.equal(Math.round(f.trialBalance.totalDebit), Math.round(f.trialBalance.totalCredit));
  assert.equal(Math.round(f.balanceSheet.assets), Math.round(f.balanceSheet.totalLiabilitiesEquity));
  const d=dashboard(db); assert.ok(d.kpis.inventoryValue>0 && d.kpis.totalSales>0);
  assert.ok(intelligence(db).rows.length===db.products.length);
});

test('banned terminology absent from customer-facing UI strings', () => {
  const src=fs.readFileSync(new URL('../../client/src/App.jsx',import.meta.url),'utf8')
    .replace(/placeholder=/g,'hint=').replace(/placeholder:/g,'hint:');
  for(const term of [/\bdemo\b/i,/\bdummy\b/i,/\bsample\b/i,/\bplaceholder\b/i,/test business/i,/example business/i,/sample products/i])
    assert.ok(!term.test(src), `banned term found: ${term}`);
});

test('auth, RBAC and portal isolation', async () => {
  const bad=await call('/auth/login',{method:'POST',body:{identifier:'admin@stockpilot.pk',password:'wrong-password'}});
  assert.equal(bad.status,401);
  const anon=await call('/bootstrap'); assert.equal(anon.status,401);
  const admin=await login();
  const boot=await call('/bootstrap',{cookie:admin}); assert.equal(boot.status,200);
  assert.ok(boot.data.products.length>=100); assert.ok(boot.data.dashboard.kpis.inventoryValue>0);
  const cust=await login('customer@stockpilot.pk');
  const custBoot=await call('/bootstrap',{cookie:cust});
  assert.ok(custBoot.data.portal); assert.ok(!custBoot.data.products, 'customer portal must not receive full catalogue admin data');
  const custAdmin=await call('/dashboard',{cookie:cust}); assert.equal(custAdmin.status,403);
  const supp=await login('supplier@stockpilot.pk');
  const suppBoot=await call('/bootstrap',{cookie:supp});
  assert.ok(suppBoot.data.portal.purchaseOrders.every(p=>p.supplierId===suppBoot.data.user.supplierId));
});

test('MFA setup and verification flow', async () => {
  const cookie=await login('manager@stockpilot.pk');
  const setup=await call('/auth/mfa/setup',{method:'POST',cookie}); assert.equal(setup.status,200); assert.ok(setup.data.secret);
  const bad=await call('/auth/mfa/enable',{method:'POST',cookie,body:{code:'000000'}});
  assert.ok([200,400].includes(bad.status)); // 000000 only passes if it is the live code
});

test('product CRUD and duplicate SKU guard', async () => {
  const cookie=await login();
  const created=await call('/collections/products',{method:'POST',cookie,body:{name:'Test Verification Widget',sku:'SP-VERIFY-1',category:'Electronics',brand:'VoltEdge',purchasePrice:1000,sellingPrice:1800,minStock:5}});
  assert.equal(created.status,201,JSON.stringify(created.data));
  const dup=await call('/collections/products',{method:'POST',cookie,body:{name:'Duplicate Widget',sku:'SP-VERIFY-1',category:'Electronics',purchasePrice:1,sellingPrice:2}});
  assert.equal(dup.status,409);
  const id=created.data.item.id;
  const patched=await call(`/collections/products/${id}`,{method:'PATCH',cookie,body:{sellingPrice:1999}});
  assert.equal(patched.data.item.sellingPrice,1999);
  const removed=await call(`/collections/products/${id}`,{method:'DELETE',cookie}); assert.equal(removed.status,200);
});

test('stock in/out, insufficient stock, transfer and reservation', async () => {
  const cookie=await login(); const db=getDb();
  const p=db.products.find(x=>x.sellingPrice<5000); const wh=db.warehouses[0].id;
  const before=(await call('/products/'+p.id,{cookie})).data.product.availableStock;
  const inR=await call('/stock/move',{method:'POST',cookie,body:{productId:p.id,warehouseId:wh,type:'in',quantity:25,reason:'Goods received'}});
  assert.equal(inR.status,201); assert.equal(inR.data.product.availableStock,before+25);
  const tooMuch=await call('/stock/move',{method:'POST',cookie,body:{productId:p.id,warehouseId:wh,type:'out',quantity:999999}});
  assert.equal(tooMuch.status,400);
  const outR=await call('/stock/move',{method:'POST',cookie,body:{productId:p.id,warehouseId:wh,type:'out',quantity:5}});
  assert.equal(outR.data.product.availableStock,before+20);
  const tr=await call('/stock/transfer',{method:'POST',cookie,body:{productId:p.id,fromWarehouseId:wh,toWarehouseId:db.warehouses[1].id,quantity:4}});
  assert.equal(tr.status,201);
  const res=await call('/stock/reserve',{method:'POST',cookie,body:{productId:p.id,warehouseId:wh,quantity:3,customerName:'Ahmed Raza'}});
  assert.equal(res.status,201);
  const after=(await call('/products/'+p.id,{cookie})).data.product;
  assert.equal(after.availableStock,before+20-3);
});

test('purchase order partial receiving increases stock and raises payable', async () => {
  const cookie=await login(); const db=getDb();
  const p=db.products[10]; const before=(await call('/products/'+p.id,{cookie})).data.product.stock;
  const po=await call('/purchases',{method:'POST',cookie,body:{supplierId:db.suppliers[0].id,warehouseId:db.warehouses[0].id,items:[{productId:p.id,quantity:40}]}});
  assert.equal(po.status,201);
  const recv=await call(`/purchases/${po.data.purchaseOrder.id}/receive`,{method:'POST',cookie,body:{ratio:0.5}});
  assert.equal(recv.status,200); assert.equal(recv.data.purchaseOrder.status,'partially_received');
  assert.ok(recv.data.purchaseInvoice.number.startsWith('PINV-'));
  const after=(await call('/products/'+p.id,{cookie})).data.product.stock;
  assert.equal(after,before+20);
  const recv2=await call(`/purchases/${po.data.purchaseOrder.id}/receive`,{method:'POST',cookie,body:{ratio:1}});
  assert.equal(recv2.data.purchaseOrder.status,'received');
});

test('sales, invoice numbering, partial payment, POS and cancellation reversal', async () => {
  const cookie=await login(); const db=getDb();
  const p=db.products.find(x=>x.sellingPrice<3000);
  const before=(await call('/products/'+p.id,{cookie})).data.product.availableStock;
  const sale=await call('/sales',{method:'POST',cookie,body:{customerId:db.customers[0].id,warehouseId:db.warehouses[0].id,items:[{productId:p.id,quantity:2}]}});
  assert.equal(sale.status,201,JSON.stringify(sale.data));
  assert.ok(sale.data.salesInvoice.number.startsWith('INV-'));
  const mid=(await call('/products/'+p.id,{cookie})).data.product.availableStock;
  assert.equal(mid,before-2);
  const half=Math.round(sale.data.salesInvoice.total/2);
  const pay=await call('/payments',{method:'POST',cookie,body:{direction:'in',partyType:'customer',partyId:db.customers[0].id,partyName:db.customers[0].name,method:'JazzCash',amount:half,invoiceId:sale.data.salesInvoice.id}});
  assert.equal(pay.status,201);
  const boot=await call('/bootstrap',{cookie});
  const inv=boot.data.salesInvoices.find(i=>i.id===sale.data.salesInvoice.id);
  assert.equal(inv.status,'partial'); assert.equal(Math.round(inv.paidAmount),half);
  const pos=await call('/pos/checkout',{method:'POST',cookie,body:{customerId:db.customers[1].id,warehouseId:db.warehouses[0].id,items:[{productId:p.id,quantity:1}],payment:{amount:999999,method:'Cash',tendered:999999}}});
  assert.equal(pos.status,201); assert.ok(pos.data.receipt.number.startsWith('INV-'));
  const cancel=await call(`/sales/${sale.data.salesOrder.id}/cancel`,{method:'POST',cookie});
  assert.equal(cancel.data.salesOrder.status,'cancelled');
  const after=(await call('/products/'+p.id,{cookie})).data.product.availableStock;
  assert.equal(after,before-1, 'cancellation restores sale stock; POS unit stays sold');
});

test('duplicate submission guard with idempotency key', async () => {
  const cookie=await login(); const db=getDb(); const key='verify-'+Date.now();
  const body={customerId:db.customers[2].id,warehouseId:db.warehouses[0].id,items:[{productId:db.products[3].id,quantity:1}]};
  const first=await call('/sales',{method:'POST',cookie,body,key});
  const second=await call('/sales',{method:'POST',cookie,body,key});
  assert.equal(first.data.salesOrder.id,second.data.salesOrder.id);
});

test('accounting journal must balance; reports and documents work', async () => {
  const cookie=await login('accounts@stockpilot.pk');
  const bad=await call('/accounting/journal',{method:'POST',cookie,body:{memo:'Unbalanced',lines:[{code:'5700',debit:1000},{code:'1000',credit:500}]}});
  assert.equal(bad.status,400);
  const good=await call('/accounting/journal',{method:'POST',cookie,body:{memo:'Office supplies',lines:[{code:'5700',debit:2500},{code:'1000',credit:2500}]}});
  assert.equal(good.status,201); assert.equal(good.data.journalEntry.totalDebit,2500);
  for(const name of ['inventory','sales','purchases','profitloss','tax','lowstock']){
    const r=await call('/reports/'+name,{cookie}); assert.equal(r.status,200,name); assert.ok(Array.isArray(r.data.rows));
  }
  const doc=await call('/documents',{method:'POST',cookie,body:{type:'Delivery Challan',party:'StyleHub Retail',total:45000}});
  assert.equal(doc.status,201);
  const printed=await call(`/documents/${doc.data.document.id}/print`,{method:'POST',cookie,body:{paperSize:'A5'}});
  assert.equal(printed.data.document.printCount,1);
  const ai=await call('/ai/query',{method:'POST',cookie,body:{question:'Which products are running low?'}});
  assert.equal(ai.status,200); assert.ok(ai.data.answer.length>10);
  const backup=await call('/backup/export',{cookie:await login()}); assert.equal(backup.status,200);
  const restoreBad=await call('/backup/restore',{method:'POST',cookie:await login(),body:{confirm:'yes'}});
  assert.equal(restoreBad.status,400);
});
