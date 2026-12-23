"use client";
import {useEffect, useState} from "react";
import Link from "next/link";
import {Plus, Pencil, Trash2} from "lucide-react";
import {sb} from "@/lib/supabase";
import {villas as seed} from "@/lib/data";
import {Confirm, useToast, btn, btnLine, btnDanger, card, chk, h1} from "@/components/admin/ui";

export default function Villas() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [del, setDel] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);
  const [lerr, setLerr] = useState("");
  const t = useToast();

  const load = async () => {
    const r = await sb!.from("villas").select("*").order("created_at");
    if (r.error) { setLerr(r.error.message); setRows([]); return; }
    setLerr(""); setRows(r.data || []);
  };
  useEffect(() => { load(); }, []);

  const toggle = async (v: any) => {
    setRows((x) => (x || []).map((r) => (r.id === v.id ? {...r, active: !r.active} : r)));
    const r = await sb!.from("villas").update({active: !v.active}).eq("id", v.id);
    if (r.error) { t.fail(r.error.message); load(); } else t.ok(!v.active ? "Villa is now available for booking" : "Villa hidden from the website");
  };
  const remove = async () => {
    setBusy(true);
    const r = await sb!.from("villas").delete().eq("id", del.id);
    setBusy(false); setDel(null);
    r.error ? t.fail(r.error.message) : t.ok("Villa deleted");
    load();
  };
  const importSample = async () => {
    const {error} = await sb!.from("villas").insert(seed.map((v) => ({slug: v.slug, name: v.name, type: v.type, location: v.location, price: v.price, guests: v.guests, beds: v.beds, baths: v.baths, pool: v.pool, cover: v.img, gallery: v.gallery, video: v.video, description: v.desc, short_description: v.desc.slice(0, 160), amenities: v.amenities})));
    error ? t.fail(error.message) : t.ok("Sample villas imported");
    load();
  };
  const rupees = (n: any) => (Number(n) ? "₹" + Number(n).toLocaleString("en-IN") : "₹–");

  return (
    <>
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h1 className={h1}>Villas</h1>
        <Link href="/admin/villas/new" className={btn + " w-full justify-center sm:w-auto"}><Plus size={16} />Add villa</Link>
      </div>
      {lerr && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">Could not load villas: {lerr}</p>}
      {rows === null ? <p className="mt-6">Loading…</p> : !rows.length && !lerr ? (
        <div className={card + " mt-6 text-center"}>
          <p className="text-ink/60">No villas yet.</p>
          <button onClick={importSample} className={btnLine + " mt-3"}>Import sample villas</button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((r) => {
            const photos = (r.gallery?.length ? r.gallery.length : r.cover ? 1 : 0) as number;
            return (
              <div key={r.id} className={card + " flex flex-col gap-5 !p-6 sm:flex-row"}>
                {r.cover ? <img src={r.cover} alt="" className="h-56 w-full shrink-0 rounded-2xl object-cover sm:h-48 sm:w-40" /> : <div className="grid h-56 w-full shrink-0 sm:h-48 sm:w-40 place-items-center rounded-2xl bg-ivory text-xs text-ink/50">No photo</div>}
                <div className="flex min-w-0 flex-col">
                  <h3 className="truncate font-serif text-[28px] leading-tight text-ink">{r.name}</h3>
                  <p className="truncate text-sm text-ink/60">{r.location}</p>
                  <p className="mt-2 text-sm">{r.beds || "–"} BHK · {photos} photos · {rupees(r.price)}{r.weekend_price ? ` / ${rupees(r.weekend_price)}` : ""}</p>
                  <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" className={chk} checked={!!r.active} onChange={() => toggle(r)} />{r.active ? "Available" : "Hidden"}</label>
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <Link href={`/admin/villas/${r.id}`} className={btnLine + " !px-5 !py-2"}><Pencil size={14} />Edit</Link>
                    <Link href={`/admin/rooms/new?villa=${r.slug}`} className={btnLine + " !px-5 !py-2"}><Plus size={14} />Room</Link>
                    <button onClick={() => setDel(r)} className={btnDanger + " !px-5 !py-2"}><Trash2 size={14} />Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {del && <Confirm title={`Delete “${del.name}”?`} text="This villa and its photo list will be removed from the website and cannot be recovered. Existing enquiries are kept." busy={busy} onYes={remove} onNo={() => setDel(null)} />}
      {t.node}
    </>
  );
}
