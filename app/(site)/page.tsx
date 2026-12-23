import {Suspense} from "react";
import Hero from "@/components/Hero";import SearchBar from "@/components/SearchBar";import VideoStories from "@/components/VideoStories";import VillaCard from "@/components/VillaCard";import Reveal from "@/components/Reveal";import SplitHeading from "@/components/SplitHeading";import Inspiration from "@/components/Inspiration";import Moments from "@/components/Moments";import Perks from "@/components/Perks";import StayStarts from "@/components/StayStarts";import StoryVideos from "@/components/StoryVideos";import Stats from "@/components/Stats";import Link from "next/link";import Faq from "@/components/Faq";import {getVillas,getRooms,getHero,getStories,getStoryVideos,getSettings,siteInfo} from "@/lib/db";
export default async function Home(){const [villas,rooms,hero,stories,storyVideos,set]=await Promise.all([getVillas(),getRooms(),getHero(),getStories(),getStoryVideos(),getSettings()]);const site=siteInfo(set);
const homes=villas.filter(v=>v.type==="villa");const shown=(homes.length?homes:villas).slice(0,8);
return <>
<Hero slides={hero}><SearchBar locations={Array.from(new Set(villas.map(v=>v.location).filter(Boolean)))} names={villas.map(v=>v.name)}/></Hero>
<VideoStories items={stories}/>
<section className="mx-auto max-w-7xl px-4 pt-6 md:px-5"><div className="flex items-end justify-between gap-4"><div><SplitHeading className="text-3xl font-semibold md:text-4xl" text="Our Beach Villas"/><Reveal delay={.1}><p className="mt-1 text-ink/60">Handpicked stays on ECR, a short walk from the sea.</p></Reveal></div>
<Link href="/villas" className="shrink-0 pb-1 text-sm font-semibold transition hover:text-gold">View all →</Link></div>
<div className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">{shown.map((v,i)=><Reveal key={v.slug} delay={(i%4)*.08}><VillaCard v={v}/></Reveal>)}</div></section>
<StoryVideos items={storyVideos.length?storyVideos:shown.slice(0,5).map(v=>({id:v.slug,tag:v.name,video:"",poster:v.img}))}/>
<Moments images={set}/>
<Perks/>
<Stats/>
<Faq title="Questions Guests Ask Us" className="mt-24"/>
<StayStarts img={set.news_image||"https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80"} ig={site.instagram}/><Suspense fallback={null}><Inspiration images={set}/></Suspense></>}
