/* Sends WhatsApp messages with the WhatsApp Business Cloud API (Meta). Returns false when it is not set up, so the site can fall back. */
export async function sendWA(to:string,text:string,tpl?:{env:string;params:string[]}):Promise<boolean>{
  const token=process.env.WHATSAPP_TOKEN,id=process.env.WHATSAPP_PHONE_ID;if(!token||!id||!to)return false;
  const name=tpl?process.env[tpl.env]:"";
  const body:any=name?{messaging_product:"whatsapp",to,type:"template",template:{name,language:{code:process.env.WHATSAPP_TEMPLATE_LANG||"en"},components:[{type:"body",parameters:(tpl!.params).map(t=>({type:"text",text:String(t||"-").replace(/[\n\t]+/g," ").slice(0,300)}))}]}}:{messaging_product:"whatsapp",to,type:"text",text:{body:text}};
  try{const r=await fetch(`https://graph.facebook.com/v20.0/${id}/messages`,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(body)});return r.ok}catch{return false}}
