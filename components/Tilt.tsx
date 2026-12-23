"use client";
import {useRef} from "react";import {motion,useMotionValue,useSpring} from "framer-motion";
export default function Tilt({children,className=""}:{children:React.ReactNode;className?:string}){const x=useMotionValue(0),y=useMotionValue(0);const ry=useSpring(x,{stiffness:150,damping:16}),rx=useSpring(y,{stiffness:150,damping:16});const r=useRef<HTMLDivElement>(null);
return <motion.div ref={r} style={{rotateX:rx,rotateY:ry,transformPerspective:900}} onMouseMove={e=>{const b=r.current!.getBoundingClientRect();x.set(((e.clientX-b.left)/b.width-.5)*10);y.set(-((e.clientY-b.top)/b.height-.5)*10)}} onMouseLeave={()=>{x.set(0);y.set(0)}} className={className}>{children}</motion.div>}
