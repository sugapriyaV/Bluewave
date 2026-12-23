"use client";
import {motion} from "framer-motion";

const ITEMS = [["🏡", "100+", "Spaces Full of Possibilities"], ["🎉", "500+", "Reasons to Celebrate"], ["✨", "50+", "Ways to Make It Special"], ["♾️", "∞", "Memories That Last Forever"]];

export default function Stats() {
  return (
    <section className="mx-auto mt-20 max-w-5xl px-4 text-center md:px-5">
      <h2 className="text-3xl font-semibold md:text-4xl">More Than Venues, We Create Experiences</h2>
      <ul className="mt-10 grid grid-cols-2 gap-y-10 md:grid-cols-4">
        {ITEMS.map(([e, n, label], i) => (
          <li key={label} className="overflow-hidden px-2">
            <motion.div initial={{y: "100%"}} whileInView={{y: 0}} viewport={{once: true}} transition={{delay: i * .15, duration: .7}}>
              <span aria-hidden className="text-3xl">{e}</span><p className="mt-2 text-4xl font-semibold">{n}</p><p className="mt-1 text-sm text-ink/70">{label}</p>
            </motion.div>
          </li>
        ))}
      </ul>
    </section>
  );
}
