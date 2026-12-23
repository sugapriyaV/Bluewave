import Link from "next/link";
import {CalendarX2, Star} from "lucide-react";
import {Room} from "@/lib/data";
import {opt} from "@/lib/img";

export default function RoomCard({r, unavailable = false, dates}: {r: Room; unavailable?: boolean; dates?: {ci: string; co: string}}) {
  return (
    <div className="relative h-full">
      <Link href={`/rooms/${r.slug}${dates ? `?in=${dates.ci}&out=${dates.co}` : ""}`} className={`group block ${unavailable ? "opacity-60 blur-[2px]" : ""}`}>
        <div className="relative overflow-hidden rounded-2xl bg-mist">
          <img src={opt(r.img, 640)} alt={r.name} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink shadow">{r.ac ? "AC room" : "Non-AC room"}</span>
        </div>
        <h3 className="mt-3 text-[15px] font-semibold leading-snug">{r.name}</h3>
        <p className="text-xs text-ink/55">in {r.villaName}</p>
        <div className="mt-0.5 flex items-center gap-4 text-sm font-medium text-ink/80">
          <p>₹{r.price.toLocaleString("en-IN")} for 24 hrs{!!r.price12 && <span className="text-ink/50"> · ₹{r.price12.toLocaleString("en-IN")} for 12 hrs</span>}</p>
          {!!r.rating && <p className="flex shrink-0 items-center gap-1 font-medium text-ink"><span className="sr-only">Rating</span><Star size={14} aria-hidden className="fill-[#F5A800] text-[#F5A800]" />{Number(r.rating).toFixed(1).replace(/\.0$/, "")}</p>}
        </div>
      </Link>
      {unavailable && <span role="status" className="pointer-events-none absolute left-1/2 top-1/3 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white shadow-xl"><CalendarX2 size={15} />Not available for your dates</span>}
    </div>
  );
}
