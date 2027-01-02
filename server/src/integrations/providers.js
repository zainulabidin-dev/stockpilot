// Provider abstraction: screens and settings are ready; real provider calls
// activate only when credentials are configured in the environment.
const env = k => !!process.env[k];
export function providers(){
  return [
    { key:'email', name:'Email Provider', configured:env('SMTP_HOST')&&env('SMTP_USER'), env:['SMTP_HOST','SMTP_USER','SMTP_PASS'] },
    { key:'sms', name:'SMS Gateway', configured:env('SMS_PROVIDER_API_KEY'), env:['SMS_PROVIDER_API_KEY'] },
    { key:'whatsapp', name:'WhatsApp Business API', configured:env('WHATSAPP_TOKEN')&&env('WHATSAPP_PHONE_ID'), env:['WHATSAPP_TOKEN','WHATSAPP_PHONE_ID'] },
    { key:'cloudinary', name:'Cloud Storage', configured:env('CLOUDINARY_URL'), env:['CLOUDINARY_URL'] },
    { key:'ai', name:'AI Provider', configured:env('AI_PROVIDER_API_KEY'), env:['AI_PROVIDER_API_KEY'] },
    { key:'payments', name:'Payment Gateway', configured:env('PAYMENT_GATEWAY_KEY'), env:['PAYMENT_GATEWAY_KEY'] },
    { key:'courier', name:'Courier API', configured:env('COURIER_API_KEY'), env:['COURIER_API_KEY'] }
  ];
}
export async function sendNotification(channel, payload){
  const p=providers().find(x=>x.key===channel);
  if(!p?.configured) return { delivered:false, reason:'Provider not configured', channel };
  return { delivered:false, reason:'Provider configured; wire the vendor SDK call here', channel, payload };
}
