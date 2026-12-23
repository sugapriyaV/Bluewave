import {REVIEWS} from "@/lib/data";
import SplitHeading from "./SplitHeading";
import Reveal from "./Reveal";

export default function Testimonials() {
  const L = [...REVIEWS, ...REVIEWS];
  return (
    <section className="group bg-mist py-20">
      <style>{`@keyframes mq{to{transform:translateX(-50%)}}.mq{animation:mq 70s linear infinite}.group:hover .mq{animation-play-state:paused}`}</style>
      <div className="mx-auto max-w-7xl px-5 text-center">
        <SplitHeading className="text-3xl font-semibold md:text-4xl" text="What Our Guests Say" />
        <Reveal delay={.2}><p className="mx-auto mt-3 max-w-xl text-ink/60">Honest words from guests who stayed with us, taken from Google reviews.</p></Reveal>
      </div>
      <div className="mx-auto mt-10 max-w-7xl overflow-hidden px-5 [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
        <div className="mq flex w-max gap-6">
          {L.map((r, i) => (
            <figure key={i} className="flex w-80 shrink-0 flex-col justify-between rounded-3xl bg-white p-7 shadow-md">
              <blockquote className="text-[15px] leading-relaxed text-ink/80">“{r.t}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-black/10 pt-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-gold font-semibold text-white">{r.n[0].toUpperCase()}</span><span><b className="block text-sm">{r.n}</b><span className="text-[11px] font-semibold tracking-[.2em] text-goldd">GOOGLE REVIEW</span></span></figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
