"use client";
import {useEffect,useState} from "react";import {sb} from "@/lib/supabase";
export default function Dash(){const [c,setC]=useState<Record<string,number>>({});
useEffect(()=>{(async()=>{const n=async(t:string,f?:(q:any)=>any)=>{let q=sb!.from(t).select("*",{count:"exact",head:true});if(f)q=f(q);return (await q).count||0};
setC({Villas:await n("villas"),"Hero banners":await n("hero_banners"),Stories:await n("stories"),"Total enquiries":await n("enquiries"),"New enquiries":await n("enquiries",q=>q.eq("status","new"))})})()},[]);
return <><h1 className="font-serif text-4xl">Dashboard</h1><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{Object.entries(c).map(([k,v])=><div key={k} className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-3xl font-semibold text-goldd">{v}</p><p className="text-sm text-ink/60">{k}</p></div>)}</div></>}
