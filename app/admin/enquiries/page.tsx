"use client";
import {useEffect, useMemo, useState} from "react";
import {Search, Trash2, Download, CalendarX2, CalendarCheck} from "lucide-react";
import {sb} from "@/lib/supabase";
import {downloadCsv} from "@/lib/csv";
import {fetchBooked, isTaken} from "@/lib/booking";
import {Confirm, useToast, inp, card, h1, h2, btn} from "@/components/admin/ui";
import WhatsAppIcon from "@/components/WhatsAppIcon";

const ST = ["new", "contacted", "confirmed", "closed"];
const lab = "mb-2 block text-xs font-semibold uppercase tracking-wide";

export default function Enquiries() {
  const [r, setR] = useState<any[] | null>(null);
  const [sub, setSub] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [villa, setVilla] = useState("");
  const [st, setSt] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [del, setDel] = useState<{t: string; row: any} | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const t = useToast();

  const load = async () => {
    const a = await sb!.from("enquiries").select("*").order("created_at", {ascending: false});
    if (a.error) setErr(a.error.message);
    setR(a.data || []);
    setSub((await sb!.from("subscribers").select("*").order("created_at", {ascending: false})).data || []);
  };
  useEffect(() => { load(); }, []);

  const villas = useMemo(() => Array.from(new Set((r || []).map((x) => x.villa).filter(Boolean))), [r]);
  const list = useMemo(() => (r || []).filter((x) => {
    const day = String(x.created_at).slice(0, 10);
    return (!st || x.status === st) && (!villa || x.villa === villa) && (!from || day >= from) && (!to || day <= to) &&
      (!q || `${x.guest_name} ${x.phone} ${x.villa}`.toLowerCase().includes(q.toLowerCase()));
  }), [r, st, villa, from, to, q]);

  const remove = async () => {
    if (!del) return;
    setBusy(true);
    const e = await sb!.from(del.t).delete().eq("id", del.row.id);
    setBusy(false); setDel(null);
    e.error ? t.fail(e.error.message) : t.ok("Deleted");
    load();
  };
  /* After you confirm a stay on WhatsApp, "Block dates" stops anyone else booking those dates on the website. */
  const block = async (x: any, on: boolean) => {
    if (on) {
      if (!x.villa_slug || !x.check_in || !x.check_out) { t.fail("This enquiry has no villa or dates, so it cannot block the calendar."); return; }
      const taken = isTaken(await fetchBooked(x.villa_slug), x.check_in, x.check_out, x.villa_slug, x.room_slug || undefined);
      if (taken) { t.fail("These dates are already blocked by another booking."); return; }
    }
    const u = await sb!.from("enquiries").update(on ? {is_booking: true, status: "confirmed"} : {is_booking: false, status: "contacted"}).eq("id", x.id);
    u.error ? t.fail(u.error.message) : t.ok(on ? "Dates blocked on the website" : "Dates are open again");
    load();
  };
  const exportCsv = () => downloadCsv("enquiries.csv", ["Received", "Villa", "Guest", "Mobile", "Check-in", "Check-out", "Guests", "Nights", "Amount", "Room", "Stay hrs", "Group", "Kids", "Status"], list.map((x) => [x.created_at, x.villa, x.guest_name, x.phone, x.check_in, x.check_out, x.guests, x.nights, x.amount, x.room_name || "", x.stay_hours || "", x.group_type, x.kids == null ? "" : x.kids ? "yes" : "no", x.status]));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>Enquiries</h1>
        <button disabled={!list.length} onClick={exportCsv} className={btn + " !px-7"}><Download size={16} />Export CSV ({list.length})</button>
      </div>
      {err && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{err}. Run supabase/setup.sql in Supabase.</p>}

      <div className={card + " mt-8 grid gap-4 !p-6 md:grid-cols-[2fr_1fr_1fr_auto_auto]"}>
        <div><label className={lab}>Search</label><div className="relative"><Search size={16} className="absolute left-4 top-3.5 text-ink/45" /><input className={inp + " !pl-11"} placeholder="Name or phone" value={q} onChange={(e) => setQ(e.target.value)} /></div></div>
        <div><label className={lab}>Villa</label><select className={inp} value={villa} onChange={(e) => setVilla(e.target.value)}><option value="">All</option>{villas.map((v) => <option key={v}>{v}</option>)}</select></div>
        <div><label className={lab}>Status</label><select className={inp + " capitalize"} value={st} onChange={(e) => setSt(e.target.value)}><option value="">All</option>{ST.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div><label className={lab}>From</label><input type="date" className={inp} max={to || undefined} value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div><label className={lab}>To</label><input type="date" className={inp} min={from || undefined} value={to} onChange={(e) => setTo(e.target.value)} /></div>
      </div>

      <div className={card + " mt-5 overflow-x-auto !p-0"}>
        {r && !list.length ? <p className="p-8 text-center text-ink/70">No enquiries match.</p> : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sand text-xs uppercase tracking-wide text-ink/60">
              <tr>{["Received", "Villa", "Guest", "Mobile", "Dates", "Guests", "Booking", "Status", ""].map((h) => <th key={h} className="p-4 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id} className="border-t border-sand">
                  <td className="whitespace-nowrap p-4">{new Date(x.created_at).toLocaleDateString("en-IN")}</td>
                  <td>{x.villa}</td><td>{x.guest_name || "-"}</td><td>{x.phone || "-"}</td>
                  <td className="whitespace-nowrap">{x.check_in || "-"} → {x.check_out || "-"}</td><td>{x.guests}</td>
                  <td className="whitespace-nowrap">{x.is_booking ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">DATES BLOCKED</span> : <span className="text-xs text-ink/50">Enquiry</span>}</td>
                  <td><select className={inp + " !w-auto !py-1.5 capitalize"} aria-label="Status" value={x.status} onChange={async (e) => { await sb!.from("enquiries").update({status: e.target.value}).eq("id", x.id); load(); }}>{ST.map((s) => <option key={s}>{s}</option>)}</select></td>
                  <td className="space-x-2 whitespace-nowrap pr-4 text-right">
                    {x.villa_slug && x.check_in && <button aria-label={x.is_booking ? "Open these dates again" : "Block these dates"} title={x.is_booking ? "Open these dates again" : "Block these dates on the website"} onClick={() => block(x, !x.is_booking)} className="inline-grid h-9 w-9 place-items-center rounded-full border border-sand hover:bg-ivory">{x.is_booking ? <CalendarCheck size={14} /> : <CalendarX2 size={14} />}</button>}
                    {x.phone && <a aria-label="Reply on WhatsApp" target="_blank" rel="noopener" href={`https://wa.me/91${x.phone}?text=${encodeURIComponent(`Hi ${x.guest_name || ""}, thank you for your enquiry about ${x.villa}.`)}`} className="inline-grid h-9 w-9 place-items-center rounded-full border border-sand text-[#25D366] hover:bg-ivory"><WhatsAppIcon size={16} /></a>}
                    <button aria-label="Delete enquiry" onClick={() => setDel({t: "enquiries", row: x})} className="inline-grid h-9 w-9 place-items-center rounded-full border border-sand text-red-700 hover:bg-red-50"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-12 flex items-center justify-between">
        <h2 className={h2}>Newsletter subscribers ({sub.length})</h2>
        {!!sub.length && <button className="text-sm underline" onClick={() => downloadCsv("subscribers.csv", ["Email", "Subscribed"], sub.map((s) => [s.email, s.created_at]))}>Export CSV</button>}
      </div>
      <div className={card + " mt-3"}>
        {!sub.length ? <p className="text-sm text-ink/60">No subscribers yet.</p> : (
          <ul className="divide-y divide-sand text-sm">
            {sub.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2.5"><span>{s.email} <span className="text-ink/50">· {new Date(s.created_at).toLocaleDateString("en-IN")}</span></span>
                <button aria-label="Remove subscriber" className="text-red-700" onClick={() => setDel({t: "subscribers", row: s})}><Trash2 size={14} /></button></li>
            ))}
          </ul>
        )}
      </div>
      {del && <Confirm title="Delete this entry?" text="This will permanently remove it. This cannot be undone." busy={busy} onYes={remove} onNo={() => setDel(null)} />}
      {t.node}
    </>
  );
}
