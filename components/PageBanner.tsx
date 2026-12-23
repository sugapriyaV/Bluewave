import {opt} from "@/lib/img";

/* Top banner with a villa photo behind the page title. */
export default function PageBanner({image, title, eyebrow, className = ""}: {image: string; title: string; eyebrow?: string; className?: string}) {
  return (
    <section className={`relative grid min-h-[340px] place-items-center overflow-hidden text-center text-ivory ${className}`}>
      <img src={opt(image, 1920)} alt="" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/60" />
      <div className="relative px-5 pb-20 pt-16">
        {eyebrow && <p className="text-xs tracking-[.3em] text-white/85">{eyebrow}</p>}
        <h1 className="mt-2 text-5xl font-bold md:text-6xl">{title}</h1>
      </div>
    </section>
  );
}
