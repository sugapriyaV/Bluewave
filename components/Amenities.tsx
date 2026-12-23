"use client";
import {useEffect, useState} from "react";
import {AirVent, Armchair, Baby, Bath, Car, ChefHat, Dices, Droplets, Flame, Gamepad2, Music, Puzzle, Sofa, Sparkles, Sun, Sunset, Trophy, Tv, TreePine, Waves, Wifi, X, Zap, Building2, ArrowUpDown, Palette, Target, Users} from "lucide-react";
import {AnimatePresence, motion} from "framer-motion";
import Portal from "./Portal";

/* Amenity name -> simple line icon. Anything unknown gets a sparkle. */
const ICON: [RegExp, any][] = [
  [/pool/i, Waves], [/wi-?fi/i, Wifi], [/tv|television/i, Tv], [/air condition|\bac\b/i, AirVent], [/bbq|bonfire/i, Flame], [/garden|lawn/i, TreePine],
  [/parking/i, Car], [/kitchen/i, ChefHat], [/caretaker|cook/i, Users], [/hot water|geyser/i, Droplets], [/power|generator/i, Zap], [/sea|view/i, Sunset],
  [/terrace/i, Building2], [/lift/i, ArrowUpDown], [/music/i, Music], [/ludo/i, Dices], [/chess|board game/i, Puzzle], [/carrom/i, Target],
  [/cards/i, Dices], [/cricket|badminton|table tennis|outdoor/i, Trophy], [/kids|toys|swing|blocks|play/i, Baby], [/activities/i, Palette],
  [/seating|sofa/i, Sofa], [/chair/i, Armchair], [/bath/i, Bath], [/sun/i, Sun], [/game/i, Gamepad2],
];
const iconFor = (a: string) => (ICON.find(([r]) => r.test(a)) || [0, Sparkles])[1];

/* "Popular amenities": plain icon + text list in three columns, with a button that opens the full list. */
export default function Amenities({items, title = "Popular amenities", show = 9}: {items: string[]; title?: string; show?: number}) {
  const [all, setAll] = useState(false);
  useEffect(() => { document.body.style.overflow = all ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [all]);
  if (!items.length) return null;
  const List = ({list}: {list: string[]}) => (
    <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((a, i) => { const I = iconFor(a); return (
        <motion.li key={a} initial={{opacity: 0, x: -14}} whileInView={{opacity: 1, x: 0}} viewport={{once: true, margin: "-30px"}} transition={{delay: (i % 9) * .04}} className="flex items-center gap-3 text-[15px]"><I size={20} strokeWidth={1.7} className="shrink-0 text-ink" />{a}</motion.li>
      ); })}
    </ul>
  );
  return (
    <div>
      <h3 className="text-base font-semibold">{title}</h3>
      <div className="mt-4"><List list={items.slice(0, show)} /></div>
      {items.length > show && <button type="button" onClick={() => setAll(true)} className="mt-6 rounded-xl bg-mist px-6 py-3 text-sm font-semibold transition hover:bg-sand">See all property amenities ({items.length})</button>}
      <Portal><AnimatePresence>
        {all && (
          <motion.div initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} className="fixed inset-0 z-[55] grid place-items-center bg-black/60 p-4" onClick={() => setAll(false)} role="dialog" aria-modal="true" aria-label="All amenities">
            <motion.div initial={{y: 24, scale: .97}} animate={{y: 0, scale: 1}} className="relative max-h-[85svh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white px-6 pb-10 pt-16 shadow-2xl md:px-10" onClick={(e) => e.stopPropagation()}>
              <button aria-label="Close" onClick={() => setAll(false)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-mist"><X size={18} /></button>
              
              <List list={items} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence></Portal>
    </div>
  );
}
