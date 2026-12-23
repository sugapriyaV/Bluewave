"use client";
import {useEffect, useState} from "react";
import Link from "next/link";
import {Eye, Inbox, Sparkles, CheckCircle2} from "lucide-react";
import {sb} from "@/lib/supabase";
import {fetchAll} from "@/lib/fetchAll";
import {card, h1, h2, Badge} from "@/components/admin/ui";
import {LineChart, lastDays, countByDay} from "@/components/admin/charts";

export default function Dashboard() {
  const [d, setD] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const count = async (t: string, f?: (q: any) => any) => {
          let q = sb!.from(t).select("*", {count: "exact", head: true});
          if (f) q = f(q);
          const r = await q;
          return r.error ? 0 : r.count || 0;
        };
        const days = lastDays(14);
        const since = new Date(Date.now() - 14 * 864e5).toISOString();
        const [visits, enq, fresh, booked] = await Promise.all([
          count("visits"), count("enquiries"), count("enquiries", (q) => q.eq("status", "new")), count("enquiries", (q) => q.eq("status", "confirmed")),
        ]);
        const [vRows, eRows] = await Promise.all([fetchAll("visits", "created_at", since).catch(() => []), fetchAll("enquiries", "created_at", since).catch(() => [])]);
        const recent = (await sb!.from("enquiries").select("*").order("created_at", {ascending: false}).limit(5)).data || [];
        setD({visits, enq, fresh, booked, recent, labels: days.map((x) => x.label), v: countByDay(vRows, days.map((x) => x.key)), e: countByDay(eRows, days.map((x) => x.key))});
      } catch (x: any) {
        setErr(x.message || "Could not load");
      }
    })();
  }, []);

  if (err) return <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">Could not load dashboard: {err}. Run supabase/setup.sql in Supabase.</p>;
  if (!d) return <p>Loading…</p>;

  const S = [["Total visits", d.visits, Eye], ["Total enquiries", d.enq, Inbox], ["New (unread)", d.fresh, Sparkles], ["Booked", d.booked, CheckCircle2]] as const;
  return (
    <>
      <h1 className={h1}>Dashboard</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {S.map(([k, v, I]) => (
          <div key={k} className={card + " !p-7"}>
            <I className="text-goldd" size={22} strokeWidth={1.6} />
            <p className="mt-3 font-serif text-5xl leading-none text-ink">{Number(v).toLocaleString("en-IN")}</p>
            <p className="mt-1 text-sm text-ink/70">{k}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className={card + " !p-7"}>
          <h2 className={h2 + " mb-3"}>Last 14 days</h2>
          <LineChart labels={d.labels} series={[{name: "Visits", color: "#1570EF", values: d.v}, {name: "Enquiries", color: "#1DE5E2", values: d.e}]} />
        </div>
        <div className={card + " !p-7"}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className={h2}>Recent enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm underline">View all</Link>
          </div>
          {!d.recent.length ? <p className="text-sm text-ink/60">No enquiries yet.</p> : (
            <ul className="divide-y divide-sand">
              {d.recent.map((r: any) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0"><b className="block truncate">{r.guest_name || "-"}</b><span className="block truncate text-xs text-ink/55">{r.villa} · {r.phone || ""}</span></div>
                  <Badge on={r.status === "new"} yes="New" no={r.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
