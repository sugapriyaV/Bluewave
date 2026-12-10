import VillaCard from "@/components/VillaCard";import {villas} from "@/lib/data";
export default function P({searchParams}:{searchParams:{villa?:string;guests?:string}}){
 const g=+(searchParams.guests||0);const l=villas.filter(v=>(!searchParams.villa||v.slug===searchParams.villa)&&v.guests>=g);
 return <main className="mx-auto max-w-6xl px-5 pb-20 pt-32"><h1 className="text-5xl md:text-7xl">Villas</h1><p className="mt-2 text-muted">{l.length} villa{l.length===1?"":"s"} shown. Availability is confirmed on WhatsApp.</p>
 <div className="mt-8 grid gap-7 md:grid-cols-3">{l.map((v,i)=><VillaCard key={v.slug} v={v} i={i}/>)}</div>{!l.length&&<p className="py-16 text-center text-muted">No villas match. <a className="underline" href="/villas">Clear filters</a></p>}</main>}
