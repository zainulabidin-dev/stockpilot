import { getDb, nid, round2 } from './store.js';

export const money = n => round2(Number(n)||0);
export function productStock(db, productId){
  const rows = db.stockBalances.filter(b=>b.productId===productId);
  const quantity = rows.reduce((s,b)=>s+b.quantity,0), reserved = rows.reduce((s,b)=>s+b.reserved,0);
  return { quantity, reserved, available: quantity-reserved, byWarehouse: rows.map(b=>({ warehouseId:b.warehouseId, warehouseName:db.warehouses.find(w=>w.id===b.warehouseId)?.name||b.warehouseId, quantity:b.quantity, reserved:b.reserved, available:b.quantity-b.reserved, locationCode:b.locationCode })) };
}
export function enrichProduct(db,p){ const s=productStock(db,p.id); return { ...p, stock:s.quantity, reservedStock:s.reserved, availableStock:s.available, warehouseAvailability:s.byWarehouse, marginPercent:p.sellingPrice?round2((p.sellingPrice-p.purchasePrice)/p.sellingPrice*100):0, inventoryValue:round2(s.quantity*p.purchasePrice), variants:db.productVariants.filter(v=>v.productId===p.id) }; }

export function dashboard(db){
  const products = db.products.map(p=>enrichProduct(db,p));
  const salesTotal = round2(db.salesInvoices.reduce((s,i)=>s+i.total,0));
  const purchaseTotal = round2(db.purchaseInvoices.reduce((s,i)=>s+i.total,0));
  const receivable = round2(db.salesInvoices.reduce((s,i)=>s+(i.total-i.paidAmount),0));
  const payable = round2(db.purchaseInvoices.reduce((s,i)=>s+(i.total-i.paidAmount),0));
  const cogs = round2(db.journalLines.filter(l=>l.accountCode==='5000').reduce((s,l)=>s+l.debit-l.credit,0));
  const revenue = round2(db.journalLines.filter(l=>l.accountCode==='4000').reduce((s,l)=>s+l.credit-l.debit,0));
  const expenses = round2(db.expenses.reduce((s,e)=>s+e.amount,0));
  const today = new Date().toISOString().slice(0,10);
  const monthKey = d=>String(d).slice(0,7);
  const months=[]; for(let i=5;i>=0;i--){ const d=new Date(); d.setMonth(d.getMonth()-i); months.push(d.toISOString().slice(0,7)); }
  const monthly = months.map(m=>({
    month:m,
    sales:round2(db.salesInvoices.filter(i=>monthKey(i.date)===m).reduce((s,i)=>s+i.total,0)),
    purchases:round2(db.purchaseInvoices.filter(i=>monthKey(i.date)===m).reduce((s,i)=>s+i.total,0)),
    expenses:round2(db.expenses.filter(e=>monthKey(e.date)===m).reduce((s,e)=>s+e.amount,0)),
    receipts:round2(db.payments.filter(p=>p.direction==='in'&&monthKey(p.date)===m).reduce((s,p)=>s+p.amount,0))
  }));
  const catDist = db.categories.map(c=>({ category:c.name, products:products.filter(p=>p.categoryId===c.id).length, value:round2(products.filter(p=>p.categoryId===c.id).reduce((s,p)=>s+p.inventoryValue,0)) })).filter(x=>x.products>0);
  const soldQty = {};
  for(const i of db.salesItems) soldQty[i.productId]=(soldQty[i.productId]||0)+i.quantity;
  const topProducts = Object.entries(soldQty).map(([id,qty])=>{ const p=db.products.find(x=>x.id===id); return p?{ productId:id, name:p.name, sku:p.sku, quantity:qty, revenue:round2(qty*p.sellingPrice) }:null; }).filter(Boolean).sort((a,b)=>b.quantity-a.quantity).slice(0,8);
  const warehousePerf = db.warehouses.map(w=>({ warehouse:w.name, units:db.stockBalances.filter(b=>b.warehouseId===w.id).reduce((s,b)=>s+b.quantity,0), value:round2(db.stockBalances.filter(b=>b.warehouseId===w.id).reduce((s,b)=>{const p=db.products.find(x=>x.id===b.productId);return s+b.quantity*(p?.purchasePrice||0);},0)), movements:db.stockMovements.filter(m=>m.warehouseId===w.id).length }));
  const stockIn = db.stockMovements.filter(m=>m.quantity>0).reduce((s,m)=>s+m.quantity,0);
  const stockOut = Math.abs(db.stockMovements.filter(m=>m.quantity<0).reduce((s,m)=>s+m.quantity,0));
  return {
    kpis:{
      inventoryValue:round2(products.reduce((s,p)=>s+p.inventoryValue,0)), totalProducts:products.length,
      availableStock:products.reduce((s,p)=>s+p.availableStock,0), lowStock:products.filter(p=>p.availableStock>0&&p.availableStock<=p.minStock).length,
      outOfStock:products.filter(p=>p.availableStock<=0).length, pendingPurchaseOrders:db.purchaseOrders.filter(p=>p.status!=='received').length,
      totalSales:salesTotal, totalPurchases:purchaseTotal, grossProfit:round2(revenue-cogs), revenue, expenses,
      netProfit:round2(revenue-cogs-expenses), receivable, payable,
      paymentsReceivedToday:round2(db.payments.filter(p=>p.direction==='in'&&String(p.date).slice(0,10)===today).reduce((s,p)=>s+p.amount,0)),
      paymentsMadeToday:round2(db.payments.filter(p=>p.direction==='out'&&String(p.date).slice(0,10)===today).reduce((s,p)=>s+p.amount,0)),
      overdueInvoices:db.salesInvoices.filter(i=>i.status!=='paid'&&new Date(i.dueDate)<new Date()).length,
      customers:db.customers.length, suppliers:db.suppliers.length, stockIn, stockOut
    },
    monthly, categoryDistribution:catDist, topProducts, warehousePerformance:warehousePerf,
    recentMovements:[...db.stockMovements].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,10),
    recentSales:[...db.salesOrders].sort((a,b)=>b.orderDate.localeCompare(a.orderDate)).slice(0,8),
    pendingPurchases:db.purchaseOrders.filter(p=>p.status!=='received').slice(0,8),
    lowStockProducts:products.filter(p=>p.availableStock<=p.minStock).sort((a,b)=>a.availableStock-b.availableStock).slice(0,10),
    expiringProducts:products.filter(p=>p.expiryDate&&new Date(p.expiryDate)<new Date(Date.now()+90*86400000)).sort((a,b)=>a.expiryDate.localeCompare(b.expiryDate)).slice(0,10),
    recentTransactions:[...db.payments].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8),
    recentDocuments:[...db.documents].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8),
    staffActivity:[...db.activityLogs].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,8)
  };
}

export function accountBalances(db){
  return db.accounts.map(a=>{
    const lines=db.journalLines.filter(l=>l.accountId===a.id);
    const debit=round2(lines.reduce((s,l)=>s+l.debit,0)), credit=round2(lines.reduce((s,l)=>s+l.credit,0));
    const balance = ['Asset','Expense'].includes(a.type) ? round2(debit-credit) : round2(credit-debit);
    return { ...a, debit, credit, balance };
  });
}
export function financials(db){
  const balances=accountBalances(db); const by=code=>balances.find(a=>a.code===code)?.balance||0;
  const revenue=by('4000')+by('4100'), cogs=by('5000');
  const opex=balances.filter(a=>a.type==='Expense'&&a.code!=='5000').reduce((s,a)=>s+a.balance,0);
  const assets=balances.filter(a=>a.type==='Asset').reduce((s,a)=>s+a.balance,0);
  const liabilities=balances.filter(a=>a.type==='Liability').reduce((s,a)=>s+a.balance,0);
  const equity=balances.filter(a=>a.type==='Equity').reduce((s,a)=>s+a.balance,0);
  const netProfit=round2(revenue-cogs-opex);
  return { balances, cash:by('1000'), bank:round2(by('1010')+by('1020')), receivable:by('1100'), payable:by('2000'), inventory:by('1200'),
    revenue:round2(revenue), cogs, grossProfit:round2(revenue-cogs), operatingExpenses:round2(opex), netProfit,
    profitAndLoss:{ revenue:round2(revenue), cogs, grossProfit:round2(revenue-cogs), operatingExpenses:round2(opex), netProfit },
    balanceSheet:{ assets:round2(assets), liabilities:round2(liabilities), equity:round2(equity), retainedProfit:netProfit, totalLiabilitiesEquity:round2(liabilities+equity+netProfit) },
    trialBalance:{ totalDebit:round2(balances.reduce((s,a)=>s+a.debit,0)), totalCredit:round2(balances.reduce((s,a)=>s+a.credit,0)) },
    cashFlow:{ receipts:round2(db.payments.filter(p=>p.direction==='in').reduce((s,p)=>s+p.amount,0)), payments:round2(db.payments.filter(p=>p.direction==='out').reduce((s,p)=>s+p.amount,0)), expenses:round2(db.expenses.reduce((s,e)=>s+e.amount,0)) }
  };
}

export function intelligence(db){
  const sold={}, lastSale={};
  for(const i of db.salesItems){ sold[i.productId]=(sold[i.productId]||0)+i.quantity; }
  for(const o of db.salesOrders) for(const i of o.items) if(!lastSale[i.productId]||o.orderDate>lastSale[i.productId]) lastSale[i.productId]=o.orderDate;
  const rows=db.products.map(p=>{ const s=productStock(db,p.id); const qty=sold[p.id]||0; const monthlyDemand=qty/6;
    const reorderPoint=Math.ceil(monthlyDemand*0.5 + p.minStock*0.5);
    return { productId:p.id, name:p.name, sku:p.sku, category:p.category, available:s.available, reserved:s.reserved, sold6Months:qty,
      monthlyDemand:round2(monthlyDemand), turnover:s.quantity?round2(qty/Math.max(1,s.quantity)):0,
      safetyStock:Math.ceil(monthlyDemand*0.35), reorderPoint, suggestedOrder:Math.max(0,reorderPoint+Math.ceil(monthlyDemand)-s.available),
      forecastNextMonth:Math.ceil(monthlyDemand*1.05), lastSaleAt:lastSale[p.id]||null, expiryDate:p.expiryDate, batchNumber:p.batchNumber, lotNumber:p.lotNumber,
      value:round2(s.quantity*p.purchasePrice), annualValue:round2(qty*2*p.sellingPrice) }; });
  const sorted=[...rows].sort((a,b)=>b.annualValue-a.annualValue); const totalAnnual=sorted.reduce((s,r)=>s+r.annualValue,0)||1; let cum=0;
  for(const r of sorted){ cum+=r.annualValue; r.abcClass = cum/totalAnnual<=0.7?'A':cum/totalAnnual<=0.9?'B':'C'; }
  return { rows:sorted, fastMoving:[...rows].sort((a,b)=>b.sold6Months-a.sold6Months).slice(0,10),
    slowMoving:[...rows].filter(r=>r.sold6Months>0).sort((a,b)=>a.sold6Months-b.sold6Months).slice(0,10),
    deadStock:rows.filter(r=>r.sold6Months===0||(r.lastSaleAt&&new Date(r.lastSaleAt)<new Date(Date.now()-120*86400000))).slice(0,15),
    reorder:rows.filter(r=>r.suggestedOrder>0).sort((a,b)=>b.suggestedOrder-a.suggestedOrder).slice(0,20),
    expiring:rows.filter(r=>r.expiryDate&&new Date(r.expiryDate)<new Date(Date.now()+90*86400000)).sort((a,b)=>a.expiryDate.localeCompare(b.expiryDate)) };
}

export function aiAnswer(db, question){
  const q=String(question||'').toLowerCase(); const intel=intelligence(db); const dash=dashboard(db); const fin=financials(db);
  if(/low|running out|reorder|short/.test(q)){
    const list=intel.reorder.slice(0,8);
    return { answer:list.length?`${list.length} lines need attention. Highest priority: ${list.map(r=>`${r.name} (${r.available} available, suggested order ${r.suggestedOrder})`).join('; ')}.`:'No products are below their reorder point right now.', data:list, basis:'Calculated from live stock balances and six months of sales history.' };
  }
  if(/sales|revenue|trend|profit/.test(q)){
    const m=dash.monthly; const last=m[m.length-1], prev=m[m.length-2];
    const change=prev.sales?round2((last.sales-prev.sales)/prev.sales*100):0;
    return { answer:`Revenue recorded is PKR ${Math.round(fin.revenue).toLocaleString()} with gross profit PKR ${Math.round(fin.grossProfit).toLocaleString()} and net profit PKR ${Math.round(fin.netProfit).toLocaleString()}. Latest month sales are PKR ${Math.round(last.sales).toLocaleString()}, ${change>=0?'up':'down'} ${Math.abs(change)}% on the previous month.`, data:m, basis:'Posted journal entries and sales invoices only.' };
  }
  if(/overdue|receivable|owe|unpaid/.test(q)){
    const list=db.salesInvoices.filter(i=>i.status!=='paid'&&new Date(i.dueDate)<new Date()).sort((a,b)=>(b.total-b.paidAmount)-(a.total-a.paidAmount)).slice(0,8);
    return { answer:`${dash.kpis.overdueInvoices} invoices are overdue, total receivable PKR ${Math.round(dash.kpis.receivable).toLocaleString()}. Largest: ${list.map(i=>`${i.number} ${i.customerName} PKR ${Math.round(i.total-i.paidAmount).toLocaleString()}`).join('; ')||'none'}.`, data:list, basis:'Sales invoices minus allocated payments.' };
  }
  if(/duplicate/.test(q)){
    const seen={}, dups=[]; for(const p of db.products){ const k=p.name.toLowerCase(); if(seen[k]) dups.push(p); seen[k]=p; }
    return { answer:dups.length?`${dups.length} possible duplicate product names found for review.`:'No duplicate product names detected in the catalogue.', data:dups, basis:'Exact name matching across active products.' };
  }
  if(/dead|slow|not selling/.test(q)){
    return { answer:`${intel.deadStock.length} lines look slow or dead based on recent sales. Review: ${intel.deadStock.slice(0,6).map(r=>r.name).join(', ')||'none'}.`, data:intel.deadStock, basis:'Sales history over the seeded trading period; forecast values are labelled separately in Inventory Intelligence.' };
  }
  if(/expense|spend/.test(q)){
    const byCat={}; for(const e of db.expenses) byCat[e.category]=(byCat[e.category]||0)+e.amount;
    return { answer:`Operating expenses total PKR ${Math.round(fin.operatingExpenses).toLocaleString()}. By category: ${Object.entries(byCat).map(([k,v])=>`${k} PKR ${Math.round(v).toLocaleString()}`).join('; ')}.`, data:byCat, basis:'Approved expense records posted to the ledger.' };
  }
  const found=db.products.filter(p=>(p.name+' '+p.sku+' '+p.category).toLowerCase().includes(q)).slice(0,6);
  if(found.length) return { answer:found.map(p=>{const s=productStock(db,p.id);return `${p.name} (${p.sku}) — ${s.available} available, selling PKR ${p.sellingPrice.toLocaleString()}.`;}).join(' '), data:found.map(p=>enrichProduct(db,p)), basis:'Live catalogue and stock balances.' };
  return { answer:`Inventory value is PKR ${Math.round(dash.kpis.inventoryValue).toLocaleString()} across ${dash.kpis.totalProducts} products. ${dash.kpis.lowStock} lines are low and ${dash.kpis.outOfStock} are out of stock. Ask about low stock, sales trend, overdue invoices, expenses, dead stock or a product name.`, data:dash.kpis, basis:'Computed from current business records.' };
}

export function nextNumber(db, collection, prefix){
  const nums=db[collection].map(x=>{ const m=String(x.number||'').match(/(\d+)$/); return m?Number(m[1]):0; });
  return `${prefix}-${String(Math.max(0,...nums)+1).padStart(5,'0')}`;
}
export function postJournal(db, user, memo, lines, refType, refId){
  const totalDr=round2(lines.reduce((s,l)=>s+(l.debit||0),0)), totalCr=round2(lines.reduce((s,l)=>s+(l.credit||0),0));
  if(Math.abs(totalDr-totalCr)>0.01) throw Object.assign(new Error('Journal entry does not balance'),{status:400});
  const date=new Date().toISOString();
  const je={ id:nid('je'), businessId:'biz-1', number:nextNumber(db,'journalEntries','JE'), date, memo, refType, refId, status:'posted', totalDebit:totalDr, totalCredit:totalCr, createdBy:user?.id, createdAt:date };
  db.journalEntries.push(je);
  for(const l of lines){ const a=db.accounts.find(x=>x.code===l.code); db.journalLines.push({ id:nid('jl'), journalId:je.id, accountId:a?.id, accountCode:l.code, accountName:a?.name||l.code, debit:round2(l.debit||0), credit:round2(l.credit||0), date }); }
  return je;
}
export function applyStock(db, user, product, warehouseId, type, qty, refType, refId, note=''){
  let bal=db.stockBalances.find(b=>b.productId===product.id&&b.warehouseId===warehouseId);
  if(!bal){ bal={ id:nid('bal'), businessId:'biz-1', productId:product.id, warehouseId, quantity:0, reserved:0, locationCode:'WH-R1S1', updatedAt:new Date().toISOString() }; db.stockBalances.push(bal); }
  if(qty<0 && bal.quantity-bal.reserved < Math.abs(qty)) throw Object.assign(new Error(`Insufficient available stock for ${product.name} in selected warehouse`),{status:400});
  bal.quantity=round2(bal.quantity+qty); bal.updatedAt=new Date().toISOString();
  const mov={ id:nid('mov'), businessId:'biz-1', productId:product.id, productName:product.name, sku:product.sku, warehouseId, type, quantity:qty, balanceAfter:bal.quantity, unitCost:product.purchasePrice, value:round2(Math.abs(qty)*product.purchasePrice), refType, refId, note, userId:user?.id, createdAt:new Date().toISOString() };
  db.stockMovements.push(mov); return mov;
}
export function audit(db,user,action,entity,prev=null,next=null){
  db.auditLogs.unshift({ id:nid('aud'), businessId:'biz-1', userId:user?.id, userName:user?.name||'System', action, entity, previousValue:prev, newValue:next, createdAt:new Date().toISOString() });
  db.activityLogs.unshift({ id:nid('act'), businessId:'biz-1', userId:user?.id, userName:user?.name||'System', action, entity, createdAt:new Date().toISOString() });
}
export function notify(db,type,title,message){ db.notifications.unshift({ id:nid('ntf'), businessId:'biz-1', type, title, message, read:false, createdAt:new Date().toISOString() }); }
