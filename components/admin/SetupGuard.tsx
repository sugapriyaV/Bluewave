"use client";
import {useCallback, useEffect, useState} from "react";
import {sb, projectRef} from "@/lib/supabase";
import {btn, btnLine, card, h1, useToast} from "./ui";

/* Columns the website needs. If Supabase says a table or column is missing we show one clear setup screen
   instead of a different red error on every page. */
const CHECKS: [string, string][] = [
  ["villas", "id,slug,name,type,location,price,weekend_price,guests,beds,baths,pool,cover,gallery,video,short_description,description,amenities,map_url,rating,active,created_at"],
  ["rooms", "id,villa_slug,slug,name,price,weekend_price,price_12h,guests,beds,baths,ac,cover,gallery,short_description,description,amenities,rating,active"],
  ["enquiries", "id,villa,villa_slug,room_slug,room_name,stay_hours,guest_name,phone,check_in,check_out,guests,nights,amount,group_type,kids,is_booking,status,created_at"],
  ["hero_banners", "id,title,subtitle,image,sort,active"],
  ["stories", "id,title,thumbnail,video,sort,active"],
  ["story_videos", "id,title,thumbnail,video,sort,active"],
  ["subscribers", "id,email,created_at"],
  ["settings", "key,value"],
  ["visits", "id,path,created_at"],
];
const missing = (e: any) => e && (/^(PGRST20\d|42703|42P01)$/.test(e.code || "") || /schema cache|does not exist|could not find/i.test(e.message || ""));

export default function SetupGuard({children}: {children: React.ReactNode}) {
  const [problems, setProblems] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const t = useToast();

  const run = useCallback(async () => {
    setBusy(true);
    const bad: string[] = [];
    await Promise.all(CHECKS.map(async ([tbl, cols]) => {
      const r = await sb!.from(tbl).select(cols).limit(1);
      if (missing(r.error)) bad.push(`${tbl}: ${r.error!.message}`);
    }));
    const rp = await sb!.rpc("booked_ranges", {p_slug: null});
    if (missing(rp.error)) bad.push(`booked_ranges: ${rp.error!.message}`);
    const st = await sb!.storage.from("media").list("", {limit: 1});
    if (st.error) bad.push(`Storage bucket “media”: ${st.error.message}`);
    setProblems(bad);
    setBusy(false);
  }, []);
  useEffect(() => { run(); }, [run]);

  const copy = async () => {
    try {
      const sql = await (await fetch("/setup.sql", {cache: "no-store"})).text();
      await navigator.clipboard.writeText(sql);
      t.ok("Setup SQL copied. Paste it in the Supabase SQL Editor and press Run.");
    } catch {
      t.fail("Could not copy. Open /setup.sql in a new tab and copy it manually.");
    }
  };

  if (problems === null) return <p>Checking database…</p>;
  if (!problems.length) return <>{children}</>;
  return (
    <div className="max-w-3xl">
      <h1 className={h1}>One-time setup needed</h1>
      <p className="mt-3 text-ink/70">Your Supabase database does not have the tables and upload permissions this website needs yet. It takes about a minute and only has to be done once.</p>
      <ol className={card + " mt-6 list-decimal space-y-3 pl-10 text-sm leading-relaxed"}>
        <li>Click <b>Copy setup SQL</b> below.</li>
        <li>Open the <a className="underline" target="_blank" rel="noopener" href={`https://supabase.com/dashboard/project/${projectRef}/sql/new`}>Supabase SQL Editor</a>, paste it, and press <b>Run</b>. It also adds 6 starter villas with online photos.</li>
        <li>Come back here and click <b>Check again</b>.</li>
      </ol>
      <div className="mt-5 flex flex-wrap gap-3">
        <button className={btn} onClick={copy}>Copy setup SQL</button>
        <button className={btnLine} disabled={busy} onClick={run}>{busy ? "Checking…" : "Check again"}</button>
      </div>
      <details className="mt-6 text-sm text-ink/70"><summary className="cursor-pointer">What was found</summary>
        <ul className="mt-2 list-disc space-y-1 pl-6">{problems.map((p) => <li key={p}>{p}</li>)}</ul></details>
      {t.node}
    </div>
  );
}
