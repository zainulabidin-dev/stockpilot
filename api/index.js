import { createApp } from '../server/src/app.js';
import { initDb } from '../server/src/services/store.js';
let ready;
export default async function handler(req,res){ if(!ready) ready=initDb().then(()=>createApp()); const app=await ready; return app(req,res); }
