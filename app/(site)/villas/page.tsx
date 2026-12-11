import VillaCard from "@/components/VillaCard";import SearchBar from "@/components/SearchBar";import Link from "next/link";import type {Metadata} from "next";import {getVillas} from "@/lib/db";
export const metadata:Metadata={title:"Villas & Rooms on ECR Chennai | Blue Waves Villas",description:"Browse private pool villas and beach rooms near Muttukadu and Mahabalipuram. Filter by location and guests, then enquire on WhatsApp."};
export default async function Villas({searchParams}:{searchParams:{type?:string;location?:string;guests?:string}}){const villas=await getVillas();
const {type,location,guests}=searchParams;
const list=villas.filter(v=>(!type||v.type===type)&&(!location||v.location===location)&&(!guests||v.guests>=Number(guests)));
const tab=(t:string,l:string)=><Link href={t?`/villas?type=${t}`:"/villas"} className={`rounded-full px-5 py-2 text-sm ${(type??"")===t?"bg-ink text-ivory":"bg-white"}`}>{l}</Link>;
return <><div className="bg-ink pb-24 pt-28 text-center text-ivory"><h1 className="font-serif text-5xl">Our Stays</h1></div><SearchBar/>
<section className="mx-auto max-w-7xl px-5 pt-10"><div className="mb-6 flex gap-2">{tab("","All")}{tab("villa","Villas")}{tab("room","Rooms")}</div>
{list.length?<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map(v=><VillaCard key={v.slug} v={v}/>)}</div>:<p className="py-20 text-center text-ink/60">No stays match your search. Try different filters.</p>}</section></>}
