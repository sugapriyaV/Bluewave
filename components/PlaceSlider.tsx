"use client";
import {useState} from "react";
import Link from "next/link";
import {motion} from "framer-motion";

export type Card = {slug: string; name: string; img: string};

/* Three cards at a time, with one dash for each set. No scrollbar. */
export default function PlaceSlider({items}: {items: Card[]}) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(items.length / 3);
  return (
    <>
      <motion.ul key={page} initial={{opacity: 0, x: 40}} animate={{opacity: 1, x: 0}} className="mt-8 grid gap-5 sm:grid-cols-3">
        {items.slice(page * 3, page * 3 + 3).map((p) => (
          <li key={p.slug}>
            <div className="h-48 overflow-hidden rounded-xl bg-sand">{p.img && <img src={p.img.replace(/\/\d+px-/, "/500px-")} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-700 hover:scale-110" />}</div>
            <h3 className="mt-3 truncate font-medium">{p.name}</h3>
            <Link href={`/explore/${p.slug}`} aria-label={`Know more about ${p.name}`} className="mt-3 inline-block rounded-full border border-ink px-4 py-1.5 text-sm transition hover:bg-ink hover:text-white">Know more</Link>
          </li>
        ))}
      </motion.ul>
      <div className="mt-6 flex justify-center gap-2">{Array.from({length: pages}, (_, i) => <button key={i} type="button" aria-label={`Show set ${i + 1}`} aria-current={i === page} onClick={() => setPage(i)} className="py-3"><span className={`block h-[3px] w-10 ${i === page ? "bg-ink" : "bg-black/20"}`} /></button>)}</div>
    </>
  );
}
