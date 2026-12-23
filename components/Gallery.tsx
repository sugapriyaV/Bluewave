"use client";
import {opt} from "@/lib/img";
import {useState} from "react";import {Images,X,ChevronLeft,ChevronRight} from "lucide-react";
export default function Gallery({imgs,name}:{imgs:string[];name:string}){const [o,setO]=useState<number|null>(null);
return <><div className="grid gap-3 md:grid-cols-[2fr_1fr]"><div className="relative"><img src={opt(imgs[0],1200)} alt={`${name} exterior`} fetchPriority="high" decoding="async" className="aspect-[16/10] w-full cursor-pointer rounded-2xl object-cover" onClick={()=>setO(0)}/>
<button onClick={()=>setO(0)} className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-ink/80 px-3 py-2 text-xs text-ivory sm:px-4 sm:text-sm"><Images size={16}/>1 / {imgs.length} · View all photos</button></div>
<div className="hidden gap-3 md:grid">{[1,2].map(n=><img key={n} src={opt(imgs[n],828)} loading="lazy" decoding="async" alt={`${name} photo ${n+1}`} className="aspect-[16/10] w-full cursor-pointer rounded-2xl object-cover" onClick={()=>setO(n)}/>)}</div></div>
{o!==null&&<div className="fixed inset-0 z-50 grid place-items-center bg-ink/95 p-4" role="dialog" aria-modal="true"><button aria-label="Close" className="absolute right-5 top-5 text-ivory" onClick={()=>setO(null)}><X/></button>
<button aria-label="Previous" className="absolute left-3 text-ivory" onClick={()=>setO((o+imgs.length-1)%imgs.length)}><ChevronLeft size={36}/></button>
<img src={opt(imgs[o],1920)} alt={`${name} photo ${o+1}`} className="max-h-[85dvh] max-w-full rounded-xl object-contain"/>
<button aria-label="Next" className="absolute right-3 text-ivory" onClick={()=>setO((o+1)%imgs.length)}><ChevronRight size={36}/></button></div>}</>}
