"use client";
import {useEffect,useState} from "react";
import {AnimatePresence,motion,useScroll,useTransform} from "framer-motion";
import {slides,WA} from "@/lib/data";
export default function Hero(){
 const [i,setI]=useState(0);const [pause,setPause]=useState(false);const {scrollY}=useScroll();const y=useTransform(scrollY,[0,700],[0,180]);
 useEffect(()=>{if(pause)return;const t=setTimeout(()=>setI(n=>(n+1)%5),5500);return()=>clearTimeout(t)},[i,pause]);
 const s=slides[i];
 return <header className="relative h-[100svh] min-h-[620px] overflow-hidden bg-deep text-white" onMouseEnter={()=>setPause(true)} onMouseLeave={()=>setPause(false)}
  onTouchStart={e=>{(e.currentTarget as any)._x=e.touches[0].clientX}} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-(e.currentTarget as any)._x;if(Math.abs(d)>50)setI(n=>(n+(d<0?1:4))%5)}}>
  <AnimatePresence mode="sync"><motion.div key={i} className="absolute inset-0" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:1.6}}>
   <motion.div style={{y}} className="absolute inset-0"><motion.img src={s.img} alt="" className="h-full w-full object-cover" initial={{scale:1}} animate={{scale:1.08}} transition={{duration:7,ease:"linear"}}/></motion.div></motion.div></AnimatePresence>
  <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/10 to-ink/70"/>
  <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-center px-5 pb-32">
   <AnimatePresence mode="wait"><motion.div key={i} exit={{opacity:0,y:-20}}>
    <h1 className="max-w-3xl text-5xl leading-[1.05] md:text-7xl">{s.h.split(" ").reduce<string[]>((a,w,j)=>{const k=Math.floor(j/3);a[k]=(a[k]?a[k]+" ":"")+w;return a},[]).map((l,j)=>
     <span key={j} className="block overflow-hidden"><motion.span className="block" initial={{y:"110%"}} animate={{y:0}} transition={{duration:1.1,delay:.2+j*.12,ease:[0.22,1,0.36,1]}}>{l}</motion.span></span>)}</h1>
    <motion.p className="mt-5 max-w-md" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.7,duration:1}}>{s.p}</motion.p>
    <motion.div className="mt-7 flex flex-wrap gap-3" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.9,duration:1}}>
     <a href="/villas" className="btn btn-gold">Explore villas</a><a href={`https://wa.me/${WA}`} className="btn border border-white bg-transparent">Book on WhatsApp</a></motion.div></motion.div></AnimatePresence>
   <div className="mt-10 flex items-center gap-4 text-sm font-bold">
    <button aria-label="Previous slide" onClick={()=>setI((i+4)%5)} className="h-11 w-11 rounded-full border border-white/50">‹</button>
    <button aria-label="Next slide" onClick={()=>setI((i+1)%5)} className="h-11 w-11 rounded-full border border-white/50">›</button>
    <div className="h-0.5 w-40 bg-white/30"><motion.div key={i+String(pause)} className="h-full bg-gold" initial={{width:0}} animate={{width:pause?"0%":"100%"}} transition={{duration:pause?0:5.5,ease:"linear"}}/></div>
    <span>0{i+1} / 05</span></div></div></header>}
