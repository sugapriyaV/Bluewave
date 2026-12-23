"use client";
import {useEffect, useRef, useState} from "react";
import {ChevronLeft, ChevronRight, Play, X} from "lucide-react";
import {AnimatePresence, motion} from "framer-motion";
import {opt} from "@/lib/img";

type Item = {id: string; tag: string; video: string; poster: string};

/* "Every Stay Has a Story": a row of portrait video cards. The middle card plays on its own (muted, in a loop),
   the cards beside it are smaller. Tap a side card to bring it to the middle, tap the middle card to watch it full screen with sound. */
export default function StoryVideos({items}: {items: Item[]}) {
  const [a, setA] = useState(Math.floor((items.length - 1) / 2));
  const [full, setFull] = useState<Item | null>(null);
  const [hold, setHold] = useState(false);
  const vids = useRef<Record<number, HTMLVideoElement | null>>({});
  const touch = useRef(0);
  const n = items.length;
  const go = (d: number) => setA((x) => (x + d + n) % n);

  useEffect(() => {
    Object.entries(vids.current).forEach(([k, el]: [string, HTMLVideoElement | null]) => {
      if (!el) return;
      if (Number(k) === a && !full) { el.currentTime = 0; el.play().catch(() => {}); } else el.pause();
    });
  }, [a, full]);
  useEffect(() => {
    if (n < 2 || hold || full) return;
    const t = setInterval(() => go(1), 9000);
    return () => clearInterval(t);
  }, [n, hold, full]);

  if (!n) return null;
  return (
    <section id="stories" className="scroll-mt-24 mx-auto mt-20 max-w-7xl overflow-hidden px-4 md:mt-28 md:px-5" aria-label="Guest stories">
      <motion.div initial={{opacity: 0, y: 24}} whileInView={{opacity: 1, y: 0}} viewport={{once: true}} transition={{duration: .7}} className="flex items-center justify-center gap-4 md:gap-8">
        <span className="h-px w-10 bg-ink md:w-28" />
        <h2 className="text-center text-3xl font-semibold md:text-4xl">Every Stay Has a Story</h2>
        <span className="h-px w-10 bg-ink md:w-28" />
      </motion.div>
      <motion.p initial={{opacity: 0}} whileInView={{opacity: 1}} viewport={{once: true}} transition={{delay: .2}} className="mx-auto mt-3 max-w-xl text-center text-ink/60">Watch real moments from our villas, then picture your own.</motion.p>
      

      <div className="relative mt-10" style={{"--w": "min(62vw,240px)"} as React.CSSProperties}
        onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 40) go(d < 0 ? 1 : -1); }}>
        <div className="relative h-[calc(var(--w)_*_1.25_+_2rem)]">
          {items.map((it, i) => {
            let d = i - a;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;
            const ad = Math.abs(d);
            const on = d === 0;
            return (
              <div key={it.id}
                className="absolute left-1/2 top-4 w-[var(--w)] cursor-pointer transition-all duration-500 ease-out"
                style={{transform: `translateX(calc(-50% + ${d} * var(--w) * .86)) scale(${on ? 1 : ad === 1 ? .86 : .72})`, opacity: ad > 2 ? 0 : on ? 1 : ad === 1 ? .8 : .5, zIndex: 10 - ad, pointerEvents: ad > 2 ? "none" : "auto"}}
                onClick={() => (on && it.video ? setFull(it) : setA(i))} role="button" tabIndex={ad > 2 ? -1 : 0} aria-label={on ? `Watch ${it.tag || "story"} full screen` : `Show ${it.tag || "story"}`}
                onKeyDown={(e) => e.key === "Enter" && (on && it.video ? setFull(it) : setA(i))}>
                <div className={`relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink ${on ? "shadow-2xl ring-1 ring-black/10" : "shadow-lg"}`}>
                  {it.video ? <video ref={(el) => { vids.current[i] = el; }} src={it.video} poster={it.poster ? opt(it.poster, 640) : undefined} muted loop playsInline preload="metadata" className="h-full w-full object-cover" /> : <img src={opt(it.poster, 640)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                  {!on && <div className="absolute inset-0 bg-black/25" />}
                  {it.tag && <span className="absolute left-3 top-3 max-w-[85%] truncate rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">{it.tag}</span>}
                  {it.video ? <span className="absolute bottom-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-ink"><Play size={13} fill="currentColor" /></span> : <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink">Video coming soon</span>}
                </div>
              </div>
            );
          })}
        </div>
        {n > 1 && <>
          <button aria-label="Previous story" onClick={() => go(-1)} className="absolute left-0 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white shadow-lg ring-1 ring-black/10 transition hover:bg-gold hover:text-white md:left-6"><ChevronLeft size={20} /></button>
          <button aria-label="Next story" onClick={() => go(1)} className="absolute right-0 top-1/2 z-20 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white shadow-lg ring-1 ring-black/10 transition hover:bg-gold hover:text-white md:right-6"><ChevronRight size={20} /></button>
        </>}
      </div>

      <AnimatePresence>
        {full && (
          <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-4" onClick={() => setFull(null)} role="dialog" aria-modal="true" aria-label={full.tag || "Story video"}>
            <div className="relative w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
              <button aria-label="Close" onClick={() => setFull(null)} className="absolute -top-10 right-0 text-white"><X /></button>
              <video src={full.video} poster={full.poster ? opt(full.poster, 640) : undefined} autoPlay controls playsInline loop className="aspect-[4/5] max-h-[80svh] w-full rounded-2xl bg-ink object-cover" />
              {full.tag && <p className="mt-3 text-center text-lg font-semibold text-white">{full.tag}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
