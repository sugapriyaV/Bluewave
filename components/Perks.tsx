import {Gift, Leaf, Tag, Waves} from "lucide-react";

const PERKS = [
  [Waves, "Steps From the Sea", "Slow mornings, salty air and the ECR shoreline a short walk from your door."],
  [Leaf, "Mindful Stays", "Simple choices that cut waste and keep the coast around us clean."],
  [Gift, "Little Welcomes", "Tell us the occasion and we will help you make the arrival feel special."],
  [Tag, "Direct Booking Ease", "Speak straight to our team for dates, offers and local tips."],
] as const;

export default function Perks() {
  return (
    <section aria-label="Why stay with us" className="mx-auto mt-16 max-w-7xl px-4 md:px-5">
      <ul className="grid gap-8 rounded-3xl bg-mist p-8 sm:grid-cols-2 lg:grid-cols-4">
        {PERKS.map(([Icon, t, d]) => <li key={t}><Icon aria-hidden size={30} /><h3 className="mt-4 text-lg font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed text-ink/75">{d}</p></li>)}
      </ul>
    </section>
  );
}
