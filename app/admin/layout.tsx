"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect, useState} from "react";
import {LayoutDashboard, Home, BedDouble, Inbox, BarChart3, Image as Img, Settings as Cog, ExternalLink, LogOut, Menu, X} from "lucide-react";
import {sb} from "@/lib/supabase";
import {inp, inpErr, Field, btn} from "@/components/admin/ui";
import {emailErr} from "@/lib/validate";
import SetupGuard from "@/components/admin/SetupGuard";

const nav = [
  ["Dashboard", "/admin", LayoutDashboard],
  ["Villas", "/admin/villas", Home],
  ["Rooms", "/admin/rooms", BedDouble],
  ["Enquiries", "/admin/enquiries", Inbox],
  ["Reports", "/admin/reports", BarChart3],
  ["Media", "/admin/media", Img],
  ["Settings", "/admin/settings", Cog],
] as const;

const Brand = ({logo}: {logo: string}) => (
  <Link href="/admin" className="flex items-center gap-3 font-serif text-[26px] font-semibold leading-none text-white">
    <img src={logo} alt="" className="h-9 w-9 rounded-full border-2 border-gold object-cover" />
    <span>Blue Waves <i className="font-semibold text-gold">Admin</i></span>
  </Link>
);

export default function AdminLayout({children}: {children: React.ReactNode}) {
  const p = usePathname();
  const [ok, setOk] = useState<boolean | null>(null);
  const [e, setE] = useState("");
  const [pw, setPw] = useState("");
  const [er, setEr] = useState<Record<string, string>>({});
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [logo, setLogo] = useState("/logo.jpg");

  useEffect(() => {
    sb?.from("settings").select("value").eq("key", "logo_url").maybeSingle().then(({data}) => { if (data?.value) setLogo(data.value); });
  }, []);
  useEffect(() => {
    if (!sb) { setOk(false); return; }
    sb.auth.getSession().then(({data}) => setOk(!!data.session));
    const {data} = sb.auth.onAuthStateChange((_, s) => setOk(!!s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => setOpen(false), [p]);

  if (ok === null) return <p className="p-10 font-sans text-ink">Loading…</p>;

  if (!ok) {
    const submit = async () => {
      const x: Record<string, string> = {};
      const a = emailErr(e);
      if (a) x.e = a;
      if (pw.length < 6) x.p = "Password must be at least 6 characters.";
      setEr(x); setErr("");
      if (Object.keys(x).length || !sb) return;
      setBusy(true);
      const {error} = await sb.auth.signInWithPassword({email: e.trim(), password: pw});
      setBusy(false);
      if (error) setErr("Incorrect email or password.");
    };
    return (
      <div className="grid min-h-screen place-items-center bg-ivory p-4 font-sans text-ink">
        <form noValidate onSubmit={(ev) => { ev.preventDefault(); submit(); }} className="w-full max-w-sm space-y-5 rounded-3xl border border-sand bg-white p-8">
          <img src={logo} alt="" className="mx-auto h-20 w-20 rounded-full object-cover" />
          <h1 className="text-center font-serif text-4xl">Admin <i className="text-goldd">login</i></h1>
          {!sb && <p className="text-sm text-red-700">Supabase is not configured. Check the .env file.</p>}
          <Field label="Email" error={er.e}><input className={er.e ? inpErr : inp} type="email" autoComplete="username" value={e} onChange={(x) => setE(x.target.value)} /></Field>
          <Field label="Password" error={er.p}><input className={er.p ? inpErr : inp} type="password" autoComplete="current-password" value={pw} onChange={(x) => setPw(x.target.value)} /></Field>
          {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
          <button disabled={!sb || busy} className={btn + " w-full"}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </div>
    );
  }

  const active = (h: string) => (h === "/admin" ? p === h : p === h || p.startsWith(h + "/"));
  const Nav = () => (
    <>
      <nav className="mt-12 space-y-2">
        {nav.map(([n, h, I]) => (
          <Link key={h} href={h} className={`flex items-center gap-4 rounded-full px-5 py-3 text-[15px] transition ${active(h) ? "bg-gold font-semibold text-white" : "text-white/90 hover:bg-white/10"}`}>
            <I size={20} strokeWidth={1.6} />{n}
          </Link>
        ))}
      </nav>
      <div className="mt-auto space-y-1 border-t border-white/15 pt-5">
        <a href="/" target="_blank" rel="noopener" className="flex items-center gap-4 rounded-full px-5 py-3 text-[15px] text-white/90 transition hover:bg-white/10"><ExternalLink size={20} strokeWidth={1.6} />View site</a>
        <button onClick={() => sb!.auth.signOut()} className="flex w-full items-center gap-4 rounded-full px-5 py-3 text-[15px] text-white/90 transition hover:bg-white/10"><LogOut size={20} strokeWidth={1.6} />Log out</button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-ivory font-sans text-ink">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-ink p-5 md:flex"><Brand logo={logo} /><Nav /></aside>
      {open && (
        <div className="fixed inset-0 z-40 bg-ink/60 md:hidden" onClick={() => setOpen(false)}>
          <aside className="flex h-full w-72 flex-col bg-ink p-5" onClick={(x) => x.stopPropagation()}><Brand logo={logo} /><Nav /></aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between bg-ink px-5 py-3 text-white md:hidden">
          <button aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
          <span className="font-serif text-xl">Blue Waves <i className="text-gold">Admin</i></span>
          <a href="/" target="_blank" rel="noopener" aria-label="View site"><ExternalLink size={20} /></a>
        </header>
        <div className="p-5 md:p-10"><SetupGuard>{children}</SetupGuard></div>
      </div>
    </div>
  );
}
