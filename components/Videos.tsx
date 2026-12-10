"use client";
import {useState} from "react";import {AnimatePresence,motion} from "framer-motion";import {IMG} from "@/lib/data";
const V=[["Pool morning",IMG.c],["Sunset lawn",IMG.e],["Villa tour",IMG.a],["Beach walk",IMG.b],["Evening lights",IMG.d]];
export default function Videos(){const [o,setO]=useState<number|null>(null);
 return <section className="px-5 pb-6 pt-16 text-center"><p className="eyebrow">A glimpse of the Bluewave life</p>
 <div className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-8">{V.map(([c,im],i)=><motion.button key={c} onClick={()=>setO(i)} initial={{opacity:0,scale:.6}} whileInView={{opacity:1,scale:1}} viewport={{once:true}} transition={{delay:i*.12,duration:.8}} whileHover={{scale:1.1}} className="w-28 text-sm font-medium">
  <span className="relative mx-auto mb-2 block h-24 w-24 rounded-full bg-gradient-to-tr from-gold via-primary to-gold p-1 animate-[spin_9s_linear_infinite]"><span className="block h-full w-full animate-[spin_9s_linear_infinite_reverse] overflow-hidden rounded-full border-[3px] border-cream"><img src={im} alt="" className="h-full w-full object-cover"/></span></span>{c}</motion.button>)}</div>
 <p className="mt-4 text-xs text-muted">Demo previews. Upload real MP4 videos from admin (phase 2).</p>
 <AnimatePresence>{o!==null&&<motion.div className="fixed inset-0 z-[100] grid place-items-center bg-deep/90 p-5" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setO(null)}>
  <motion.div initial={{scale:.2}} animate={{scale:1}} exit={{scale:.2}} transition={{duration:.7,ease:[0.22,1,0.36,1]}} className="relative aspect-video w-full max-w-3xl overflow-hidden rounded-2xl text-white"><img src={V[o][1]} alt="" className="h-full w-full object-cover"/>
  <div className="absolute inset-0 grid place-items-center bg-ink/50 text-center"><div><h3 className="text-4xl">{V[o][0]}</h3><p className="text-sm">Your uploaded MP4 plays here.</p></div></div>
  <button aria-label="Close" className="absolute right-3 top-3 h-10 w-10 rounded-full bg-white text-ink" onClick={()=>setO(null)}>✕</button></motion.div></motion.div>}</AnimatePresence></section>}
