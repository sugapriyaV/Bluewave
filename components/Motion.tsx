"use client";
import {motion,useScroll,useTransform} from "framer-motion";
import {useRef} from "react";
const ease=[0.22,1,0.36,1] as const;
/* fades in on enter AND fades out on leave */
export function Reveal({children,delay=0,className=""}:{children:React.ReactNode;delay?:number;className?:string}){
 return <motion.div className={className} initial={{opacity:0,y:48}} whileInView={{opacity:1,y:0}} exit={{opacity:0}}
  viewport={{once:false,amount:0.25}} transition={{duration:1,ease,delay}}>{children}</motion.div>}
export function Parallax({src,speed=60,className=""}:{src:string;speed?:number;className?:string}){
 const r=useRef<HTMLDivElement>(null);const {scrollYProgress}=useScroll({target:r,offset:["start end","end start"]});
 const y=useTransform(scrollYProgress,[0,1],[-speed,speed]);
 return <div ref={r} className={`overflow-hidden ${className}`}><motion.img src={src} alt="" loading="lazy" style={{y,scale:1.2}} className="h-full w-full object-cover"/></div>}
