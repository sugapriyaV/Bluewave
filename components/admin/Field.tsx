"use client";
import {useState} from "react";import {upload} from "@/lib/upload";
export const inp="w-full rounded-lg border border-sand bg-white px-3 py-2 text-sm outline-none focus:border-gold";
export function FileField({label,value,onChange,kind,folder}:{label:string;value:string;onChange:(v:string)=>void;kind:"image"|"video";folder:string}){const [b,setB]=useState(false);const [e,setE]=useState("");
return <div><label className="mb-1 block text-xs font-semibold text-ink/70">{label}</label>
{value&&(kind==="image"?<img src={value} alt="" className="mb-2 h-24 rounded-lg object-cover"/>:<video src={value} className="mb-2 h-24 rounded-lg" controls/>)}
<div className="flex gap-2"><label className="cursor-pointer rounded-lg bg-ink px-3 py-2 text-xs text-ivory">{b?"Uploading…":value?"Change":"Upload"}<input type="file" hidden accept={kind+"/*"} onChange={async ev=>{const f=ev.target.files?.[0];if(!f)return;setB(true);setE("");try{onChange(await upload(f,folder))}catch(x:any){setE(x.message)}setB(false)}}/></label>
{value&&<button type="button" onClick={()=>onChange("")} className="rounded-lg border px-3 py-2 text-xs">Remove</button>}</div>{e&&<p className="mt-1 text-xs text-red-700">{e}</p>}</div>}
