"use client";
import {useEffect,useState} from "react";import Link from "next/link";import {IG,WA} from "@/lib/data";
export default function Navbar(){
 const [solid,setSolid]=useState(false);const [hide,setHide]=useState(false);const [open,setOpen]=useState(false);
 useEffect(()=>{let ly=0;const f=()=>{setSolid(scrollY>60);setHide(scrollY>ly&&scrollY>300);ly=scrollY};addEventListener("scroll",f,{passive:true});return()=>removeEventListener("scroll",f)},[]);
 const L=[["Villas","/villas"],["About Us","/#about"],["Gallery","/#gallery"],["Experience","/#experience"],["Contact","/#contact"]];
 return <nav className={`fixed inset-x-0 top-0 z-50 transition duration-500 ${hide?"-translate-y-full":""} ${solid?"bg-cream text-ink shadow":"text-white"}`}>
  <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
   <Link href="/" className="font-serif text-3xl">Bluewave <i className="text-gold">Villa</i></Link>
   <div className={`${open?"absolute left-0 right-0 top-[72px] flex flex-col gap-4 bg-cream p-6 text-ink":"hidden"} md:static md:flex md:flex-row md:gap-8 md:bg-transparent md:p-0 md:text-inherit text-sm font-medium`}>
    {L.map(([n,h])=><Link key={n} href={h} onClick={()=>setOpen(false)} className="group relative">{n}<span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-gold transition group-hover:scale-x-100"/></Link>)}
    <a href={IG} target="_blank" rel="noopener noreferrer" aria-label="Bluewave on Instagram">Instagram</a></div>
   <a href={`https://wa.me/${WA}`} className="btn btn-gold hidden md:inline-block">WhatsApp</a>
   <button className="text-2xl md:hidden" aria-label="Menu" onClick={()=>setOpen(!open)}>☰</button></div></nav>}
