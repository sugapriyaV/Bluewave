"use client";
import {useEffect, useState} from "react";
import Link from "next/link";
import {useParams, useRouter} from "next/navigation";
import {ArrowLeft, ArrowRight, Star, Trash2, UploadCloud} from "lucide-react";
import {sb} from "@/lib/supabase";
import {upload} from "@/lib/upload";
import {AMENITY_GROUPS, KNOWN} from "@/lib/amenities";
import {textErr, intErr} from "@/lib/validate";
import {Field, useToast, inp, inpErr, ta, taErr, chk, btn, btnLine, card, h1, h2} from "@/components/admin/ui";

const blank = {active: true, ac: true, villa_slug: "", name: "", slug: "", short_description: "", description: "", price: 0, weekend_price: 0, price_12h: 0, guests: 2, beds: 1, baths: 1, rating: 0, amenities: [] as string[], photos: [] as string[]};
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function RoomEditor() {
  const {id} = useParams<{id: string}>();
  const isNew = id === "new";
  const router = useRouter();
  const t = useToast();
  const [d, setD] = useState<any | null>(isNew ? {...blank} : null);
  const [villas, setVillas] = useState<{slug: string; name: string}[]>([]);
  const [er, setEr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [up, setUp] = useState("");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [loadErr, setLoadErr] = useState("");

  useEffect(() => {
    sb!.from("villas").select("slug,name").order("created_at").then(({data}) => {
      const v = (data || []) as {slug: string; name: string}[];
      setVillas(v);
      const want = new URLSearchParams(window.location.search).get("villa");
      if (isNew) setD((x: any) => (x && !x.villa_slug && v.length ? {...x, villa_slug: v.some((y) => y.slug === want) ? want : v[0].slug} : x));
    });
    if (isNew) return;
    sb!.from("rooms").select("*").eq("id", id).maybeSingle().then(({data, error}) => {
      if (error || !data) { setLoadErr(error?.message || "Room not found."); return; }
      let photos: string[] = data.gallery?.length ? [...data.gallery] : [];
      if (data.cover) photos = [data.cover, ...photos.filter((p) => p !== data.cover)];
      setD({...blank, ...data, short_description: data.short_description || "", description: data.description || "", price: Number(data.price) || 0, weekend_price: Number(data.weekend_price) || 0, price_12h: Number(data.price_12h) || 0, guests: Number(data.guests) || 1, beds: Number(data.beds) || 1, baths: Number(data.baths) || 1, rating: Number(data.rating) || 0, amenities: data.amenities || [], ac: data.ac !== false, active: data.active !== false, photos});
    });
  }, [id, isNew]);

  if (loadErr) return <div><p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{loadErr}</p><Link href="/admin/rooms" className={btnLine + " mt-4"}>Back to rooms</Link></div>;
  if (!d) return <p>Loading…</p>;

  const set = (k: string, v: any) => setD((x: any) => ({...x, [k]: v}));
  const villaSlug = d.villa_slug;
  const autoSlug = (name: string, vs: string) => slugify(`${vs}-${name}`);

  const validate = () => {
    const e: Record<string, string> = {};
    const a = (k: string, m: string) => { if (m) e[k] = m; };
    if (!d.villa_slug) e.villa_slug = "Choose the villa this room belongs to.";
    a("name", textErr(d.name, "Room name", 2, 80));
    if (!d.slug) e.slug = "Page address is required."; else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) e.slug = "Use lowercase letters, numbers and single hyphens only.";
    a("short_description", textErr(d.short_description, "Short description", 10, 200));
    if (d.description.length > 3000) e.description = "Long description must be 3000 characters or fewer.";
    a("price", intErr(Number(d.price), 1, 1000000, "24 hrs price"));
    if (Number(d.weekend_price)) a("weekend_price", intErr(Number(d.weekend_price), 1, 1000000, "Weekend price"));
    if (Number(d.price_12h)) a("price_12h", intErr(Number(d.price_12h), 1, 1000000, "12 hrs price"));
    a("guests", intErr(Number(d.guests), 1, 20, "Guests"));
    a("beds", intErr(Number(d.beds), 1, 20, "Beds"));
    a("baths", intErr(Number(d.baths), 1, 20, "Bathrooms"));
    if (!d.photos.length) e.photos = "Add at least one room photo. The first photo is the cover.";
    return e;
  };

  const save = async () => {
    const e = validate();
    setEr(e);
    if (Object.keys(e).length) { t.fail("Please fix the highlighted fields."); return; }
    setBusy(true);
    const row = {
      villa_slug: d.villa_slug, name: d.name.trim(), slug: d.slug, price: Number(d.price), weekend_price: Number(d.weekend_price) || null, price_12h: Number(d.price_12h) || null,
      guests: Number(d.guests), beds: Number(d.beds), baths: Number(d.baths), rating: Number(d.rating) || null, ac: !!d.ac, short_description: d.short_description.trim(), description: d.description.trim(),
      amenities: d.amenities, cover: d.photos[0], gallery: d.photos, active: !!d.active,
    };
    const r = isNew ? await sb!.from("rooms").insert(row) : await sb!.from("rooms").update(row).eq("id", id);
    setBusy(false);
    if (r.error) { t.fail(r.error.code === "23505" ? "This page address is already used by another room. Change it." : r.error.message); return; }
    t.ok(isNew ? "Room added" : "Room saved");
    setTimeout(() => router.push("/admin/rooms"), 700);
  };

  const addPhotos = async (files: File[]) => {
    const ok = files.filter((f) => /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= 5 * 1048576);
    if (ok.length < files.length) t.fail("Some files were skipped (JPG, PNG or WebP up to 5 MB only).");
    if (!ok.length) return;
    const urls: string[] = [];
    try { for (let i = 0; i < ok.length; i++) { setUp(`Uploading ${i + 1} of ${ok.length}…`); urls.push(await upload(ok[i], "rooms")); } }
    catch (x: any) { t.fail("Upload failed: " + (x.message || "unknown error")); }
    setUp("");
    setD((x: any) => ({...x, photos: [...x.photos, ...urls]}));
  };
  const move = (i: number, j: number) => setD((x: any) => { const p = [...x.photos]; [p[i], p[j]] = [p[j], p[i]]; return {...x, photos: p}; });
  const makeCover = (i: number) => setD((x: any) => { const p = [...x.photos]; const [c] = p.splice(i, 1); return {...x, photos: [c, ...p]}; });
  const removePhoto = (i: number) => setD((x: any) => ({...x, photos: x.photos.filter((_: string, k: number) => k !== i)}));
  const toggleAm = (a: string) => set("amenities", d.amenities.includes(a) ? d.amenities.filter((x: string) => x !== a) : [...d.amenities, a]);

  const num = (k: string, label: string, hint?: string, req = true) => (
    <Field label={label} required={req} error={er[k]} hint={hint}>
      <input type="number" inputMode="numeric" min={0} className={er[k] ? inpErr : inp} value={d[k] || ""} onChange={(x) => set(k, Math.max(0, Math.floor(Number(x.target.value))))} />
    </Field>
  );
  const extra = d.amenities.filter((a: string) => !KNOWN.has(a));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={h1}>{isNew ? "Add room" : "Edit room"}</h1>
        <div className="hidden gap-3 sm:flex">
          <Link href="/admin/rooms" className={btnLine}>Cancel</Link>
          <button disabled={busy || !!up} onClick={save} className={btn}>{busy ? "Saving…" : "Save room"}</button>
        </div>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <div className={card + " space-y-5"}>
            <h2 className={h2}>Room details</h2>
            <Field label="Villa this room belongs to" required error={er.villa_slug} hint="Location and map are taken from this villa.">
              <select className={er.villa_slug ? inpErr : inp} value={villaSlug} onChange={(x) => { set("villa_slug", x.target.value); if (!slugTouched) set("slug", autoSlug(d.name, x.target.value)); }}>
                {!villas.length && <option value="">Add a villa first</option>}
                {villas.map((v) => <option key={v.slug} value={v.slug}>{v.name}</option>)}
              </select>
            </Field>
            <Field label="Room name" required error={er.name}>
              <input maxLength={80} placeholder="Room 1 (AC)" className={er.name ? inpErr : inp} value={d.name} onChange={(x) => { set("name", x.target.value); if (!slugTouched) set("slug", autoSlug(x.target.value, villaSlug)); }} />
            </Field>
            <Field label="Page address (slug)" required error={er.slug}>
              <div className="flex items-center gap-3"><span className="text-sm text-ink/60">/rooms/</span><input maxLength={120} className={er.slug ? inpErr : inp} value={d.slug} onChange={(x) => { setSlugTouched(true); set("slug", slugify(x.target.value)); }} /></div>
            </Field>
            <Field label="Short description" required error={er.short_description}>
              <textarea rows={2} maxLength={200} className={er.short_description ? taErr : ta} value={d.short_description} onChange={(x) => set("short_description", x.target.value)} />
            </Field>
            <Field label="Long description (optional)" error={er.description}>
              <textarea rows={5} maxLength={3000} className={er.description ? taErr : ta} value={d.description} onChange={(x) => set("description", x.target.value)} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Room type"><select className={inp} value={d.ac ? "ac" : "non"} onChange={(x) => set("ac", x.target.value === "ac")}><option value="ac">AC</option><option value="non">Non-AC</option></select></Field>
              {num("guests", "Max guests")}{num("beds", "Beds")}{num("baths", "Bathrooms")}
              {num("price", "24 hrs stay price (₹)", "Weekday price for one 24 hrs stay (check-in 2:00 PM, check-out 12:00 PM).")}
              {num("weekend_price", "24 hrs weekend price (₹)", "Optional. Used for Friday and Saturday nights.", false)}
              {num("price_12h", "12 hrs stay price (₹)", "Optional. Leave empty if this room has no 12 hrs stay.", false)}
              <Field label="Star rating (optional)" error={er.rating} hint="Shown as a star on the room card, for example 4.8. Leave empty to hide it."><input type="number" inputMode="decimal" min={0} max={5} step={0.1} className={inp} value={d.rating || ""} onChange={(x) => set("rating", Math.min(5, Math.max(0, Number(x.target.value))))} /></Field>
            </div>
            <label className="flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" className={chk} checked={!!d.active} onChange={(x) => set("active", x.target.checked)} />Available for booking</label>
          </div>

          <div className={card}>
            <h2 className={h2 + " mb-5"}>Room amenities</h2>
            <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {[...AMENITY_GROUPS, ...(extra.length ? [{name: "Other", items: extra.map((a: string) => [a, ""] as [string, string])}] : [])].map((g) => (
                <div key={g.name}>
                  <p className="mb-3 text-sm font-bold">{g.name}</p>
                  <div className="space-y-2.5">
                    {g.items.map(([a]: [string, string]) => <label key={a} className="flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" className={chk} checked={d.amenities.includes(a)} onChange={() => toggleAm(a)} />{a}</label>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={card + " space-y-5"}>
          <div><h2 className={h2}>Room photos</h2><p className="text-sm text-ink/60">JPG, PNG or WebP, up to 5 MB each. The first photo is the cover.</p></div>
          <label className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-goldd/50 bg-goldd/10 px-4 py-9 text-center text-sm font-medium transition hover:bg-goldd/15">
            <UploadCloud size={30} className="text-goldd" />{up || "Click to choose photos (multiple)"}
            <input type="file" hidden multiple disabled={!!up} accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = Array.from(e.target.files || []); e.target.value = ""; addPhotos(f); }} />
          </label>
          {er.photos && <p role="alert" className="text-xs text-red-700">{er.photos}</p>}
          <div className="grid grid-cols-2 gap-3">
            {d.photos.map((p: string, i: number) => (
              <div key={p + i} className="overflow-hidden rounded-2xl border border-sand bg-white">
                <div className="relative"><img src={p} alt="" className="h-28 w-full object-cover" />{i === 0 && <span className="absolute left-2 top-2 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-white">Cover</span>}</div>
                <div className="flex items-center justify-around py-2.5">
                  <button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, i - 1)} className="disabled:opacity-25"><ArrowLeft size={16} /></button>
                  <button type="button" aria-label="Make cover" disabled={i === 0} onClick={() => makeCover(i)} className="disabled:opacity-25"><Star size={16} /></button>
                  <button type="button" aria-label="Move later" disabled={i === d.photos.length - 1} onClick={() => move(i, i + 1)} className="disabled:opacity-25"><ArrowRight size={16} /></button>
                  <button type="button" aria-label="Delete photo" onClick={() => removePhoto(i)} className="text-red-700"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="h-24 sm:hidden" />
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-sand bg-white p-3 shadow-[0_-4px_16px_rgba(1,64,71,.12)] sm:hidden">
        <Link href="/admin/rooms" className={btnLine + " flex-1 justify-center"}>Cancel</Link>
        <button disabled={busy || !!up} onClick={save} className={btn + " flex-1 justify-center"}>{busy ? "Saving…" : "Save room"}</button>
      </div>
      {t.node}
    </>
  );
}
