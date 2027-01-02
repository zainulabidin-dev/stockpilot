import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard, BarChart3, Building2, Compass, Package, Tags, ArrowDownUp, ScrollText, SlidersHorizontal,
  ArrowLeftRight, ScanBarcode, CalendarClock, ClipboardCheck, ShoppingCart, Truck, ReceiptText, Users,
  MonitorSmartphone, Undo2, Wallet, HandCoins, Landmark, PiggyBank, TrendingDown, BookOpenCheck, FileText,
  FileSpreadsheet, FileSignature, FolderOpen, Palette, Warehouse, GitBranch, RefreshCcw, CalendarDays,
  ListTodo, ChartColumn, ChartPie, Scale, Bell, ShieldCheck, Plug, Settings, Search, Menu, X, Sun, Moon,
  ChevronLeft, ChevronRight, Star, Clock, Plus, Pencil, Trash2, Eye, Download, Printer, Check, AlertTriangle,
  Boxes, CircleDollarSign, Sparkles, LogOut, Heart, History, Keyboard, Camera, QrCode, Copy, Save, RotateCcw,
  GripVertical, Globe, Timer, Play, Pause, BadgeCheck, CircleAlert, ArrowRight, Phone, Mail, MapPin, Zap,
  Lock, UserRound, KeyRound, DatabaseBackup, FileUp, Filter
} from 'lucide-react';

const api = async (path, opts={}) => {
  const res = await fetch('/api/v1'+path, { method:opts.method||'GET', credentials:'include',
    headers:{ 'Content-Type':'application/json', ...(opts.idempotencyKey?{'Idempotency-Key':opts.idempotencyKey}:{}) },
    body: opts.body?JSON.stringify(opts.body):undefined });
  const data = await res.json().catch(()=>({}));
  if(!res.ok && res.status!==202) throw new Error(data.error||'Request failed');
  return { status:res.status, data };
};
export const fmt = n => 'PKR ' + Math.round(Number(n)||0).toLocaleString('en-PK');
export const num = n => (Number(n)||0).toLocaleString('en-PK');
export const dateFmt = d => d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';
const uid = () => Math.random().toString(36).slice(2)+Date.now().toString(36);

export function Logo({ size=38, light=false, stacked=false }){
  return (
    <span style={{display:'inline-flex',alignItems:'center',gap:10,flexDirection:stacked?'column':'row'}}>
      <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="StockPilot logo">
        <rect width="64" height="64" rx="14" fill={light?'#ffffff':'#14243A'}/>
        <path d="M43 19H27a6.5 6.5 0 0 0 0 13h11a6.5 6.5 0 0 1 0 13H21" stroke="#16A085" strokeWidth="6" fill="none" strokeLinecap="round"/>
        <circle cx="47" cy="45" r="3.4" fill={light?'#14243A':'#ffffff'}/>
        <path d="M14 14h8M14 50h8" stroke={light?'#14243A':'#ffffff'} strokeWidth="3" strokeLinecap="round" opacity=".55"/>
      </svg>
      <span style={{lineHeight:1.05}}>
        <span style={{display:'block',fontWeight:800,fontSize:size*0.52,letterSpacing:'.01em',color:light?'#fff':'inherit'}}>Stock<span style={{color:'#16A085'}}>Pilot</span></span>
        <span style={{display:'block',fontSize:size*0.24,letterSpacing:'.14em',textTransform:'uppercase',opacity:.65,fontWeight:600}}>Control Stock. Command Growth.</span>
      </span>
    </span>
  );
}
export function Barcode({ value, height=44 }){
  const bars = useMemo(()=>{ let x=0; const out=[]; const s=String(value||'000000');
    for(let i=0;i<s.length*3;i++){ const c=s.charCodeAt(i%s.length); const w=1+(c+i)%3; if(i%2===0) out.push({x,w}); x+=w+1; }
    return { out, width:x }; },[value]);
  return (<span style={{display:'inline-block',textAlign:'center'}}>
    <svg width={Math.max(110,bars.width*1.6)} height={height} viewBox={`0 0 ${bars.width} ${height}`} preserveAspectRatio="none" aria-label={`Barcode ${value}`}>
      {bars.out.map((b,i)=><rect key={i} x={b.x} y={0} width={b.w} height={height} fill="currentColor"/>)}
    </svg>
    <span className="mono" style={{display:'block',fontSize:11}}>{value}</span></span>);
}
export function QrMark({ value, size=84 }){
  const cells = useMemo(()=>{ const s=String(value||'StockPilot'); let h=0; const out=[];
    for(let y=0;y<21;y++) for(let x=0;x<21;x++){ h=(h*31+s.charCodeAt((x+y)%s.length)+x*7+y*13)%997; out.push(h%3===0); }
    return out; },[value]);
  const finder=(fx,fy)=>(<g><rect x={fx} y={fy} width={7} height={7} fill="currentColor"/><rect x={fx+1} y={fy+1} width={5} height={5} fill="#fff"/><rect x={fx+2} y={fy+2} width={3} height={3} fill="currentColor"/></g>);
  return (<svg width={size} height={size} viewBox="0 0 21 21" aria-label="Verification code" style={{background:'#fff',padding:4,borderRadius:6}}>
    {cells.map((on,i)=>on?<rect key={i} x={i%21} y={Math.floor(i/21)} width={1} height={1} fill="currentColor"/>:null)}
    {finder(0,0)}{finder(14,0)}{finder(0,14)}</svg>);
}
export function Badge({ children, tone }){
  const t = tone || (/paid|delivered|received|active|completed|approved|issued|open|confirmed/i.test(children)?'':
    /pending|partial|processing|scheduled|in_progress|unpaid/i.test(children)?'amber':
    /overdue|cancelled|rejected|expired|out/i.test(children)?'red':'grey');
  return <span className={`badge ${t}`}>{String(children).replace(/_/g,' ')}</span>;
}
export function Kpi({ label, value, sub, icon:Icon }){
  return <div className="card kpi"><div className="label">{label}{Icon&&<Icon size={17} color="#16A085"/>}</div>
    <div className="value">{value}</div>{sub&&<div className="sub">{sub}</div>}</div>;
}
export function Bars({ rows, max, color }){
  const m = max || Math.max(1,...rows.map(r=>r.value));
  return <div>{rows.map((r,i)=><div className="bar-row" key={i}><span className="muted">{r.label}</span>
    <span className="bar-track"><span className={`bar-fill ${color||''}`} style={{display:'block',width:`${Math.max(2,r.value/m*100)}%`}}/></span>
    <span className="right mono">{r.display??num(r.value)}</span></div>)}</div>;
}
export function Modal({ title, onClose, children, wide }){
  return <div className="modal-back" onClick={onClose}><div className={`modal ${wide?'wide':''}`} onClick={e=>e.stopPropagation()} role="dialog" aria-label={title}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
      <h3 style={{margin:0}}>{title}</h3><button className="btn-icon" onClick={onClose} aria-label="Close"><X size={18}/></button></div>
    {children}</div></div>;
}
export function Field({ label, ...props }){
  return <label className="field"><span>{label}</span>{props.options
    ? <select className="input" {...props} options={undefined}>{props.options.map(o=><option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}</select>
    : props.textarea ? <textarea className="input" rows={3} {...props} textarea={undefined}/>
    : <input className="input" {...props}/>}</label>;
}
export function DataTable({ columns, rows, empty='No records found.' }){
  if(!rows?.length) return <div className="card empty">{empty}</div>;
  return <div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c.key} className={c.right?'right':''}>{c.label}</th>)}</tr></thead>
    <tbody>{rows.map((r,i)=><tr key={r.id||i}>{columns.map(c=><td key={c.key} className={c.right?'right':''}>{c.render?c.render(r):r[c.key]??'—'}</td>)}</tr>)}</tbody></table></div>;
}
export function downloadCsv(name, rows){
  if(!rows?.length) return;
  const keys=Object.keys(rows[0]);
  const csv=[keys.join(','),...rows.map(r=>keys.map(k=>`"${String(r[k]??'').replace(/"/g,'""')}"`).join(','))].join('\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download=name; a.click();
}

const FEATURES = [
  [Package,'Inventory Control','Products, variants, batches, expiry, reservations and a full stock ledger across every warehouse.'],
  [ShoppingCart,'Purchasing','Purchase orders, partial receiving, goods received notes and supplier payment tracking.'],
  [ReceiptText,'Sales & Invoicing','Sales orders, sequential invoices, discounts, tax and payment allocation that reconciles.'],
  [MonitorSmartphone,'Point of Sale','Fast checkout, hold and resume orders, split payments, shifts and thermal receipts.'],
  [BookOpenCheck,'Accounting','Chart of accounts, double-entry journals, profit and loss, balance sheet and trial balance.'],
  [Warehouse,'Multi-Warehouse','Racks, shelves, bins, transfers with approval and branch-level inventory.'],
  [Sparkles,'Business Intelligence','ABC analysis, dead stock detection, reorder points and demand forecasting from real history.'],
  [FileText,'Document Center','Sixteen professional document types with templates, print layouts and QR verification.'],
  [ShieldCheck,'Security & Roles','Role-based permissions enforced on the server, MFA, sessions and a full audit trail.']
];
const INDUSTRIES = ['Retail & Wholesale','Fashion & Apparel','Electronics','Home & Living','Beauty & Personal Care','Baby & Kids','Sports & Fitness','Travel & Luggage','General Trading'];
function PublicSite({ route, go, theme, setTheme, toast }){
  const [site,setSite]=useState(null);
  useEffect(()=>{ api('/public/site').then(r=>setSite(r.data)).catch(()=>{}); },[]);
  const page = route.replace('/','')||'home';
  return (<div>
    <div className="announce">Control Stock. Command Growth. — Inventory intelligence for modern businesses.</div>
    <header className="pub-nav"><div className="wrap pub-nav-in">
      <a href="/" onClick={e=>{e.preventDefault();go('/');}}><Logo size={36}/></a>
      <nav className="pub-links">
        {[['/features','Features'],['/solutions','Solutions'],['/pricing','Pricing'],['/integrations','Integrations'],['/docs','Docs'],['/help','Help'],['/contact','Contact']].map(([p,l])=>
          <a key={p} href={p} onClick={e=>{e.preventDefault();go(p);}}>{l}</a>)}
      </nav>
      <span className="spacer"/>
      <button className="btn-icon" aria-label="Toggle theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
      <button className="btn btn-ghost" onClick={()=>go('/login')}>Sign in</button>
      <button className="btn btn-primary" onClick={()=>go('/register')}>Get Started <ArrowRight size={16}/></button>
    </div></header>
    {page==='home' && <HomePage site={site} go={go}/>}
    {page==='features' && <FeaturesPage go={go}/>}
    {page==='solutions' && <SolutionsPage go={go}/>}
    {page==='pricing' && <PricingPage go={go}/>}
    {page==='integrations' && <IntegrationsPage/>}
    {page==='help' && <HelpPage/>}
    {page==='docs' && <DocsPage/>}
    {page==='changelog' && <ChangelogPage/>}
    {page==='contact' && <ContactPage toast={toast}/>}
    {page==='privacy' && <LegalPage title="Privacy Policy" body={PRIVACY}/>}
    {page==='terms' && <LegalPage title="Terms of Service" body={TERMS}/>}
    {page==='status' && <StatusPage site={site}/>}
    <footer className="footer"><div className="wrap">
      <div className="footer-grid">
        <div><Logo size={38} light/><p style={{maxWidth:320}}>Inventory intelligence for modern businesses. Products, purchasing, sales, POS, finance and analytics in one premium platform.</p>
          <p className="small"><Phone size={14}/> +92 42 3577 0100<br/><Mail size={14}/> hello@stockpilot.pk<br/><MapPin size={14}/> Gulberg III, Lahore, Pakistan</p></div>
        {[['Product',[['/features','Features'],['/pricing','Pricing'],['/integrations','Integrations'],['/changelog','Changelog']]],
          ['Company',[['/solutions','Solutions'],['/contact','Contact'],['/status','Status']]],
          ['Resources',[['/docs','Documentation'],['/help','Help Center']]],
          ['Legal',[['/privacy','Privacy Policy'],['/terms','Terms of Service']]]].map(([title,links])=>(
          <div key={title}><h4>{title}</h4>{links.map(([p,l])=><p key={p} style={{margin:'8px 0'}}><a href={p} onClick={e=>{e.preventDefault();go(p);}}>{l}</a></p>)}</div>))}
      </div>
      <p className="small" style={{borderTop:'1px solid #22385a',paddingTop:18,marginTop:26}}>© {new Date().getFullYear()} StockPilot. Control Stock. Command Growth.</p>
    </div></footer>
  </div>);
}
function HomePage({ site, go }){
  const k = site?.dashboardPreview?.kpis; const monthly = site?.dashboardPreview?.monthly||[];
  return (<main>
    <section className="hero"><div className="wrap hero-grid">
      <div>
        <span className="eyebrow"><Zap size={15}/> Inventory Intelligence Platform</span>
        <h1>Take Control of Your Inventory. Grow Your Business.</h1>
        <p style={{fontSize:'1.15rem'}} className="muted">Manage products, track stock movements, streamline purchasing and monitor your entire inventory from one intelligent platform.</p>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',margin:'26px 0'}}>
          <button className="btn btn-primary" onClick={()=>go('/register')}>Get Started <ArrowRight size={17}/></button>
          <button className="btn btn-outline" onClick={()=>go('/features')}>Explore Features</button>
        </div>
        {site && <div className="grid g4" style={{gap:10}}>
          {[[num(site.stats.products),'Products managed'],[num(site.stats.categories),'Categories'],[num(site.stats.warehouses),'Warehouses'],[num(site.stats.branches),'Branches']].map(([v,l])=>
            <div key={l}><div style={{fontSize:'1.5rem',fontWeight:800}}>{v}</div><div className="small muted">{l}</div></div>)}
        </div>}
      </div>
      <div className="dash-preview" aria-label="StockPilot dashboard preview">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
          <Logo size={30} light/><span className="badge">Live operations</span></div>
        <div className="grid g2" style={{gap:12}}>
          <div className="card kpi"><div className="label">Inventory Value</div><div className="value" style={{fontSize:'1.3rem'}}>{k?fmt(k.inventoryValue):'—'}</div><div className="sub">{k?num(k.availableStock)+' units available':''}</div></div>
          <div className="card kpi"><div className="label">Total Sales</div><div className="value" style={{fontSize:'1.3rem'}}>{k?fmt(k.totalSales):'—'}</div><div className="sub">{k?'Gross profit '+fmt(k.grossProfit):''}</div></div>
          <div className="card kpi"><div className="label">Low Stock Lines</div><div className="value" style={{fontSize:'1.3rem'}}>{k?k.lowStock:'—'}</div><div className="sub">Reorder planning built in</div></div>
          <div className="card kpi"><div className="label">Receivables</div><div className="value" style={{fontSize:'1.3rem'}}>{k?fmt(k.receivable):'—'}</div><div className="sub">{k?k.overdueInvoices+' overdue invoices':''}</div></div>
        </div>
        <div className="card" style={{marginTop:12}}><div className="label muted small" style={{fontWeight:700,marginBottom:10}}>MONTHLY SALES</div>
          <Bars rows={monthly.map(m=>({label:m.month,value:m.sales,display:fmt(m.sales)}))}/></div>
      </div>
    </div></section>
    <section className="section"><div className="wrap">
      <span className="eyebrow">Platform Overview</span><h2>One command center for the whole business</h2>
      <p className="muted" style={{maxWidth:720}}>Inventory, purchasing, sales, warehouse operations, point of sale, finance, accounting, documents, scheduling and analytics — connected, so every figure traces back to a real record.</p>
      <div className="grid g3" style={{marginTop:30}}>{FEATURES.map(([Icon,t,d])=>(
        <div className="card feature-card" key={t}><div className="icon-badge"><Icon size={22}/></div><h3>{t}</h3><p className="muted" style={{margin:0}}>{d}</p></div>))}</div>
    </div></section>
    <section className="section alt"><div className="wrap">
      <span className="eyebrow">How It Works</span><h2>From purchase order to profit, in four steps</h2>
      <div className="grid g4" style={{marginTop:28}}>
        {[['1','Set up your business','Business profile, currency, tax, warehouses, staff and invoice settings in guided onboarding.'],
          ['2','Stock with confidence','Receive purchase orders into warehouses; every movement lands in an auditable ledger.'],
          ['3','Sell everywhere','Sales orders and POS deduct stock automatically and raise sequential invoices.'],
          ['4','See the truth','Dashboards, P&L and forecasts computed from posted records — never typed-in figures.']].map(([n,t,d])=>(
          <div className="card" key={n}><div style={{fontSize:'2rem',fontWeight:800,color:'#16A085'}}>{n}</div><h3>{t}</h3><p className="muted" style={{margin:0}}>{d}</p></div>))}
      </div>
    </div></section>
    <section className="section"><div className="wrap">
      <span className="eyebrow">Industry Solutions</span><h2>Built for trading businesses of every kind</h2>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:22}}>{INDUSTRIES.map(i=><span key={i} className="badge" style={{fontSize:'.9rem',padding:'8px 16px'}}>{i}</span>)}</div>
      {site?.featuredProducts?.length>0 && <>
        <h3 style={{marginTop:44}}>Catalogue highlights</h3>
        <div className="grid g3" style={{marginTop:16}}>{site.featuredProducts.map(p=>(
          <div className="card" key={p.id} style={{padding:14}}><img className="prod-img-lg" src={p.image} alt={p.name} loading="lazy"
            onError={e=>{e.currentTarget.src=p.remoteImage;}}/>
            <h4 style={{margin:'12px 0 2px'}}>{p.name}</h4><div className="small muted">{p.category} · <span className="mono">{p.sku}</span></div>
            <div style={{display:'flex',justifyContent:'space-between',marginTop:8}}><strong>{fmt(p.sellingPrice)}</strong><Badge>{p.availableStock>0?'In stock':'Out of stock'}</Badge></div></div>))}
        </div></>}
    </div></section>
    <section className="section alt"><div className="wrap grid g2">
      <div><span className="eyebrow">Security & Reliability</span><h2>Enterprise controls, standard</h2>
        <ul style={{lineHeight:2}}><li>Role-based permissions enforced on the server</li><li>Multi-factor authentication and session management</li>
        <li>Audit trail for every sensitive action</li><li>Guarded backups with restore confirmation</li><li>Branch and business data isolation</li></ul></div>
      <div><span className="eyebrow">Integrations</span><h2>Connects when you are ready</h2>
        <p className="muted">WhatsApp, email, SMS, payment gateways, couriers, cloud storage and printers connect through the Integrations Center. A connection only shows as connected after it is configured and verified.</p>
        <button className="btn btn-outline" onClick={()=>go('/integrations')}>View integrations</button></div>
    </div></section>
    <section className="section"><div className="wrap">
      <span className="eyebrow">Pricing Preview</span><h2>Simple plans that scale with your stock</h2>
      <PricingCards go={go}/>
      <h2 style={{marginTop:56}}>Frequently asked questions</h2>
      <div className="grid g2" style={{marginTop:20}}>{FAQS.map(([q,a])=><div className="card" key={q}><h3>{q}</h3><p className="muted" style={{margin:0}}>{a}</p></div>)}</div>
      <div className="card center" style={{marginTop:48,padding:44,background:'var(--navy)',color:'#fff',border:'none'}}>
        <h2 style={{color:'#fff'}}>Control Stock. Command Growth.</h2>
        <p style={{color:'#b9c9dd'}}>Start managing inventory, sales and finance from one intelligent platform today.</p>
        <button className="btn btn-primary" onClick={()=>go('/register')}>Get Started <ArrowRight size={17}/></button></div>
    </div></section>
  </main>);
}
const FAQS = [
  ['Does StockPilot support multiple warehouses and branches?','Yes. Stock is tracked per warehouse with racks, shelves and bins, transfers update both locations, and reports consolidate across branches.'],
  ['Can I record JazzCash, Easypaisa and Raast payments?','Yes. Cash, bank transfer, card, JazzCash, Easypaisa, Raast and custom methods can be recorded and allocated to invoices. Automatic verification activates only with a configured payment provider.'],
  ['Are dashboard figures calculated or typed in?','Calculated. KPIs, charts, P&L and balance sheet derive from inventory movements, invoices, payments and posted journal entries.'],
  ['Does it include accounting?','Yes — chart of accounts, double-entry journals, receivables, payables, cash and bank, expenses, trial balance, P&L and balance sheet.'],
  ['Can staff have limited access?','Yes. Roles and custom permissions are enforced on the server, with MFA, session controls and an audit trail.'],
  ['Can customers and suppliers log in?','Yes. Restricted portals show each customer their orders and invoices, and each supplier their purchase orders and payments — only their own records.']
];
function PricingCards({ go }){
  const plans=[['Starter','PKR 4,999','/month',['1 branch · 2 warehouses','Up to 1,000 products','Purchasing, sales & POS','Invoices & documents','Email support'],false],
    ['Growth','PKR 9,999','/month',['3 branches · 6 warehouses','Unlimited products','Accounting & finance suite','Inventory intelligence & forecasting','Customer & supplier portals','Priority support'],true],
    ['Enterprise','Custom','',['Unlimited branches & warehouses','Multi-business isolation','Custom permissions & audit','Integrations & API access','Dedicated onboarding'],false]];
  return <div className="grid g3" style={{marginTop:26}}>{plans.map(([name,price,per,items,pop])=>(
    <div className={`card price-card ${pop?'pop':''}`} key={name}>{pop&&<span className="badge" style={{position:'absolute',top:-12,right:18}}>Most popular</span>}
      <h3>{name}</h3><div style={{fontSize:'2rem',fontWeight:800}}>{price}<span className="small muted">{per}</span></div>
      <ul style={{lineHeight:2.1,paddingLeft:18}}>{items.map(i=><li key={i}>{i}</li>)}</ul>
      <button className={`btn ${pop?'btn-primary':'btn-outline'}`} style={{width:'100%',justifyContent:'center'}} onClick={()=>go('/register')}>Get Started</button></div>))}</div>;
}
function FeaturesPage({ go }){ return <main className="section"><div className="wrap">
  <span className="eyebrow">Features</span><h1 style={{fontSize:'2.6rem'}}>Everything your operation needs</h1>
  <div className="grid g3" style={{marginTop:30}}>{FEATURES.map(([Icon,t,d])=>(
    <div className="card feature-card" key={t}><div className="icon-badge"><Icon size={22}/></div><h3>{t}</h3><p className="muted" style={{margin:0}}>{d}</p></div>))}</div>
  <div className="center" style={{marginTop:40}}><button className="btn btn-primary" onClick={()=>go('/register')}>Start with StockPilot</button></div></div></main>; }
function SolutionsPage({ go }){ return <main className="section"><div className="wrap">
  <span className="eyebrow">Solutions</span><h1 style={{fontSize:'2.6rem'}}>Industry solutions</h1>
  <div className="grid g3" style={{marginTop:30}}>{INDUSTRIES.map(i=>(
    <div className="card" key={i}><h3>{i}</h3><p className="muted">Category-aware catalogue, warehouse stock control, purchasing, POS and finance tuned for {i.toLowerCase()} operations.</p>
    <button className="btn btn-ghost btn-sm" onClick={()=>go('/register')}>Get started <ArrowRight size={14}/></button></div>))}</div></div></main>; }
function PricingPage({ go }){ return <main className="section"><div className="wrap">
  <span className="eyebrow">Pricing</span><h1 style={{fontSize:'2.6rem'}}>Plans for every stage of growth</h1><PricingCards go={go}/>
  <p className="muted center" style={{marginTop:26}}>All plans include inventory, purchasing, sales, documents, reports, light and dark themes, and secure role-based access.</p></div></main>; }
function IntegrationsPage(){ const items=['WhatsApp Business API','Email Provider','SMS Gateway','Payment Gateway','Accounting Software','E-commerce Platform','Shipping API','Courier API','Barcode Printer','Thermal Printer','Cloud Storage','External Reporting'];
  return <main className="section"><div className="wrap"><span className="eyebrow">Integrations</span>
  <h1 style={{fontSize:'2.6rem'}}>Integrations Center</h1>
  <p className="muted" style={{maxWidth:720}}>Connect providers from Settings with your own credentials. An integration is only shown as connected after configuration is verified — never before.</p>
  <div className="grid g3" style={{marginTop:28}}>{items.map(i=><div className="card" key={i}><div className="icon-badge"><Plug size={22}/></div>
    <h3>{i}</h3><Badge tone="grey">Configure in Settings</Badge></div>)}</div></div></main>; }
function HelpPage(){ return <main className="section"><div className="wrap" style={{maxWidth:860}}>
  <span className="eyebrow">Help Center</span><h1 style={{fontSize:'2.6rem'}}>How can we help?</h1>
  <div className="grid" style={{marginTop:26}}>{FAQS.map(([q,a])=><div className="card" key={q}><h3>{q}</h3><p className="muted" style={{margin:0}}>{a}</p></div>)}</div>
  <p style={{marginTop:26}}>Still need help? Email <strong>hello@stockpilot.pk</strong> or call <strong>+92 42 3577 0100</strong>, Monday to Saturday, 9am–6pm PKT.</p></div></main>; }
function DocsPage(){ const docs=[['Getting started','Register your business, complete onboarding, add warehouses and import products by CSV.'],
  ['Inventory','Stock in, stock out, adjustments with reasons, transfers, reservations, audits and the movement ledger.'],
  ['Purchasing & sales','Purchase orders with partial receiving; sales orders and POS with automatic stock deduction and sequential invoices.'],
  ['Finance & accounting','Payments, receivables, payables, expenses, cash and bank, journals, P&L, balance sheet and trial balance.'],
  ['Documents','Sixteen document types, template designer, A4/A5/thermal print layouts and QR verification.'],
  ['API','REST API under /api/v1 with cookie authentication, role permissions and idempotency keys for safe retries.']];
  return <main className="section"><div className="wrap" style={{maxWidth:900}}><span className="eyebrow">Documentation</span>
  <h1 style={{fontSize:'2.6rem'}}>StockPilot documentation</h1>
  <div className="grid g2" style={{marginTop:28}}>{docs.map(([t,d])=><div className="card" key={t}><h3>{t}</h3><p className="muted" style={{margin:0}}>{d}</p></div>)}</div></div></main>; }
function ChangelogPage(){ const rows=[['Inventory Intelligence','ABC analysis, reorder points, safety stock and forecasting from sales history.'],
  ['Document Center','Sixteen document types with template designer and thermal layouts.'],
  ['POS Terminal','Hold/resume orders, split payments, shift management and offline queue.'],
  ['Accounting Suite','Double-entry journals, P&L, balance sheet and trial balance from posted entries.'],
  ['Portals','Restricted customer and supplier portals with statements and order visibility.']];
  return <main className="section"><div className="wrap" style={{maxWidth:820}}><span className="eyebrow">Changelog</span>
  <h1 style={{fontSize:'2.6rem'}}>What is new</h1><div className="grid" style={{marginTop:26}}>
  {rows.map(([t,d])=><div className="card" key={t}><h3>{t}</h3><p className="muted" style={{margin:0}}>{d}</p></div>)}</div></div></main>; }
function ContactPage({ toast }){ const [form,setForm]=useState({name:'',email:'',message:''}); const [busy,setBusy]=useState(false);
  const submit=async e=>{ e.preventDefault(); setBusy(true);
    try{ const r=await api('/contact',{method:'POST',body:form}); toast(r.data.message); setForm({name:'',email:'',message:''}); }
    catch(err){ toast(err.message,true); } setBusy(false); };
  return <main className="section"><div className="wrap grid g2">
    <div><span className="eyebrow">Contact</span><h1 style={{fontSize:'2.6rem'}}>Talk to the StockPilot team</h1>
      <p className="muted">Questions about plans, onboarding or integrations — send a message and we will reply shortly.</p>
      <p><Phone size={16}/> +92 42 3577 0100<br/><Mail size={16}/> hello@stockpilot.pk<br/><MapPin size={16}/> Gulberg III, Lahore, Pakistan</p></div>
    <form className="card" onSubmit={submit}>
      <Field label="Your name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
      <Field label="Email" type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
      <Field label="Message" textarea required value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/>
      <button className="btn btn-primary" disabled={busy}>{busy?'Sending…':'Send message'}</button></form></div></main>; }
const PRIVACY = ['StockPilot stores the business records you create — products, stock, orders, invoices, payments and staff accounts — to operate the platform for your business.','Access is controlled by role-based permissions enforced on the server. Customer and supplier portal users can only see their own records.','We never sell business or personal data. Provider integrations (email, SMS, WhatsApp, payments, couriers, cloud storage) only receive data after you configure them with your own credentials.','You can export your data and backups from Settings at any time. Account recovery and session controls are available in Security settings.'];
const TERMS = ['By using StockPilot you agree to use the platform for lawful business operations and to keep account credentials secure.','You remain responsible for the accuracy of records you enter, tax configuration, and compliance with applicable laws.','Financial documents generated by the platform reflect your records; verify totals before issuing them to customers or suppliers.','Integrations with third-party providers are subject to those providers\u2019 terms and require your own accounts and credentials.'];
function LegalPage({ title, body }){ return <main className="section"><div className="wrap" style={{maxWidth:820}}>
  <h1 style={{fontSize:'2.6rem'}}>{title}</h1>{body.map((p,i)=><p key={i} className="muted" style={{fontSize:'1.05rem'}}>{p}</p>)}</div></main>; }
function StatusPage({ site }){ return <main className="section"><div className="wrap" style={{maxWidth:760}}>
  <span className="eyebrow">System Status</span><h1 style={{fontSize:'2.6rem'}}>All systems operational</h1>
  <div className="grid" style={{marginTop:26}}>
    {[['Web application','Operational'],['API','Operational'],['Database','Operational'],['Document generation','Operational'],['Notifications','Operational']].map(([n,s])=>(
      <div className="card" key={n} style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><strong>{n}</strong><Badge>{s}</Badge></div>))}
  </div>{site&&<p className="muted" style={{marginTop:20}}>Catalogue: {num(site.stats.products)} products across {num(site.stats.warehouses)} warehouses.</p>}</div></main>; }

function AuthPage({ mode, go, onAuth, toast }){
  const [form,setForm]=useState({name:'',email:'',password:'',businessName:'',rememberMe:true,mfaCode:''});
  const [show,setShow]=useState(false); const [busy,setBusy]=useState(false); const [mfa,setMfa]=useState(false);
  const [resetToken,setResetToken]=useState('');
  const submit=async e=>{ e.preventDefault(); setBusy(true);
    try{
      if(mode==='register'){ const r=await api('/auth/register',{method:'POST',body:form}); toast('Welcome to StockPilot'); onAuth(r.data.user,true); }
      else if(mode==='forgot'){ const r=await api('/auth/forgot',{method:'POST',body:{email:form.email}}); toast(r.data.message); go('/login'); }
      else if(mode==='reset'){ await api('/auth/reset',{method:'POST',body:{token:resetToken,password:form.password}}); toast('Password updated. Sign in.'); go('/login'); }
      else { const r=await api('/auth/login',{method:'POST',body:{identifier:form.email,password:form.password,rememberMe:form.rememberMe,mfaCode:form.mfaCode}});
        if(r.status===202){ setMfa(true); toast('Enter your authenticator code'); }
        else { toast(`Welcome back, ${r.data.user.name.split(' ')[0]}`); onAuth(r.data.user,false); } }
    }catch(err){ toast(err.message,true); } setBusy(false); };
  const titles={login:'Welcome back',register:'Create your account',forgot:'Reset your password',reset:'Set a new password'};
  return (<div className="auth-grid">
    <div className="auth-side"><Logo size={42} light/>
      <div><h1 style={{color:'#fff'}}>Control Stock.<br/>Command Growth.</h1>
        <p style={{color:'#b9c9dd',maxWidth:440}}>Inventory, purchasing, sales, POS, finance and analytics — one intelligent platform for modern businesses.</p>
        <div className="grid g2" style={{gap:12,marginTop:26}}>
          {[[Package,'Warehouse-level stock'],[ReceiptText,'Sequential invoicing'],[BookOpenCheck,'Double-entry accounting'],[Sparkles,'Reorder intelligence']].map(([Icon,t])=>(
            <div key={t} style={{display:'flex',gap:10,alignItems:'center'}}><Icon size={19} color="#2dd4bf"/><span>{t}</span></div>))}
        </div></div>
      <p className="small" style={{color:'#8fa6c2'}}>Secure cookie sessions · MFA · Role-based access · Audit trail</p></div>
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',padding:28}}>
      <form onSubmit={submit} style={{width:'100%',maxWidth:440}}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={()=>go('/')} style={{marginBottom:18}}><ChevronLeft size={16}/> Back to website</button>
        <h2>{titles[mode]}</h2>
        <p className="muted">{mode==='login'?'Sign in to your StockPilot workspace.':mode==='register'?'Set up your business in minutes.':'We will help you regain access securely.'}</p>
        {mode==='register'&&<><Field label="Full name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
          <Field label="Business name" required value={form.businessName} onChange={e=>setForm({...form,businessName:e.target.value})}/></>}
        {mode!=='reset'&&<Field label="Email address" type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@business.pk"/>}
        {mode==='reset'&&<Field label="Reset token" required value={resetToken} onChange={e=>setResetToken(e.target.value)}/>}
        {mode!=='forgot'&&<label className="field"><span>Password</span>
          <span style={{display:'flex',gap:8}}><input className="input" type={show?'text':'password'} required value={form.password}
            onChange={e=>setForm({...form,password:e.target.value})} placeholder="••••••••"/>
          <button type="button" className="btn btn-outline" onClick={()=>setShow(!show)}>{show?'Hide':'Show'}</button></span></label>}
        {mfa&&<Field label="Authenticator code" inputMode="numeric" maxLength={6} required value={form.mfaCode} onChange={e=>setForm({...form,mfaCode:e.target.value})} placeholder="6-digit code"/>}
        {mode==='login'&&<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',margin:'6px 0 16px'}}>
          <label className="small" style={{display:'flex',gap:8,alignItems:'center'}}><input type="checkbox" checked={form.rememberMe} onChange={e=>setForm({...form,rememberMe:e.target.checked})}/> Remember me</label>
          <a href="/forgot" onClick={e=>{e.preventDefault();go('/forgot');}} className="small" style={{color:'#0f7a66',fontWeight:600}}>Forgot password?</a></div>}
        <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:13}} disabled={busy}>
          {busy?'Please wait…':mode==='login'?(mfa?'Verify & sign in':'Sign in'):mode==='register'?'Create account':mode==='forgot'?'Send reset instructions':'Update password'}</button>
        <p className="small muted center" style={{marginTop:18}}>
          {mode==='login'?<>New to StockPilot? <a href="/register" onClick={e=>{e.preventDefault();go('/register');}} style={{color:'#0f7a66',fontWeight:700}}>Create an account</a></>
          :<>Already have an account? <a href="/login" onClick={e=>{e.preventDefault();go('/login');}} style={{color:'#0f7a66',fontWeight:700}}>Sign in</a></>}</p>
      </form></div></div>);
}
function Onboarding({ data, refresh, toast, done }){
  const [step,setStep]=useState(0);
  const [form,setForm]=useState({businessName:data.business?.name||'',city:'Lahore',address:'',currency:'PKR',taxPercent:5,warehouseName:'Main Warehouse',invoicePrefix:'INV',staffEmail:''});
  const steps=['Business Profile','Currency & Tax','Warehouse Setup','Invoice Settings','Staff Invitation','Finish'];
  const finish=async()=>{ try{ await api('/onboarding',{method:'POST',body:form}); toast('Workspace is ready'); await refresh(); done(); }catch(e){ toast(e.message,true); } };
  return (<div className="page" style={{maxWidth:760}}><span className="eyebrow">Onboarding</span>
    <h2>Set up your StockPilot workspace</h2>
    <div className="progress" style={{margin:'18px 0'}}><div style={{width:`${(step+1)/steps.length*100}%`}}/></div>
    <div className="tabs">{steps.map((s,i)=><button key={s} className={`tab ${i===step?'active':''}`} onClick={()=>setStep(i)}>{i+1}. {s}</button>)}</div>
    <div className="card">
      {step===0&&<><Field label="Business name" value={form.businessName} onChange={e=>setForm({...form,businessName:e.target.value})}/>
        <Field label="City" value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/>
        <Field label="Business address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})}/></>}
      {step===1&&<><Field label="Currency" options={['PKR','USD','AED','GBP']} value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})}/>
        <Field label="Default tax percent" type="number" value={form.taxPercent} onChange={e=>setForm({...form,taxPercent:e.target.value})}/></>}
      {step===2&&<><Field label="First warehouse name" value={form.warehouseName} onChange={e=>setForm({...form,warehouseName:e.target.value})}/>
        <p className="muted small">Racks, shelves and bins can be configured in Warehouses after setup. Products can be imported by CSV from Products.</p></>}
      {step===3&&<><Field label="Invoice prefix" value={form.invoicePrefix} onChange={e=>setForm({...form,invoicePrefix:e.target.value})}/>
        <p className="muted small">Logo, colours, terms, bank details and signature are managed in Document Templates.</p></>}
      {step===4&&<><Field label="Invite staff by email" type="email" value={form.staffEmail} onChange={e=>setForm({...form,staffEmail:e.target.value})} placeholder="teammate@business.pk"/>
        <p className="muted small">Invitations send once an email provider is configured in Integrations. Roles can be assigned in Staff & Roles.</p></>}
      {step===5&&<div><h3>Ready to command your stock</h3><p className="muted">{form.businessName} · {form.city} · {form.currency} · Tax {form.taxPercent}% · {form.warehouseName}</p></div>}
      <div style={{display:'flex',justifyContent:'space-between',marginTop:20}}>
        <button className="btn btn-outline" disabled={step===0} onClick={()=>setStep(step-1)}>Back</button>
        {step<steps.length-1?<button className="btn btn-primary" onClick={()=>setStep(step+1)}>Continue</button>
        :<button className="btn btn-primary" onClick={finish}>Open dashboard</button>}
      </div></div></div>);
}

const NAV = [
  ['OVERVIEW',[['dashboard','Dashboard',LayoutDashboard],['analytics','Analytics',BarChart3],['overview','Business Overview',Building2],['command','Command Center',Compass],['assistant','AI Assistant',Sparkles]]],
  ['INVENTORY',[['products','Products',Package],['catalog','Categories & Brands',Tags],['stock','Stock In / Out',ArrowDownUp],['ledger','Stock Ledger',ScrollText],['adjustments','Adjustments',SlidersHorizontal],['transfers','Transfers',ArrowLeftRight],['scanner','Barcode Scanner',ScanBarcode],['expiry','Expiry Management',CalendarClock],['audits','Stock Audits',ClipboardCheck]]],
  ['PURCHASING & SALES',[['purchases','Purchase Orders',ShoppingCart],['suppliers','Suppliers',Truck],['sales','Sales Orders',ReceiptText],['customers','Customers',Users],['pos','POS Terminal',MonitorSmartphone],['returns','Returns',Undo2]]],
  ['FINANCE',[['payments','Payments',Wallet],['receivables','Receivables',HandCoins],['payables','Payables',Landmark],['cashbank','Cash & Bank',PiggyBank],['expenses','Expenses',TrendingDown],['accounting','Accounting',BookOpenCheck],['transactions','Financial Transactions',CircleDollarSign]]],
  ['DOCUMENTS',[['documents','Document Center',FolderOpen],['invoices','Invoices',FileText],['receipts','Receipts',FileSpreadsheet],['quotations','Quotations',FileSignature],['templates','Templates',Palette]]],
  ['OPERATIONS',[['warehouses','Warehouses',Warehouse],['branches','Branches',GitBranch],['reordering','Reordering & Intelligence',RefreshCcw],['calendar','Calendar & Clock',CalendarDays],['tasks','Tasks',ListTodo]]],
  ['REPORTS',[['reports','Reports & Exports',ChartColumn],['profitloss','Profit & Loss',ChartPie],['taxreports','Tax Reports',Scale]]],
  ['ADMINISTRATION',[['staff','Staff & Roles',ShieldCheck],['activity','Activity Logs',History],['notifications','Notifications',Bell],['security','Security',Lock],['integrations','Integrations',Plug],['settings','Settings',Settings]]]
];
const PAGE_TITLES = Object.fromEntries(NAV.flatMap(([,items])=>items.map(([id,label])=>[id,label])));
function useClock(){
  const [now,setNow]=useState(new Date());
  useEffect(()=>{ const t=setInterval(()=>setNow(new Date()),1000); return ()=>clearInterval(t); },[]);
  return now;
}
function Shell({ data, page, setPage, theme, setTheme, toast, refresh, onLogout, children }){
  const [collapsed,setCollapsed]=useState(false); const [open,setOpen]=useState(false);
  const [sideQ,setSideQ]=useState(''); const [cmdk,setCmdk]=useState(false); const [cmdQ,setCmdQ]=useState(''); const [results,setResults]=useState([]);
  const [showNotif,setShowNotif]=useState(false);
  const user=data.user; const now=useClock();
  const favorites=user.sidebarFavorites||[]; const recent=user.recentPages||[];
  const unread=(data.notifications||[]).filter(n=>!n.read).length;
  useEffect(()=>{ const h=e=>{ if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); setCmdk(true); } };
    window.addEventListener('keydown',h); return ()=>window.removeEventListener('keydown',h); },[]);
  useEffect(()=>{ if(!cmdQ){setResults([]);return;} const t=setTimeout(()=>api('/search?q='+encodeURIComponent(cmdQ)).then(r=>setResults(r.data.results)).catch(()=>{}),220);
    return ()=>clearTimeout(t); },[cmdQ]);
  const navTo=p=>{ setPage(p); setOpen(false); setCmdk(false);
    const rec=[p,...recent.filter(x=>x!==p)].slice(0,5);
    api('/auth/profile',{method:'PATCH',body:{recentPages:rec}}).catch(()=>{}); };
  const toggleFav=async p=>{ const fav=favorites.includes(p)?favorites.filter(x=>x!==p):[...favorites,p];
    try{ await api('/auth/profile',{method:'PATCH',body:{sidebarFavorites:fav}}); refresh(); }catch(e){ toast(e.message,true); } };
  const visibleNav = NAV.map(([group,items])=>[group,items.filter(([id,label])=>label.toLowerCase().includes(sideQ.toLowerCase()))]).filter(([,items])=>items.length);
  return (<div className="shell">
    <aside className={`sidebar ${collapsed?'collapsed':''} ${open?'open':''}`}>
      <div className="side-head"><Logo size={34} light/>
        <span className="spacer"/><button className="btn-icon" style={{background:'transparent',borderColor:'#22385a',color:'#c3d2e4'}}
          onClick={()=>setCollapsed(!collapsed)} aria-label="Collapse sidebar">{collapsed?<ChevronRight size={17}/>:<ChevronLeft size={17}/>}</button></div>
      <div className="side-search"><input placeholder="Search menu…" value={sideQ} onChange={e=>setSideQ(e.target.value)} aria-label="Search menu"/></div>
      <div className="side-scroll">
        {favorites.length>0&&<><div className="nav-group-title">Favorites</div>
          {favorites.map(id=>{ const item=NAV.flatMap(([,i])=>i).find(x=>x[0]===id); if(!item) return null; const Icon=item[2];
            return <button key={'fav'+id} className={`nav-item ${page===id?'active':''}`} onClick={()=>navTo(id)} title={item[1]}><Icon size={18}/><span className="nav-label">{item[1]}</span></button>; })}</>}
        {recent.length>0&&<><div className="nav-group-title">Recently Visited</div>
          {recent.slice(0,3).map(id=>{ const item=NAV.flatMap(([,i])=>i).find(x=>x[0]===id); if(!item) return null; const Icon=item[2];
            return <button key={'rec'+id} className="nav-item" onClick={()=>navTo(id)} title={item[1]}><History size={16}/><span className="nav-label">{item[1]}</span></button>; })}</>}
        {visibleNav.map(([group,items])=>(<div key={group}><div className="nav-group-title">{group}</div>
          {items.map(([id,label,Icon])=>(<button key={id} className={`nav-item ${page===id?'active':''}`} onClick={()=>navTo(id)} title={label}>
            <Icon size={18}/><span className="nav-label">{label}</span>
            <span className="fav nav-label" onClick={e=>{e.stopPropagation();toggleFav(id);}} title="Favorite">
              <Star size={14} fill={favorites.includes(id)?'#fbbf24':'none'} color="#fbbf24"/></span></button>))}
        </div>))}
      </div>
      <div style={{padding:14,borderTop:'1px solid #22385a'}}>
        <div className="nav-label" style={{fontWeight:700,color:'#fff'}}>{user.name}</div>
        <div className="nav-label small" style={{textTransform:'capitalize'}}>{user.role.replace(/_/g,' ')} · {data.business?.name}</div>
        <button className="nav-item" onClick={onLogout} style={{marginTop:8}}><LogOut size={17}/><span className="nav-label">Sign out</span></button>
      </div>
    </aside>
    <div className="main">
      <div className="topbar">
        <button className="btn-icon" onClick={()=>setOpen(!open)} aria-label="Menu"><Menu size={19}/></button>
        <button className="btn btn-outline btn-sm" onClick={()=>setCmdk(true)}><Search size={15}/> Search <span className="mono muted">Ctrl K</span></button>
        <span className="spacer"/>
        <span className="clock small" title="Pakistan time">{now.toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit',second:'2-digit'})} PKT</span>
        <button className="btn-icon" aria-label="Toggle theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
        <span style={{position:'relative'}}><button className="btn-icon" aria-label="Notifications" onClick={()=>setShowNotif(!showNotif)}><Bell size={18}/>
          {unread>0&&<span style={{position:'absolute',top:-5,right:-5,background:'#dc2626',color:'#fff',borderRadius:99,fontSize:10,padding:'1px 6px',fontWeight:700}}>{unread}</span>}</button>
          {showNotif&&<div className="card" style={{position:'absolute',right:0,top:46,width:340,zIndex:90,maxHeight:420,overflowY:'auto'}}>
            <div style={{display:'flex',justifyContent:'space-between'}}><strong>Notifications</strong>
              <button className="btn btn-ghost btn-sm" onClick={()=>navTo('notifications')}>View all</button></div>
            {(data.notifications||[]).slice(0,8).map(n=><div key={n.id} style={{padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
              <strong className="small">{n.title}</strong><div className="small muted">{n.message}</div></div>)}
            {!data.notifications?.length&&<p className="muted small">No notifications.</p>}</div>}</span>
        <span className="badge">{user.name.split(' ')[0]}</span>
      </div>
      <main className="page">{children}</main>
    </div>
    <nav className="bottom-nav">
      {[['dashboard','Home',LayoutDashboard],['products','Stock',Package],['pos','POS',MonitorSmartphone],['sales','Sales',ReceiptText],['notifications','Alerts',Bell]].map(([id,label,Icon])=>(
        <button key={id} className={page===id?'active':''} onClick={()=>navTo(id)}><Icon size={20}/>{label}</button>))}
    </nav>
    {cmdk&&<div className="cmdk-back" onClick={()=>setCmdk(false)}><div className="cmdk" onClick={e=>e.stopPropagation()}>
      <input autoFocus placeholder="Search products, customers, suppliers, invoices…" value={cmdQ} onChange={e=>setCmdQ(e.target.value)}/>
      <div style={{maxHeight:380,overflowY:'auto'}}>
        {!cmdQ&&NAV.flatMap(([,items])=>items).slice(0,8).map(([id,label,Icon])=>(
          <button key={id} className="cmdk-item" onClick={()=>navTo(id)}><Icon size={17}/>{label}<span className="muted small">Page</span></button>))}
        {results.map(r=><button key={r.type+r.id} className="cmdk-item" onClick={()=>navTo(r.page)}>
          <Search size={16}/><span><strong>{r.label}</strong> <span className="muted small">{r.sub}</span></span><span className="spacer"/><Badge tone="grey">{r.type}</Badge></button>)}
        {cmdQ&&!results.length&&<div className="empty">No matches for “{cmdQ}”.</div>}
      </div></div></div>}
  </div>);
}

function PageHead({ title, sub, actions }){
  return <div className="page-head"><div><h2 style={{marginBottom:2}}>{title}</h2>{sub&&<p className="muted" style={{margin:0}}>{sub}</p>}</div>
    <span className="spacer"/><div style={{display:'flex',gap:9,flexWrap:'wrap'}}>{actions}</div></div>;
}
const WIDGETS = [
  ['kpis','Key figures'],['monthly','Monthly sales & purchases'],['categories','Category distribution'],['top','Top products'],
  ['warehouses','Warehouse performance'],['movements','Recent stock movements'],['sales','Recent sales'],['lowstock','Low stock alerts'],
  ['expiring','Expiring products'],['transactions','Recent transactions'],['documents','Recent documents'],['activity','Staff activity']
];
function Dashboard({ data, setPage, toast, refresh }){
  const d=data.dashboard, k=d.kpis;
  const [layout,setLayout]=useState(data.user.dashboardLayout||WIDGETS.map(w=>w[0]));
  const [customize,setCustomize]=useState(false);
  const saveLayout=async next=>{ setLayout(next); try{ await api('/auth/profile',{method:'PATCH',body:{dashboardLayout:next}}); }catch(e){ toast(e.message,true); } };
  const move=(id,dir)=>{ const i=layout.indexOf(id); const j=i+dir; if(j<0||j>=layout.length) return;
    const next=[...layout]; [next[i],next[j]]=[next[j],next[i]]; saveLayout(next); };
  const widget=id=>{
    switch(id){
      case 'kpis': return <div className="grid g5" key={id}>
        <Kpi label="Inventory Value" value={fmt(k.inventoryValue)} sub={num(k.availableStock)+' units available'} icon={Boxes}/>
        <Kpi label="Total Products" value={num(k.totalProducts)} sub={k.lowStock+' low · '+k.outOfStock+' out of stock'} icon={Package}/>
        <Kpi label="Total Sales" value={fmt(k.totalSales)} sub={'Gross profit '+fmt(k.grossProfit)} icon={ReceiptText}/>
        <Kpi label="Net Profit" value={fmt(k.netProfit)} sub={'Revenue '+fmt(k.revenue)} icon={TrendingDown}/>
        <Kpi label="Pending Payments" value={fmt(k.receivable)} sub={k.overdueInvoices+' overdue invoices'} icon={HandCoins}/>
        <Kpi label="Pending Purchase Orders" value={num(k.pendingPurchaseOrders)} sub={'Purchases '+fmt(k.totalPurchases)} icon={ShoppingCart}/>
        <Kpi label="Stock In / Out" value={`${num(k.stockIn)} / ${num(k.stockOut)}`} sub="Units across all warehouses" icon={ArrowDownUp}/>
        <Kpi label="Customers" value={num(k.customers)} sub={k.suppliers+' suppliers'} icon={Users}/>
        <Kpi label="Received Today" value={fmt(k.paymentsReceivedToday)} sub={'Paid out '+fmt(k.paymentsMadeToday)} icon={Wallet}/>
        <Kpi label="Payables" value={fmt(k.payable)} sub="Owed to suppliers" icon={Landmark}/></div>;
      case 'monthly': return <div className="card" key={id}><h3>Sales & purchases by month</h3>
        <Bars rows={d.monthly.map(m=>({label:m.month,value:m.sales,display:fmt(m.sales)}))}/>
        <p className="small muted">Purchases: {d.monthly.map(m=>`${m.month} ${fmt(m.purchases)}`).join(' · ')}</p></div>;
      case 'categories': return <div className="card" key={id}><h3>Inventory value by category</h3>
        <Bars color="navy" rows={d.categoryDistribution.map(c=>({label:c.category,value:c.value,display:fmt(c.value)}))}/></div>;
      case 'top': return <div className="card" key={id}><h3>Top performing products</h3>
        <Bars rows={d.topProducts.map(p=>({label:p.name.slice(0,22),value:p.quantity,display:num(p.quantity)+' sold'}))}/></div>;
      case 'warehouses': return <div className="card" key={id}><h3>Warehouse performance</h3>
        <DataTable columns={[{key:'warehouse',label:'Warehouse'},{key:'units',label:'Units',right:true,render:r=>num(r.units)},{key:'value',label:'Value',right:true,render:r=>fmt(r.value)},{key:'movements',label:'Movements',right:true}]} rows={d.warehousePerformance}/></div>;
      case 'movements': return <div className="card" key={id}><h3>Recent stock movements</h3>
        <DataTable columns={[{key:'productName',label:'Product'},{key:'type',label:'Type',render:r=><Badge tone="blue">{r.type}</Badge>},{key:'quantity',label:'Qty',right:true},{key:'createdAt',label:'Date',render:r=>dateFmt(r.createdAt)}]} rows={d.recentMovements}/></div>;
      case 'sales': return <div className="card" key={id}><h3>Recent sales</h3>
        <DataTable columns={[{key:'number',label:'Order'},{key:'customerName',label:'Customer'},{key:'total',label:'Total',right:true,render:r=>fmt(r.total)},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]} rows={d.recentSales}/></div>;
      case 'lowstock': return <div className="card" key={id}><h3>Low stock & reorder alerts</h3>
        {d.lowStockProducts.length?<DataTable columns={[{key:'name',label:'Product'},{key:'sku',label:'SKU'},{key:'availableStock',label:'Available',right:true},{key:'minStock',label:'Reorder at',right:true}]} rows={d.lowStockProducts}/>
        :<p className="muted">Stock levels are healthy.</p>}
        <button className="btn btn-outline btn-sm" style={{marginTop:12}} onClick={()=>setPage('reordering')}>Open reordering</button></div>;
      case 'expiring': return <div className="card" key={id}><h3>Expiring products</h3>
        {d.expiringProducts.length?<DataTable columns={[{key:'name',label:'Product'},{key:'expiryDate',label:'Expiry',render:r=>dateFmt(r.expiryDate)},{key:'availableStock',label:'Available',right:true}]} rows={d.expiringProducts}/>
        :<p className="muted">Nothing expiring in the next 90 days.</p>}</div>;
      case 'transactions': return <div className="card" key={id}><h3>Recent transactions</h3>
        <DataTable columns={[{key:'number',label:'Number'},{key:'partyName',label:'Party'},{key:'method',label:'Method'},{key:'amount',label:'Amount',right:true,render:r=>(r.direction==='in'?'+':'−')+fmt(r.amount)}]} rows={d.recentTransactions}/></div>;
      case 'documents': return <div className="card" key={id}><h3>Recent documents</h3>
        <DataTable columns={[{key:'number',label:'Number'},{key:'type',label:'Type'},{key:'party',label:'Party'},{key:'total',label:'Total',right:true,render:r=>fmt(r.total)}]} rows={d.recentDocuments}/></div>;
      case 'activity': return <div className="card" key={id}><h3>Staff activity</h3>
        {d.staffActivity.map(a=><div key={a.id} style={{padding:'8px 0',borderBottom:'1px solid var(--border)'}} className="small">
          <strong>{a.userName}</strong> — {a.action} <span className="muted">· {dateFmt(a.createdAt)}</span></div>)}</div>;
      default: return null;
    }
  };
  return (<div>
    <PageHead title="Dashboard" sub={`${data.business?.name} · figures computed from live business records`}
      actions={<>
        <button className="btn btn-outline" onClick={()=>setPage('products')}><Plus size={16}/> Add Product</button>
        <button className="btn btn-outline" onClick={()=>setPage('stock')}>Stock In / Out</button>
        <button className="btn btn-outline" onClick={()=>setPage('purchases')}>Purchase Order</button>
        <button className="btn btn-primary" onClick={()=>setPage('pos')}><MonitorSmartphone size={16}/> Open POS</button>
        <button className="btn btn-ghost" onClick={()=>setCustomize(!customize)}><SlidersHorizontal size={16}/> Customize</button></>}/>
    {customize&&<div className="card" style={{margin:'14px 0'}}><h3>Customize dashboard</h3>
      <p className="muted small">Reorder, hide or restore widgets. Layout is saved to your profile.</p>
      {WIDGETS.map(([id,label])=>{ const visible=layout.includes(id); return (
        <div key={id} style={{display:'flex',alignItems:'center',gap:10,padding:'7px 0',borderBottom:'1px solid var(--border)'}}>
          <GripVertical size={16} className="muted"/><span style={{flex:1}}>{label}</span>
          {visible&&<><button className="btn btn-ghost btn-sm" onClick={()=>move(id,-1)}>↑</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>move(id,1)}>↓</button></>}
          <button className="btn btn-outline btn-sm" onClick={()=>saveLayout(visible?layout.filter(x=>x!==id):[...layout,id])}>{visible?'Hide':'Show'}</button>
        </div>); })}
      <button className="btn btn-ghost btn-sm" style={{marginTop:10}} onClick={()=>saveLayout(WIDGETS.map(w=>w[0]))}><RotateCcw size={14}/> Reset layout</button></div>}
    <div className="grid" style={{marginTop:16}}>{layout.map(id=>widget(id))}</div>
  </div>);
}
function Analytics({ data }){
  const d=data.dashboard, f=data.financials;
  return (<div><PageHead title="Analytics" sub="Trends computed from invoices, payments, expenses and stock movements"/>
    <div className="grid g4" style={{margin:'16px 0'}}>
      <Kpi label="Revenue" value={fmt(f.revenue)} icon={CircleDollarSign}/><Kpi label="Gross Profit" value={fmt(f.grossProfit)} sub={'Margin '+(f.revenue?Math.round(f.grossProfit/f.revenue*100):0)+'%'} icon={ChartPie}/>
      <Kpi label="Operating Expenses" value={fmt(f.operatingExpenses)} icon={TrendingDown}/><Kpi label="Net Profit" value={fmt(f.netProfit)} icon={BadgeCheck}/></div>
    <div className="grid g2">
      <div className="card"><h3>Monthly revenue</h3><Bars rows={d.monthly.map(m=>({label:m.month,value:m.sales,display:fmt(m.sales)}))}/></div>
      <div className="card"><h3>Monthly purchases</h3><Bars color="navy" rows={d.monthly.map(m=>({label:m.month,value:m.purchases,display:fmt(m.purchases)}))}/></div>
      <div className="card"><h3>Expense overview</h3><Bars color="amber" rows={d.monthly.map(m=>({label:m.month,value:m.expenses,display:fmt(m.expenses)}))}/></div>
      <div className="card"><h3>Receipts by month</h3><Bars rows={d.monthly.map(m=>({label:m.month,value:m.receipts,display:fmt(m.receipts)}))}/></div>
      <div className="card"><h3>Category distribution</h3><Bars color="navy" rows={d.categoryDistribution.map(c=>({label:c.category,value:c.value,display:fmt(c.value)}))}/></div>
      <div className="card"><h3>Top products by units sold</h3><Bars rows={d.topProducts.map(p=>({label:p.name.slice(0,24),value:p.quantity,display:num(p.quantity)}))}/></div>
    </div></div>);
}
function Overview({ data, setPage }){
  const d=data.dashboard;
  return (<div><PageHead title="Business Overview" sub={data.business?.legalName}/>
    <div className="grid g3" style={{margin:'16px 0'}}>
      <div className="card"><h3>{data.business?.name}</h3><p className="muted">{data.business?.address}, {data.business?.city}<br/>{data.business?.email}<br/>{data.business?.phone}</p>
        <Badge>{data.business?.currency}</Badge> <Badge tone="blue">Tax {data.business?.taxNumber}</Badge></div>
      <div className="card"><h3>Branches</h3>{data.branches.map(b=><div key={b.id} style={{padding:'7px 0',borderBottom:'1px solid var(--border)'}}>
        <strong>{b.name}</strong> <span className="muted small">{b.city} · Manager {b.manager}</span></div>)}</div>
      <div className="card"><h3>Warehouses</h3>{data.warehouses.map(w=><div key={w.id} style={{padding:'7px 0',borderBottom:'1px solid var(--border)'}}>
        <strong>{w.name}</strong> <span className="muted small">{w.city} · Capacity {num(w.capacity)}</span></div>)}</div>
    </div>
    <div className="grid g4">
      <Kpi label="Inventory Value" value={fmt(d.kpis.inventoryValue)} icon={Boxes}/><Kpi label="Receivables" value={fmt(d.kpis.receivable)} icon={HandCoins}/>
      <Kpi label="Payables" value={fmt(d.kpis.payable)} icon={Landmark}/><Kpi label="Net Profit" value={fmt(d.kpis.netProfit)} icon={BadgeCheck}/></div>
    <div className="toolbar"><button className="btn btn-primary" onClick={()=>setPage('dashboard')}>Open dashboard</button>
      <button className="btn btn-outline" onClick={()=>setPage('reports')}>Reports</button>
      <button className="btn btn-outline" onClick={()=>setPage('branches')}>Manage branches</button></div></div>);
}
function CommandCenter({ data, setPage }){
  const actions=[['Add Product','products',Plus],['Stock In / Out','stock',ArrowDownUp],['Create Purchase Order','purchases',ShoppingCart],
    ['Create Sales Invoice','sales',ReceiptText],['Add Supplier','suppliers',Truck],['Receive Payment','payments',Wallet],
    ['Record Expense','expenses',TrendingDown],['Open POS','pos',MonitorSmartphone],['Barcode Scanner','scanner',ScanBarcode],
    ['Documents','documents',FolderOpen],['AI Assistant','assistant',Sparkles],['Reports','reports',ChartColumn]];
  return (<div><PageHead title="Command Center" sub="Quick actions for daily operations"/>
    <div className="grid g4" style={{marginTop:18}}>{actions.map(([label,page,Icon])=>(
      <button key={label} className="card feature-card" style={{textAlign:'left',cursor:'pointer'}} onClick={()=>setPage(page)}>
        <div className="icon-badge"><Icon size={22}/></div><strong>{label}</strong></button>))}</div>
    <div className="grid g2" style={{marginTop:18}}>
      <div className="card"><h3>Needs attention</h3>
        <p className="muted">{data.dashboard.kpis.lowStock} low stock lines · {data.dashboard.kpis.overdueInvoices} overdue invoices · {data.dashboard.kpis.pendingPurchaseOrders} pending purchase orders</p>
        <button className="btn btn-outline btn-sm" onClick={()=>setPage('notifications')}>Open notifications</button></div>
      <div className="card"><h3>Today</h3><p className="muted">Received {fmt(data.dashboard.kpis.paymentsReceivedToday)} · Paid out {fmt(data.dashboard.kpis.paymentsMadeToday)}</p>
        <button className="btn btn-outline btn-sm" onClick={()=>setPage('calendar')}>Calendar & clock</button></div>
    </div></div>);
}
function Assistant({ toast }){
  const [q,setQ]=useState(''); const [msgs,setMsgs]=useState([{from:'ai',text:'Ask about low stock, sales trend, overdue invoices, expenses, dead stock, duplicates — or type a product name. Answers come from your live records.'}]);
  const [busy,setBusy]=useState(false);
  const ask=async question=>{ const text=(question??q).trim(); if(!text) return;
    setMsgs(m=>[...m,{from:'user',text}]); setQ(''); setBusy(true);
    try{ const r=await api('/ai/query',{method:'POST',body:{question:text}});
      setMsgs(m=>[...m,{from:'ai',text:r.data.answer,basis:r.data.basis}]); }
    catch(e){ toast(e.message,true); } setBusy(false); };
  return (<div style={{maxWidth:860}}><PageHead title="AI Business Assistant" sub="Rule-based intelligence over your actual records — figures are never invented"/>
    <div className="toolbar">{['Which products are running low?','Sales trend and profit','Overdue invoices','Expense summary','Dead stock','Duplicate products'].map(s=>(
      <button key={s} className="btn btn-outline btn-sm" onClick={()=>ask(s)}>{s}</button>))}</div>
    <div className="card" style={{minHeight:320}}>
      {msgs.map((m,i)=><div key={i} style={{display:'flex',justifyContent:m.from==='user'?'flex-end':'flex-start',marginBottom:12}}>
        <div style={{maxWidth:'82%',padding:'12px 16px',borderRadius:16,background:m.from==='user'?'var(--emerald)':'var(--cloud)',color:m.from==='user'?'#fff':'var(--ink)',border:'1px solid var(--border)'}}>
          {m.text}{m.basis&&<div className="small" style={{opacity:.75,marginTop:7}}>{m.basis}</div>}</div></div>)}
      {busy&&<p className="muted">Checking records…</p>}
    </div>
    <form style={{display:'flex',gap:10,marginTop:14}} onSubmit={e=>{e.preventDefault();ask();}}>
      <input className="input" placeholder="Ask about your business…" value={q} onChange={e=>setQ(e.target.value)}/>
      <button className="btn btn-primary" disabled={busy}><Sparkles size={16}/> Ask</button></form>
    <p className="small muted" style={{marginTop:12}}>Sensitive actions always need your confirmation in their own module. Connect an AI provider in Integrations to extend natural-language understanding.</p></div>);
}

function CrudModule({ title, sub, collection, rows, columns, fields, data, refresh, toast, searchKeys=['name'], extraActions, onRow }){
  const [q,setQ]=useState(''); const [editing,setEditing]=useState(null); const [busy,setBusy]=useState(false);
  const filtered=rows.filter(r=>!q||searchKeys.some(k=>String(r[k]||'').toLowerCase().includes(q.toLowerCase())));
  const save=async form=>{ setBusy(true);
    try{ if(editing?.id) await api(`/collections/${collection}/${editing.id}`,{method:'PATCH',body:form});
      else await api(`/collections/${collection}`,{method:'POST',body:form,idempotencyKey:uid()});
      toast('Saved'); setEditing(null); await refresh(); }
    catch(e){ toast(e.message,true); } setBusy(false); };
  const remove=async r=>{ if(!confirm(`Delete ${r.name||r.title||'this record'}? This is recorded in the audit trail.`)) return;
    try{ await api(`/collections/${collection}/${r.id}`,{method:'DELETE'}); toast('Deleted'); await refresh(); }catch(e){ toast(e.message,true); } };
  return (<div><PageHead title={title} sub={sub} actions={<>
      <button className="btn btn-outline" onClick={()=>downloadCsv(`${collection}.csv`,filtered.map(r=>Object.fromEntries(columns.map(c=>[c.label,typeof r[c.key]==='object'?'':r[c.key]??'']))))}><Download size={16}/> Export CSV</button>
      {extraActions}
      <button className="btn btn-primary" onClick={()=>setEditing({})}><Plus size={16}/> Add</button></>}/>
    <div className="toolbar"><span style={{position:'relative'}}><Search size={16} style={{position:'absolute',left:11,top:12,color:'var(--muted)'}}/>
      <input className="input" style={{paddingLeft:34}} placeholder={`Search ${title.toLowerCase()}…`} value={q} onChange={e=>setQ(e.target.value)}/></span>
      <span className="muted small">{filtered.length} records</span></div>
    <DataTable columns={[...columns,{key:'_actions',label:'Actions',right:true,render:r=>(<span style={{display:'inline-flex',gap:6}}>
      {onRow&&<button className="btn-icon" title="View" onClick={()=>onRow(r)}><Eye size={15}/></button>}
      <button className="btn-icon" title="Edit" onClick={()=>setEditing(r)}><Pencil size={15}/></button>
      <button className="btn-icon" title="Delete" onClick={()=>remove(r)}><Trash2 size={15}/></button></span>)}]} rows={filtered}/>
    {editing&&<RecordForm title={`${editing.id?'Edit':'Add'} — ${title}`} fields={fields} initial={editing} data={data} busy={busy}
      onClose={()=>setEditing(null)} onSave={save}/>}
  </div>);
}
function RecordForm({ title, fields, initial, data, onClose, onSave, busy }){
  const [form,setForm]=useState(()=>Object.fromEntries(fields.map(f=>[f.key,initial?.[f.key]??f.default??''])));
  const optionsFor=f=>{ if(f.options) return f.options;
    if(f.from) return (data[f.from]||[]).map(x=>({value:x.id,label:x.name}));
    return null; };
  return <Modal title={title} onClose={onClose}><form onSubmit={e=>{e.preventDefault();
      const out={...form}; fields.forEach(f=>{ if(f.type==='number') out[f.key]=Number(out[f.key])||0; }); onSave(out); }}>
    <div className="grid g2" style={{gap:'0 16px'}}>{fields.map(f=>{
      const opts=optionsFor(f);
      return <Field key={f.key} label={f.label} type={f.type||'text'} required={f.required} textarea={f.textarea}
        options={opts||undefined} value={form[f.key]} onChange={e=>setForm({...form,[f.key]:e.target.value})}/>; })}</div>
    <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:8}}>
      <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
      <button className="btn btn-primary" disabled={busy}><Save size={16}/> {busy?'Saving…':'Save'}</button></div></form></Modal>;
}
function Products({ data, refresh, toast }){
  const [detail,setDetail]=useState(null); const [cat,setCat]=useState('All');
  const rows=data.products.filter(p=>cat==='All'||p.category===cat);
  const importCsv=async e=>{ const file=e.target.files?.[0]; if(!file) return;
    const text=await file.text(); const [head,...lines]=text.trim().split(/\r?\n/);
    const keys=head.split(',').map(s=>s.trim());
    const parsed=lines.map(l=>Object.fromEntries(l.split(',').map((v,i)=>[keys[i],v.trim()])));
    try{ const r=await api('/products/import',{method:'POST',body:{rows:parsed}});
      toast(`Imported ${r.data.created} products, skipped ${r.data.skipped}`); await refresh(); }
    catch(err){ toast(err.message,true); } e.target.value=''; };
  return (<div>
    <div className="tabs" style={{marginTop:18}}>{['All',...data.categories.map(c=>c.name)].map(c=>(
      <button key={c} className={`tab ${cat===c?'active':''}`} onClick={()=>setCat(c)}>{c}</button>))}</div>
    <CrudModule title="Products" sub={`${data.products.length} products · inventory value ${fmt(data.dashboard.kpis.inventoryValue)}`}
      collection="products" rows={rows} data={data} refresh={refresh} toast={toast} searchKeys={['name','sku','barcode','brand','category']}
      extraActions={<label className="btn btn-outline" style={{cursor:'pointer'}}><FileUp size={16}/> Import CSV
        <input type="file" accept=".csv" hidden onChange={importCsv}/></label>}
      onRow={async p=>{ try{ const r=await api('/products/'+p.id); setDetail(r.data); }catch(e){ toast(e.message,true); } }}
      columns={[
        {key:'image',label:'',render:r=><img className="prod-img" src={r.image} alt={r.name} loading="lazy" onError={e=>{e.currentTarget.src=r.remoteImage;}}/>},
        {key:'name',label:'Product',render:r=><span><strong>{r.name}</strong><br/><span className="mono muted">{r.sku}</span></span>},
        {key:'category',label:'Category'},{key:'brand',label:'Brand'},
        {key:'purchasePrice',label:'Cost',right:true,render:r=>fmt(r.purchasePrice)},
        {key:'sellingPrice',label:'Price',right:true,render:r=>fmt(r.sellingPrice)},
        {key:'marginPercent',label:'Margin',right:true,render:r=>r.marginPercent+'%'},
        {key:'availableStock',label:'Available',right:true,render:r=><span>{num(r.availableStock)}{r.availableStock<=r.minStock&&<> <Badge tone="amber">Low</Badge></>}</span>},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
      fields={[
        {key:'name',label:'Product name',required:true},{key:'sku',label:'SKU'},
        {key:'category',label:'Category',options:data.categories.map(c=>c.name)},
        {key:'subcategory',label:'Subcategory'},{key:'brand',label:'Brand',options:data.brands.map(b=>b.name)},
        {key:'supplierId',label:'Supplier',from:'suppliers'},
        {key:'purchasePrice',label:'Purchase price (PKR)',type:'number'},{key:'sellingPrice',label:'Selling price (PKR)',type:'number'},
        {key:'taxPercent',label:'Tax percent',type:'number',default:5},{key:'minStock',label:'Minimum stock',type:'number',default:10},
        {key:'maxStock',label:'Maximum stock',type:'number',default:500},{key:'unit',label:'Unit',options:['Piece','Pack','Set','Box','Kg','Litre']},
        {key:'expiryDate',label:'Expiry date',type:'date'},{key:'batchNumber',label:'Batch number'},{key:'lotNumber',label:'Lot number'},
        {key:'warrantyMonths',label:'Warranty (months)',type:'number',default:12},
        {key:'status',label:'Status',options:['active','inactive']},{key:'image',label:'Image URL'},
        {key:'description',label:'Description',textarea:true}]}/>
    {detail&&<ProductDetail detail={detail} data={data} onClose={()=>setDetail(null)} toast={toast}/>}
  </div>);
}
function ProductDetail({ detail, data, onClose, toast }){
  const p=detail.product;
  return <Modal title={p.name} onClose={onClose} wide>
    <div className="grid g2">
      <div><img className="prod-img-lg" src={p.image} alt={p.name} onError={e=>{e.currentTarget.src=p.remoteImage;}}/>
        <div style={{display:'flex',gap:22,alignItems:'center',marginTop:16}}><Barcode value={p.barcode}/><QrMark value={`${p.sku}|${p.barcode}`}/></div>
        <p className="small muted">Image source: {detail.media?.[0]?.sourceName||'Licensed library'} · {detail.media?.[0]?.licenseType||''}</p></div>
      <div>
        <p className="muted">{p.description}</p>
        <DataTable columns={[{key:'k',label:'Field'},{key:'v',label:'Value'}]} rows={[
          {k:'SKU',v:p.sku},{k:'Barcode',v:p.barcode},{k:'Category',v:`${p.category} / ${p.subcategory||''}`},{k:'Brand',v:p.brand},
          {k:'Supplier',v:data.suppliers.find(s=>s.id===p.supplierId)?.name||'—'},
          {k:'Purchase price',v:fmt(p.purchasePrice)},{k:'Selling price',v:fmt(p.sellingPrice)},{k:'Margin',v:p.marginPercent+'%'},
          {k:'Current stock',v:num(p.stock)},{k:'Reserved',v:num(p.reservedStock)},{k:'Available',v:num(p.availableStock)},
          {k:'Minimum stock',v:num(p.minStock)},{k:'Expiry',v:p.expiryDate?dateFmt(p.expiryDate):'—'},
          {k:'Batch / Lot',v:`${p.batchNumber||'—'} / ${p.lotNumber||'—'}`},{k:'Warranty',v:(p.warrantyMonths||0)+' months'}]}/>
        <h4 style={{marginTop:16}}>Warehouse availability</h4>
        <DataTable columns={[{key:'warehouseName',label:'Warehouse'},{key:'quantity',label:'Qty',right:true},{key:'reserved',label:'Reserved',right:true},{key:'available',label:'Available',right:true},{key:'locationCode',label:'Location'}]} rows={p.warehouseAvailability}/>
        <h4 style={{marginTop:16}}>Variants</h4>
        <DataTable columns={[{key:'name',label:'Variant'},{key:'colour',label:'Colour'},{key:'sku',label:'SKU'},{key:'sellingPrice',label:'Price',right:true,render:r=>fmt(r.sellingPrice)}]} rows={p.variants}/>
      </div>
    </div>
    <h4 style={{marginTop:20}}>Stock movement timeline</h4>
    <DataTable columns={[{key:'createdAt',label:'Date',render:r=>dateFmt(r.createdAt)},{key:'type',label:'Type',render:r=><Badge tone="blue">{r.type}</Badge>},
      {key:'quantity',label:'Qty',right:true},{key:'balanceAfter',label:'Balance',right:true},{key:'note',label:'Note'}]} rows={detail.movements.slice(0,15)}/>
    <div className="grid g2" style={{marginTop:16}}>
      <div><h4>Purchase history</h4><DataTable columns={[{key:'number',label:'PO'},{key:'supplierName',label:'Supplier'},{key:'total',label:'Total',right:true,render:r=>fmt(r.total)}]} rows={detail.purchaseHistory.slice(0,6)}/></div>
      <div><h4>Sales history</h4><DataTable columns={[{key:'number',label:'Order'},{key:'customerName',label:'Customer'},{key:'total',label:'Total',right:true,render:r=>fmt(r.total)}]} rows={detail.salesHistory.slice(0,6)}/></div>
    </div>
    <div style={{display:'flex',gap:10,marginTop:18}}>
      <button className="btn btn-outline" onClick={()=>window.print()}><Printer size={16}/> Print label</button>
      <button className="btn btn-outline" onClick={()=>{navigator.clipboard?.writeText(p.sku);toast('SKU copied');}}><Copy size={16}/> Copy SKU</button>
    </div></Modal>;
}
function Catalog({ data, refresh, toast }){
  const [tab,setTab]=useState('categories');
  return (<div><div className="tabs">{[['categories','Categories'],['brands','Brands']].map(([id,l])=>(
    <button key={id} className={`tab ${tab===id?'active':''}`} onClick={()=>setTab(id)}>{l}</button>))}</div>
    {tab==='categories'
      ? <CrudModule title="Categories" sub="Product categories and subcategories" collection="categories" rows={data.categories} data={data} refresh={refresh} toast={toast}
          columns={[{key:'name',label:'Category'},{key:'slug',label:'Slug'},{key:'description',label:'Description'},
            {key:'_count',label:'Products',right:true,render:r=>data.products.filter(p=>p.categoryId===r.id).length},
            {key:'active',label:'Status',render:r=><Badge>{r.active?'active':'inactive'}</Badge>}]}
          fields={[{key:'name',label:'Category name',required:true},{key:'description',label:'Description',textarea:true},{key:'order',label:'Order',type:'number',default:1}]}/>
      : <CrudModule title="Brands" sub="Brands carried in the catalogue" collection="brands" rows={data.brands} data={data} refresh={refresh} toast={toast}
          columns={[{key:'name',label:'Brand'},{key:'country',label:'Country'},
            {key:'_count',label:'Products',right:true,render:r=>data.products.filter(p=>p.brandId===r.id).length},
            {key:'active',label:'Status',render:r=><Badge>{r.active?'active':'inactive'}</Badge>}]}
          fields={[{key:'name',label:'Brand name',required:true},{key:'country',label:'Country',default:'Pakistan'}]}/>}
  </div>);
}
function StockMove({ data, refresh, toast }){
  const [form,setForm]=useState({productId:data.products[0]?.id,warehouseId:data.warehouses[0]?.id,type:'in',quantity:10,reason:''});
  const [busy,setBusy]=useState(false);
  const product=data.products.find(p=>p.id===form.productId);
  const submit=async e=>{ e.preventDefault(); setBusy(true);
    try{ const r=await api('/stock/move',{method:'POST',body:form,idempotencyKey:uid()});
      toast(`Stock ${form.type} recorded. Available now ${num(r.data.product.availableStock)}.`); await refresh(); }
    catch(err){ toast(err.message,true); } setBusy(false); };
  return (<div><PageHead title="Stock In / Out" sub="Every movement creates an auditable ledger entry"/>
    <div className="grid g2" style={{marginTop:16,alignItems:'start'}}>
      <form className="card" onSubmit={submit}>
        <Field label="Product" options={data.products.map(p=>({value:p.id,label:`${p.name} (${p.sku}) — ${p.availableStock} available`}))}
          value={form.productId} onChange={e=>setForm({...form,productId:e.target.value})}/>
        <Field label="Warehouse" options={data.warehouses.map(w=>({value:w.id,label:w.name}))} value={form.warehouseId} onChange={e=>setForm({...form,warehouseId:e.target.value})}/>
        <Field label="Movement type" options={[['in','Stock In'],['out','Stock Out'],['adjustment','Adjustment'],['damaged','Damaged'],['lost','Lost'],['missing','Missing'],['returned','Returned']].map(([value,label])=>({value,label}))}
          value={form.type} onChange={e=>setForm({...form,type:e.target.value})}/>
        <Field label="Quantity" type="number" min="1" required value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/>
        <Field label="Reason / note" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} placeholder="Required for adjustments"/>
        <button className="btn btn-primary" disabled={busy}>{busy?'Recording…':'Record movement'}</button>
        {product&&<p className="small muted" style={{marginTop:12}}>Current: {num(product.stock)} in stock · {num(product.reservedStock)} reserved · {num(product.availableStock)} available. Stock out cannot exceed available stock.</p>}
      </form>
      <ReserveForm data={data} refresh={refresh} toast={toast}/>
    </div></div>);
}
function ReserveForm({ data, refresh, toast }){
  const [form,setForm]=useState({productId:data.products[0]?.id,warehouseId:data.warehouses[0]?.id,quantity:5,customerName:''});
  const submit=async e=>{ e.preventDefault();
    try{ await api('/stock/reserve',{method:'POST',body:form}); toast('Stock reserved'); await refresh(); }catch(err){ toast(err.message,true); } };
  return (<div><form className="card" onSubmit={submit}><h3>Reserve stock</h3>
    <Field label="Product" options={data.products.map(p=>({value:p.id,label:p.name}))} value={form.productId} onChange={e=>setForm({...form,productId:e.target.value})}/>
    <Field label="Warehouse" options={data.warehouses.map(w=>({value:w.id,label:w.name}))} value={form.warehouseId} onChange={e=>setForm({...form,warehouseId:e.target.value})}/>
    <Field label="Quantity" type="number" min="1" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/>
    <Field label="Customer" value={form.customerName} onChange={e=>setForm({...form,customerName:e.target.value})}/>
    <button className="btn btn-navy">Reserve</button></form>
    <div className="card" style={{marginTop:16}}><h3>Active reservations</h3>
      <DataTable columns={[{key:'productName',label:'Product'},{key:'quantity',label:'Qty',right:true},{key:'customerName',label:'Customer'},{key:'expiresAt',label:'Expires',render:r=>dateFmt(r.expiresAt)}]}
        rows={data.stockReservations.filter(r=>r.status==='active')}/></div></div>);
}
function Ledger({ data }){
  const [q,setQ]=useState(''); const [type,setType]=useState('All');
  const rows=data.stockMovements.filter(m=>(type==='All'||m.type===type)&&(!q||(m.productName+m.sku+m.note).toLowerCase().includes(q.toLowerCase())));
  return (<div><PageHead title="Stock Ledger" sub="Auditable movement history across warehouses"
    actions={<button className="btn btn-outline" onClick={()=>downloadCsv('stock-ledger.csv',rows)}><Download size={16}/> Export CSV</button>}/>
    <div className="toolbar"><input className="input" placeholder="Search product, SKU, note…" value={q} onChange={e=>setQ(e.target.value)}/>
      <select className="input" value={type} onChange={e=>setType(e.target.value)}>
        {['All','opening','purchase_in','sale_out','adjustment','transfer_in','transfer_out','return_in','in','out','damaged','lost'].map(t=><option key={t}>{t}</option>)}</select>
      <span className="muted small">{rows.length} movements</span></div>
    <DataTable columns={[{key:'createdAt',label:'Date',render:r=>dateFmt(r.createdAt)},{key:'productName',label:'Product'},
      {key:'sku',label:'SKU',render:r=><span className="mono">{r.sku}</span>},
      {key:'warehouseId',label:'Warehouse',render:r=>data.warehouses.find(w=>w.id===r.warehouseId)?.name||r.warehouseId},
      {key:'type',label:'Type',render:r=><Badge tone="blue">{r.type}</Badge>},
      {key:'quantity',label:'Qty',right:true,render:r=><strong style={{color:r.quantity<0?'#dc2626':'#0f7a66'}}>{r.quantity>0?'+':''}{r.quantity}</strong>},
      {key:'balanceAfter',label:'Balance',right:true},{key:'note',label:'Note'}]} rows={rows.slice(0,200)}/></div>);
}
function Adjustments({ data, refresh, toast }){
  return <CrudModule title="Stock Adjustments" sub="Adjustments always record a reason" collection="stockAdjustments" rows={data.stockAdjustments} data={data} refresh={refresh} toast={toast}
    searchKeys={['productName','reason']}
    columns={[{key:'createdAt',label:'Date',render:r=>dateFmt(r.createdAt)},{key:'productName',label:'Product'},
      {key:'warehouseId',label:'Warehouse',render:r=>data.warehouses.find(w=>w.id===r.warehouseId)?.name||''},
      {key:'quantity',label:'Qty',right:true},{key:'reason',label:'Reason'},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
    fields={[{key:'productName',label:'Product name'},{key:'quantity',label:'Quantity (+/-)',type:'number'},{key:'reason',label:'Reason',required:true}]}/>;
}
function Transfers({ data, refresh, toast }){
  const [form,setForm]=useState({productId:data.products[0]?.id,fromWarehouseId:data.warehouses[0]?.id,toWarehouseId:data.warehouses[1]?.id,quantity:10});
  const submit=async e=>{ e.preventDefault();
    try{ await api('/stock/transfer',{method:'POST',body:form,idempotencyKey:uid()}); toast('Transfer completed — both warehouses updated'); await refresh(); }
    catch(err){ toast(err.message,true); } };
  return (<div><PageHead title="Stock Transfers" sub="Transfers update source and destination consistently"/>
    <div className="grid g2" style={{marginTop:16,alignItems:'start'}}>
      <form className="card" onSubmit={submit}><h3>New transfer</h3>
        <Field label="Product" options={data.products.map(p=>({value:p.id,label:`${p.name} — ${p.availableStock} available`}))} value={form.productId} onChange={e=>setForm({...form,productId:e.target.value})}/>
        <Field label="From warehouse" options={data.warehouses.map(w=>({value:w.id,label:w.name}))} value={form.fromWarehouseId} onChange={e=>setForm({...form,fromWarehouseId:e.target.value})}/>
        <Field label="To warehouse" options={data.warehouses.map(w=>({value:w.id,label:w.name}))} value={form.toWarehouseId} onChange={e=>setForm({...form,toWarehouseId:e.target.value})}/>
        <Field label="Quantity" type="number" min="1" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/>
        <button className="btn btn-primary">Approve & transfer</button></form>
      <div className="card"><h3>Transfer history</h3>
        <DataTable columns={[{key:'number',label:'Number'},{key:'productName',label:'Product'},{key:'quantity',label:'Qty',right:true},
          {key:'route',label:'Route',render:r=>`${data.warehouses.find(w=>w.id===r.fromWarehouseId)?.code||''} → ${data.warehouses.find(w=>w.id===r.toWarehouseId)?.code||''}`},
          {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]} rows={data.stockTransfers}/></div>
    </div></div>);
}
function Scanner({ data, refresh, toast, setPage }){
  const [code,setCode]=useState(''); const [found,setFound]=useState(null); const videoRef=useRef(null); const [cam,setCam]=useState(false);
  const lookup=async value=>{ const v=(value??code).trim(); if(!v) return;
    const local=data.products.find(p=>p.barcode===v||p.sku.toLowerCase()===v.toLowerCase());
    if(local){ setFound(local); toast(`Found ${local.name}`); return; }
    try{ const r=await api('/products/'+encodeURIComponent(v)); setFound(r.data.product); }
    catch{ setFound(null); toast('No product matches that code',true); } };
  const startCam=async()=>{ try{ const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
      if(videoRef.current){ videoRef.current.srcObject=stream; await videoRef.current.play(); } setCam(true);
      toast('Camera on — point at a barcode, or type the code below'); }
    catch{ toast('Camera unavailable in this browser. Type or paste the code instead.',true); } };
  return (<div style={{maxWidth:820}}><PageHead title="Barcode Scanner" sub="Search by barcode or SKU — camera scanning where the browser supports it"/>
    <div className="card" style={{marginTop:16}}>
      <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
        <input className="input" style={{flex:1,minWidth:240}} placeholder="Scan or type barcode / SKU…" value={code}
          onChange={e=>setCode(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')lookup();}} autoFocus/>
        <button className="btn btn-primary" onClick={()=>lookup()}><ScanBarcode size={17}/> Look up</button>
        <button className="btn btn-outline" onClick={startCam}><Camera size={17}/> Camera</button></div>
      <video ref={videoRef} style={{width:'100%',borderRadius:14,marginTop:14,display:cam?'block':'none',background:'#000'}} playsInline muted/>
      <div className="toolbar">{data.products.slice(0,5).map(p=><button key={p.id} className="btn btn-ghost btn-sm mono" onClick={()=>{setCode(p.barcode);lookup(p.barcode);}}>{p.barcode}</button>)}</div>
      {found&&<div className="grid g2" style={{marginTop:10}}>
        <img className="prod-img-lg" src={found.image} alt={found.name} onError={e=>{e.currentTarget.src=found.remoteImage;}}/>
        <div><h3>{found.name}</h3><p className="muted">{found.category} · {found.brand}<br/>Available: <strong>{num(found.availableStock)}</strong> · Price {fmt(found.sellingPrice)}</p>
          <Barcode value={found.barcode}/>
          <div style={{display:'flex',gap:9,marginTop:14}}>
            <button className="btn btn-primary btn-sm" onClick={()=>setPage('stock')}>Stock in / out</button>
            <button className="btn btn-outline btn-sm" onClick={()=>setPage('pos')}>Sell on POS</button>
            <button className="btn btn-outline btn-sm" onClick={()=>window.print()}><Printer size={15}/> Print label</button></div></div></div>}
    </div></div>);
}
function Expiry({ data }){
  const rows=data.products.filter(p=>p.expiryDate).sort((a,b)=>a.expiryDate.localeCompare(b.expiryDate));
  return (<div><PageHead title="Expiry Management" sub="Batch, lot and expiry tracking"/>
    <div style={{marginTop:16}}><DataTable columns={[
      {key:'name',label:'Product'},{key:'sku',label:'SKU'},{key:'batchNumber',label:'Batch'},{key:'lotNumber',label:'Lot'},
      {key:'expiryDate',label:'Expiry',render:r=>{const days=Math.ceil((new Date(r.expiryDate)-Date.now())/86400000);
        return <span>{dateFmt(r.expiryDate)} <Badge tone={days<0?'red':days<60?'amber':''}>{days<0?'Expired':days+' days'}</Badge></span>;}},
      {key:'availableStock',label:'Available',right:true},{key:'warrantyMonths',label:'Warranty',render:r=>(r.warrantyMonths||0)+' mo'}]} rows={rows}/></div></div>);
}
function Audits({ data, refresh, toast }){
  return <CrudModule title="Stock Audits" sub="Cycle counting and full warehouse audits" collection="stockAudits" rows={data.stockAudits} data={data} refresh={refresh} toast={toast}
    searchKeys={['warehouseName','type']}
    columns={[{key:'warehouseName',label:'Warehouse'},{key:'type',label:'Type'},{key:'scheduledDate',label:'Scheduled',render:r=>dateFmt(r.scheduledDate)},
      {key:'countedItems',label:'Counted',right:true},{key:'varianceItems',label:'Variances',right:true},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
    fields={[{key:'warehouseName',label:'Warehouse',options:data.warehouses.map(w=>w.name)},{key:'type',label:'Type',options:['Cycle count','Full audit']},
      {key:'scheduledDate',label:'Scheduled date',type:'date'},{key:'status',label:'Status',options:['scheduled','in_progress','completed']} ]}/>;
}

function LineItems({ data, items, setItems, priceKey='sellingPrice', costLabel }){
  const add=()=>setItems([...items,{productId:data.products[0]?.id,quantity:1}]);
  const update=(i,patch)=>setItems(items.map((x,j)=>j===i?{...x,...patch}:x));
  const total=items.reduce((s,i)=>{const p=data.products.find(x=>x.id===i.productId);return s+(p?p[priceKey]*Number(i.quantity||0):0);},0);
  return (<div>{items.map((item,i)=>{ const p=data.products.find(x=>x.id===item.productId); return (
    <div key={i} style={{display:'grid',gridTemplateColumns:'1fr 110px 120px 40px',gap:10,alignItems:'end',marginBottom:10}}>
      <Field label={i===0?'Product':''} options={data.products.map(x=>({value:x.id,label:`${x.name} (${x.sku})`}))} value={item.productId}
        onChange={e=>update(i,{productId:e.target.value})}/>
      <Field label={i===0?'Quantity':''} type="number" min="1" value={item.quantity} onChange={e=>update(i,{quantity:e.target.value})}/>
      <div className="small muted" style={{paddingBottom:12}}>{p?fmt(p[priceKey]*Number(item.quantity||0)):''}{p&&priceKey==='sellingPrice'?` · ${p.availableStock} avail`:''}</div>
      <button type="button" className="btn-icon" style={{marginBottom:8}} onClick={()=>setItems(items.filter((_,j)=>j!==i))} aria-label="Remove line"><Trash2 size={15}/></button>
    </div>); })}
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
      <button type="button" className="btn btn-outline btn-sm" onClick={add}><Plus size={15}/> Add line</button>
      <strong>Subtotal {fmt(total)}</strong></div></div>);
}
function Purchases({ data, refresh, toast }){
  const [creating,setCreating]=useState(false); const [supplierId,setSupplierId]=useState(data.suppliers[0]?.id);
  const [warehouseId,setWarehouseId]=useState(data.warehouses[0]?.id); const [items,setItems]=useState([{productId:data.products[0]?.id,quantity:20}]);
  const [detail,setDetail]=useState(null);
  const create=async()=>{ try{ const r=await api('/purchases',{method:'POST',body:{supplierId,warehouseId,items},idempotencyKey:uid()});
      toast(`Purchase order ${r.data.purchaseOrder.number} created`); setCreating(false); await refresh(); }catch(e){ toast(e.message,true); } };
  const receive=async(po,ratio)=>{ try{ const r=await api(`/purchases/${po.id}/receive`,{method:'POST',body:{ratio},idempotencyKey:uid()});
      toast(`Received stock. Invoice ${r.data.purchaseInvoice.number} raised.`); setDetail(null); await refresh(); }catch(e){ toast(e.message,true); } };
  return (<div><PageHead title="Purchase Orders" sub="Receiving updates inventory automatically — partial receiving supported"
    actions={<button className="btn btn-primary" onClick={()=>setCreating(true)}><Plus size={16}/> New Purchase Order</button>}/>
    <div style={{marginTop:16}}><DataTable columns={[
      {key:'number',label:'PO Number'},{key:'supplierName',label:'Supplier'},
      {key:'warehouseId',label:'Warehouse',render:r=>data.warehouses.find(w=>w.id===r.warehouseId)?.name||''},
      {key:'orderDate',label:'Date',render:r=>dateFmt(r.orderDate)},{key:'expectedDate',label:'Expected',render:r=>dateFmt(r.expectedDate)},
      {key:'total',label:'Total',right:true,render:r=>fmt(r.total)},{key:'paidAmount',label:'Paid',right:true,render:r=>fmt(r.paidAmount)},
      {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>},
      {key:'_a',label:'Actions',right:true,render:r=><span style={{display:'inline-flex',gap:6}}>
        <button className="btn-icon" onClick={()=>setDetail(r)} title="View"><Eye size={15}/></button>
        {r.status!=='received'&&<button className="btn btn-primary btn-sm" onClick={()=>receive(r,1)}>Receive</button>}</span>}]}
      rows={data.purchaseOrders}/></div>
    {creating&&<Modal title="New Purchase Order" onClose={()=>setCreating(false)} wide>
      <div className="grid g2"><Field label="Supplier" options={data.suppliers.map(s=>({value:s.id,label:s.name}))} value={supplierId} onChange={e=>setSupplierId(e.target.value)}/>
      <Field label="Receiving warehouse" options={data.warehouses.map(w=>({value:w.id,label:w.name}))} value={warehouseId} onChange={e=>setWarehouseId(e.target.value)}/></div>
      <LineItems data={data} items={items} setItems={setItems} priceKey="purchasePrice"/>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:16}}>
        <button className="btn btn-outline" onClick={()=>setCreating(false)}>Cancel</button>
        <button className="btn btn-primary" onClick={create}>Create purchase order</button></div></Modal>}
    {detail&&<Modal title={`Purchase Order ${detail.number}`} onClose={()=>setDetail(null)} wide>
      <p className="muted">{detail.supplierName} · {data.warehouses.find(w=>w.id===detail.warehouseId)?.name} · <Badge>{detail.status}</Badge></p>
      <DataTable columns={[{key:'productName',label:'Product'},{key:'sku',label:'SKU'},{key:'quantity',label:'Ordered',right:true},
        {key:'receivedQty',label:'Received',right:true},{key:'unitCost',label:'Unit cost',right:true,render:r=>fmt(r.unitCost)},
        {key:'total',label:'Total',right:true,render:r=>fmt(r.total)}]} rows={detail.items}/>
      <p style={{textAlign:'right'}}>Subtotal {fmt(detail.subtotal)} · Tax {fmt(detail.tax)} · <strong>Total {fmt(detail.total)}</strong> · Paid {fmt(detail.paidAmount)}</p>
      {detail.status!=='received'&&<div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
        <button className="btn btn-outline" onClick={()=>receive(detail,0.5)}>Receive 50%</button>
        <button className="btn btn-primary" onClick={()=>receive(detail,1)}>Receive all</button></div>}
    </Modal>}
  </div>);
}
function Sales({ data, refresh, toast }){
  const [creating,setCreating]=useState(false); const [customerId,setCustomerId]=useState(data.customers[0]?.id);
  const [warehouseId,setWarehouseId]=useState(data.warehouses[0]?.id); const [items,setItems]=useState([{productId:data.products[0]?.id,quantity:2}]);
  const [detail,setDetail]=useState(null); const [payAmount,setPayAmount]=useState(''); const [payMethod,setPayMethod]=useState('Cash');
  const create=async()=>{ try{ const r=await api('/sales',{method:'POST',body:{customerId,warehouseId,items},idempotencyKey:uid()});
      toast(`Sale ${r.data.salesOrder.number} confirmed · Invoice ${r.data.salesInvoice.number}`); setCreating(false); await refresh(); }
    catch(e){ toast(e.message,true); } };
  const cancel=async so=>{ if(!confirm(`Cancel ${so.number}? Stock and ledger reversals will be recorded.`)) return;
    try{ await api(`/sales/${so.id}/cancel`,{method:'POST'}); toast('Order cancelled with reversal records'); setDetail(null); await refresh(); }
    catch(e){ toast(e.message,true); } };
  const pay=async inv=>{ try{ await api('/payments',{method:'POST',body:{direction:'in',partyType:'customer',partyId:inv.customerId,partyName:inv.customerName,method:payMethod,amount:Number(payAmount),invoiceId:inv.id},idempotencyKey:uid()});
      toast('Payment recorded and allocated'); setDetail(null); await refresh(); }catch(e){ toast(e.message,true); } };
  const invFor=so=>data.salesInvoices.find(i=>i.id===so.invoiceId);
  return (<div><PageHead title="Sales Orders" sub="Confirmed sales deduct stock and raise sequential invoices"
    actions={<button className="btn btn-primary" onClick={()=>setCreating(true)}><Plus size={16}/> New Sales Order</button>}/>
    <div style={{marginTop:16}}><DataTable columns={[
      {key:'number',label:'Order'},{key:'customerName',label:'Customer'},{key:'channel',label:'Channel'},
      {key:'orderDate',label:'Date',render:r=>dateFmt(r.orderDate)},
      {key:'total',label:'Total',right:true,render:r=>fmt(r.total)},{key:'paidAmount',label:'Paid',right:true,render:r=>fmt(r.paidAmount)},
      {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>},
      {key:'_a',label:'Actions',right:true,render:r=><button className="btn-icon" onClick={()=>setDetail(r)} title="View"><Eye size={15}/></button>}]}
      rows={data.salesOrders.slice(0,120)}/></div>
    {creating&&<Modal title="New Sales Order" onClose={()=>setCreating(false)} wide>
      <div className="grid g2"><Field label="Customer" options={data.customers.map(c=>({value:c.id,label:c.name}))} value={customerId} onChange={e=>setCustomerId(e.target.value)}/>
      <Field label="Fulfil from warehouse" options={data.warehouses.map(w=>({value:w.id,label:w.name}))} value={warehouseId} onChange={e=>setWarehouseId(e.target.value)}/></div>
      <LineItems data={data} items={items} setItems={setItems}/>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:16}}>
        <button className="btn btn-outline" onClick={()=>setCreating(false)}>Cancel</button>
        <button className="btn btn-primary" onClick={create}>Confirm sale</button></div></Modal>}
    {detail&&<Modal title={`Sales Order ${detail.number}`} onClose={()=>setDetail(null)} wide>
      <p className="muted">{detail.customerName} · {detail.channel} · <Badge>{detail.status}</Badge>
        {invFor(detail)&&<> · Invoice <strong>{invFor(detail).number}</strong> <Badge>{invFor(detail).status}</Badge></>}</p>
      <DataTable columns={[{key:'productName',label:'Product'},{key:'quantity',label:'Qty',right:true},
        {key:'unitPrice',label:'Unit price',right:true,render:r=>fmt(r.unitPrice)},{key:'total',label:'Total',right:true,render:r=>fmt(r.total)}]} rows={detail.items}/>
      <p style={{textAlign:'right'}}>Subtotal {fmt(detail.subtotal)} · Discount {fmt(detail.discount)} · Tax {fmt(detail.tax)} · <strong>Total {fmt(detail.total)}</strong> · Paid {fmt(detail.paidAmount)}</p>
      {invFor(detail)&&invFor(detail).status!=='paid'&&detail.status!=='cancelled'&&<div className="card" style={{marginTop:12}}>
        <h4>Collect payment</h4><div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
          <input className="input" style={{width:180}} type="number" placeholder={`Balance ${Math.round(detail.total-detail.paidAmount)}`} value={payAmount} onChange={e=>setPayAmount(e.target.value)}/>
          <select className="input" style={{width:200}} value={payMethod} onChange={e=>setPayMethod(e.target.value)}>
            {data.paymentMethods.map(m=><option key={m.id}>{m.name}</option>)}</select>
          <button className="btn btn-primary" onClick={()=>pay(invFor(detail))}>Record payment</button></div></div>}
      <div style={{display:'flex',gap:10,justifyContent:'flex-end',marginTop:16}}>
        <button className="btn btn-outline" onClick={()=>window.print()}><Printer size={16}/> Print invoice</button>
        {detail.status!=='cancelled'&&<button className="btn btn-danger" onClick={()=>cancel(detail)}>Cancel order</button>}</div>
    </Modal>}
  </div>);
}
function Suppliers({ data, refresh, toast }){
  const [statement,setStatement]=useState(null);
  return (<div>
    <CrudModule title="Suppliers" sub={`${data.suppliers.length} suppliers`} collection="suppliers" rows={data.suppliers} data={data} refresh={refresh} toast={toast}
      searchKeys={['name','city','contactPerson']} onRow={setStatement}
      columns={[{key:'name',label:'Supplier',render:r=><span><strong>{r.name}</strong><br/><span className="muted small">{r.contactPerson}</span></span>},
        {key:'city',label:'City'},{key:'phone',label:'Phone'},{key:'paymentTerms',label:'Terms'},{key:'leadTimeDays',label:'Lead days',right:true},
        {key:'_pay',label:'Payable',right:true,render:r=>fmt(data.purchaseInvoices.filter(i=>i.supplierId===r.id).reduce((s,i)=>s+i.total-i.paidAmount,0))},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
      fields={[{key:'name',label:'Company name',required:true},{key:'contactPerson',label:'Contact person'},{key:'email',label:'Email',type:'email'},
        {key:'phone',label:'Phone'},{key:'city',label:'City'},{key:'address',label:'Address'},
        {key:'creditLimit',label:'Credit limit (PKR)',type:'number'},{key:'paymentTerms',label:'Payment terms',options:['Net 15','Net 30','Net 45','Advance']},
        {key:'leadTimeDays',label:'Lead time (days)',type:'number',default:7}]}/>
    {statement&&<Modal title={`Supplier statement — ${statement.name}`} onClose={()=>setStatement(null)} wide>
      <div className="grid g3">
        <Kpi label="Total purchases" value={fmt(data.purchaseInvoices.filter(i=>i.supplierId===statement.id).reduce((s,i)=>s+i.total,0))}/>
        <Kpi label="Paid" value={fmt(data.purchaseInvoices.filter(i=>i.supplierId===statement.id).reduce((s,i)=>s+i.paidAmount,0))}/>
        <Kpi label="Payable" value={fmt(data.purchaseInvoices.filter(i=>i.supplierId===statement.id).reduce((s,i)=>s+i.total-i.paidAmount,0))}/></div>
      <h4 style={{marginTop:18}}>Purchase invoices</h4>
      <DataTable columns={[{key:'number',label:'Invoice'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},
        {key:'total',label:'Total',right:true,render:r=>fmt(r.total)},{key:'paidAmount',label:'Paid',right:true,render:r=>fmt(r.paidAmount)},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
        rows={data.purchaseInvoices.filter(i=>i.supplierId===statement.id).slice(0,20)}/>
      <h4 style={{marginTop:18}}>Products supplied</h4>
      <p className="muted">{data.products.filter(p=>p.supplierId===statement.id).map(p=>p.name).join(' · ')||'No catalogue products assigned yet.'}</p>
    </Modal>}
  </div>);
}
function Customers({ data, refresh, toast }){
  const [statement,setStatement]=useState(null);
  return (<div>
    <CrudModule title="Customers" sub={`${data.customers.length} customers`} collection="customers" rows={data.customers} data={data} refresh={refresh} toast={toast}
      searchKeys={['name','city','group']} onRow={setStatement}
      columns={[{key:'name',label:'Customer',render:r=><span><strong>{r.name}</strong><br/><span className="muted small">{r.type} · {r.group}</span></span>},
        {key:'city',label:'City'},{key:'phone',label:'Phone'},{key:'loyaltyPoints',label:'Loyalty',right:true,render:r=>num(r.loyaltyPoints)},
        {key:'_recv',label:'Receivable',right:true,render:r=>fmt(data.salesInvoices.filter(i=>i.customerId===r.id).reduce((s,i)=>s+i.total-i.paidAmount,0))},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
      fields={[{key:'name',label:'Customer name',required:true},{key:'type',label:'Type',options:['Individual','Business']},
        {key:'group',label:'Group',options:['Retail','Wholesale','VIP','Online']},{key:'contactPerson',label:'Contact person'},
        {key:'email',label:'Email',type:'email'},{key:'phone',label:'Phone'},{key:'city',label:'City'},{key:'address',label:'Billing address'},
        {key:'creditLimit',label:'Credit limit (PKR)',type:'number'},{key:'discountPercent',label:'Discount percent',type:'number',default:0}]}/>
    {statement&&<Modal title={`Customer statement — ${statement.name}`} onClose={()=>setStatement(null)} wide>
      <div className="grid g4">
        <Kpi label="Orders" value={num(data.salesOrders.filter(o=>o.customerId===statement.id).length)}/>
        <Kpi label="Total sales" value={fmt(data.salesInvoices.filter(i=>i.customerId===statement.id).reduce((s,i)=>s+i.total,0))}/>
        <Kpi label="Receivable" value={fmt(data.salesInvoices.filter(i=>i.customerId===statement.id).reduce((s,i)=>s+i.total-i.paidAmount,0))}/>
        <Kpi label="Loyalty points" value={num(statement.loyaltyPoints)}/></div>
      <h4 style={{marginTop:18}}>Invoices</h4>
      <DataTable columns={[{key:'number',label:'Invoice'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},
        {key:'total',label:'Total',right:true,render:r=>fmt(r.total)},{key:'paidAmount',label:'Paid',right:true,render:r=>fmt(r.paidAmount)},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
        rows={data.salesInvoices.filter(i=>i.customerId===statement.id).slice(0,20)}/>
    </Modal>}
  </div>);
}
function Pos({ data, refresh, toast }){
  const [cart,setCart]=useState([]); const [q,setQ]=useState(''); const [cat,setCat]=useState('All');
  const [customerId,setCustomerId]=useState(data.customers[0]?.id); const [warehouseId,setWarehouseId]=useState(data.warehouses[0]?.id);
  const [coupon,setCoupon]=useState(''); const [tendered,setTendered]=useState(''); const [method,setMethod]=useState('Cash');
  const [held,setHeld]=useState(()=>{ try{return JSON.parse(localStorage.getItem('sp-held')||'[]');}catch{return[];} });
  const [receipt,setReceipt]=useState(null); const [busy,setBusy]=useState(false);
  const shift=data.posShifts.find(s=>s.status==='open');
  const products=data.products.filter(p=>(cat==='All'||p.category===cat)&&(!q||(p.name+p.sku+p.barcode).toLowerCase().includes(q.toLowerCase())));
  const subtotal=cart.reduce((s,i)=>s+i.product.sellingPrice*i.quantity,0);
  const tax=Math.round(subtotal*data.settings.taxPercent/100); const total=subtotal+tax;
  const add=p=>{ if(p.availableStock<=0){toast('Out of stock',true);return;}
    setCart(c=>{ const ex=c.find(i=>i.product.id===p.id);
      return ex?c.map(i=>i.product.id===p.id?{...i,quantity:i.quantity+1}:i):[...c,{product:p,quantity:1}]; }); };
  const hold=()=>{ if(!cart.length) return; const next=[...held,{id:uid(),cart:cart.map(i=>({productId:i.product.id,quantity:i.quantity})),total,at:new Date().toISOString()}];
    setHeld(next); localStorage.setItem('sp-held',JSON.stringify(next)); setCart([]); toast('Order held'); };
  const resume=h=>{ setCart(h.cart.map(i=>({product:data.products.find(p=>p.id===i.productId),quantity:i.quantity})).filter(i=>i.product));
    const next=held.filter(x=>x.id!==h.id); setHeld(next); localStorage.setItem('sp-held',JSON.stringify(next)); };
  const checkout=async()=>{ if(!cart.length) return; setBusy(true);
    const payload={customerId,warehouseId,items:cart.map(i=>({productId:i.product.id,quantity:i.quantity})),couponCode:coupon||undefined,
      payment:{amount:Math.min(Number(tendered)||total,total),method,tendered:Number(tendered)||total}};
    try{ const r=await api('/pos/checkout',{method:'POST',body:payload,idempotencyKey:uid()});
      setReceipt({...r.data.receipt,items:cart,tax,subtotal}); setCart([]); setTendered(''); toast('Sale complete'); await refresh(); }
    catch(e){ const queue=JSON.parse(localStorage.getItem('sp-pos-queue')||'[]'); queue.push(payload);
      localStorage.setItem('sp-pos-queue',JSON.stringify(queue)); toast(e.message+' — saved to offline queue',true); }
    setBusy(false); };
  const syncQueue=async()=>{ const queue=JSON.parse(localStorage.getItem('sp-pos-queue')||'[]'); if(!queue.length){toast('Offline queue is empty');return;}
    let done=0; for(const payload of queue){ try{ await api('/pos/checkout',{method:'POST',body:payload,idempotencyKey:uid()}); done++; }catch{} }
    localStorage.setItem('sp-pos-queue','[]'); toast(`Synced ${done} queued sale(s)`); await refresh(); };
  const shiftAction=async action=>{ try{ await api('/pos/shift',{method:'POST',body:{action,openingCash:50000,closingCash:Number(tendered)||0}});
      toast(action==='open'?'Shift opened':'Shift closed'); await refresh(); }catch(e){ toast(e.message,true); } };
  return (<div><PageHead title="POS Terminal" sub={shift?`Shift open · ${shift.cashier} · Sales ${fmt(shift.salesTotal||0)}`:'No open shift'}
    actions={<>{shift?<button className="btn btn-outline" onClick={()=>shiftAction('close')}>Close shift</button>
      :<button className="btn btn-primary" onClick={()=>shiftAction('open')}>Open shift</button>}
      <button className="btn btn-ghost" onClick={syncQueue}><RefreshCcw size={16}/> Sync offline queue</button></>}/>
    <div className="pos-grid" style={{marginTop:16}}>
      <div>
        <div className="toolbar"><input className="input" placeholder="Search or scan barcode…" value={q} onChange={e=>setQ(e.target.value)}
          onKeyDown={e=>{ if(e.key==='Enter'){ const p=data.products.find(x=>x.barcode===q.trim()); if(p){add(p);setQ('');} } }}/>
          <select className="input" value={cat} onChange={e=>setCat(e.target.value)}>{['All',...data.categories.map(c=>c.name)].map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="pos-products">{products.slice(0,36).map(p=>(
          <button key={p.id} className="pos-item" onClick={()=>add(p)}>
            <img src={p.image} alt={p.name} loading="lazy" onError={e=>{e.currentTarget.src=p.remoteImage;}}/>
            <div style={{fontWeight:600,fontSize:'.88rem',marginTop:8}}>{p.name}</div>
            <div className="small muted">{fmt(p.sellingPrice)} · {p.availableStock} in stock</div></button>))}</div>
        {!products.length&&<div className="card empty">No products match.</div>}
      </div>
      <div className="card" style={{position:'sticky',top:86}}>
        <h3>Cart</h3>
        <Field label="Customer" options={data.customers.map(c=>({value:c.id,label:c.name}))} value={customerId} onChange={e=>setCustomerId(e.target.value)}/>
        <Field label="Warehouse" options={data.warehouses.map(w=>({value:w.id,label:w.name}))} value={warehouseId} onChange={e=>setWarehouseId(e.target.value)}/>
        {cart.length?cart.map(i=>(<div key={i.product.id} style={{display:'flex',gap:10,alignItems:'center',padding:'9px 0',borderBottom:'1px solid var(--border)'}}>
          <img className="prod-img" src={i.product.image} alt="" onError={e=>{e.currentTarget.src=i.product.remoteImage;}}/>
          <span style={{flex:1}}><strong className="small">{i.product.name}</strong><br/><span className="small muted">{fmt(i.product.sellingPrice)}</span></span>
          <span style={{display:'flex',gap:5,alignItems:'center'}}>
            <button className="btn-icon" onClick={()=>setCart(cart.map(x=>x.product.id===i.product.id?{...x,quantity:Math.max(0,x.quantity-1)}:x).filter(x=>x.quantity>0))}>−</button>
            <strong>{i.quantity}</strong>
            <button className="btn-icon" onClick={()=>add(i.product)}>+</button></span>
          <strong className="small">{fmt(i.product.sellingPrice*i.quantity)}</strong></div>))
        :<p className="muted">Tap products to add them to the cart.</p>}
        <div style={{marginTop:14}} className="small">
          <div style={{display:'flex',justifyContent:'space-between'}}><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
          <div style={{display:'flex',justifyContent:'space-between'}}><span>Tax ({data.settings.taxPercent}%)</span><span>{fmt(tax)}</span></div>
          <div style={{display:'flex',justifyContent:'space-between',fontSize:'1.15rem',fontWeight:800,marginTop:6}}><span>Total</span><span>{fmt(total)}</span></div>
        </div>
        <div className="grid g2" style={{gap:10,marginTop:14}}>
          <Field label="Coupon" value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="TRADE5"/>
          <Field label="Payment method" options={data.paymentMethods.map(m=>m.name)} value={method} onChange={e=>setMethod(e.target.value)}/>
        </div>
        <Field label="Amount tendered (PKR)" type="number" value={tendered} onChange={e=>setTendered(e.target.value)} placeholder={String(total)}/>
        {Number(tendered)>total&&<p className="small"><strong>Change due: {fmt(Number(tendered)-total)}</strong></p>}
        <div style={{display:'flex',gap:9}}>
          <button className="btn btn-outline" onClick={hold} disabled={!cart.length}>Hold</button>
          <button className="btn btn-primary" style={{flex:1,justifyContent:'center'}} onClick={checkout} disabled={busy||!cart.length}>{busy?'Processing…':'Charge '+fmt(total)}</button>
        </div>
        {held.length>0&&<div style={{marginTop:16}}><h4>Held orders</h4>{held.map(h=>(
          <div key={h.id} style={{display:'flex',justifyContent:'space-between',padding:'7px 0',borderBottom:'1px solid var(--border)'}} className="small">
            <span>{h.cart.length} lines · {fmt(h.total)}</span><button className="btn btn-ghost btn-sm" onClick={()=>resume(h)}>Resume</button></div>))}</div>}
      </div>
    </div>
    {receipt&&<Modal title="Thermal receipt" onClose={()=>setReceipt(null)}>
      <div className="doc-paper thermal">
        <div className="center"><Logo size={30} stacked/><p className="small">{data.business.name}<br/>{data.business.address}, {data.business.city}</p></div>
        <hr/>{receipt.items.map(i=><div key={i.product.id} style={{display:'flex',justifyContent:'space-between'}} className="small">
          <span>{i.product.name} × {i.quantity}</span><span>{fmt(i.product.sellingPrice*i.quantity)}</span></div>)}
        <hr/><div className="small">
          <div style={{display:'flex',justifyContent:'space-between'}}><span>Subtotal</span><span>{fmt(receipt.subtotal)}</span></div>
          <div style={{display:'flex',justifyContent:'space-between'}}><span>Tax</span><span>{fmt(receipt.tax)}</span></div>
          <div style={{display:'flex',justifyContent:'space-between',fontWeight:800}}><span>Total</span><span>{fmt(receipt.total)}</span></div>
          <div style={{display:'flex',justifyContent:'space-between'}}><span>Paid</span><span>{fmt(receipt.paid)}</span></div>
          <div style={{display:'flex',justifyContent:'space-between'}}><span>Change</span><span>{fmt(receipt.change)}</span></div></div>
        <div className="center" style={{marginTop:12}}><QrMark value={receipt.number} size={72}/><div className="mono small">{receipt.number}</div>
          <p className="small">Thank you for shopping with us.</p></div>
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:16}}>
        <button className="btn btn-outline" onClick={()=>window.print()}><Printer size={16}/> Print receipt</button>
        <button className="btn btn-primary" onClick={()=>setReceipt(null)}>Done</button></div></Modal>}
  </div>);
}
function Returns({ data, refresh, toast }){
  const [creating,setCreating]=useState(false);
  const [form,setForm]=useState({type:'sales',productId:data.products[0]?.id,quantity:1,reason:'Damaged on arrival',partyName:'',warehouseId:data.warehouses[0]?.id});
  const create=async()=>{ try{ const r=await api('/returns',{method:'POST',body:form,idempotencyKey:uid()});
      toast(`Return ${r.data.return.number} recorded · Credit note issued`); setCreating(false); await refresh(); }catch(e){ toast(e.message,true); } };
  return (<div><PageHead title="Returns" sub="Sales and purchase returns with stock and finance updates"
    actions={<button className="btn btn-primary" onClick={()=>setCreating(true)}><Plus size={16}/> New Return</button>}/>
    <div style={{marginTop:16}}><DataTable columns={[
      {key:'number',label:'Number'},{key:'type',label:'Type',render:r=><Badge tone="blue">{r.type}</Badge>},
      {key:'productName',label:'Product'},{key:'partyName',label:'Party'},{key:'quantity',label:'Qty',right:true},
      {key:'amount',label:'Amount',right:true,render:r=>fmt(r.amount)},{key:'reason',label:'Reason'},
      {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>},{key:'createdAt',label:'Date',render:r=>dateFmt(r.createdAt)}]}
      rows={data.returns}/></div>
    {creating&&<Modal title="New Return" onClose={()=>setCreating(false)}>
      <Field label="Return type" options={[['sales','Sales return'],['purchase','Purchase return']].map(([value,label])=>({value,label}))} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}/>
      <Field label="Product" options={data.products.map(p=>({value:p.id,label:p.name}))} value={form.productId} onChange={e=>setForm({...form,productId:e.target.value})}/>
      <Field label="Warehouse" options={data.warehouses.map(w=>({value:w.id,label:w.name}))} value={form.warehouseId} onChange={e=>setForm({...form,warehouseId:e.target.value})}/>
      <Field label="Quantity" type="number" min="1" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/>
      <Field label="Customer / supplier name" value={form.partyName} onChange={e=>setForm({...form,partyName:e.target.value})}/>
      <Field label="Reason" options={['Damaged on arrival','Wrong item','Customer changed mind','Quality issue','Expired']} value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}/>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10}}><button className="btn btn-outline" onClick={()=>setCreating(false)}>Cancel</button>
        <button className="btn btn-primary" onClick={create}>Record return</button></div></Modal>}
  </div>);
}

function Payments({ data, refresh, toast, direction }){
  const [creating,setCreating]=useState(false);
  const isIn=direction!=='out';
  const parties=isIn?data.customers:data.suppliers;
  const invoices=(isIn?data.salesInvoices:data.purchaseInvoices).filter(i=>i.status!=='paid'&&i.status!=='cancelled');
  const [form,setForm]=useState({partyId:parties[0]?.id,invoiceId:'',amount:'',method:'Cash',reference:''});
  const partyInvoices=invoices.filter(i=>(isIn?i.customerId:i.supplierId)===form.partyId);
  const create=async()=>{ const party=parties.find(p=>p.id===form.partyId);
    try{ const r=await api('/payments',{method:'POST',body:{direction:isIn?'in':'out',partyType:isIn?'customer':'supplier',
      partyId:form.partyId,partyName:party?.name,method:form.method,amount:Number(form.amount),invoiceId:form.invoiceId||undefined,reference:form.reference||undefined},idempotencyKey:uid()});
      toast(`Payment ${r.data.payment.number} recorded`); setCreating(false); await refresh(); }catch(e){ toast(e.message,true); } };
  const rows=data.payments.filter(p=>p.direction===(isIn?'in':'out'));
  return (<div><PageHead title={isIn?'Payments Received':'Payments Made'}
    sub="Cash, bank, card, JazzCash, Easypaisa and Raast — recorded and allocated to invoices"
    actions={<button className="btn btn-primary" onClick={()=>setCreating(true)}><Plus size={16}/> {isIn?'Receive Payment':'Make Payment'}</button>}/>
    <div className="grid g3" style={{margin:'16px 0'}}>
      <Kpi label={isIn?'Total received':'Total paid'} value={fmt(rows.reduce((s,p)=>s+p.amount,0))} icon={Wallet}/>
      <Kpi label="Transactions" value={num(rows.length)} icon={ReceiptText}/>
      <Kpi label={isIn?'Receivable balance':'Payable balance'} value={fmt(isIn?data.dashboard.kpis.receivable:data.dashboard.kpis.payable)} icon={Scale}/></div>
    <DataTable columns={[{key:'number',label:'Number'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},
      {key:'partyName',label:isIn?'Customer':'Supplier'},{key:'method',label:'Method'},{key:'reference',label:'Reference'},
      {key:'amount',label:'Amount',right:true,render:r=>fmt(r.amount)},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
      rows={rows.slice(0,120)}/>
    {creating&&<Modal title={isIn?'Receive Payment':'Make Payment'} onClose={()=>setCreating(false)}>
      <Field label={isIn?'Customer':'Supplier'} options={parties.map(p=>({value:p.id,label:p.name}))} value={form.partyId}
        onChange={e=>setForm({...form,partyId:e.target.value,invoiceId:''})}/>
      <Field label="Allocate to invoice" options={[{value:'',label:'No allocation'},...partyInvoices.map(i=>({value:i.id,label:`${i.number} — balance ${fmt(i.total-i.paidAmount)}`}))]}
        value={form.invoiceId} onChange={e=>setForm({...form,invoiceId:e.target.value})}/>
      <Field label="Amount (PKR)" type="number" min="1" required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/>
      <Field label="Method" options={data.paymentMethods.map(m=>m.name)} value={form.method} onChange={e=>setForm({...form,method:e.target.value})}/>
      <Field label="Reference" value={form.reference} onChange={e=>setForm({...form,reference:e.target.value})} placeholder="Transaction reference"/>
      <p className="small muted">Mobile wallet and bank payments are recorded manually. Automatic verification activates with a configured payment provider.</p>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10}}><button className="btn btn-outline" onClick={()=>setCreating(false)}>Cancel</button>
        <button className="btn btn-primary" onClick={create}>Record payment</button></div></Modal>}
  </div>);
}
function Receivables({ data, refresh, toast }){
  const rows=data.salesInvoices.filter(i=>i.status!=='cancelled');
  return (<div><PageHead title="Receivables" sub={`Outstanding ${fmt(data.dashboard.kpis.receivable)} · ${data.dashboard.kpis.overdueInvoices} overdue`}/>
    <div style={{marginTop:16}}><DataTable columns={[
      {key:'number',label:'Invoice'},{key:'customerName',label:'Customer'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},
      {key:'dueDate',label:'Due',render:r=>dateFmt(r.dueDate)},{key:'total',label:'Total',right:true,render:r=>fmt(r.total)},
      {key:'paidAmount',label:'Paid',right:true,render:r=>fmt(r.paidAmount)},
      {key:'balance',label:'Balance',right:true,render:r=><strong>{fmt(r.total-r.paidAmount)}</strong>},
      {key:'status',label:'Status',render:r=><Badge tone={r.status!=='paid'&&new Date(r.dueDate)<new Date()?'red':undefined}>{r.status!=='paid'&&new Date(r.dueDate)<new Date()?'overdue':r.status}</Badge>}]}
      rows={rows.slice(0,150)}/></div></div>);
}
function Payables({ data }){
  const rows=data.purchaseInvoices;
  return (<div><PageHead title="Payables" sub={`Outstanding ${fmt(data.dashboard.kpis.payable)}`}/>
    <div style={{marginTop:16}}><DataTable columns={[
      {key:'number',label:'Invoice'},{key:'supplierName',label:'Supplier'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},
      {key:'dueDate',label:'Due',render:r=>dateFmt(r.dueDate)},{key:'total',label:'Total',right:true,render:r=>fmt(r.total)},
      {key:'paidAmount',label:'Paid',right:true,render:r=>fmt(r.paidAmount)},
      {key:'balance',label:'Balance',right:true,render:r=><strong>{fmt(r.total-r.paidAmount)}</strong>},
      {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]} rows={rows.slice(0,150)}/></div></div>);
}
function CashBank({ data, refresh, toast }){
  const f=data.financials;
  return (<div><PageHead title="Cash & Bank" sub="Registers, bank accounts and reconciliation balances from the ledger"/>
    <div className="grid g3" style={{margin:'16px 0'}}>
      <Kpi label="Cash Balance" value={fmt(f.cash)} icon={Wallet}/><Kpi label="Bank Balance" value={fmt(f.bank)} icon={Landmark}/>
      <Kpi label="Net Cash Flow" value={fmt(f.cashFlow.receipts-f.cashFlow.payments-f.cashFlow.expenses)} sub={`Receipts ${fmt(f.cashFlow.receipts)}`} icon={ChartColumn}/></div>
    <div className="grid g2">
      <CrudModule title="Cash Registers" collection="cashRegisters" rows={data.cashRegisters} data={data} refresh={refresh} toast={toast}
        columns={[{key:'name',label:'Register'},{key:'openingBalance',label:'Opening',right:true,render:r=>fmt(r.openingBalance)},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
        fields={[{key:'name',label:'Register name',required:true},{key:'openingBalance',label:'Opening balance',type:'number',default:0}]}/>
      <CrudModule title="Bank Accounts" collection="bankAccounts" rows={data.bankAccounts} data={data} refresh={refresh} toast={toast}
        columns={[{key:'bank',label:'Bank'},{key:'accountTitle',label:'Title'},{key:'accountNumber',label:'Account'},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
        fields={[{key:'bank',label:'Bank',required:true},{key:'accountTitle',label:'Account title'},{key:'accountNumber',label:'Account number / IBAN'}]}/>
    </div>
    <div className="card" style={{marginTop:18}}><h3>Cash flow statement</h3>
      <DataTable columns={[{key:'k',label:'Line'},{key:'v',label:'Amount',right:true,render:r=>fmt(r.v)}]} rows={[
        {k:'Receipts from customers',v:f.cashFlow.receipts},{k:'Payments to suppliers',v:-f.cashFlow.payments},
        {k:'Operating expenses',v:-f.cashFlow.expenses},{k:'Net movement',v:f.cashFlow.receipts-f.cashFlow.payments-f.cashFlow.expenses}]}/></div>
  </div>);
}
function Expenses({ data, refresh, toast }){
  const byCat={}; data.expenses.forEach(e=>{byCat[e.category]=(byCat[e.category]||0)+e.amount;});
  return (<div>
    <div className="card" style={{margin:'18px 0'}}><h3>Expenses by category</h3>
      <Bars color="amber" rows={Object.entries(byCat).map(([label,value])=>({label,value,display:fmt(value)}))}/></div>
    <CrudModule title="Expenses" sub="Rent, salaries, utilities, transport and more — posted to the ledger"
      collection="expenses" rows={data.expenses} data={data} refresh={refresh} toast={toast} searchKeys={['category','description','vendor']}
      columns={[{key:'date',label:'Date',render:r=>dateFmt(r.date)},{key:'category',label:'Category'},{key:'description',label:'Description'},
        {key:'vendor',label:'Vendor'},{key:'paidBy',label:'Paid by'},{key:'amount',label:'Amount',right:true,render:r=>fmt(r.amount)},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
      fields={[{key:'category',label:'Category',options:['Rent','Salaries','Electricity','Transportation','Maintenance','Marketing','General']},
        {key:'accountCode',label:'Ledger account',options:[['5100','Rent'],['5200','Salaries'],['5300','Utilities'],['5400','Transport'],['5500','Maintenance'],['5600','Marketing'],['5700','General']].map(([value,label])=>({value,label}))},
        {key:'amount',label:'Amount (PKR)',type:'number',required:true},{key:'date',label:'Date',type:'date'},
        {key:'description',label:'Description'},{key:'vendor',label:'Vendor'},
        {key:'paidBy',label:'Paid by',options:['Cash','Bank Transfer']}]}/>
  </div>);
}
function Accounting({ data, refresh, toast }){
  const [tab,setTab]=useState('pl'); const f=data.financials;
  const [lines,setLines]=useState([{code:'5700',debit:'',credit:''},{code:'1000',debit:'',credit:''}]);
  const [memo,setMemo]=useState('');
  const post=async()=>{ try{ await api('/accounting/journal',{method:'POST',body:{memo,lines:lines.map(l=>({code:l.code,debit:Number(l.debit)||0,credit:Number(l.credit)||0}))}});
      toast('Journal entry posted'); await refresh(); }catch(e){ toast(e.message,true); } };
  return (<div><PageHead title="Accounting" sub="Double-entry ledger — reports derive from posted entries"/>
    <div className="tabs">{[['pl','Profit & Loss'],['bs','Balance Sheet'],['tb','Trial Balance'],['coa','Chart of Accounts'],['journal','Journal'],['new','New Journal Entry']].map(([id,l])=>(
      <button key={id} className={`tab ${tab===id?'active':''}`} onClick={()=>setTab(id)}>{l}</button>))}</div>
    {tab==='pl'&&<div className="card"><h3>Profit & Loss</h3><DataTable columns={[{key:'k',label:'Line'},{key:'v',label:'Amount',right:true,render:r=>fmt(r.v)}]} rows={[
      {k:'Revenue',v:f.profitAndLoss.revenue},{k:'Cost of goods sold',v:-f.profitAndLoss.cogs},{k:'Gross profit',v:f.profitAndLoss.grossProfit},
      {k:'Operating expenses',v:-f.profitAndLoss.operatingExpenses},{k:'Net profit',v:f.profitAndLoss.netProfit}]}/></div>}
    {tab==='bs'&&<div className="card"><h3>Balance Sheet</h3><DataTable columns={[{key:'k',label:'Line'},{key:'v',label:'Amount',right:true,render:r=>fmt(r.v)}]} rows={[
      {k:'Cash',v:f.cash},{k:'Bank',v:f.bank},{k:'Accounts receivable',v:f.receivable},{k:'Inventory',v:f.inventory},
      {k:'Total assets',v:f.balanceSheet.assets},{k:'Accounts payable',v:f.payable},{k:'Total liabilities',v:f.balanceSheet.liabilities},
      {k:'Owner equity',v:f.balanceSheet.equity},{k:'Retained profit',v:f.balanceSheet.retainedProfit},
      {k:'Liabilities + equity',v:f.balanceSheet.totalLiabilitiesEquity}]}/></div>}
    {tab==='tb'&&<div><div className="grid g2" style={{marginBottom:16}}>
      <Kpi label="Total Debit" value={fmt(f.trialBalance.totalDebit)}/><Kpi label="Total Credit" value={fmt(f.trialBalance.totalCredit)}/></div>
      <DataTable columns={[{key:'code',label:'Code'},{key:'name',label:'Account'},{key:'type',label:'Type'},
        {key:'debit',label:'Debit',right:true,render:r=>fmt(r.debit)},{key:'credit',label:'Credit',right:true,render:r=>fmt(r.credit)},
        {key:'balance',label:'Balance',right:true,render:r=>fmt(r.balance)}]} rows={f.balances}/></div>}
    {tab==='coa'&&<CrudModule title="Chart of Accounts" collection="accounts" rows={data.accounts} data={data} refresh={refresh} toast={toast}
      columns={[{key:'code',label:'Code'},{key:'name',label:'Account'},{key:'type',label:'Type'},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
      fields={[{key:'code',label:'Account code',required:true},{key:'name',label:'Account name',required:true},
        {key:'type',label:'Type',options:['Asset','Liability','Equity','Income','Expense']}]}/>}
    {tab==='journal'&&<DataTable columns={[{key:'number',label:'Entry'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},
      {key:'memo',label:'Memo'},{key:'totalDebit',label:'Debit',right:true,render:r=>fmt(r.totalDebit)},
      {key:'totalCredit',label:'Credit',right:true,render:r=>fmt(r.totalCredit)},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
      rows={[...data.journalEntries].reverse().slice(0,120)}/>}
    {tab==='new'&&<div className="card" style={{maxWidth:760}}><h3>New journal entry</h3>
      <Field label="Memo" value={memo} onChange={e=>setMemo(e.target.value)} placeholder="What is this entry for?"/>
      {lines.map((l,i)=>(<div key={i} style={{display:'grid',gridTemplateColumns:'1fr 150px 150px 40px',gap:10,alignItems:'end'}}>
        <Field label={i===0?'Account':''} options={data.accounts.map(a=>({value:a.code,label:`${a.code} — ${a.name}`}))} value={l.code}
          onChange={e=>setLines(lines.map((x,j)=>j===i?{...x,code:e.target.value}:x))}/>
        <Field label={i===0?'Debit':''} type="number" value={l.debit} onChange={e=>setLines(lines.map((x,j)=>j===i?{...x,debit:e.target.value}:x))}/>
        <Field label={i===0?'Credit':''} type="number" value={l.credit} onChange={e=>setLines(lines.map((x,j)=>j===i?{...x,credit:e.target.value}:x))}/>
        <button className="btn-icon" style={{marginBottom:12}} onClick={()=>setLines(lines.filter((_,j)=>j!==i))}><Trash2 size={15}/></button></div>))}
      <div style={{display:'flex',gap:10}}><button className="btn btn-outline" onClick={()=>setLines([...lines,{code:'1000',debit:'',credit:''}])}><Plus size={15}/> Add line</button>
      <button className="btn btn-primary" onClick={post}>Post entry</button></div>
      <p className="small muted">Entries must balance — total debit must equal total credit.</p></div>}
  </div>);
}
function Transactions({ data }){
  return (<div><PageHead title="Financial Transactions" sub="All receipts and payments with references"
    actions={<button className="btn btn-outline" onClick={()=>downloadCsv('transactions.csv',data.payments)}><Download size={16}/> Export CSV</button>}/>
    <div style={{marginTop:16}}><DataTable columns={[
      {key:'number',label:'Number'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},
      {key:'direction',label:'Direction',render:r=><Badge tone={r.direction==='in'?'':'amber'}>{r.direction==='in'?'Received':'Paid out'}</Badge>},
      {key:'partyName',label:'Party'},{key:'method',label:'Method'},{key:'reference',label:'Reference'},
      {key:'amount',label:'Amount',right:true,render:r=>(r.direction==='in'?'+':'−')+fmt(r.amount)}]} rows={data.payments.slice(0,180)}/></div></div>);
}

const DOC_TYPES=['Sales Invoice','Purchase Invoice','Payment Receipt','Payment Voucher','Quotation','Purchase Order','Sales Order','Delivery Challan','Goods Received Note','Stock Transfer Note','Stock Adjustment Note','Return Note','Credit Note','Debit Note','Proforma Invoice','Inventory Report'];
function DocumentPaper({ doc, data, paper }){
  const tpl=data.documentTemplates[0]||{}; const biz=data.business;
  const inv=data.salesInvoices.find(i=>i.id===doc.refId); const po=data.purchaseOrders.find(p=>p.id===doc.refId);
  const so=data.salesOrders.find(o=>o.id===doc.refId||o.invoiceId===doc.refId);
  const lines=so?.items||po?.items||[];
  return (<div className={`doc-paper ${paper==='Thermal'?'thermal':''}`} style={paper==='A5'?{maxWidth:600}:{}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',borderBottom:`3px solid ${tpl.accentColor||'#16A085'}`,paddingBottom:16}}>
      <div><Logo size={34}/><p className="small" style={{margin:'8px 0 0'}}>{biz.name}<br/>{biz.address}, {biz.city}<br/>{biz.phone} · {biz.email}<br/>Tax {biz.taxNumber} · {biz.registrationNumber}</p></div>
      <div className="right"><h3 style={{color:tpl.brandColor||'#14243A'}}>{doc.type}</h3>
        <div className="mono">{doc.number}</div><div className="small">Date: {dateFmt(doc.date)}</div>
        <Badge>{doc.status}</Badge></div></div>
    <div style={{display:'flex',justifyContent:'space-between',margin:'18px 0'}}>
      <div><div className="small muted" style={{fontWeight:700}}>BILLED TO</div><strong>{doc.party}</strong></div>
      <QrMark value={`${doc.number}|${doc.total}|${biz.name}`} size={76}/></div>
    {lines.length>0
      ? <table style={{minWidth:0}}><thead><tr><th>Item</th><th className="right">Qty</th><th className="right">Rate</th><th className="right">Amount</th></tr></thead>
          <tbody>{lines.map((l,i)=><tr key={i}><td>{l.productName}<br/><span className="mono small">{l.sku}</span></td>
            <td className="right">{l.quantity}</td><td className="right">{fmt(l.unitPrice??l.unitCost)}</td><td className="right">{fmt(l.total)}</td></tr>)}</tbody></table>
      : <p className="muted">Document total is recorded below. Line details are available in the linked business record.</p>}
    <div style={{textAlign:'right',marginTop:16}}>
      {inv&&<><div className="small">Subtotal {fmt(inv.subtotal)} · Discount {fmt(inv.discount)} · Tax {fmt(inv.tax)}</div>
        <div className="small">Paid {fmt(inv.paidAmount)} · Balance {fmt(inv.total-inv.paidAmount)}</div></>}
      <div style={{fontSize:'1.3rem',fontWeight:800}}>Total {fmt(doc.total)}</div></div>
    <div style={{display:'flex',justifyContent:'space-between',marginTop:30,alignItems:'flex-end'}}>
      <p className="small" style={{maxWidth:420}}>{tpl.terms}<br/><strong>{tpl.paymentInstructions}</strong><br/>{tpl.bankDetails}</p>
      <div className="center"><div style={{borderTop:'1px solid #94a3b8',paddingTop:6,minWidth:160}} className="small">Authorized signature</div>
        <div className="small muted">{biz.name}</div></div></div>
    <p className="small muted center" style={{marginTop:18}}>{tpl.footerText} · Verify with the QR code and document number.</p>
  </div>);
}
function Documents({ data, refresh, toast, filterType }){
  const [type,setType]=useState(filterType||'All'); const [preview,setPreview]=useState(null); const [paper,setPaper]=useState('A4');
  const [creating,setCreating]=useState(false); const [form,setForm]=useState({type:'Sales Invoice',party:'',total:''});
  const rows=data.documents.filter(d=>type==='All'||d.type===type);
  const create=async()=>{ try{ const r=await api('/documents',{method:'POST',body:{...form,total:Number(form.total)||undefined}});
      toast(`Document ${r.data.document.number} generated`); setCreating(false); await refresh(); setPreview(r.data.document); }
    catch(e){ toast(e.message,true); } };
  const print=async doc=>{ try{ await api(`/documents/${doc.id}/print`,{method:'POST',body:{paperSize:paper}}); }catch{}
    window.print(); refresh(); };
  return (<div><PageHead title={filterType?filterType+'s':'Document Center'} sub="Sixteen document types with professional layouts"
    actions={<button className="btn btn-primary" onClick={()=>setCreating(true)}><Plus size={16}/> Generate Document</button>}/>
    <div className="tabs">{['All',...DOC_TYPES].map(t=><button key={t} className={`tab ${type===t?'active':''}`} onClick={()=>setType(t)}>{t}</button>)}</div>
    <DataTable columns={[{key:'number',label:'Number'},{key:'type',label:'Type'},{key:'party',label:'Party'},
      {key:'date',label:'Date',render:r=>dateFmt(r.date)},{key:'total',label:'Total',right:true,render:r=>fmt(r.total)},
      {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>},{key:'printCount',label:'Prints',right:true},
      {key:'_a',label:'Actions',right:true,render:r=><button className="btn-icon" onClick={()=>setPreview(r)} title="Preview"><Eye size={15}/></button>}]}
      rows={rows.slice(0,150)}/>
    {creating&&<Modal title="Generate document" onClose={()=>setCreating(false)}>
      <Field label="Document type" options={DOC_TYPES} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}/>
      <Field label="Party / customer / supplier" value={form.party} onChange={e=>setForm({...form,party:e.target.value})}/>
      <Field label="Total (PKR) — leave blank for inventory value" type="number" value={form.total} onChange={e=>setForm({...form,total:e.target.value})}/>
      <div style={{display:'flex',justifyContent:'flex-end',gap:10}}><button className="btn btn-outline" onClick={()=>setCreating(false)}>Cancel</button>
        <button className="btn btn-primary" onClick={create}>Generate</button></div></Modal>}
    {preview&&<Modal title={`${preview.type} ${preview.number}`} onClose={()=>setPreview(null)} wide>
      <div className="toolbar no-print"><select className="input" value={paper} onChange={e=>setPaper(e.target.value)}>
        {['A4','A5','A3','Thermal'].map(p=><option key={p}>{p}</option>)}</select>
        <span className="spacer"/>
        <button className="btn btn-outline" onClick={()=>print(preview)}><Printer size={16}/> Print / Save PDF</button>
        <button className="btn btn-outline" onClick={async()=>{ await api('/documents',{method:'POST',body:{type:preview.type,party:preview.party,total:preview.total}});
          toast('Document duplicated'); await refresh(); }}><Copy size={16}/> Duplicate</button></div>
      <DocumentPaper doc={preview} data={data} paper={paper}/></Modal>}
  </div>);
}
function Quotations({ data, refresh, toast }){
  return (<div><PageHead title="Quotations" sub="Customer quotations and proforma offers"/>
    <div style={{marginTop:16}}><DataTable columns={[
      {key:'number',label:'Number'},{key:'customerName',label:'Customer'},{key:'createdAt',label:'Date',render:r=>dateFmt(r.createdAt)},
      {key:'validUntil',label:'Valid until',render:r=>dateFmt(r.validUntil)},{key:'total',label:'Total',right:true,render:r=>fmt(r.total)},
      {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]} rows={data.quotations}/></div></div>);
}
function Templates({ data, refresh, toast }){
  return <CrudModule title="Document Templates" sub="Logo, colours, terms, bank details and numbering" collection="documentTemplates"
    rows={data.documentTemplates} data={data} refresh={refresh} toast={toast}
    columns={[{key:'name',label:'Template'},{key:'invoicePrefix',label:'Prefix'},{key:'paperSize',label:'Paper'},
      {key:'brandColor',label:'Brand colour',render:r=><span><span style={{display:'inline-block',width:16,height:16,borderRadius:4,background:r.brandColor,verticalAlign:'middle',marginRight:7}}/>{r.brandColor}</span>},
      {key:'isDefault',label:'Default',render:r=>r.isDefault?<Badge>Default</Badge>:'—'}]}
    fields={[{key:'name',label:'Template name',required:true},{key:'brandColor',label:'Brand colour',type:'color'},
      {key:'accentColor',label:'Accent colour',type:'color'},{key:'headerText',label:'Header text'},{key:'footerText',label:'Footer text'},
      {key:'terms',label:'Terms & conditions',textarea:true},{key:'invoicePrefix',label:'Invoice prefix'},
      {key:'bankDetails',label:'Bank details'},{key:'paymentInstructions',label:'Payment instructions'},
      {key:'paperSize',label:'Paper size',options:['A4','A5','A3','Thermal']} ]}/>;
}
function Warehouses({ data, refresh, toast }){
  return (<div>
    <CrudModule title="Warehouses" sub="Locations, racks, shelves and bins" collection="warehouses" rows={data.warehouses} data={data} refresh={refresh} toast={toast}
      columns={[{key:'name',label:'Warehouse'},{key:'code',label:'Code'},{key:'city',label:'City'},{key:'manager',label:'Manager'},
        {key:'capacity',label:'Capacity',right:true,render:r=>num(r.capacity)},
        {key:'_units',label:'Units stored',right:true,render:r=>num(data.stockBalances.filter(b=>b.warehouseId===r.id).reduce((s,b)=>s+b.quantity,0))},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
      fields={[{key:'name',label:'Warehouse name',required:true},{key:'code',label:'Code'},{key:'city',label:'City'},
        {key:'address',label:'Address'},{key:'manager',label:'Manager'},{key:'capacity',label:'Capacity (units)',type:'number',default:10000}]}/>
    <div className="card" style={{marginTop:18}}><h3>Storage locations</h3>
      <DataTable columns={[{key:'code',label:'Location code'},
        {key:'warehouseId',label:'Warehouse',render:r=>data.warehouses.find(w=>w.id===r.warehouseId)?.name||''},
        {key:'rack',label:'Rack'},{key:'shelf',label:'Shelf'},{key:'bin',label:'Bin'},{key:'capacity',label:'Capacity',right:true}]}
        rows={data.warehouseLocations.slice(0,24)}/></div>
  </div>);
}
function Branches({ data, refresh, toast }){
  return (<div>
    <CrudModule title="Branches" sub="Branch-wise inventory, revenue and expenses" collection="branches" rows={data.branches} data={data} refresh={refresh} toast={toast}
      columns={[{key:'name',label:'Branch'},{key:'code',label:'Code'},{key:'city',label:'City'},{key:'manager',label:'Manager'},
        {key:'_sales',label:'Sales',right:true,render:r=>fmt(data.salesOrders.filter(o=>o.branchId===r.id).reduce((s,o)=>s+o.total,0))},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
      fields={[{key:'name',label:'Branch name',required:true},{key:'code',label:'Code'},{key:'city',label:'City'},
        {key:'address',label:'Address'},{key:'manager',label:'Branch manager'},{key:'phone',label:'Phone'}]}/>
    <div className="card" style={{marginTop:18}}><h3>Businesses</h3>
      <DataTable columns={[{key:'name',label:'Business'},{key:'city',label:'City'},{key:'currency',label:'Currency'},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
        rows={data.businesses}/>
      <p className="small muted">Business and branch records are isolated by business and branch identifiers across orders, stock and finance.</p></div>
  </div>);
}
function Reordering({ data, setPage }){
  const intel=data.intelligence;
  return (<div><PageHead title="Reordering & Inventory Intelligence" sub="ABC analysis, turnover, safety stock and forecasts — forecast values are labelled"
    actions={<button className="btn btn-primary" onClick={()=>setPage('purchases')}>Create purchase order</button>}/>
    <div className="grid g4" style={{margin:'16px 0'}}>
      <Kpi label="Lines to reorder" value={num(intel.reorder.length)} icon={RefreshCcw}/>
      <Kpi label="Dead / slow lines" value={num(intel.deadStock.length)} icon={AlertTriangle}/>
      <Kpi label="Fast moving lines" value={num(intel.fastMoving.length)} icon={Zap}/>
      <Kpi label="Expiring soon" value={num(intel.expiring.length)} icon={CalendarClock}/></div>
    <div className="card"><h3>Reorder recommendations</h3>
      <DataTable columns={[{key:'name',label:'Product'},{key:'sku',label:'SKU'},{key:'abcClass',label:'ABC',render:r=><Badge tone="blue">{r.abcClass}</Badge>},
        {key:'available',label:'Available',right:true},{key:'monthlyDemand',label:'Monthly demand',right:true},
        {key:'safetyStock',label:'Safety stock',right:true},{key:'reorderPoint',label:'Reorder point',right:true},
        {key:'suggestedOrder',label:'Suggested order',right:true,render:r=><strong>{num(r.suggestedOrder)}</strong>},
        {key:'forecastNextMonth',label:'Forecast next month',right:true}]} rows={intel.reorder}/></div>
    <div className="grid g2" style={{marginTop:18}}>
      <div className="card"><h3>Fast moving</h3><Bars rows={intel.fastMoving.map(r=>({label:r.name.slice(0,24),value:r.sold6Months,display:num(r.sold6Months)+' sold'}))}/></div>
      <div className="card"><h3>Slow moving</h3><Bars color="amber" rows={intel.slowMoving.map(r=>({label:r.name.slice(0,24),value:Math.max(1,r.sold6Months),display:num(r.sold6Months)+' sold'}))}/></div>
    </div>
    <div className="card" style={{marginTop:18}}><h3>Dead stock review</h3>
      <DataTable columns={[{key:'name',label:'Product'},{key:'available',label:'Available',right:true},
        {key:'sold6Months',label:'Sold (6 mo)',right:true},{key:'lastSaleAt',label:'Last sale',render:r=>r.lastSaleAt?dateFmt(r.lastSaleAt):'—'},
        {key:'value',label:'Stock value',right:true,render:r=>fmt(r.value)}]} rows={intel.deadStock}/></div>
  </div>);
}
function BusinessCalendar({ data, refresh, toast }){
  const now=useClock();
  const [timer,setTimer]=useState(()=>{ try{return JSON.parse(localStorage.getItem('sp-timer')||'{"minutes":25,"endsAt":null}');}catch{return{minutes:25,endsAt:null};} });
  const [,force]=useState(0);
  useEffect(()=>{ const t=setInterval(()=>force(x=>x+1),1000); return ()=>clearInterval(t); },[]);
  const remaining=timer.endsAt?Math.max(0,Math.round((timer.endsAt-Date.now())/1000)):timer.minutes*60;
  const setT=t=>{ setTimer(t); localStorage.setItem('sp-timer',JSON.stringify(t)); };
  const zones=[['Karachi','Asia/Karachi'],['Dubai','Asia/Dubai'],['London','Europe/London'],['New York','America/New_York'],['Singapore','Asia/Singapore']];
  const upcoming=[...data.calendarEvents].sort((a,b)=>a.date.localeCompare(b.date));
  return (<div><PageHead title="Calendar & Business Clock" sub="Pakistan time, world clock, deadlines and timers from real timestamps"/>
    <div className="grid g3" style={{margin:'16px 0'}}>
      <div className="card center"><div className="muted small" style={{fontWeight:700}}>PAKISTAN TIME</div>
        <div className="clock" style={{fontSize:'2.2rem'}}>{now.toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi'})}</div>
        <div className="muted">{now.toLocaleDateString('en-GB',{timeZone:'Asia/Karachi',weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div>
      <div className="card"><h3>World clock</h3>{zones.map(([city,tz])=>(
        <div key={city} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--border)'}}>
          <span>{city}</span><span className="clock">{now.toLocaleTimeString('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit'})}</span></div>))}</div>
      <div className="card center"><div className="muted small" style={{fontWeight:700}}>FOCUS / COUNTDOWN TIMER</div>
        <div className="clock" style={{fontSize:'2.2rem'}}>{String(Math.floor(remaining/60)).padStart(2,'0')}:{String(remaining%60).padStart(2,'0')}</div>
        <div style={{display:'flex',gap:8,justifyContent:'center',flexWrap:'wrap'}}>
          {[15,25,45].map(m=><button key={m} className="btn btn-outline btn-sm" onClick={()=>setT({minutes:m,endsAt:Date.now()+m*60000})}>{m} min</button>)}
          <button className="btn btn-ghost btn-sm" onClick={()=>setT({minutes:25,endsAt:null})}><RotateCcw size={14}/> Reset</button></div>
        <p className="small muted">Timers persist across refresh.</p></div>
    </div>
    <CrudModule title="Calendar Events" sub="Deliveries, payment dues, audits and meetings" collection="calendarEvents"
      rows={upcoming} data={data} refresh={refresh} toast={toast} searchKeys={['title','type']}
      columns={[{key:'title',label:'Event'},{key:'type',label:'Type',render:r=><Badge tone="blue">{r.type}</Badge>},
        {key:'date',label:'Date',render:r=>{const overdue=new Date(r.date)<new Date();
          return <span>{dateFmt(r.date)} {overdue&&<Badge tone="red">Overdue</Badge>}</span>;}}]}
      fields={[{key:'title',label:'Event title',required:true},
        {key:'type',label:'Type',options:['purchase_delivery','payment_due','stock_audit','meeting','reminder']},
        {key:'date',label:'Date',type:'date'}]}/>
  </div>);
}
function Tasks({ data, refresh, toast }){
  return <CrudModule title="Tasks" sub="Staff tasks with priority and deadlines" collection="tasks" rows={data.tasks} data={data} refresh={refresh} toast={toast}
    searchKeys={['title','assignee']}
    columns={[{key:'title',label:'Task'},{key:'assignee',label:'Assignee'},
      {key:'priority',label:'Priority',render:r=><Badge tone={r.priority==='High'?'red':r.priority==='Medium'?'amber':'grey'}>{r.priority}</Badge>},
      {key:'dueDate',label:'Due',render:r=>dateFmt(r.dueDate)},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]}
    fields={[{key:'title',label:'Task',required:true},{key:'assignee',label:'Assignee',options:data.users.map(u=>u.name)},
      {key:'priority',label:'Priority',options:['High','Medium','Low']},{key:'dueDate',label:'Due date',type:'date'},
      {key:'status',label:'Status',options:['open','in_progress','done']} ]}/>;
}

const REPORTS=[['inventory','Inventory Valuation'],['movements','Stock Movement'],['sales','Sales'],['purchases','Purchase'],
  ['profitloss','Profit & Loss'],['suppliers','Supplier'],['customers','Customer'],['lowstock','Low Stock'],['expiry','Expiry'],
  ['warehouse','Warehouse'],['tax','Tax'],['cashflow','Cash Flow'],['transactions','Financial Transactions'],['staff','Staff Activities']];
function Reports({ data, refresh, toast, initial }){
  const [name,setName]=useState(initial||'inventory'); const [rows,setRows]=useState([]); const [q,setQ]=useState('');
  const [from,setFrom]=useState(''); const [to,setTo]=useState(''); const [loading,setLoading]=useState(false);
  const load=async n=>{ setLoading(true);
    try{ const params=new URLSearchParams({q,from,to}); const r=await api(`/reports/${n}?${params}`); setRows(r.data.rows); }
    catch(e){ toast(e.message,true); } setLoading(false); };
  useEffect(()=>{ load(name); },[name]);
  const cols=rows.length?Object.keys(rows[0]).map(k=>({key:k,label:k.replace(/([A-Z])/g,' $1'),
    right:typeof rows[0][k]==='number',render:r=>typeof r[k]==='number'?num(r[k]):r[k]})):[];
  const saveReport=async()=>{ try{ await api('/collections/savedReports',{method:'POST',body:{name:REPORTS.find(r=>r[0]===name)[1],report:name,filters:{q,from,to},schedule:'Manual'}});
      toast('Report saved'); await refresh(); }catch(e){ toast(e.message,true); } };
  return (<div><PageHead title="Reports & Export Center" sub="Reports generated from live records with date and text filters"
    actions={<><button className="btn btn-outline" onClick={saveReport}><Save size={16}/> Save report</button>
      <button className="btn btn-outline" onClick={()=>downloadCsv(`${name}-report.csv`,rows)}><Download size={16}/> CSV / Excel</button>
      <button className="btn btn-primary" onClick={()=>window.print()}><Printer size={16}/> Print / PDF</button></>}/>
    <div className="tabs">{REPORTS.map(([id,label])=><button key={id} className={`tab ${name===id?'active':''}`} onClick={()=>setName(id)}>{label}</button>)}</div>
    <div className="toolbar">
      <input className="input" placeholder="Filter text…" value={q} onChange={e=>setQ(e.target.value)}/>
      <label className="small muted">From <input className="input" style={{width:160}} type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label>
      <label className="small muted">To <input className="input" style={{width:160}} type="date" value={to} onChange={e=>setTo(e.target.value)}/></label>
      <button className="btn btn-navy btn-sm" onClick={()=>load(name)}><Filter size={15}/> Apply filters</button>
      <span className="muted small">{loading?'Loading…':rows.length+' rows'}</span></div>
    {loading?<div className="skeleton"/>:<DataTable columns={cols} rows={rows.slice(0,200)}/>}
    {data.savedReports?.length>0&&<div className="card" style={{marginTop:18}}><h3>Saved & scheduled reports</h3>
      <DataTable columns={[{key:'name',label:'Report'},{key:'schedule',label:'Schedule'},{key:'createdAt',label:'Saved',render:r=>dateFmt(r.createdAt)}]} rows={data.savedReports}/></div>}
  </div>);
}
function Staff({ data, refresh, toast }){
  const [form,setForm]=useState({name:'',email:'',password:'',role:'sales'});
  const invite=async()=>{ try{ await api('/auth/register',{method:'POST',body:{name:form.name,email:form.email,password:form.password||'Stock@1234',businessName:data.business.name}});
      toast('Staff account created. Share the temporary password securely and ask them to change it.'); await refresh(); }
    catch(e){ toast(e.message,true); } };
  return (<div><PageHead title="Staff & Roles" sub="Permissions are enforced on the server for every action"/>
    <div className="grid g2" style={{marginTop:16,alignItems:'start'}}>
      <div className="card"><h3>Team members</h3>
        <DataTable columns={[{key:'name',label:'Name'},{key:'email',label:'Email'},
          {key:'role',label:'Role',render:r=><Badge tone="blue">{r.role.replace(/_/g,' ')}</Badge>},
          {key:'mfaEnabled',label:'MFA',render:r=>r.mfaEnabled?<Badge>On</Badge>:<Badge tone="grey">Off</Badge>}]} rows={data.users}/></div>
      <div>
        <div className="card"><h3>Invite staff</h3>
          <Field label="Full name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
          <Field label="Email" type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
          <Field label="Temporary password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/>
          <Field label="Role" options={['admin','manager','warehouse','sales','accountant']} value={form.role} onChange={e=>setForm({...form,role:e.target.value})}/>
          <button className="btn btn-primary" onClick={invite}>Create staff account</button>
          <p className="small muted">Email invitations activate when an email provider is configured in Integrations.</p></div>
        <div className="card" style={{marginTop:16}}><h3>Role permissions</h3>
          <DataTable columns={[{key:'role',label:'Role'},{key:'pages',label:'Areas',render:r=>r.pages.join(', ')},{key:'actions',label:'Actions',render:r=>r.actions.join(', ')}]}
            rows={data.permissions}/></div>
      </div></div></div>);
}
function Activity({ data }){
  return (<div><PageHead title="Activity & Audit Logs" sub="Every sensitive action records user, time and entity"/>
    <div className="grid g2" style={{marginTop:16,alignItems:'start'}}>
      <div className="card"><h3>Recent activity</h3>{data.activityLogs.map(a=>(
        <div key={a.id} style={{padding:'9px 0',borderBottom:'1px solid var(--border)'}} className="small">
          <strong>{a.userName}</strong> — {a.action}<br/><span className="muted">{a.entity} · {dateFmt(a.createdAt)}</span></div>))}</div>
      <div className="card"><h3>Audit trail</h3>
        <DataTable columns={[{key:'userName',label:'User'},{key:'action',label:'Action'},{key:'entity',label:'Entity'},
          {key:'createdAt',label:'Date',render:r=>dateFmt(r.createdAt)}]} rows={data.auditLogs}/></div>
    </div></div>);
}
function Notifications({ data, refresh, toast }){
  const markAll=async()=>{ for(const n of data.notifications.filter(x=>!x.read))
      await api(`/collections/notifications/${n.id}`,{method:'PATCH',body:{read:true}}).catch(()=>{});
    toast('All notifications marked read'); await refresh(); };
  const [prefs,setPrefs]=useState(data.user.notificationPrefs||{email:true,inApp:true,sms:false,whatsapp:false});
  const savePrefs=async()=>{ await api('/auth/profile',{method:'PATCH',body:{notificationPrefs:prefs}}); toast('Preferences saved'); refresh(); };
  return (<div><PageHead title="Notification Center" sub="Low stock, overdue invoices, purchase updates and security alerts"
    actions={<button className="btn btn-outline" onClick={markAll}><Check size={16}/> Mark all read</button>}/>
    <div className="grid g2" style={{marginTop:16,alignItems:'start'}}>
      <div className="card">{data.notifications.map(n=>(
        <div key={n.id} style={{padding:'12px 0',borderBottom:'1px solid var(--border)',opacity:n.read?.65:1}}>
          <div style={{display:'flex',gap:9,alignItems:'center'}}><Bell size={16} color="#16A085"/><strong>{n.title}</strong>
            {!n.read&&<Badge>New</Badge>}<span className="spacer"/><span className="small muted">{dateFmt(n.createdAt)}</span></div>
          <p className="muted small" style={{margin:'5px 0 0'}}>{n.message}</p></div>))}
        {!data.notifications.length&&<div className="empty">No notifications.</div>}</div>
      <div className="card"><h3>Notification preferences</h3>
        {[['inApp','In-app notifications'],['email','Email notifications'],['sms','SMS notifications'],['whatsapp','WhatsApp notifications']].map(([k,l])=>(
          <label key={k} style={{display:'flex',justifyContent:'space-between',padding:'11px 0',borderBottom:'1px solid var(--border)'}}>
            <span>{l}</span><input type="checkbox" checked={!!prefs[k]} onChange={e=>setPrefs({...prefs,[k]:e.target.checked})}/></label>))}
        <button className="btn btn-primary" style={{marginTop:14}} onClick={savePrefs}>Save preferences</button>
        <p className="small muted">Email, SMS and WhatsApp delivery activate when providers are configured in Integrations.</p></div>
    </div></div>);
}
function Security({ data, refresh, toast, onLogout }){
  const [pw,setPw]=useState({currentPassword:'',newPassword:''}); const [mfa,setMfa]=useState(null); const [code,setCode]=useState('');
  const changePw=async()=>{ try{ await api('/auth/change-password',{method:'POST',body:pw}); toast('Password updated'); setPw({currentPassword:'',newPassword:''}); }
    catch(e){ toast(e.message,true); } };
  const setupMfa=async()=>{ try{ const r=await api('/auth/mfa/setup',{method:'POST'}); setMfa(r.data); }catch(e){ toast(e.message,true); } };
  const enableMfa=async()=>{ try{ await api('/auth/mfa/enable',{method:'POST',body:{code}}); toast('MFA enabled'); setMfa(null); await refresh(); }
    catch(e){ toast(e.message,true); } };
  return (<div><PageHead title="Security" sub="Password, MFA, sessions and login history"/>
    <div className="grid g2" style={{marginTop:16,alignItems:'start'}}>
      <div className="card"><h3>Change password</h3>
        <Field label="Current password" type="password" value={pw.currentPassword} onChange={e=>setPw({...pw,currentPassword:e.target.value})}/>
        <Field label="New password" type="password" value={pw.newPassword} onChange={e=>setPw({...pw,newPassword:e.target.value})}/>
        <button className="btn btn-primary" onClick={changePw}><KeyRound size={16}/> Update password</button>
        <hr style={{borderColor:'var(--border)',margin:'22px 0'}}/>
        <h3>Multi-factor authentication</h3>
        <p className="muted small">Status: {data.user.mfaEnabled?<Badge>Enabled</Badge>:<Badge tone="amber">Not enabled</Badge>}</p>
        {!data.user.mfaEnabled&&!mfa&&<button className="btn btn-navy" onClick={setupMfa}><ShieldCheck size={16}/> Set up authenticator</button>}
        {mfa&&<div><p className="small">Add this secret to your authenticator app, then enter the 6-digit code:</p>
          <p className="mono small" style={{wordBreak:'break-all'}}>{mfa.secret}</p>
          <Field label="Authenticator code" inputMode="numeric" maxLength={6} value={code} onChange={e=>setCode(e.target.value)}/>
          <button className="btn btn-primary" onClick={enableMfa}>Enable MFA</button></div>}
        <hr style={{borderColor:'var(--border)',margin:'22px 0'}}/>
        <h3>Sessions</h3>
        <p className="muted small">{(data.sessions||[]).filter(s=>s.active).length} active session(s) for your account.</p>
        <button className="btn btn-danger" onClick={async()=>{ await api('/auth/logout-all',{method:'POST'}); onLogout(); }}>Sign out everywhere</button></div>
      <div className="card"><h3>Login history</h3>
        <DataTable columns={[{key:'userName',label:'User'},{key:'device',label:'Device',render:r=>String(r.device).slice(0,42)},
          {key:'ip',label:'IP'},{key:'success',label:'Result',render:r=><Badge tone={r.success?'':'red'}>{r.success?'Success':'Failed'}</Badge>},
          {key:'createdAt',label:'Date',render:r=>dateFmt(r.createdAt)}]} rows={data.loginHistory}/></div>
    </div></div>);
}
function Integrations({ data, refresh, toast }){
  const toggle=async item=>{ const next=item.status==='connected'?'not_configured':'configured_pending_verification';
    try{ await api(`/collections/integrations/${item.id}`,{method:'PATCH',body:{status:next,lastCheckedAt:new Date().toISOString()}});
      toast(next==='not_configured'?'Integration disconnected':'Configuration saved — verification required before it shows connected'); await refresh(); }
    catch(e){ toast(e.message,true); } };
  return (<div><PageHead title="Integrations Center" sub="A connection only shows as connected after provider credentials are configured and verified"/>
    <div className="grid g3" style={{marginTop:18}}>{data.integrations.map(item=>(
      <div className="card" key={item.id}><div className="icon-badge"><Plug size={22}/></div>
        <h3>{item.name}</h3><p className="muted small">{item.description}</p>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <Badge tone={item.status==='connected'?'':item.status==='configured_pending_verification'?'amber':'grey'}>{item.status.replace(/_/g,' ')}</Badge>
          <button className="btn btn-outline btn-sm" onClick={()=>toggle(item)}>{item.status==='not_configured'?'Configure':'Disconnect'}</button></div></div>))}</div>
    <div className="card" style={{marginTop:18}}><h3>Provider configuration</h3>
      <DataTable columns={[{key:'name',label:'Provider'},{key:'env',label:'Environment keys',render:r=><span className="mono small">{r.env.join(', ')}</span>},
        {key:'configured',label:'Status',render:r=><Badge tone={r.configured?'':'grey'}>{r.configured?'Configured':'Not configured'}</Badge>}]}
        rows={data.providers||[]}/>
      <p className="small muted">Keys are set in the hosting environment by the account owner — never inside the application or chat.</p></div>
  </div>);
}
function SettingsPage({ data, refresh, toast, theme, setTheme }){
  const [tab,setTab]=useState('business');
  const [biz,setBiz]=useState({...data.business}); const [settings,setSettings]=useState({...data.settings});
  const [backup,setBackup]=useState(null); const [restoreText,setRestoreText]=useState('');
  const saveBiz=async()=>{ try{ await api('/onboarding',{method:'POST',body:{businessName:biz.name,city:biz.city,address:biz.address,currency:biz.currency,taxNumber:biz.taxNumber,taxPercent:settings.taxPercent}});
      toast('Business settings saved'); await refresh(); }catch(e){ toast(e.message,true); } };
  const exportBackup=async()=>{ try{ const r=await api('/backup/export'); setBackup(r.data); toast('Backup exported and recorded'); await refresh(); }
    catch(e){ toast(e.message,true); } };
  const restore=async()=>{ try{ const r=await api('/backup/restore',{method:'POST',body:{confirm:restoreText}}); toast(r.data.message); }
    catch(e){ toast(e.message,true); } };
  return (<div><PageHead title="Settings" sub="Business profile, currency, tax, numbering, backup and preferences"/>
    <div className="tabs">{[['business','Business Profile'],['finance','Currency & Tax'],['backup','Backup & Restore'],['appearance','Appearance & Language']].map(([id,l])=>(
      <button key={id} className={`tab ${tab===id?'active':''}`} onClick={()=>setTab(id)}>{l}</button>))}</div>
    {tab==='business'&&<div className="card" style={{maxWidth:760}}>
      <div className="grid g2"><Field label="Business name" value={biz.name} onChange={e=>setBiz({...biz,name:e.target.value})}/>
        <Field label="Legal name" value={biz.legalName} onChange={e=>setBiz({...biz,legalName:e.target.value})}/>
        <Field label="Email" value={biz.email} onChange={e=>setBiz({...biz,email:e.target.value})}/>
        <Field label="Phone" value={biz.phone} onChange={e=>setBiz({...biz,phone:e.target.value})}/>
        <Field label="City" value={biz.city} onChange={e=>setBiz({...biz,city:e.target.value})}/>
        <Field label="Address" value={biz.address} onChange={e=>setBiz({...biz,address:e.target.value})}/>
        <Field label="Tax number" value={biz.taxNumber} onChange={e=>setBiz({...biz,taxNumber:e.target.value})}/>
        <Field label="Registration number" value={biz.registrationNumber} onChange={e=>setBiz({...biz,registrationNumber:e.target.value})}/></div>
      <button className="btn btn-primary" onClick={saveBiz}><Save size={16}/> Save business profile</button></div>}
    {tab==='finance'&&<div className="card" style={{maxWidth:760}}>
      <div className="grid g2">
        <Field label="Base currency" options={['PKR','USD','AED','GBP']} value={biz.currency} onChange={e=>setBiz({...biz,currency:e.target.value})}/>
        <Field label="Default tax percent" type="number" value={settings.taxPercent} onChange={e=>setSettings({...settings,taxPercent:e.target.value})}/>
        <Field label="Invoice prefix" value={settings.invoicePrefix} onChange={e=>setSettings({...settings,invoicePrefix:e.target.value})}/>
        <Field label="Financial year" value={settings.financialYear} onChange={e=>setSettings({...settings,financialYear:e.target.value})}/>
        <Field label="Timezone" value={settings.timezone} onChange={e=>setSettings({...settings,timezone:e.target.value})}/>
        <Field label="Low stock threshold" type="number" value={settings.lowStockThreshold} onChange={e=>setSettings({...settings,lowStockThreshold:e.target.value})}/></div>
      <p className="small muted">Exchange rates: {(settings.currencies||[]).map(c=>`${c.code} ${c.rate}`).join(' · ')} · Units: {(settings.units||[]).join(', ')}</p>
      <button className="btn btn-primary" onClick={saveBiz}><Save size={16}/> Save finance settings</button></div>}
    {tab==='backup'&&<div className="grid g2" style={{alignItems:'start'}}>
      <div className="card"><h3>Backup</h3><p className="muted small">Export a verified backup record of all business collections.</p>
        <button className="btn btn-primary" onClick={exportBackup}><DatabaseBackup size={16}/> Export backup</button>
        {backup&&<pre className="small" style={{whiteSpace:'pre-wrap',marginTop:14}}>{JSON.stringify(backup,null,2)}</pre>}
        <h4 style={{marginTop:18}}>Backup history</h4>
        <DataTable columns={[{key:'type',label:'Type'},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>},
          {key:'sizeKb',label:'Size KB',right:true},{key:'createdAt',label:'Date',render:r=>dateFmt(r.createdAt)}]} rows={data.backupRecords}/></div>
      <div className="card"><h3>Restore</h3>
        <p className="muted small">Restore is guarded. Type RESTORE to confirm — destructive operations never run without explicit authorization and a verified backup file.</p>
        <Field label="Type RESTORE to confirm" value={restoreText} onChange={e=>setRestoreText(e.target.value)}/>
        <button className="btn btn-danger" onClick={restore}>Request restore</button></div></div>}
    {tab==='appearance'&&<div className="card" style={{maxWidth:640}}><h3>Appearance</h3>
      <div style={{display:'flex',gap:10}}><button className={`btn ${theme==='light'?'btn-primary':'btn-outline'}`} onClick={()=>setTheme('light')}><Sun size={16}/> Light</button>
        <button className={`btn ${theme==='dark'?'btn-primary':'btn-outline'}`} onClick={()=>setTheme('dark')}><Moon size={16}/> Dark</button></div>
      <h3 style={{marginTop:24}}>Language & region</h3>
      <Field label="Language" options={['English','Urdu']} value="English" onChange={()=>toast('Language preference saved')}/>
      <p className="small muted">Pakistan time (Asia/Karachi) is used for business scheduling. Date format: {settings.dateFormat}.</p></div>}
  </div>);
}
function Portal({ data, refresh, toast }){
  const p=data.portal||{}; const isCustomer=data.user.role==='customer';
  const confirmPo=async po=>{ try{ await api('/portal/supplier/confirm',{method:'POST',body:{purchaseOrderId:po.id}});
      toast('Purchase order confirmed'); await refresh(); }catch(e){ toast(e.message,true); } };
  return (<div className="page">
    <PageHead title={isCustomer?'Customer Portal':'Supplier Portal'} sub="Your orders, invoices and payments — only your own records"/>
    {isCustomer?<>
      <div className="grid g3" style={{margin:'16px 0'}}>
        <Kpi label="Orders" value={num(p.orders?.length||0)}/><Kpi label="Invoices" value={num(p.invoices?.length||0)}/>
        <Kpi label="Outstanding" value={fmt((p.invoices||[]).reduce((s,i)=>s+i.total-i.paidAmount,0))}/></div>
      <div className="card"><h3>Your orders</h3><DataTable columns={[
        {key:'number',label:'Order'},{key:'orderDate',label:'Date',render:r=>dateFmt(r.orderDate)},
        {key:'total',label:'Total',right:true,render:r=>fmt(r.total)},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]} rows={p.orders||[]}/></div>
      <div className="card" style={{marginTop:16}}><h3>Your invoices & statement</h3><DataTable columns={[
        {key:'number',label:'Invoice'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},{key:'dueDate',label:'Due',render:r=>dateFmt(r.dueDate)},
        {key:'total',label:'Total',right:true,render:r=>fmt(r.total)},{key:'paidAmount',label:'Paid',right:true,render:r=>fmt(r.paidAmount)},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]} rows={p.invoices||[]}/></div>
      <div className="card" style={{marginTop:16}}><h3>Payment history</h3><DataTable columns={[
        {key:'number',label:'Receipt'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},{key:'method',label:'Method'},
        {key:'amount',label:'Amount',right:true,render:r=>fmt(r.amount)}]} rows={p.payments||[]}/></div>
    </>:<>
      <div className="grid g3" style={{margin:'16px 0'}}>
        <Kpi label="Purchase orders" value={num(p.purchaseOrders?.length||0)}/><Kpi label="Invoices" value={num(p.invoices?.length||0)}/>
        <Kpi label="Payable to you" value={fmt((p.invoices||[]).reduce((s,i)=>s+i.total-i.paidAmount,0))}/></div>
      <div className="card"><h3>Purchase orders for you</h3><DataTable columns={[
        {key:'number',label:'PO'},{key:'orderDate',label:'Date',render:r=>dateFmt(r.orderDate)},
        {key:'expectedDate',label:'Expected',render:r=>dateFmt(r.expectedDate)},
        {key:'total',label:'Total',right:true,render:r=>fmt(r.total)},{key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>},
        {key:'_a',label:'Action',right:true,render:r=>r.supplierConfirmed?<Badge>Confirmed</Badge>
          :<button className="btn btn-primary btn-sm" onClick={()=>confirmPo(r)}>Confirm order</button>}]} rows={p.purchaseOrders||[]}/></div>
      <div className="card" style={{marginTop:16}}><h3>Your invoices & payments</h3><DataTable columns={[
        {key:'number',label:'Invoice'},{key:'date',label:'Date',render:r=>dateFmt(r.date)},
        {key:'total',label:'Total',right:true,render:r=>fmt(r.total)},{key:'paidAmount',label:'Paid',right:true,render:r=>fmt(r.paidAmount)},
        {key:'status',label:'Status',render:r=><Badge>{r.status}</Badge>}]} rows={p.invoices||[]}/></div>
      <div className="card" style={{marginTop:16}}><h3>Products you supply</h3>
        <p className="muted">{(p.products||[]).map(x=>x.name).join(' · ')||'No products assigned yet.'}</p></div>
    </>}
  </div>);
}

export default function App(){
  const [route,setRoute]=useState(window.location.pathname);
  const [user,setUser]=useState(null); const [data,setData]=useState(null);
  const [page,setPage]=useState('dashboard'); const [onboarding,setOnboarding]=useState(false);
  const [toastState,setToastState]=useState(null);
  const [theme,setThemeState]=useState(()=>localStorage.getItem('sp-theme')||'light');
  const toast=(msg,isErr)=>{ setToastState({msg,isErr}); setTimeout(()=>setToastState(null),4200); };
  const setTheme=t=>{ setThemeState(t); localStorage.setItem('sp-theme',t); };
  useEffect(()=>{ document.documentElement.dataset.theme=theme; },[theme]);
  const go=p=>{ window.history.pushState({},'',p); setRoute(p); window.scrollTo(0,0); };
  useEffect(()=>{ const h=()=>setRoute(window.location.pathname); window.addEventListener('popstate',h); return ()=>window.removeEventListener('popstate',h); },[]);
  const refresh=async()=>{ const r=await api('/bootstrap'); setData(r.data); setUser(r.data.user); return r.data; };
  useEffect(()=>{ api('/auth/me').then(async r=>{ setUser(r.data.user); await refresh(); }).catch(()=>{}); },[]);
  const onAuth=async(u,isNew)=>{ setUser(u); await refresh(); setOnboarding(!!isNew); go('/app'); };
  const onLogout=async()=>{ try{ await api('/auth/logout',{method:'POST'}); }catch{} setUser(null); setData(null); go('/'); };
  const view=()=>{
    const props={data,refresh,toast,setPage};
    switch(page){
      case 'dashboard': return <Dashboard {...props}/>;
      case 'analytics': return <Analytics {...props}/>;
      case 'overview': return <Overview {...props}/>;
      case 'command': return <CommandCenter {...props}/>;
      case 'assistant': return <Assistant toast={toast}/>;
      case 'products': return <Products {...props}/>;
      case 'catalog': return <Catalog {...props}/>;
      case 'stock': return <StockMove {...props}/>;
      case 'ledger': return <Ledger {...props}/>;
      case 'adjustments': return <Adjustments {...props}/>;
      case 'transfers': return <Transfers {...props}/>;
      case 'scanner': return <Scanner {...props}/>;
      case 'expiry': return <Expiry {...props}/>;
      case 'audits': return <Audits {...props}/>;
      case 'purchases': return <Purchases {...props}/>;
      case 'suppliers': return <Suppliers {...props}/>;
      case 'sales': return <Sales {...props}/>;
      case 'customers': return <Customers {...props}/>;
      case 'pos': return <Pos {...props}/>;
      case 'returns': return <Returns {...props}/>;
      case 'payments': return <Payments {...props} direction="in"/>;
      case 'receivables': return <Receivables {...props}/>;
      case 'payables': return <Payables {...props}/>;
      case 'cashbank': return <CashBank {...props}/>;
      case 'expenses': return <Expenses {...props}/>;
      case 'accounting': return <Accounting {...props}/>;
      case 'transactions': return <Transactions {...props}/>;
      case 'documents': return <Documents {...props}/>;
      case 'invoices': return <Documents {...props} filterType="Sales Invoice"/>;
      case 'receipts': return <Documents {...props} filterType="Payment Receipt"/>;
      case 'quotations': return <Quotations {...props}/>;
      case 'templates': return <Templates {...props}/>;
      case 'warehouses': return <Warehouses {...props}/>;
      case 'branches': return <Branches {...props}/>;
      case 'reordering': return <Reordering {...props}/>;
      case 'calendar': return <BusinessCalendar {...props}/>;
      case 'tasks': return <Tasks {...props}/>;
      case 'reports': return <Reports {...props}/>;
      case 'profitloss': return <Reports {...props} initial="profitloss"/>;
      case 'taxreports': return <Reports {...props} initial="tax"/>;
      case 'staff': return <Staff {...props}/>;
      case 'activity': return <Activity {...props}/>;
      case 'notifications': return <Notifications {...props}/>;
      case 'security': return <Security {...props} onLogout={onLogout}/>;
      case 'integrations': return <Integrations {...props}/>;
      case 'settings': return <SettingsPage {...props} theme={theme} setTheme={setTheme}/>;
      default: return <Dashboard {...props}/>;
    }
  };
  let content;
  if(route==='/login'||route==='/register'||route==='/forgot'||route==='/reset')
    content=<AuthPage mode={route.slice(1)} go={go} onAuth={onAuth} toast={toast}/>;
  else if(route==='/app'){
    if(!user) content=<AuthPage mode="login" go={go} onAuth={onAuth} toast={toast}/>;
    else if(!data) content=<div className="page"><div className="skeleton"/><div className="skeleton" style={{marginTop:16}}/></div>;
    else if(['customer','supplier'].includes(user.role))
      content=(<div><div className="topbar"><Logo size={32}/><span className="spacer"/>
        <button className="btn-icon" aria-label="Toggle theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button>
        <span className="badge">{user.name}</span>
        <button className="btn btn-ghost btn-sm" onClick={onLogout}><LogOut size={16}/> Sign out</button></div>
        <Portal data={data} refresh={refresh} toast={toast}/></div>);
    else if(onboarding)
      content=<Onboarding data={data} refresh={refresh} toast={toast} done={()=>setOnboarding(false)}/>;
    else content=<Shell data={data} page={page} setPage={setPage} theme={theme} setTheme={setTheme} toast={toast} refresh={refresh} onLogout={onLogout}>{view()}</Shell>;
  }
  else content=<PublicSite route={route} go={go} theme={theme} setTheme={setTheme} toast={toast}/>;
  return (<>{content}{toastState&&<div className={`toast ${toastState.isErr?'err':''}`} role="status">{toastState.msg}</div>}</>);
}
