import {notFound} from "next/navigation";
import {PLACES} from "@/lib/places";
import {getSettings} from "@/lib/db";
import {wikiPhotos} from "@/lib/wiki";
import Reveal from "@/components/Reveal";
import Share from "@/components/Share";
import Inspiration from "@/components/Inspiration";

export default async function Article({params}: {params: {slug: string}}) {
  const p = PLACES.find((x) => x.slug === params.slug);
  if (!p) notFound();
  const [set, photos] = await Promise.all([getSettings(), wikiPhotos(p.wiki)]);
  const hero = set[`place_${p.slug}`] || photos[0];
  const wide = photos[1] || hero, side = photos[2] || wide;
  return (
    <article>
      <style>{`@keyframes zoom{from{transform:scale(1)}to{transform:scale(1.15)}}`}</style>
      <header className="relative flex min-h-[420px] items-end overflow-hidden bg-ink text-white">
        {hero && <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover" style={{animation: "zoom 10s ease-in-out infinite alternate"}} />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/10" />
        <div className="relative mx-auto w-full max-w-6xl px-5 pb-10"><h1 className="max-w-3xl text-4xl md:text-5xl">{p.name}</h1><p className="mt-3 text-sm">22 December 2026 · 1 min read</p></div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-10">
        <Reveal><p className="border-l-4 border-ink bg-mist p-5 text-lg">{p.intro}</p></Reveal>
        {wide && <Reveal className="mt-10"><img src={wide} alt={p.name} className="h-72 w-full rounded-2xl object-cover shadow-lg md:h-[440px]" /></Reveal>}
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_370px]">
          <div className="space-y-4">
            {p.body.map((t) => <p key={t} className="leading-relaxed">{t}</p>)}
            <div className="border-t border-black/10 pt-6"><h2 className="mb-4 text-lg">Share this article</h2><Share title={p.name} /></div>
          </div>
          <aside className="space-y-6">
            {side && <img src={side} alt="" loading="lazy" className="h-64 w-full rounded-2xl object-cover" />}
            <div className="rounded-2xl bg-mist p-5 text-sm"><h2 className="mb-2 text-base">Article info</h2><p>22 December 2026</p><p>1 min read</p>{!!photos.length && <p className="mt-2">Photos: <a className="underline" href={`https://en.wikipedia.org/wiki/${p.wiki}`} target="_blank" rel="noopener">Wikipedia / Wikimedia Commons</a></p>}</div>
          </aside>
        </div>
      </div>
      <Inspiration images={set} skip={p.slug} />
    </article>
  );
}
