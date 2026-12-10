"use client";
import {useEffect,useState} from "react";import {sb} from "@/lib/supabase";import {FileField,inp} from "@/components/admin/Field";
export default function Settings(){const [s,setS]=useState<Record<string,string>>({});const [m,setM]=useState("");
useEffect(()=>{sb!.from("settings").select("*").then(({data})=>setS(Object.fromEntries((data||[]).map((r:any)=>[r.key,r.value]))))},[]);
const save=async()=>{const {error}=await sb!.from("settings").upsert(Object.entries(s).map(([key,value])=>({key,value})));setM(error?error.message:"Saved")};
return <div className="max-w-lg space-y-4"><h1 className="font-serif text-4xl">Settings</h1>
<FileField label="Site logo" kind="image" folder="logo" value={s.logo_url||""} onChange={v=>setS({...s,logo_url:v})}/>
{[["whatsapp","WhatsApp number"],["email","Email"],["instagram","Instagram URL"],["address","Address"]].map(([k,l])=><div key={k}><label className="mb-1 block text-xs font-semibold text-ink/70">{l}</label><input className={inp} value={s[k]||""} onChange={e=>setS({...s,[k]:e.target.value})}/></div>)}
<button onClick={save} className="rounded-lg bg-ink px-6 py-2 text-ivory">Save</button>{m&&<p className="text-sm">{m}</p>}
<hr/><div><label className="mb-1 block text-xs font-semibold text-ink/70">Change password</label><button className="rounded-lg border px-4 py-2 text-sm" onClick={async()=>{const p=prompt("New password (min 8 chars)");if(p&&p.length>=8){const {error}=await sb!.auth.updateUser({password:p});alert(error?error.message:"Password updated")}}}>Update password</button></div></div>}
