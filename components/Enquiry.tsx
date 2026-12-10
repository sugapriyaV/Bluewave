"use client";
import {useState} from "react";import {ShieldCheck} from "lucide-react";import WhatsAppIcon from "./WhatsAppIcon";import {wa} from "@/lib/data";import {sb} from "@/lib/supabase";
export default function Enquiry({name,price,max}:{name:string;price:number;max:number}){const [ci,setCi]=useState("");const [co,setCo]=useState("");const [g,setG]=useState(2);const [nm,setNm]=useState("");
const nights=ci&&co?Math.max(1,Math.round((+new Date(co)-+new Date(ci))/864e5)):1;
const href=wa(`Hi, I would like to enquire about ${name}.\nName: ${nm||"-"}\nCheck-in: ${ci||"-"}\nCheck-out: ${co||"-"}\nGuests: ${g}`);
const I="w-full rounded-lg border border-sand bg-ivory px-3 py-2 outline-none focus:border-gold";
return <aside className="h-fit rounded-2xl bg-white p-6 shadow-xl lg:sticky lg:top-44"><p className="font-serif text-4xl">₹{price.toLocaleString("en-IN")}</p><p className="text-sm text-ink/60">per night · max {max} guests</p>
<p className="mt-3 flex items-center gap-2 rounded-lg bg-gold/15 p-3 text-sm"><ShieldCheck size={16}/>We confirm availability on WhatsApp</p>
<div className="mt-4 space-y-3 text-sm"><input className={I} placeholder="Your name" aria-label="Your name" value={nm} onChange={e=>setNm(e.target.value)}/>
<div className="grid grid-cols-2 gap-2"><input type="date" className={I} aria-label="Check in" value={ci} onChange={e=>setCi(e.target.value)}/><input type="date" className={I} aria-label="Check out" min={ci} value={co} onChange={e=>setCo(e.target.value)}/></div>
<input type="number" min={1} max={max} className={I} aria-label="Guests" value={g} onChange={e=>setG(Math.min(max,Math.max(1,+e.target.value)))}/></div>
<p className="mt-3 text-sm text-ink/70">{nights} night{nights>1?"s":""} · approx ₹{(price*nights).toLocaleString("en-IN")}</p>
<a href={href} target="_blank" onClick={()=>{sb?.from("enquiries").insert({villa:name,guest_name:nm||null,check_in:ci||null,check_out:co||null,guests:g}).then(()=>{})}} className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-ink py-3 font-semibold text-ivory hover:bg-goldd transition"><WhatsAppIcon size={18}/>Enquire Now</a></aside>}
