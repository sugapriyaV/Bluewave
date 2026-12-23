"use client";
import {useState} from "react";
import {ChevronLeft, ChevronRight, CalendarDays} from "lucide-react";
import {nextDay, fmtDate, MAX_NIGHTS} from "@/lib/booking";

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

type Props = {
  mode: "range" | "single"; ci: string; co: string; min: string;
  onChange: (ci: string, co: string) => void;
  blocked: (night: string) => boolean; // true when that night is already booked
  errCi?: boolean; errCo?: boolean; clash?: boolean; onTouch?: (k: "ci" | "co") => void;
};

/* Calendar for the booking box. Booked nights are shown in a red shade and cannot be picked; the day a booked stay
   begins can still be chosen as a check-out day (shown half shaded). */
export default function StayCalendar({mode, ci, co, min, onChange, blocked, errCi, errCo, clash, onTouch}: Props) {
  const start = ci || min;
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<"in" | "out">("in");
  const [view, setView] = useState(() => ({y: Number(start.slice(0, 4)), m: Number(start.slice(5, 7)) - 1}));

  const range = mode === "range";
  // First booked night on or after the chosen check-in: the guest cannot stay past this day.
  let limit = "";
  if (range && ci && pick === "out") { let d = ci; for (let i = 0; i <= MAX_NIGHTS && !limit; i++, d = nextDay(d)) if (blocked(d)) limit = d; }
  const maxOut = ci ? (() => { let d = ci; for (let i = 0; i < MAX_NIGHTS; i++) d = nextDay(d); return d; })() : "";

  const openFor = (p: "in" | "out") => { setPick(p); setOpen(true); onTouch?.(p === "in" ? "ci" : "co"); };
  const choose = (d: string) => {
    if (range && pick === "out" && ci && d > ci) { onChange(ci, d); setOpen(false); onTouch?.("co"); return; }
    onChange(d, ""); onTouch?.("ci");
    if (range) setPick("out"); else setOpen(false);
  };

  const first = new Date(Date.UTC(view.y, view.m, 1)).getUTCDay();
  const days = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({length: days}, (_, i) => iso(view.y, view.m, i + 1))];
  const minY = Number(min.slice(0, 4)), minM = Number(min.slice(5, 7)) - 1;
  const atMin = view.y < minY || (view.y === minY && view.m <= minM);
  const go = (n: number) => setView((v) => { const d = new Date(Date.UTC(v.y, v.m + n, 1)); return {y: d.getUTCFullYear(), m: d.getUTCMonth()}; });

  const field = (label: string, value: string, err: boolean | undefined, p: "in" | "out") => (
    <button type="button" aria-label={label} onClick={() => openFor(p)} className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-ivory px-3 py-2 text-left text-sm outline-none focus:border-gold ${err || clash ? "border-red-500" : open && pick === p ? "border-goldd ring-2 ring-gold/30" : "border-sand"}`}>
      <span className={value ? "" : "text-ink/50"}>{value ? fmtDate(value) : label}</span><CalendarDays size={16} className="shrink-0 text-ink/60" />
    </button>
  );

  return (
    <div>
      <div className={range ? "grid grid-cols-2 gap-2" : ""}>
        <div>{field(range ? "Check in" : "Date", ci, errCi, "in")}</div>
        {range && <div>{field("Check out", co, errCo, "out")}</div>}
      </div>
      {open && (
        <div className="mt-2 rounded-xl border border-sand bg-white p-3 shadow-lg" role="dialog" aria-label="Choose dates">
          <p className="mb-2 text-center text-xs font-semibold text-goldd">{range ? (pick === "in" ? "Choose your check-in date" : "Now choose your check-out date") : "Choose your date"}</p>
          <div className="mb-2 flex items-center justify-between">
            <button type="button" aria-label="Previous month" disabled={atMin} onClick={() => go(-1)} className="rounded-full p-1 hover:bg-ivory disabled:opacity-25"><ChevronLeft size={18} /></button>
            <b className="text-sm">{MONTHS[view.m]} {view.y}</b>
            <button type="button" aria-label="Next month" onClick={() => go(1)} className="rounded-full p-1 hover:bg-ivory"><ChevronRight size={18} /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {"SMTWTFS".split("").map((c, i) => <span key={i} className="py-1 text-ink/50">{c}</span>)}
            {cells.map((d, i) => {
              if (!d) return <span key={i} />;
              const n = Number(d.slice(8));
              const past = d < min;
              const booked = !past && blocked(d);
              const outMode = range && pick === "out" && !!ci;
              const checkoutOnly = outMode && booked && d === limit && d > ci;
              const beyond = outMode && !booked && ((limit && d > limit) || d > maxOut) && d > ci;
              const sel = d === ci || d === co;
              const inRange = range && ci && co && d > ci && d < co;
              const disabled = past || (booked && !checkoutOnly) || !!beyond;
              let cls = "relative grid h-9 place-items-center rounded-lg text-sm transition ";
              if (sel) cls += "bg-ink font-bold text-white";
              else if (checkoutOnly) cls += "cursor-pointer border border-red-200 font-semibold text-red-700 hover:ring-2 hover:ring-goldd";
              else if (booked) cls += "cursor-not-allowed bg-red-100 text-red-400 line-through decoration-red-300";
              else if (past || beyond) cls += "cursor-not-allowed text-ink/25";
              else if (inRange) cls += "bg-gold/30";
              else cls += "bg-ivory hover:bg-gold/40";
              return (
                <button key={i} type="button" disabled={disabled} onClick={() => choose(d)} aria-label={`${fmtDate(d)}${booked ? (checkoutOnly ? ", check-out only" : ", booked") : ""}`}
                  style={checkoutOnly && !sel ? {background: "linear-gradient(135deg,#FFFFFF 50%,#fee2e2 50%)"} : undefined} className={cls}>{n}</button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink/70">
            <span className="flex items-center gap-1"><i className="inline-block h-3 w-3 rounded bg-ivory ring-1 ring-sand" />Available</span>
            <span className="flex items-center gap-1"><i className="inline-block h-3 w-3 rounded bg-red-100 ring-1 ring-red-200" />Booked</span>
            <span className="flex items-center gap-1"><i className="inline-block h-3 w-3 rounded bg-ink" />Selected</span>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="mt-2 w-full text-center text-xs underline">Close</button>
        </div>
      )}
    </div>
  );
}
