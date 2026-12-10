"use client";
import {motion} from "framer-motion";import {MapPin} from "lucide-react";import {MAP_EMBED} from "@/lib/data";
export default function ContactMap(){return <div className="relative h-[520px] overflow-hidden rounded-3xl shadow-xl"><iframe title="Blue Waves Villas location" src={MAP_EMBED} loading="lazy" className="h-full w-full border-0"/>
<motion.div initial={{scale:0,y:-30,opacity:0}} whileInView={{scale:1,y:0,opacity:1}} viewport={{once:true}} transition={{type:"spring",stiffness:300,damping:12,delay:.5}} className="pointer-events-none absolute left-1/2 top-[22%] -translate-x-1/2 rounded-2xl bg-white px-4 py-2 text-center shadow-xl">
<span className="flex items-center gap-2 text-sm font-semibold"><motion.span animate={{y:[0,-5,0]}} transition={{repeat:Infinity,duration:1.4}}><MapPin className="text-goldd" size={18}/></motion.span>Blue Waves Villas</span><span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white"/></motion.div></div>}
