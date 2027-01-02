import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import api from './routes/api.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
export function createApp(){
  const app=express();
  app.use(helmet({contentSecurityPolicy:false}));
  app.use(cors({origin:process.env.CLIENT_ORIGIN||true,credentials:true}));
  app.use(express.json({limit:'6mb'}));
  app.use(cookieParser());
  app.use('/api/v1',api); app.use('/api',api);
  app.get('/robots.txt',(req,res)=>res.type('text/plain').send('User-agent: *\nAllow: /\nSitemap: /sitemap.xml\n'));
  app.get('/sitemap.xml',(req,res)=>{ const base=`${req.protocol}://${req.get('host')}`;
    const urls=['','/pricing','/features','/solutions','/integrations','/help','/docs','/changelog','/contact','/privacy','/terms','/status'];
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${base}${u}</loc></url>`).join('')}</urlset>`); });
  const dist=path.join(root,'client','dist');
  app.use(express.static(dist));
  app.use((req,res,next)=>{ if(req.path.startsWith('/api/')) return next(); res.sendFile(path.join(dist,'index.html'),err=>err&&next()); });
  app.use((req,res)=>res.status(404).json({error:'Not found'}));
  app.use((err,req,res,next)=>{ console.error(err); res.status(err.status||500).json({error:err.message||'Server error'}); });
  return app;
}
export default createApp;
