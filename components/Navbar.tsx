"use client";
import Link from "next/link";import {useState} from "react";import {Menu,X} from "lucide-react";import WhatsAppIcon from "./WhatsAppIcon";import {wa} from "@/lib/data";
const links=[["Home","/"],["Villas","/villas"],["About Us","/about"],["Contact Us","/contact"]];
export default function Navbar({logo="/logo.jpg"}:{logo?:string}){const [o,setO]=useState(false);
return <header className="fixed inset-x-0 top-0 z-40 bg-ink/80 backdrop-blur-md text-ivory">
<div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5">
<Link href="/" className="flex items-center gap-3" aria-label="Blue Waves Villas home"><img src={logo} alt="Blue Waves Villas logo" className="h-14 w-14 rounded-full border-2 border-gold object-cover"/><span className="font-serif text-2xl tracking-wide">BLUE WAVES <span className="text-gold">VILLAS</span></span></Link>
<nav className="hidden md:flex items-center gap-8 text-sm">{links.map(([n,h])=><Link key={h} href={h} className="relative hover:text-gold transition after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-gold after:transition-all hover:after:w-full">{n}</Link>)}
<a href={wa("Hi, I would like to enquire about a villa.")} target="_blank" className="flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-ink font-semibold hover:bg-sand transition"><WhatsAppIcon size={16}/>Enquire Now</a></nav>
<button className="md:hidden" aria-label="Menu" onClick={()=>setO(!o)}>{o?<X/>:<Menu/>}</button></div>
{o&&<div className="md:hidden flex flex-col gap-4 px-5 pb-5">{links.map(([n,h])=><Link key={h} href={h} onClick={()=>setO(false)}>{n}</Link>)}
<a href={wa("Hi, I would like to enquire about a villa.")} className="rounded-lg bg-gold px-4 py-2 text-center text-ink font-semibold">Enquire Now</a></div>}</header>}
