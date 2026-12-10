"use client";
import {useRef} from "react";import {motion,useScroll,useTransform} from "framer-motion";
export default function Parallax({src,alt="",className="",amount=70}:{src:string;alt?:string;className?:string;amount?:number}){const ref=useRef(null);const {scrollYProgress}=useScroll({target:ref,offset:["start end","end start"]});const y=useTransform(scrollYProgress,[0,1],[-amount,amount]);
return <div ref={ref} className={`overflow-hidden ${className}`}><motion.img src={src} alt={alt} loading="lazy" style={{y,scale:1.3}} className="h-full w-full object-cover"/></div>}
