import {NextResponse} from "next/server";import {rzpConfigured} from "@/lib/server/razorpay";import {finalize} from "@/lib/server/booking";
export const dynamic="force-dynamic";
export async function POST(req:Request){
  if(!rzpConfigured())return NextResponse.json({error:"payments_not_configured"},{status:503});
  const b=await req.json().catch(()=>null);const o=String(b?.orderId||""),p=String(b?.paymentId||""),s=String(b?.signature||"");
  if(!/^order_\w+$/.test(o)||!/^pay_\w+$/.test(p)||!s)return NextResponse.json({error:"Invalid payment details."},{status:400});
  try{const r=await finalize(o,p,s);if("error" in r)return NextResponse.json({error:r.error},{status:409});return NextResponse.json(r)}
  catch(e:any){return NextResponse.json({error:e.message||"Could not confirm the payment."},{status:400})}}
