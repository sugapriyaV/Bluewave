import Link from "next/link";
import {CalendarX2, Star} from "lucide-react";
import {Villa} from "@/lib/data";
import {opt} from "@/lib/img";

/* Card: photo on top, then name, price per night and star rating below it. */
export default function VillaCard({v, unavailable = false, dates}: {v: Villa; unavailable?: boolean; dates?: {ci: string; co: string}}) {
  return (
    <div className="relative h-full">
      <Link href={`/villas/${v.slug}${dates ? `?in=${dates.ci}&out=${dates.co}` : ""}`} className={`group block ${unavailable ? "opacity-60 blur-[2px]" : ""}`}>
        <div className="relative overflow-hidden rounded-2xl bg-mist">
          <img src={opt(v.img, 640)} alt={v.name} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" />
        </div>
        <h3 className="mt-3 text-[15px] font-semibold leading-snug">{v.name}</h3>
        <div className="mt-0.5 flex items-center gap-4 text-sm font-medium text-ink/80">
          <p>₹{v.price.toLocaleString("en-IN")} for 1 night</p>
          {!!v.rating && <p className="flex shrink-0 items-center gap-1 font-medium text-ink"><span className="sr-only">Rating</span><Star size={14} aria-hidden className="fill-[#F5A800] text-[#F5A800]" />{Number(v.rating).toFixed(1).replace(/\.0$/, "")}</p>}
        </div>
      </Link>
      {unavailable && <span role="status" className="pointer-events-none absolute left-1/2 top-1/3 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white shadow-xl"><CalendarX2 size={15} />Not available for your dates</span>}
    </div>
  );
}
