"use client";
import {useEffect, useState} from "react";
import {CalendarX2} from "lucide-react";
import {motion} from "framer-motion";
import Portal from "./Portal";
import WhatsAppIcon from "./WhatsAppIcon";
import StayCalendar from "./StayCalendar";
import {sb} from "@/lib/supabase";
import {useSite} from "@/lib/site";
import {cleanName, cleanPhone, nameErr, phoneErr, intErr, today} from "@/lib/validate";
import {fetchBooked, isTaken, nightsBetween, nextDay, fmtDate, quote, rupees, MAX_NIGHTS, Range} from "@/lib/booking";

type Props = {name: string; slug: string; price: number; max: number; weekend?: number; location?: string; mapLink?: string; room?: {slug: string; name: string; price12?: number}; initialIn?: string; initialOut?: string};
const isoDate = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");

export default function Enquiry({name, slug, price, max, weekend, location, mapLink, room, initialIn, initialOut}: Props) {
  const site = useSite();
  const [nm, setNm] = useState(""); const [ph, setPh] = useState("");
  const [ci, setCi] = useState(isoDate(initialIn)); const [co, setCo] = useState(isoDate(initialOut));
  const [g, setG] = useState(2); const [tc, setTc] = useState<Record<string, boolean>>({});
  const [minDate, setMinDate] = useState("");
  const [booked, setBooked] = useState<Range[]>([]);
  const [stay, setStay] = useState<24 | 12>(24);
  const [taken, setTaken] = useState(false);

  useEffect(() => { setMinDate(today()); fetchBooked(slug).then(setBooked); }, [slug]);

  const half = !!room && stay === 12; // 12 hrs stay: one date, flat price
  const coX = half ? (ci ? nextDay(ci) : "") : co;
  const label = room ? `${name} – ${room.name}` : name;
  const nights = ci && coX && coX > ci ? nightsBetween(ci, coX) : 0;
  const clash = isTaken(booked, ci, coX, slug, room?.slug);
  const e = {
    name: nameErr(nm), phone: phoneErr(ph),
    ci: !ci ? "Select a check-in date." : ci < today() ? "Check-in cannot be in the past." : "",
    co: half ? "" : !co ? "Select a check-out date." : co <= ci ? "Check-out must be after check-in." : nights > MAX_NIGHTS ? `Maximum stay is ${MAX_NIGHTS} nights.` : "",
    g: intErr(g, 1, max, "Guests"),
  };
  const bad = Object.values(e).some(Boolean);
  const t = (k: string) => setTc((x) => ({...x, [k]: true}));

  /* Every enquiry goes to the owner on WhatsApp. The details are also saved in Admin > Enquiries. */
  const enquire = () => {
    setTc({name: true, phone: true, ci: true, co: true, g: true});
    if (bad) return;
    if (clash) { setTaken(true); return; }
    const est = half ? (room?.price12 || 0) : quote(ci, coX, price, weekend).total;
    const msg = [`Hi, I would like to book *${label}*.`, `Name: ${nm.trim()}`, `Mobile: ${ph}`, ...(room ? [`Stay: ${half ? "12 hrs" : "24 hrs"}`] : []), `Check-in: ${fmtDate(ci)}`, ...(half ? [] : [`Check-out: ${fmtDate(co)}`, `Nights: ${nights}`]), `Guests: ${g}`, ...(est ? [`Estimated total: ${rupees(est)}`] : []), "Please confirm availability."].join("\n");
    sb?.from("enquiries").insert({villa: label, villa_slug: slug, room_slug: room?.slug ?? null, room_name: room?.name ?? null, stay_hours: room ? stay : null, guest_name: nm.trim(), phone: ph, check_in: ci, check_out: coX, guests: g, nights, amount: est || null}).then(() => {});
    window.open(site.waLink(msg), "_blank", "noopener");
  };

  const I = (k: keyof typeof e) => `w-full rounded-lg border bg-ivory px-3 py-2 outline-none focus:border-gold ${tc[k] && e[k] ? "border-red-500" : "border-sand"}`;
  const Er = ({k}: {k: keyof typeof e}) => (tc[k] && e[k] ? <p role="alert" className="mt-1 text-xs text-red-700">{e[k]}</p> : null);

  return (
    <aside className="h-fit rounded-2xl bg-white p-6 shadow-xl lg:sticky lg:top-44">
      <p className="font-serif text-4xl">₹{price.toLocaleString("en-IN")}</p>
      <p className="text-sm text-ink/60">{room ? "per 24 hrs" : "per night"} · max {max} guests</p>
      {!!room?.price12 && <p className="text-sm text-ink/60">12 hrs stay: ₹{room.price12.toLocaleString("en-IN")}</p>}
      {!!weekend && weekend !== price && <p className="text-sm text-ink/60">Weekend / peak: ₹{weekend.toLocaleString("en-IN")} per night</p>}
      {!!room?.price12 && (
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-ivory p-1 text-sm font-semibold" role="radiogroup" aria-label="Stay length">
          {([24, 12] as const).map((h) => <button key={h} type="button" role="radio" aria-checked={stay === h} onClick={() => setStay(h)} className={`rounded-lg py-2 transition ${stay === h ? "bg-ink text-ivory" : "hover:bg-white"}`}>{h} hrs stay</button>)}
        </div>
      )}
      <div className="mt-4 space-y-3 text-sm">
        <div><input className={I("name")} placeholder="Your name (letters only)" aria-label="Your name" autoComplete="name" inputMode="text" maxLength={80} value={nm} onBlur={() => t("name")} onChange={(x) => setNm(cleanName(x.target.value))} /><Er k="name" /></div>
        <div><input className={I("phone")} placeholder="10-digit mobile number" aria-label="Mobile number" autoComplete="tel-national" inputMode="numeric" maxLength={10} value={ph} onBlur={() => t("phone")} onChange={(x) => setPh(cleanPhone(x.target.value))} /><Er k="phone" /></div>
        <StayCalendar key={half ? "one" : "two"} mode={half ? "single" : "range"} ci={ci} co={co} min={minDate || today()} errCi={tc.ci && !!e.ci} errCo={tc.co && !!e.co} clash={clash}
          onTouch={(k) => t(k)} onChange={(a, b) => { setCi(a); setCo(b); }} blocked={(d) => isTaken(booked, d, nextDay(d), slug, room?.slug)} />
        {tc.ci && e.ci && <p role="alert" className="text-xs text-red-700">{e.ci}</p>}
        {!half && tc.co && e.co && <p role="alert" className="text-xs text-red-700">{e.co}</p>}
        {clash && <p role="alert" className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700"><CalendarX2 size={16} />Not available for these dates. Please choose other dates.</p>}
        <div><label className="mb-1 block text-xs text-ink/60">Guests (max {max})</label><input type="number" inputMode="numeric" min={1} max={max} className={I("g")} value={g || ""} onBlur={() => t("g")} onChange={(x) => setG(Math.floor(Number(x.target.value.replace(/\D/g, ""))))} /><Er k="g" /></div>
      </div>
      <p className="mt-3 text-sm text-ink/70">{half ? "12 hrs stay" : `${nights || 1} night${(nights || 1) > 1 ? "s" : ""} selected`}</p>
      <button type="button" onClick={enquire} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1DA851] py-3 font-semibold text-white transition hover:bg-[#178a43]"><WhatsAppIcon size={18} />Enquire on WhatsApp</button>
      <p className="mt-2 text-center text-xs text-ink/60">No online payment. The owner confirms your dates on WhatsApp.</p>

      {taken && (
        <Portal>
          <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className="fixed inset-0 z-[60] grid place-items-center bg-ink/60 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true" aria-label="Not available">
            <motion.div initial={{scale: 0.92, y: 20}} animate={{scale: 1, y: 0}} className="w-full max-w-sm rounded-3xl bg-ivory p-7 text-center shadow-2xl">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600"><CalendarX2 size={26} /></span>
              <h2 className="mt-4 font-serif text-3xl">{room ? "Room not available" : "Villa not available"}</h2>
              <p className="mt-2 text-sm text-ink/70"><b>{label}</b> is already booked for {ci && coX ? (half ? <>{fmtDate(ci)}</> : <>{fmtDate(ci)} → {fmtDate(coX)}</>) : "these dates"}. Please choose different dates or another {room ? "room" : "villa"}.</p>
              <button type="button" onClick={() => setTaken(false)} className="mt-5 w-full rounded-xl bg-ink py-3 font-semibold text-ivory transition hover:bg-goldd">Choose other dates</button>
            </motion.div>
          </motion.div>
        </Portal>
      )}
    </aside>
  );
}
