"use client";
import {useEffect, useState} from "react";
import {fetchAll} from "@/lib/fetchAll";
import {card, h1, h2} from "@/components/admin/ui";
import {LineChart, Bars, lastDays, countByDay} from "@/components/admin/charts";

const RANGES = [7, 30, 90];
const ST = ["new", "contacted", "confirmed", "closed"];

export default function Reports() {
  const [range, setRange] = useState(30);
  const [visits, setVisits] = useState<any[] | null>(null);
  const [enq, setEnq] = useState<any[] | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    setVisits(null); setEnq(null);
    const since = new Date(Date.now() - 366 * 864e5).toISOString();
    Promise.all([fetchAll("visits", "created_at", since), fetchAll("enquiries", "*", since)])
      .then(([v, e]) => { setVisits(v); setEnq(e); })
      .catch((x) => { setErr(x.message || "Could not load"); setVisits([]); setEnq([]); });
  }, []);

  if (!visits || !enq) return <p>Loading…</p>;
  const days = lastDays(range);
  const keys = days.map((d) => d.key);
  const inRange = enq.filter((e) => new Date(e.created_at).getTime() >= Date.now() - range * 864e5);
  const tally = (f: (x: any) => string) => { const m: Record<string, number> = {}; inRange.forEach((x) => { const k = f(x) || "Unknown"; m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const byVilla = tally((x) => x.villa);
  const byStatus = ST.map((s) => [s[0].toUpperCase() + s.slice(1), inRange.filter((x) => x.status === s).length] as [string, number]);
  const months = Array.from({length: 6}, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i)); return {key: d.toLocaleDateString("en-CA").slice(0, 7), label: d.toLocaleDateString("en-IN", {month: "short", year: "2-digit"})}; });
  const perMonth = months.map((m) => enq.filter((e) => new Date(e.created_at).toLocaleDateString("en-CA").slice(0, 7) === m.key).length);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>Reports</h1>
        <div className="flex rounded-full bg-sand/60 p-1.5" role="tablist" aria-label="Date range">
          {RANGES.map((r) => <button key={r} role="tab" aria-selected={range === r} onClick={() => setRange(r)} className={`rounded-full px-5 py-2 text-sm transition ${range === r ? "bg-ink font-semibold text-white" : "text-ink"}`}>{r} days</button>)}
        </div>
      </div>
      {err && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{err}. Run supabase/setup.sql in Supabase.</p>}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className={card + " !p-7"}><h2 className={h2 + " mb-3"}>Visits trend</h2><LineChart labels={days.map((d) => d.label)} series={[{name: "Visits", color: "#014047", values: countByDay(visits, keys)}]} /></div>
        <div className={card + " !p-7"}><h2 className={h2 + " mb-3"}>Enquiries per day</h2><LineChart legend={false} labels={days.map((d) => d.label)} series={[{name: "Enquiries", color: "#1DE5E2", values: countByDay(enq, keys)}]} /></div>
        <div className={card + " !p-7"}><h2 className={h2 + " mb-3"}>Enquiries per month</h2><LineChart legend={false} labels={months.map((m) => m.label)} series={[{name: "Enquiries", color: "#1DE5E2", values: perMonth}]} /></div>
        <div className={card + " !p-7"}>
          <h2 className={h2 + " mb-4"}>Enquiries per villa</h2>
          {byVilla.length ? <Bars rows={byVilla as [string, number][]} /> : <p className="text-sm text-ink/60">No data yet.</p>}
          <h2 className={h2 + " mb-4 mt-8"}>By status</h2>
          <Bars rows={byStatus} />
        </div>
      </div>
    </>
  );
}
