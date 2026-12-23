"use client";
import {opt} from "@/lib/img";
import {useState} from "react";import {Play,X} from "lucide-react";import {AnimatePresence,motion} from "framer-motion";type Item={slug:string;name:string;img:string;video:string};
export default function VideoStories({items}:{items:Item[]}){const [v,setV]=useState<Item|null>(null);
return <section className="mx-auto max-w-7xl px-5 py-10"><div className="flex gap-6 overflow-x-auto pb-3 [scrollbar-width:none] [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto">
{items.map((x,i)=><motion.button key={x.slug} initial={{opacity:0,scale:.8}} whileInView={{opacity:1,scale:1}} viewport={{once:true}} transition={{delay:i*.06}} onClick={()=>setV(x)} className="w-24 shrink-0 text-center" aria-label={`Play ${x.name} video`}>
<span className="ring-story relative mx-auto block h-24 w-24 rounded-full p-[3px]"><img src={opt(x.img,256)} alt="" className="h-full w-full rounded-full border-2 border-ivory object-cover"/><span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full bg-ink text-gold"><Play size={12} fill="currentColor"/></span></span>
<span className="mt-2 block truncate text-xs">{x.name}</span></motion.button>)}</div>
<AnimatePresence>{v&&<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 grid place-items-center bg-ink/85 p-4" onClick={()=>setV(null)}>
<div className="relative w-full max-w-sm" onClick={e=>e.stopPropagation()}><button aria-label="Close" onClick={()=>setV(null)} className="absolute -top-10 right-0 text-ivory"><X/></button>
<video preload="metadata" src={v.video} poster={v.img} autoPlay controls playsInline loop className="aspect-[9/16] w-full rounded-2xl bg-ink object-cover"/><p className="mt-3 text-center font-serif text-xl text-ivory">{v.name}</p></div></motion.div>}</AnimatePresence></section>}
