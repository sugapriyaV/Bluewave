"use client";
import {useEffect,useState} from "react";import {useRouter} from "next/navigation";import {Home,BedDouble} from "lucide-react";import {AnimatePresence,motion} from "framer-motion";
export default function WelcomePopup(){const [show,setShow]=useState(false);const r=useRouter();
useEffect(()=>{try{if(!sessionStorage.getItem("welcomed"))setShow(true)}catch{setShow(true)}},[]);
const pick=(t:string)=>{try{sessionStorage.setItem("welcomed","1")}catch{}setShow(false);r.push(`/villas?type=${t}`)};
const Card=({t,Icon,title,d,p}:{t:string;Icon:any;title:string;d:string;p:string})=>
<button onClick={()=>pick(t)} className="rounded-2xl border border-gold/40 bg-white/70 p-6 text-center hover:border-gold hover:shadow-lg transition">
<span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-ink text-gold"><Icon size={24}/></span>
<h3 className="font-serif text-2xl">{title}</h3><p className="mt-2 text-sm text-ink/70">{d}</p><p className="mt-3 text-sm font-semibold text-goldd">{p}</p></button>;
return <AnimatePresence>{show&&<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Welcome">
<motion.div initial={{scale:.92,y:20}} animate={{scale:1,y:0}} className="w-full max-w-2xl rounded-3xl bg-ivory p-6 md:p-8 text-center shadow-2xl">
<p className="text-xs tracking-[.25em] text-ink/60">WELCOME TO BLUE WAVES VILLAS</p>
<h2 className="mt-1 mb-6 font-serif text-4xl">What are you looking for?</h2>
<div className="grid gap-4 md:grid-cols-2"><Card t="villa" Icon={Home} title="Looking for a Villa" d="Whole private villas & beach houses, most with a private pool. For families and groups." p="from ₹2,500 / night"/>
<Card t="room" Icon={BedDouble} title="Looking for Rooms" d="AC & non-AC rooms near the beach. For couples, friends and small families." p="from ₹1,500 / night"/></div>
<p className="mt-5 text-sm text-ink/60">You can switch any time from the top of the page.</p></motion.div></motion.div>}</AnimatePresence>}
