import {notFound} from "next/navigation";import {villas,MAP} from "@/lib/data";import BookCard from "@/components/BookCard";import {Reveal,Parallax} from "@/components/Motion";
export const generateStaticParams=()=>villas.map(v=>({slug:v.slug}));
export default function P({params}:{params:{slug:string}}){const v=villas.find(x=>x.slug===params.slug);if(!v)notFound();
 return <main><Parallax src={v.imgs[0]} speed={80} className="h-[60vh]"/><div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1fr_360px]"><div>
  <Reveal><h1 className="text-5xl md:text-6xl">{v.name}</h1><p className="mt-2 text-muted">{v.loc} · {v.bhk} BHK · {v.bath} baths · up to {v.guests} guests</p><p className="mt-5 max-w-xl">{v.desc}</p></Reveal>
  <Reveal><div className="my-8 grid grid-cols-2 gap-3">{v.imgs.slice(1).map((s,i)=><img key={i} src={s} alt={`${v.name} photo ${i+2}`} loading="lazy" className="h-48 w-full rounded-2xl object-cover"/>)}</div></Reveal>
  <Reveal><h2 className="text-3xl">Amenities</h2><ul className="mt-3 grid grid-cols-2 gap-2 text-sm">{v.amen.map(a=><li key={a} className="rounded-xl bg-white p-3">✓ {a}</li>)}</ul></Reveal>
  <Reveal><h2 className="mt-8 text-3xl">Pricing</h2><p className="mt-2">Weekday ₹{v.wd.toLocaleString("en-IN")} · Weekend ₹{v.we.toLocaleString("en-IN")} <span className="text-xs text-muted">(DEMO prices)</span></p><a className="btn mt-5" href={MAP} target="_blank" rel="noopener noreferrer">Get directions</a></Reveal></div>
  <BookCard v={v}/></div></main>}
