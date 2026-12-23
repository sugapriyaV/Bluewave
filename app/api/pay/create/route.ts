import {NextResponse} from "next/server";import {rzp,rzpConfigured,rzpKeyId} from "@/lib/server/razorpay";import {parseBooking,villaFor,roomFor,isFree,priceFor} from "@/lib/server/booking";
export const dynamic="force-dynamic";
export async function POST(req:Request){
  if(!rzpConfigured())return NextResponse.json({error:"payments_not_configured"},{status:503});
  const p=parseBooking(await req.json().catch(()=>null));if(!p.ok)return NextResponse.json({error:p.error},{status:400});
  const b=p.v;const v=await villaFor(b.slug);if(!v)return NextResponse.json({error:"This villa is not available."},{status:404});
  if(b.guests>(Number(v.guests)||1))return NextResponse.json({error:`This villa sleeps up to ${v.guests} guests.`},{status:400});
  const rm=b.room?await roomFor(b.slug,b.room):null;if(b.room&&!rm)return NextResponse.json({error:"This room is not available."},{status:404});
  if(rm&&b.guests>(Number(rm.guests)||1))return NextResponse.json({error:`This room sleeps up to ${rm.guests} guests.`},{status:400});
  if(rm&&b.stay===12&&!(Number(rm.price_12h)>0))return NextResponse.json({error:"12 hrs stay is not offered for this room."},{status:400});
  if(!(await isFree(b.slug,b.ci,b.co,b.room)))return NextResponse.json({error:"not_available"},{status:409});
  const q=priceFor(rm||v,b.ci,b.co,b.stay);if(q.total<1)return NextResponse.json({error:"This villa has no price set yet. Please WhatsApp us."},{status:400});
  try{const o=await rzp("/orders",{amount:q.total*100,currency:"INR",receipt:("bw"+Date.now()).slice(0,40),notes:{slug:b.slug,name:b.name,phone:b.phone,ci:b.ci,co:b.co,guests:String(b.guests),group:b.group,kids:b.kids?"yes":"no",room:b.room||"",stay:String(b.stay||""),villa:String(v.name).slice(0,60)}});
    return NextResponse.json({orderId:o.id,amount:q.total,nights:q.nights,keyId:rzpKeyId(),villa:v.name})}
  catch(e:any){return NextResponse.json({error:e.message||"Could not start the payment."},{status:502})}}
