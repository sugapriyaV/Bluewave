"use client";
import {useState} from "react";import {ChevronLeft,ChevronRight} from "lucide-react";
export default function PriceCalendar({price}:{price:number}){const [m,setM]=useState(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1)});
const days=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();const start=m.getDay();const today=new Date();today.setHours(0,0,0,0);
const cells=[...Array(start).fill(null),...Array.from({length:days},(_,i)=>i+1)];
return <div className="rounded-2xl bg-white p-5 shadow"><div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">{m.toLocaleString("en-IN",{month:"long",year:"numeric"})}</h3>
<div className="flex gap-2"><button aria-label="Previous month" onClick={()=>setM(new Date(m.getFullYear(),m.getMonth()-1,1))}><ChevronLeft/></button><button aria-label="Next month" onClick={()=>setM(new Date(m.getFullYear(),m.getMonth()+1,1))}><ChevronRight/></button></div></div>
<div className="grid grid-cols-7 gap-1 text-center text-xs">{"SMTWTFS".split("").map((d,i)=><span key={i} className="py-1 text-ink/50">{d}</span>)}
{cells.map((d,i)=>{if(!d)return <span key={i}/>;const dt=new Date(m.getFullYear(),m.getMonth(),d);const wk=dt.getDay()===0||dt.getDay()===6||dt.getDay()===5;const p=Math.round(price*(wk?1.2:1)/100)*100;const past=dt<today;
return <span key={i} className={`rounded-lg p-1 ${past?"opacity-30":wk?"bg-gold/20":"bg-ivory"}`}><b className="block text-sm">{d}</b><i className="text-[10px] not-italic text-goldd">₹{(p/1000).toFixed(1)}k</i></span>})}</div>
<p className="mt-3 text-xs text-ink/60">Weekend rates are higher. Final price is confirmed on WhatsApp.</p></div>}
