"use client";
import {motion} from "framer-motion";
export default function SplitHeading({text,className=""}:{text:string;className?:string}){
return <motion.h2 className={className} aria-label={text} initial="h" whileInView="s" viewport={{once:true,margin:"-60px"}} transition={{staggerChildren:.07}}>{text.split(" ").map((w,i)=><span key={i} aria-hidden className="inline-block overflow-hidden align-bottom"><motion.span className="inline-block" variants={{h:{y:"110%",rotate:4},s:{y:0,rotate:0}}} transition={{duration:.75,ease:[.22,1,.36,1]}}>{w}&nbsp;</motion.span></span>)}</motion.h2>}
