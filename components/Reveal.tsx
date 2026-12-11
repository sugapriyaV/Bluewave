"use client";
import {motion} from "framer-motion";
const v={up:{y:48},left:{x:-70},right:{x:70},zoom:{scale:.88}};
export default function Reveal({children,delay=0,className="",from="up"}:{children:React.ReactNode;delay?:number;className?:string;from?:keyof typeof v}){
return <motion.div className={className} initial={{opacity:0,...v[from]}} whileInView={{opacity:1,x:0,y:0,scale:1}} viewport={{once:true,margin:"-60px"}} transition={{duration:.85,delay,ease:[.22,1,.36,1]}}>{children}</motion.div>}
