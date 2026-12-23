"use client";
import {motion,useScroll,useSpring} from "framer-motion";
export default function ScrollProgress(){const {scrollYProgress}=useScroll();const s=useSpring(scrollYProgress,{stiffness:120,damping:25});return <motion.div style={{scaleX:s}} className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gold"/>}
