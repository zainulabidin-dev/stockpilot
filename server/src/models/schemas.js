import mongoose from 'mongoose';
const { Schema } = mongoose;
const base = { businessId:{type:String,index:true}, createdAt:{type:Date,default:Date.now}, updatedAt:{type:Date,default:Date.now} };
const defs = {
  User:{...base,name:String,email:{type:String,unique:true,index:true},passwordHash:String,role:{type:String,index:true},status:String,customerId:String,supplierId:String},
  Role:{name:{type:String,unique:true},label:String}, Permission:{role:String,pages:[String],actions:[String]},
  Business:{...base,name:String,legalName:String,currency:String,taxNumber:String,status:String},
  Branch:{...base,name:String,code:String,city:String,manager:String,status:String},
  Product:{...base,name:String,sku:{type:String,unique:true,index:true},barcode:{type:String,index:true},categoryId:String,brandId:String,supplierId:String,purchasePrice:Number,sellingPrice:Number,minStock:Number,expiryDate:Date,status:String,image:String},
  Category:{...base,name:String,slug:String,parentId:String,active:Boolean}, Brand:{...base,name:String,slug:String,active:Boolean},
  ProductVariant:{productId:{type:String,index:true},sku:{type:String,unique:true},size:String,colour:String,purchasePrice:Number,sellingPrice:Number},
  Supplier:{...base,name:String,email:String,city:String,creditLimit:Number,leadTimeDays:Number,status:String},
  Customer:{...base,name:String,type:String,group:String,email:String,city:String,creditLimit:Number,loyaltyPoints:Number,status:String},
  Warehouse:{...base,branchId:String,name:String,code:String,city:String,capacity:Number,status:String},
  WarehouseLocation:{warehouseId:{type:String,index:true},rack:String,shelf:String,bin:String,code:String},
  StockBalance:{...base,productId:{type:String,index:true},warehouseId:{type:String,index:true},quantity:Number,reserved:Number},
  StockMovement:{...base,productId:String,warehouseId:String,type:String,quantity:Number,balanceAfter:Number,refType:String,refId:String,userId:String},
  StockReservation:{...base,productId:String,warehouseId:String,quantity:Number,status:String,expiresAt:Date},
  StockAdjustment:{...base,productId:String,warehouseId:String,quantity:Number,reason:String,status:String},
  StockTransfer:{...base,number:String,productId:String,fromWarehouseId:String,toWarehouseId:String,quantity:Number,status:String},
  PurchaseOrder:{...base,number:{type:String,unique:true},supplierId:String,warehouseId:String,status:String,total:Number,paidAmount:Number,items:[Schema.Types.Mixed]},
  PurchaseItem:{purchaseOrderId:String,productId:String,quantity:Number,receivedQty:Number,unitCost:Number,total:Number},
  PurchaseInvoice:{...base,number:{type:String,unique:true},supplierId:String,total:Number,paidAmount:Number,status:String,dueDate:Date},
  SalesOrder:{...base,number:{type:String,unique:true},customerId:String,warehouseId:String,status:String,channel:String,total:Number,paidAmount:Number,items:[Schema.Types.Mixed]},
  SalesItem:{salesOrderId:String,productId:String,quantity:Number,unitPrice:Number,unitCost:Number,total:Number},
  SalesInvoice:{...base,number:{type:String,unique:true},customerId:String,total:Number,paidAmount:Number,status:String,dueDate:Date},
  Payment:{...base,number:{type:String,unique:true},direction:String,partyType:String,partyId:String,method:String,amount:Number,reference:String,allocations:[Schema.Types.Mixed]},
  PaymentMethod:{...base,name:String,type:String,active:Boolean},
  Expense:{...base,category:String,accountCode:String,amount:Number,date:Date,status:String,recurring:Boolean},
  Account:{...base,code:{type:String,unique:true},name:String,type:String,openingBalance:Number},
  JournalEntry:{...base,number:{type:String,unique:true},date:Date,memo:String,totalDebit:Number,totalCredit:Number,status:String},
  JournalLine:{journalId:{type:String,index:true},accountId:String,accountCode:String,debit:Number,credit:Number,date:Date},
  Return:{...base,number:String,type:String,productId:String,quantity:Number,amount:Number,reason:String,status:String},
  Document:{...base,type:String,number:String,refId:String,party:String,total:Number,status:String,templateId:String,printCount:Number},
  DocumentTemplate:{...base,name:String,isDefault:Boolean,brandColor:String,accentColor:String,terms:String},
  Notification:{...base,type:String,title:String,message:String,read:Boolean},
  Task:{...base,title:String,assignee:String,priority:String,status:String,dueDate:Date},
  CalendarEvent:{...base,title:String,type:String,date:Date,refId:String},
  AuditLog:{...base,userId:String,action:String,entity:String,previousValue:Schema.Types.Mixed,newValue:Schema.Types.Mixed},
  ActivityLog:{...base,userId:String,action:String,entity:String},
  Session:{userId:String,device:String,ip:String,expiresAt:Date,active:Boolean},
  Integration:{...base,name:String,status:String},
  BusinessSetting:{...base,currency:String,taxPercent:Number,language:String,timezone:String},
  BackupRecord:{...base,type:String,status:String,sizeKb:Number,verified:Boolean}
};
export const models = {};
for(const [name,fields] of Object.entries(defs)){
  const schema=new Schema(fields,{timestamps:true});
  models[name]=mongoose.models[name]||mongoose.model(name,schema);
}
export default models;
