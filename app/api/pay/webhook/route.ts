import {NextResponse} from "next/server";import {rzpConfigured,verifyWebhookSig} from "@/lib/server/razorpay";import {finalize} from "@/lib/server/booking";
export const dynamic="force-dynamic";
/* The gateway calls this itself when money arrives, so a booking is still confirmed if the customer closes the tab. */
export async function POST(req:Request){
  if(!rzpConfigured())return NextResponse.json({error:"not configured"},{status:503});
  const raw=await req.text();if(!verifyWebhookSig(raw,req.headers.get("x-razorpay-signature")||""))return NextResponse.json({error:"bad signature"},{status:400});
  let ev:any;try{ev=JSON.parse(raw)}catch{return NextResponse.json({error:"bad body"},{status:400})}
  const pay=ev?.payload?.payment?.entity;
  if(["payment.captured","order.paid","payment.authorized"].includes(ev?.event)&&pay?.id&&pay?.order_id){try{await finalize(pay.order_id,pay.id)}catch{return NextResponse.json({ok:false},{status:500})}}
  return NextResponse.json({ok:true})}
