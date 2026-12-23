"use client";
import {useEffect, useMemo, useRef, useState} from "react";
import {usePathname, useRouter} from "next/navigation";
import {BedDouble, ChevronLeft, ChevronRight, Compass, History, Home, MapPin, Minus, Plus, Search} from "lucide-react";
import {AnimatePresence, motion} from "framer-motion";
import {locations as defaultLocations} from "@/lib/data";

type Tab = "villa" | "explore" | "room";
type Open = "" | "where" | "when" | "who";
type Initial = {type?: string; location?: string; ci?: string; co?: string; guests?: string};

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const todayIso = () => { const t = new Date(); return iso(t.getFullYear(), t.getMonth(), t.getDate()); };
const short = (v: string) => new Date(v + "T00:00").toLocaleDateString("en-US", {month: "short", day: "numeric"});
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const RECENT = "bw_recent_searches";

function Month({y, m, ci, co, onPick, today}: {y: number; m: number; ci: string; co: string; onPick: (d: string) => void; today: string}) {
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({length: days}, (_, i) => i + 1)];
  return (
    <div className="w-full min-w-[260px]">
      <p className="mb-3 text-center text-sm font-semibold">{MONTHS[m]} {y}</p>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[11px] text-ink/50">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-sm">
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const v = iso(y, m, d);
          const past = v < today;
          const edge = v === ci || v === co;
          const mid = ci && co && v > ci && v < co;
          return (
            <button key={i} type="button" disabled={past} onClick={() => onPick(v)} aria-label={v}
              className={`mx-auto grid h-9 w-9 place-items-center rounded-full transition ${past ? "text-ink/25" : edge ? "bg-gold font-semibold text-white" : mid ? "rounded-none bg-sand/60 text-ink" : "hover:bg-sand/60"}`}>{d}</button>
          );
        })}
      </div>
    </div>
  );
}

function RangeCalendar({ci, co, onChange}: {ci: string; co: string; onChange: (a: string, b: string) => void}) {
  const t = new Date();
  const [cur, setCur] = useState({y: t.getFullYear(), m: t.getMonth()});
  const today = todayIso();
  const next = cur.m === 11 ? {y: cur.y + 1, m: 0} : {y: cur.y, m: cur.m + 1};
  const go = (n: number) => setCur((c) => { const x = c.m + n; return {y: c.y + Math.floor(x / 12), m: ((x % 12) + 12) % 12}; });
  const atStart = cur.y === t.getFullYear() && cur.m === t.getMonth();
  const pick = (v: string) => { if (!ci || co || v <= ci) onChange(v, ""); else onChange(ci, v); };
  const nav = "grid h-8 w-8 place-items-center rounded-full transition hover:bg-sand/60 disabled:opacity-25";
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={atStart} onClick={() => go(-1)} className={nav}><ChevronLeft size={18} /></button>
        <button type="button" aria-label="Next month" onClick={() => go(1)} className={nav}><ChevronRight size={18} /></button>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Month {...cur} ci={ci} co={co} onPick={pick} today={today} />
        <div className="hidden md:block"><Month {...next} ci={ci} co={co} onPick={pick} today={today} /></div>
      </div>
      <p className="mt-3 text-center text-xs text-ink/50">{!ci ? "Pick your check-in date" : !co ? "Now pick your check-out date" : "Dates selected"}</p>
    </div>
  );
}

function Step({label, sub, v, set, min}: {label: string; sub: string; v: number; set: (n: number) => void; min: number}) {
  const b = "grid h-8 w-8 place-items-center rounded-full border border-black/25 transition hover:border-gold hover:text-gold disabled:opacity-30";
  return (
    <div className="flex items-center justify-between py-3">
      <div><p className="text-sm font-semibold">{label}</p><p className="text-xs text-ink/50">{sub}</p></div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Fewer ${label}`} disabled={v <= min} onClick={() => set(v - 1)} className={b}><Minus size={14} /></button>
        <span className="w-5 text-center text-sm font-semibold">{v}</span>
        <button type="button" aria-label={`More ${label}`} onClick={() => set(v + 1)} className={b}><Plus size={14} /></button>
      </div>
    </div>
  );
}

export default function SearchBar({locations = defaultLocations, names = [], initial = {}, className = ""}: {locations?: string[]; names?: string[]; initial?: Initial; className?: string}) {
  const r = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname() || "";
  const [tab, setTab] = useState<Tab>(initial.type === "room" ? "room" : initial.type === "villa" ? "villa" : path.startsWith("/rooms") ? "room" : path.startsWith("/villas") ? "villa" : "explore");
  const [open, setOpen] = useState<Open>("");
  const [q, setQ] = useState(initial.location || "");
  const [ci, setCi] = useState(initial.ci || "");
  const [co, setCo] = useState(initial.co || "");
  const [adults, setAdults] = useState(Math.max(1, Number(initial.guests) || 1));
  const [kids, setKids] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem(RECENT) || "[]")); } catch {} }, []);
  useEffect(() => {
    const away = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(""); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(""); };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, []);

  const total = adults + kids;
  const who = `${total} Guest${total > 1 ? "s" : ""}${tab === "room" ? `, ${rooms} Room${rooms > 1 ? "s" : ""}` : ""}`;
  const when = ci && co ? `${short(ci)} - ${short(co)}` : ci ? `${short(ci)} - ?` : "Add dates";
  const needle = q.trim().toLowerCase();
  const locHits = useMemo(() => locations.filter((l) => !needle || l.toLowerCase().includes(needle)), [locations, needle]);
  const nameHits = useMemo(() => (needle ? names.filter((n) => n.toLowerCase().includes(needle)).slice(0, 4) : []), [names, needle]);

  const go = () => {
    const p = new URLSearchParams();
    if (tab !== "explore") p.set("type", tab);
    if (q.trim()) p.set("location", q.trim());
    if (ci && co) { p.set("in", ci); p.set("out", co); }
    p.set("guests", String(total));
    if (q.trim()) { try { const n = [q.trim(), ...recent.filter((x) => x !== q.trim())].slice(0, 4); localStorage.setItem(RECENT, JSON.stringify(n)); setRecent(n); } catch {} }
    setOpen("");
    r.push(`/villas?${p}`);
  };

  const pickTab = (k: Tab) => {
    setTab(k); setOpen("");
    if (k === "villa") r.push("/villas");
    else if (k === "room") r.push("/rooms");
    else { const el = document.getElementById("stories"); if (el) el.scrollIntoView({behavior: "smooth"}); else r.push("/#stories"); }
  };

  const tabs: [Tab, string, any][] = [["villa", "Villas", Home], ["explore", "Explore", Compass], ["room", "Rooms", BedDouble]];
  const seg = "flex min-w-0 flex-1 cursor-pointer flex-col justify-center rounded-2xl px-5 py-3 text-left transition hover:bg-mist md:rounded-full";
  const pop = "absolute z-30 mt-3 rounded-2xl bg-white p-4 text-ink shadow-2xl ring-1 ring-black/5";
  const row = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-mist";

  return (
    <div ref={box} id="search" className={`relative mx-auto w-full max-w-5xl scroll-mt-32 ${className}`}>
      <div className="mb-3 flex justify-center gap-2 md:gap-3" role="tablist" aria-label="What are you looking for">
        {tabs.map(([k, l, Icon]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => pickTab(k)}
            className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-semibold shadow-md transition ${tab === k ? "bg-white text-ink" : "bg-white/80 text-ink/70 hover:bg-white"}`}>
            <span className={`grid h-8 w-8 place-items-center rounded-full transition ${tab === k ? "bg-gold text-white" : "bg-mist text-ink/70"}`}><Icon size={16} /></span>{l}
          </button>
        ))}
      </div>

      <div className="relative flex flex-col gap-1 rounded-3xl bg-white p-2 text-ink shadow-2xl ring-1 ring-black/5 md:flex-row md:items-stretch md:rounded-full">
        <div className={seg + " md:flex-[1.5]"} onClick={() => setOpen("where")}>
          <label htmlFor="sb-where" className="text-xs font-bold">Where</label>
          <input id="sb-where" value={q} autoComplete="off" maxLength={60} onFocus={() => setOpen("where")} onChange={(e) => { setQ(e.target.value); setOpen("where"); }} onKeyDown={(e) => e.key === "Enter" && go()}
            placeholder="Type a location, villa, place or keyword" className="mt-0.5 w-full truncate bg-transparent text-sm text-ink/80 outline-none placeholder:text-ink/65" />
        </div>
        <span className="hidden w-px self-center bg-black/10 md:block md:h-8" />
        <button type="button" className={seg} onClick={() => setOpen(open === "when" ? "" : "when")} aria-haspopup="dialog" aria-expanded={open === "when"}>
          <span className="text-xs font-bold">When</span><span className={`mt-0.5 truncate text-sm ${ci ? "text-ink/80" : "text-ink/65"}`}>{when}</span>
        </button>
        <span className="hidden w-px self-center bg-black/10 md:block md:h-8" />
        <button type="button" className={seg} onClick={() => setOpen(open === "who" ? "" : "who")} aria-haspopup="dialog" aria-expanded={open === "who"}>
          <span className="text-xs font-bold">Who</span><span className="mt-0.5 truncate text-sm text-ink/80">{who}</span>
        </button>
        <button type="button" onClick={go} className="flex min-h-[3rem] items-center justify-center gap-2.5 rounded-full bg-gold px-8 text-base font-semibold text-white shadow-md transition hover:bg-goldd focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:self-stretch md:px-10"><Search size={21} strokeWidth={2.3} aria-hidden />Search</button>
      </div>

      <AnimatePresence>
        {open === "where" && (
          <motion.div key="where" initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}} transition={{duration: .15}} className={`${pop} left-0 right-0 max-h-80 overflow-y-auto md:right-auto md:w-[380px]`}>
            <button type="button" className={row} onClick={() => { setQ(""); setOpen("when"); }}><span className="grid h-9 w-9 place-items-center rounded-full bg-mist"><Compass size={16} /></span><span><b className="block text-sm">All stays on ECR</b><span className="text-xs text-ink/50">Villas and rooms near the beach</span></span></button>
            {nameHits.length > 0 && <><p className="px-3 pb-1 pt-3 text-xs font-semibold text-ink/50">Villas</p>{nameHits.map((n) => <button key={n} type="button" className={row} onClick={() => { setQ(n); setOpen("when"); }}><span className="grid h-9 w-9 place-items-center rounded-full bg-mist"><Home size={16} /></span><span><b className="block text-sm">{n}</b><span className="text-xs text-ink/50">Villa</span></span></button>)}</>}
            {locHits.length > 0 && <><p className="px-3 pb-1 pt-3 text-xs font-semibold text-ink/50">Locations</p>{locHits.map((l) => <button key={l} type="button" className={row} onClick={() => { setQ(l); setOpen("when"); }}><span className="grid h-9 w-9 place-items-center rounded-full bg-mist"><MapPin size={16} /></span><span><b className="block text-sm">{l}</b><span className="text-xs text-ink/50">Location</span></span></button>)}</>}
            {recent.length > 0 && !needle && <><p className="px-3 pb-1 pt-3 text-xs font-semibold text-ink/50">Recent searches</p>{recent.map((l) => <button key={l} type="button" className={row} onClick={() => { setQ(l); setOpen("when"); }}><span className="grid h-9 w-9 place-items-center rounded-full bg-mist"><History size={16} /></span><b className="text-sm font-medium">{l}</b></button>)}</>}
            {needle && !locHits.length && !nameHits.length && <p className="px-3 py-3 text-sm text-ink/60">No match yet. Press Search to look for “{q.trim()}”.</p>}
          </motion.div>
        )}
        {open === "when" && (
          <motion.div key="when" initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}} transition={{duration: .15}} className={`${pop} left-0 right-0 md:mx-auto md:w-[680px]`}>
            <RangeCalendar ci={ci} co={co} onChange={(a, b) => { setCi(a); setCo(b); if (a && b) setTimeout(() => setOpen("who"), 250); }} />
          </motion.div>
        )}
        {open === "who" && (
          <motion.div key="who" initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} exit={{opacity: 0}} transition={{duration: .15}} className={`${pop} left-0 right-0 md:left-auto md:right-24 md:w-[330px]`}>
            <div className="divide-y divide-black/10">
              <Step label="Adults" sub="Age 13+" v={adults} set={setAdults} min={1} />
              <Step label="Children" sub="Age 12 and under" v={kids} set={setKids} min={0} />
              {tab === "room" && <Step label="Rooms" sub="Number of rooms" v={rooms} set={setRooms} min={1} />}
            </div>
            <p className="mt-2 text-xs text-ink/50">Children are included in the guest count so we can suggest a stay that fits everyone.</p>
            <div className="mt-3 flex items-center justify-between border-t border-black/10 pt-3"><b className="text-sm">Total: {who}</b><button type="button" onClick={() => setOpen("")} className="rounded-full bg-ink px-5 py-2 text-xs font-semibold text-white">Done</button></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
