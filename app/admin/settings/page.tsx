"use client";
import {useEffect, useState} from "react";
import {sb} from "@/lib/supabase";
import {toEmbed, mapErr, isShort} from "@/lib/maps";
import {cleanPhone, phoneErr, emailErr, urlErr, textErr} from "@/lib/validate";
import PasswordInput from "@/components/admin/PasswordInput";
import {Field, FileField, useToast, inp, inpErr, ta, taErr, btn, card, h1, h2} from "@/components/admin/ui";

export default function Settings() {
  const [s, setS] = useState<Record<string, string>>({});
  const [er, setEr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [np, setNp] = useState("");
  const [rp, setRp] = useState("");
  const [pe, setPe] = useState<Record<string, string>>({});
  const [pb, setPb] = useState(false);
  const t = useToast();

  useEffect(() => {
    sb!.from("settings").select("*").then(({data}) => {
      const m = Object.fromEntries((data || []).map((r: any) => [r.key, r.value]));
      if (m.whatsapp) m.whatsapp = cleanPhone(String(m.whatsapp).replace(/\D/g, "").slice(-10));
      setS(m); setLoaded(true);
    });
  }, []);
  const f = (k: string) => s[k] || "";
  const up = (k: string, v: string) => setS((x) => ({...x, [k]: v}));

  const save = async () => {
    const e: Record<string, string> = {};
    const p = phoneErr(f("whatsapp")); if (p) e.whatsapp = p;
    const m = emailErr(f("email"), false); if (m) e.email = m;
    const u = urlErr(f("instagram"));
    if (u) e.instagram = u; else if (f("instagram") && !/instagram\.com/i.test(f("instagram"))) e.instagram = "Enter your Instagram page link (instagram.com/…).";
    const a = f("address") ? textErr(f("address"), "Address", 8, 200) : ""; if (a) e.address = a;
    const mp = mapErr(f("map_url")); if (mp) e.map_url = mp;
    setEr(e);
    if (Object.keys(e).length) { t.fail("Please fix the highlighted fields."); return; }
    setBusy(true);
    const keys = ["logo_url", "whatsapp", "email", "instagram", "address", "map_url"];
    const r = await sb!.from("settings").upsert(keys.map((key) => ({key, value: (s[key] || "").trim()})));
    setBusy(false);
    r.error ? t.fail(r.error.message) : t.ok("Settings saved. The site updates within a minute.");
  };

  const changePw = async () => {
    const x: Record<string, string> = {};
    if (np.length < 8) x.np = "Password must be at least 8 characters.";
    else if (!/[A-Za-z]/.test(np) || !/\d/.test(np)) x.np = "Use at least one letter and one number.";
    if (rp !== np) x.rp = "Passwords do not match.";
    setPe(x);
    if (Object.keys(x).length) return;
    setPb(true);
    const {error} = await sb!.auth.updateUser({password: np});
    setPb(false);
    if (error) t.fail(error.message); else { t.ok("Password updated"); setNp(""); setRp(""); }
  };

  if (!loaded) return <p>Loading…</p>;
  const prev = toEmbed(f("map_url"));
  return (
    <>
      <h1 className={h1}>Settings</h1>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <div className={card + " space-y-5 !p-7"}>
          <div>
            <h2 className={h2}>Contact details</h2>
            <p className="mt-1 text-sm text-ink/60">Used for the WhatsApp button, enquiry messages, calls, footer and contact page.</p>
          </div>
          <FileField label="Site logo (round, shown in header, footer and admin)" kind="image" folder="logo" value={f("logo_url")} onChange={(v) => up("logo_url", v)} />
          <Field label="Phone / WhatsApp number (10 digits)" required error={er.whatsapp}>
            <div className="flex items-center gap-3"><span className="text-sm text-ink/70">+91</span>
              <input inputMode="numeric" maxLength={10} className={er.whatsapp ? inpErr : inp} value={f("whatsapp")} onChange={(e) => up("whatsapp", cleanPhone(e.target.value))} /></div>
          </Field>
          <Field label="Email" error={er.email}><input type="email" maxLength={120} className={er.email ? inpErr : inp} value={f("email")} onChange={(e) => up("email", e.target.value.trim())} /></Field>
          <Field label="Instagram page link" error={er.instagram}><input maxLength={200} placeholder="https://www.instagram.com/yourpage/" className={er.instagram ? inpErr : inp} value={f("instagram")} onChange={(e) => up("instagram", e.target.value.trim())} /></Field>
          <Field label="Address" error={er.address}><textarea rows={2} maxLength={200} className={er.address ? taErr : ta} value={f("address")} onChange={(e) => up("address", e.target.value)} /></Field>
          <Field label="Contact page map" error={er.map_url} hint="Paste the Google Maps embed code (Share → Embed a map → Copy HTML), a full map link or coordinates. The map shows exactly this spot.">
            <textarea rows={2} className={er.map_url ? taErr : ta} value={f("map_url")} onChange={(e) => up("map_url", e.target.value)} />
          </Field>
          {!prev && isShort(f("map_url")) && <p className="rounded-xl bg-mist px-4 py-3 text-sm text-ink/70">Short link accepted. The website reads the exact spot from it automatically, so the pin appears after you save.</p>}
            {prev && <iframe title="Map preview" src={prev.embed} className="h-48 w-full rounded-2xl border-0" loading="lazy" />}
          <button disabled={busy} className={btn} onClick={save}>{busy ? "Saving…" : "Save changes"}</button>
        </div>

        <div className="space-y-6">
        <div className={card + " space-y-5 !p-7"}>
          <div>
            <h2 className={h2}>Change password</h2>
          </div>
          <Field label="New password" error={pe.np}><PasswordInput className={pe.np ? inpErr : inp} value={np} onChange={setNp} /></Field>
          <Field label="Repeat new password" error={pe.rp}><PasswordInput className={pe.rp ? inpErr : inp} value={rp} onChange={setRp} /></Field>
          <button disabled={pb} className={btn} onClick={changePw}>{pb ? "Updating…" : "Update password"}</button>
        </div>
        </div>
      </div>
      {t.node}
    </>
  );
}
