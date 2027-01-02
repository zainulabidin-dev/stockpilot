import 'dotenv/config';
import { createApp } from './app.js';
import { initDb } from './services/store.js';
const port=process.env.PORT||4400;
initDb().then(()=>createApp().listen(port,()=>console.log('StockPilot running on http://localhost:'+port)));
