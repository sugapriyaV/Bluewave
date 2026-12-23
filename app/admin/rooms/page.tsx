"use client";
import {useEffect, useState} from "react";
import Link from "next/link";
import {Plus, Pencil, Trash2} from "lucide-react";
import {sb} from "@/lib/supabase";
import {Confirm, useToast, btn, btnLine, btnDanger, card, chk, h1} from "@/components/admin/ui";

export default function Rooms() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [villas, setVillas] = useState<Record<string, string>>({});
  const [del, setDel] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);
  const [lerr, setLerr] = useState("");
  const t = useToast();

  const load = async () => {
    const [r, v] = await Promise.all([sb!.from("rooms").select("*").order("created_at"), sb!.from("villas").select("slug,name")]);
    setVillas(Object.fromEntries((v.data || []).map((x: any) => [x.slug, x.name])));
    if (r.error) { setLerr(r.error.message); setRows([]); return; }
    setLerr(""); setRows(r.data || []);
  };
  useEffect(() => { load(); }, []);

  const toggle = async (r: any) => {
    setRows((x) => (x || []).map((y) => (y.id === r.id ? {...y, active: !y.active} : y)));
    const u = await sb!.from("rooms").update({active: !r.active}).eq("id", r.id);
    if (u.error) { t.fail(u.error.message); load(); } else t.ok(!r.active ? "Room is now available for booking" : "Room hidden from the website");
  };
  const remove = async () => {
    setBusy(true);
    const r = await sb!.from("rooms").delete().eq("id", del.id);
    setBusy(false); setDel(null);
    r.error ? t.fail(r.error.message) : t.ok("Room deleted");
    load();
  };
  const rupees = (n: any) => (Number(n) ? "₹" + Number(n).toLocaleString("en-IN") : "₹–");

  return (
    <>
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h1 className={h1}>Rooms</h1>
        <Link href="/admin/rooms/new" className={btn + " w-full justify-center sm:w-auto"}><Plus size={16} />Add room</Link>
      </div>
      <p className="mt-2 text-sm text-ink/60">Every room belongs to a villa and can be booked on its own. Booking the whole villa blocks all its rooms, and booking one room blocks the whole villa for those dates.</p>
      {lerr && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">Could not load rooms: {lerr}. Run supabase/setup.sql in Supabase.</p>}
      {rows === null ? <p className="mt-6">Loading…</p> : !rows.length && !lerr ? (
        <div className={card + " mt-6 text-center"}><p className="text-ink/60">No rooms yet.</p><Link href="/admin/rooms/new" className={btnLine + " mt-3"}>Add the first room</Link></div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((r) => {
            const photos = (r.gallery?.length ? r.gallery.length : r.cover ? 1 : 0) as number;
            return (
              <div key={r.id} className={card + " flex flex-col gap-5 !p-6 sm:flex-row"}>
                {r.cover ? <img src={r.cover} alt="" className="h-56 w-full shrink-0 rounded-2xl object-cover sm:h-48 sm:w-40" /> : <div className="grid h-56 w-full shrink-0 sm:h-48 sm:w-40 place-items-center rounded-2xl bg-ivory text-xs text-ink/50">No photo</div>}
                <div className="flex min-w-0 flex-col">
                  <h3 className="truncate font-serif text-[28px] leading-tight text-ink">{r.name}</h3>
                  <p className="truncate text-sm text-ink/60">in {villas[r.villa_slug] || r.villa_slug}</p>
                  <p className="mt-2 text-sm">{r.ac ? "AC" : "Non-AC"} · {photos} photos · {rupees(r.price)}{r.weekend_price ? ` / ${rupees(r.weekend_price)}` : ""}{r.price_12h ? ` · 12 hrs ${rupees(r.price_12h)}` : ""}</p>
                  <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" className={chk} checked={!!r.active} onChange={() => toggle(r)} />{r.active ? "Available" : "Hidden"}</label>
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <Link href={`/admin/rooms/${r.id}`} className={btnLine + " !px-5 !py-2"}><Pencil size={14} />Edit</Link>
                    <button onClick={() => setDel(r)} className={btnDanger + " !px-5 !py-2"}><Trash2 size={14} />Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {del && <Confirm title={`Delete “${del.name}”?`} text="This room and its photo list will be removed from the website. Existing bookings are kept." busy={busy} onYes={remove} onNo={() => setDel(null)} />}
      {t.node}
    </>
  );
}
