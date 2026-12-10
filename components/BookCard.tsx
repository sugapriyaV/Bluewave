"use client";
import {useState} from "react";import {WA,Villa} from "@/lib/data";
export default function BookCard({v}:{v:Villa}){
 const [f,setF]=useState({name:"",phone:"",ci:"",co:"",ad:"2",ch:"0",msg:""});const [err,setErr]=useState("");
 const set=(k:string)=>(e:any)=>setF({...f,[k]:e.target.value});
 function go(e:React.FormEvent){e.preventDefault();const ph=f.phone.replace(/\D/g,"").replace(/^91(?=\d{10}$)/,"");
  if(!f.name.trim())return setErr("Enter your name.");if(!/^[6-9]\d{9}$/.test(ph))return setErr("Enter a valid 10-digit Indian mobile number.");
  if(!f.ci||!f.co||f.co<=f.ci)return setErr("Check-out must be after check-in.");if(+f.ad<1||+f.ad+ +f.ch>v.guests)return setErr(`Guests must be 1 to ${v.guests}.`);
  setErr("");const all=JSON.parse(localStorage.getItem("bw_enq")||"[]");
  all.unshift({id:Date.now(),villa:v.name,...f,phone:ph,status:"New",created:new Date().toISOString()});localStorage.setItem("bw_enq",JSON.stringify(all));
  const t=`Hello, I would like to book *${v.name}*.\nName: ${f.name}\nPhone: ${ph}\nCheck-in: ${f.ci}\nCheck-out: ${f.co}\nAdults: ${f.ad}\nChildren: ${f.ch}\nMessage: ${f.msg}\n(Sent from Bluewave Villa website)`;
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(t)}`,"_blank")}
 return <form onSubmit={go} className="sticky top-24 space-y-3 rounded-2xl border border-[#efe1d1] bg-white p-6">
  <h3 className="text-2xl">Book this villa</h3>
  {[["Name","name","text"],["Phone","phone","tel"],["Check-in","ci","date"],["Check-out","co","date"]].map(([l,k,t])=><div key={k}><label className="lbl" htmlFor={k}>{l}</label><input id={k} type={t} className="inp" value={(f as any)[k]} onChange={set(k)}/></div>)}
  <div className="grid grid-cols-2 gap-3"><div><label className="lbl">Adults</label><input type="number" min={1} className="inp" value={f.ad} onChange={set("ad")}/></div><div><label className="lbl">Children</label><input type="number" min={0} className="inp" value={f.ch} onChange={set("ch")}/></div></div>
  <div><label className="lbl">Message</label><textarea className="inp" rows={2} value={f.msg} onChange={set("msg")}/></div>
  {err&&<p role="alert" className="text-sm font-bold text-primary">{err}</p>}
  <button className="btn w-full">Book villa on WhatsApp</button><a href={`tel:+${WA}`} className="btn btn-gold block text-center">Call now</a>
  <p className="text-xs text-muted">No online payment. We confirm availability on WhatsApp.</p></form>}
