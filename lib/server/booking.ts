import {admin} from "./db";import {rzp,verifyPaymentSig} from "./razorpay";import {sendWA} from "./notify";import {toEmbed} from "../maps";import {fmtDate,rupees,quote,isTaken,nextDay} from "../booking";import {cleanName,nameErr,phoneErr,today} from "../validate";import {WA,CHECK_IN,CHECK_OUT} from "../data";
export type BookingIn={slug:string;name:string;phone:string;ci:string;co:string;guests:number;group:"family"|"friends";kids:boolean|null;room?:string;stay?:12|24};
/* Checks everything the browser sent. The server never trusts the browser. */
export function parseBooking(b:any):{ok:true;v:BookingIn}|{ok:false;error:string}{
  const name=cleanName(String(b?.name||"")).trim(),phone=String(b?.phone||"").replace(/\D/g,""),ci=String(b?.ci||""),co=String(b?.co||""),guests=Math.floor(Number(b?.guests)),group=b?.group==="family"?"family":b?.group==="friends"?"friends":null;
  const d=/^\d{4}-\d{2}-\d{2}$/;
  const room=b?.room?String(b.room):undefined,stay:12|24|undefined=room?(Number(b?.stay)===12?12:24):undefined;
  if(room&&!/^[a-z0-9-]{1,120}$/.test(room))return{ok:false,error:"Unknown room."};
  if(stay===12&&d.test(ci)&&co!==nextDay(ci))return{ok:false,error:"Please check your dates."};
  if(!/^[a-z0-9-]{1,80}$/.test(String(b?.slug||"")))return{ok:false,error:"Unknown villa."};
  if(nameErr(name)||phoneErr(phone))return{ok:false,error:"Please check your name and mobile number."};
  if(!d.test(ci)||!d.test(co)||ci<today()||co<=ci||Date.parse(co)-Date.parse(ci)>30*864e5)return{ok:false,error:"Please check your dates."};
  if(!group||(group==="family"&&typeof b?.kids!=="boolean"))return{ok:false,error:"Please tell us who is coming."};
  if(!Number.isInteger(guests)||guests<1||guests>100)return{ok:false,error:"Please check the number of guests."};
  return{ok:true,v:{slug:String(b.slug),name,phone,ci,co,guests,group,kids:group==="family"?!!b.kids:null,room,stay}}}
export async function villaFor(slug:string){const {data}=await admin().from("villas").select("*").eq("slug",slug).eq("active",true).maybeSingle();return data}
export const ownerNumber=async()=>{const {data}=await admin().from("settings").select("value").eq("key","whatsapp").maybeSingle();const d=String(data?.value||"").replace(/\D/g,"");return d.length===10?"91"+d:d.length===12&&d.startsWith("91")?d:WA};
export async function roomFor(villaSlug:string,room:string){const {data}=await admin().from("rooms").select("*").eq("slug",room).eq("villa_slug",villaSlug).eq("active",true).maybeSingle();return data}
export async function isFree(slug:string,ci:string,co:string,room?:string){const {data}=await admin().rpc("booked_ranges",{p_slug:slug});return !isTaken(((data as any[])||[]).map(r=>({slug:r.villa_slug,room:r.room_slug||undefined,ci:String(r.check_in),co:String(r.check_out)})),ci,co,slug,room)}
export const priceFor=(v:any,ci:string,co:string,stay?:12|24)=>stay===12?{nights:1,total:Number(v.price_12h)||0,weekendNights:0,weekdayNights:1}:quote(ci,co,Number(v.price)||0,Number(v.weekend_price)||undefined);

/* Called when a payment is verified (from the browser, or from the gateway webhook). Safe to call twice. */
export async function finalize(orderId:string,paymentId:string,sig?:string){
  const db=admin();
  if(sig!==undefined&&!verifyPaymentSig(orderId,paymentId,sig))throw new Error("Payment signature mismatch.");
  const ex=await db.from("enquiries").select("*").eq("payment_id",paymentId).maybeSingle();
  let row=ex.data,fresh=false;
  const pay=await rzp(`/payments/${paymentId}`);
  if(!row){
    if(pay.order_id!==orderId)throw new Error("Payment does not match this order.");
    if(pay.status==="authorized"){await rzp(`/payments/${paymentId}/capture`,{amount:pay.amount,currency:"INR"})}
    else if(pay.status!=="captured")throw new Error("Payment is not completed yet.");
    const order=await rzp(`/orders/${orderId}`);const n=order.notes||{};
    if(Number(pay.amount)!==Number(order.amount))throw new Error("Amount mismatch.");
    const ins=await db.from("enquiries").insert({is_booking:true,villa_slug:n.slug,guest_name:n.name,phone:n.phone,check_in:n.ci,check_out:n.co,guests:Number(n.guests),group_type:n.group,kids:n.group==="family"?n.kids==="yes":null,room_slug:n.room||null,stay_hours:n.stay?Number(n.stay):null,payment_id:paymentId,order_id:orderId}).select("*").single();
    if(ins.error){
      if(/not_available/.test(ins.error.message)){await rzp(`/payments/${paymentId}/refund`,{speed:"normal"}).catch(()=>{});return{error:"not_available" as const}}
      if(/duplicate|unique/i.test(ins.error.message)){const again=await db.from("enquiries").select("*").eq("payment_id",paymentId).maybeSingle();row=again.data}else throw new Error(ins.error.message)
    }else{row=ins.data;fresh=true}
  }
  if(!row)throw new Error("Booking could not be saved.");
  const v=await villaFor(row.villa_slug);const map=toEmbed(v?.map_url||"");const owner=await ownerNumber();
  const group=row.group_type==="family"?`Family (kids included: ${row.kids?"Yes":"No"})`:"Friends";const id=String(row.id).slice(0,8).toUpperCase();
  const loc=v?.location||"";const mapLink=map?.link||"";const ownerPhone="+"+owner.slice(0,2)+" "+owner.slice(2,7)+" "+owner.slice(7);
  const guestMsg=[`✅ *Booking confirmed – ${row.villa}*`,`Hi ${row.guest_name}, thank you! Your payment was received and your stay is booked.`,``,`Booking ID: ${id}`,`Check-in: ${fmtDate(row.check_in)} (from ${CHECK_IN})`,`Check-out: ${fmtDate(row.check_out)} (by ${CHECK_OUT})`,`Nights: ${row.nights} · Guests: ${row.guests}`,`Group: ${group}`,`Amount paid: ${rupees(row.paid_amount??row.amount)}`,``,`📍 Location: ${loc}`,mapLink?`Map: ${mapLink}`:"",`Owner contact: ${ownerPhone}`].filter(l=>l!==null).join("\n");
  const ownerMsg=[`🆕 *New paid booking – ${row.villa}*`,`Name: ${row.guest_name}`,`Mobile: ${row.phone}`,`Check-in: ${fmtDate(row.check_in)}`,`Check-out: ${fmtDate(row.check_out)}`,`Nights: ${row.nights}`,`Guests: ${row.guests}`,`Group: ${group}`,`Amount paid: ${rupees(row.paid_amount??row.amount)}`,`Payment ID: ${paymentId}`,`Booking ID: ${id}`].join("\n");
  let notified={owner:false,guest:false};
  if(fresh){
    const [o,g]=await Promise.all([
      sendWA(owner,ownerMsg,{env:"WHATSAPP_TEMPLATE_OWNER",params:[id,row.guest_name,row.phone,row.villa,fmtDate(row.check_in),fmtDate(row.check_out),String(row.nights),String(row.guests),group,rupees(row.paid_amount??row.amount),paymentId]}),
      sendWA("91"+row.phone,guestMsg,{env:"WHATSAPP_TEMPLATE_GUEST",params:[row.guest_name,row.villa,fmtDate(row.check_in),fmtDate(row.check_out),String(row.guests),rupees(row.paid_amount??row.amount),loc+(mapLink?" "+mapLink:""),id]})]);
    notified={owner:o,guest:g};
  }
  return{booking:{id,villa:row.villa,slug:row.villa_slug,location:loc,mapLink,ci:row.check_in,co:row.check_out,nights:row.nights,guests:row.guests,group,amount:row.paid_amount??row.amount,paymentId,name:row.guest_name,phone:row.phone},ownerPhone,ownerWa:owner,ownerMsg,notified}}
