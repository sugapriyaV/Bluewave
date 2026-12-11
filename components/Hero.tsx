"use client";
import {useEffect,useRef,useState} from "react";import {AnimatePresence,motion,useScroll,useTransform} from "framer-motion";
type S={img:string;t:string;s:string};
export default function Hero({slides}:{slides:S[]}){const [i,setI]=useState(0);const ref=useRef(null);
const {scrollYProgress}=useScroll({target:ref,offset:["start start","end start"]});const imgY=useTransform(scrollYProgress,[0,1],["0%","28%"]);const txtY=useTransform(scrollYProgress,[0,1],["0%","-60%"]);const op=useTransform(scrollYProgress,[0,.7],[1,0]);
useEffect(()=>{const t=setInterval(()=>setI(x=>(x+1)%slides.length),5500);return()=>clearInterval(t)},[slides.length]);const s=slides[i];
return <section ref={ref} className="relative h-[82vh] min-h-[540px] overflow-hidden text-ivory">
<motion.div style={{y:imgY}} className="absolute inset-0"><AnimatePresence mode="sync"><motion.img key={s.img} src={s.img} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{opacity:0,scale:1.18}} animate={{opacity:1,scale:1}} exit={{opacity:0}} transition={{duration:1.8}}/></AnimatePresence></motion.div>
<div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/25 to-ink/60"/>
<motion.div style={{y:txtY,opacity:op}} className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-5 pb-24 pt-16">
<AnimatePresence mode="wait"><motion.div key={i} initial={{opacity:0,y:40,filter:"blur(8px)"}} animate={{opacity:1,y:0,filter:"blur(0px)"}} exit={{opacity:0,y:-24}} transition={{duration:.8}}>
<p className="mb-3 text-xs tracking-[.3em] text-gold">BLUE WAVES VILLAS · ECR CHENNAI</p><h1 className="max-w-3xl font-serif text-5xl leading-tight md:text-7xl">{s.t}</h1><p className="mt-4 max-w-xl text-lg text-ivory/85">{s.s}</p></motion.div></AnimatePresence></motion.div>
<div className="absolute bottom-24 left-1/2 z-10 flex -translate-x-1/2 gap-2">{slides.map((_,n)=><button key={n} aria-label={`Slide ${n+1}`} onClick={()=>setI(n)} className={`h-1.5 rounded-full transition-all ${n===i?"w-8 bg-gold":"w-3 bg-ivory/60"}`}/>)}</div></section>}
