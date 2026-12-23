import {Home, Leaf, Star, Users, Sparkles, Heart} from "lucide-react";

const ITEMS = [
  [Home, "Thoughtfully Chosen Venues", "Discover beautifully designed spaces that bring comfort, elegance, and the perfect atmosphere to every celebration."],
  [Star, "Personalized Experiences", "From intimate gatherings to grand occasions, every detail is shaped around your vision to make your event truly special."],
  [Users, "Seamless Celebrations", "Enjoy a hassle-free booking experience, trusted venue partners, and dedicated support from planning to celebration."],
  [Sparkles, "Exceptional Ambience", "Step into stunning spaces where beautiful interiors, inviting surroundings, and distinctive styles create unforgettable moments."],
  [Leaf, "Spaces for Every Occasion", "Whether it's a wedding, birthday, corporate gathering, or private party, find a venue that perfectly matches your celebration."],
  [Heart, "Moments Worth Remembering", "Every celebration deserves something extraordinary. Find the perfect setting to turn your special occasions into lasting memories."],
] as const;

/* Endless sliding strip. Pauses on hover or keyboard focus; becomes a still grid for reduced motion. */
export default function WhyMarquee() {
  return (
    <div tabIndex={0} aria-label="Why choose Blue Waves. Hover or focus to pause." className="why mt-10 overflow-hidden motion-reduce:overflow-visible">
      <style>{`@keyframes why{to{transform:translateX(-50%)}}.why>div{width:max-content;animation:why 40s linear infinite}.why:hover>div,.why:focus-within>div,.why:focus>div{animation-play-state:paused}@media (prefers-reduced-motion:reduce){.why>div{width:auto;animation:none}.why ul{flex-wrap:wrap;justify-content:center}.why ul+ul{display:none}}`}</style>
      <div className="flex">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex">
            {ITEMS.map(([Icon, t, d]) => (
              <li key={t} className="w-72 shrink-0 border-r border-black/10 px-7 py-8 text-center">
                <Icon aria-hidden size={26} strokeWidth={1.6} className="mx-auto" />
                <h3 className="mt-4 text-base font-semibold">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/70">{d}</p>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
