"use client";
import {motion} from "framer-motion";import {WA} from "@/lib/data";
export default function Floating(){return <motion.a href={`https://wa.me/${WA}`} aria-label="Chat on WhatsApp" animate={{scale:[1,1,1.15,1]}} transition={{repeat:Infinity,duration:5,times:[0,.8,.9,1]}}
 className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-gold font-extrabold shadow-lg">WA</motion.a>}
