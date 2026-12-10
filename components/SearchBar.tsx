"use client";
import {useRouter} from "next/navigation";import {useState} from "react";import {villas} from "@/lib/data";
export default function SearchBar(){const r=useRouter();const [q,setQ]=useState({villa:"",ci:"",co:"",ad:"2",ch:"0"});const [e,setE]=useState("");
 const s=(k:string)=>(x:any)=>setQ({...q,[k]:x.target.value});
 return <form onSubmit={x=>{x.preventDefault();if(q.ci&&q.co&&q.co<=q.ci)return setE("Check-out must be after check-in.");r.push(`/villas?villa=${q.villa}&guests=${+q.ad+ +q.ch}`)}}
 className="relative z-20 mx-auto -mt-16 grid max-w-6xl grid-cols-2 items-end gap-3 rounded-2xl bg-white p-5 shadow-xl md:grid-cols-6 md:mx-auto" style={{width:"min(1152px,calc(100% - 40px))"}}>
 <div><label className="lbl">Villa</label><select className="inp" value={q.villa} onChange={s("villa")}><option value="">All villas</option>{villas.map(v=><option key={v.slug} value={v.slug}>{v.name}</option>)}</select></div>
 <div><label className="lbl">Check-in</label><input type="date" className="inp" onChange={s("ci")}/></div><div><label className="lbl">Check-out</label><input type="date" className="inp" onChange={s("co")}/></div>
 <div><label className="lbl">Adults</label><input type="number" min={1} className="inp" value={q.ad} onChange={s("ad")}/></div><div><label className="lbl">Children</label><input type="number" min={0} className="inp" value={q.ch} onChange={s("ch")}/></div>
 <button className="btn col-span-2 md:col-span-1">Search villas</button>{e&&<p className="col-span-full text-sm font-bold text-primary">{e}</p>}</form>}
