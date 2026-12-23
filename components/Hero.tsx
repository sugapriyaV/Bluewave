"use client";
import {opt} from "@/lib/img";
import {useEffect, useRef, useState} from "react";
import {AnimatePresence, motion, useScroll, useTransform} from "framer-motion";

type S = {img: string; t: string; s: string};

/* Banner: the photo slider (cross-fade + slow zoom + animated heading) with the tabs and search bar on top of it,
   and a soft white wave where it meets the page. The search bar is passed in as children. */
export default function Hero({slides, children}: {slides: S[]; children?: React.ReactNode}) {
  const [i, setI] = useState(0);
  const ref = useRef(null);
  const {scrollYProgress} = useScroll({target: ref, offset: ["start start", "end start"]});
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % slides.length), 5500); return () => clearInterval(t); }, [slides.length]);
  const s = slides[i];
  return (
    <section ref={ref} className="relative z-20 flex min-h-[520px] flex-col text-white md:min-h-[440px]">
      <div className="absolute inset-0 overflow-hidden">
        <motion.div style={{y: imgY}} className="absolute inset-0">
          <AnimatePresence mode="sync">
            <motion.img key={s.img} src={opt(s.img, 1920)} decoding="async" alt="" className="absolute inset-0 h-full w-full object-cover"
              initial={{opacity: 0, scale: 1.18}} animate={{opacity: 1, scale: 1}} exit={{opacity: 0}} transition={{duration: 1.8}} />
          </AnimatePresence>
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/20 to-black/55" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-4 pb-20 pt-6 md:px-5 md:pt-8">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{opacity: 0, y: 40, filter: "blur(8px)"}} animate={{opacity: 1, y: 0, filter: "blur(0px)"}} exit={{opacity: 0, y: -24}} transition={{duration: .8}}>
            <p className="mb-2 text-xs font-semibold tracking-[.3em] text-white/85">BLUE WAVES VILLAS AND RESORTS · ECR CHENNAI</p>
            <h1 className="max-w-2xl text-4xl font-bold leading-tight drop-shadow md:text-5xl">{s.t}</h1>
            <p className="mt-3 max-w-xl text-base text-white/90 md:text-lg">{s.s}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-5">{children}</div>
      </div>

      <div className="absolute bottom-12 left-1/2 z-10 hidden -translate-x-1/2 gap-2 md:flex">
        {slides.map((_, n) => <button key={n} aria-label={`Slide ${n + 1}`} onClick={() => setI(n)} className={`h-1.5 rounded-full transition-all ${n === i ? "w-8 bg-white" : "w-3 bg-white/55"}`} />)}
      </div>

      
    </section>
  );
}
