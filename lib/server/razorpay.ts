import crypto from "crypto";
const BASE="https://api.razorpay.com/v1";
const key=()=>process.env.RAZORPAY_KEY_ID||"",secret=()=>process.env.RAZORPAY_KEY_SECRET||"";
/* Payments need the gateway keys AND the database service key (so only the server can mark a booking as paid) */
export const rzpConfigured=()=>!!(key()&&secret()&&process.env.SUPABASE_SERVICE_ROLE_KEY);
export const rzpKeyId=()=>key();
export async function rzp(path:string,body?:any){
  const r=await fetch(BASE+path,{method:body?"POST":"GET",headers:{Authorization:"Basic "+Buffer.from(`${key()}:${secret()}`).toString("base64"),"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,cache:"no-store"});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j?.error?.description||`Payment gateway error (${r.status})`);return j}
const same=(a:string,b:string)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&crypto.timingSafeEqual(x,y)};
export const verifyPaymentSig=(orderId:string,paymentId:string,sig:string)=>same(crypto.createHmac("sha256",secret()).update(`${orderId}|${paymentId}`).digest("hex"),sig||"");
export const verifyWebhookSig=(raw:string,sig:string)=>{const s=process.env.RAZORPAY_WEBHOOK_SECRET;return !!s&&same(crypto.createHmac("sha256",s).update(raw).digest("hex"),sig||"")};
