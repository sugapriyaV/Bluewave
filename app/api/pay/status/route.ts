import {NextResponse} from "next/server";import {rzpConfigured} from "@/lib/server/razorpay";import {admin} from "@/lib/server/db";import {finalize} from "@/lib/server/booking";
export const dynamic="force-dynamic";
/* The page asks this every few seconds after paying, so the booking screen updates by itself. */
export async function GET(req:Request){
  if(!rzpConfigured())return NextResponse.json({status:"off"});
  const o=new URL(req.url).searchParams.get("order")||"";if(!/^order_\w+$/.test(o))return NextResponse.json({status:"bad"},{status:400});
  const {data}=await admin().from("enquiries").select("payment_id").eq("order_id",o).maybeSingle();
  if(data?.payment_id){try{return NextResponse.json({status:"paid",...(await finalize(o,data.payment_id))})}catch{return NextResponse.json({status:"pending"})}}
  return NextResponse.json({status:"pending"})}
