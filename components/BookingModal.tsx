"use client";
import {useEffect, useRef, useState} from "react";
import {motion} from "framer-motion";
import Portal from "./Portal";
import {X, Users, Heart, Baby, CheckCircle2, Smartphone, MapPin, Phone, Loader2, ShieldCheck, QrCode} from "lucide-react";
import Policies from "./Policies";
import {CHECK_IN, CHECK_OUT} from "@/lib/data";
import WhatsAppIcon from "./WhatsAppIcon";
import {sb} from "@/lib/supabase";
import {useSite} from "@/lib/site";
import {quote, upiLink, fmtDate, rupees, Range} from "@/lib/booking";

export type Guest = {name: string; phone: string; ci: string; co: string; guests: number};
type Props = {villa: {name: string; slug: string; price: number; weekend?: number; location?: string; mapLink?: string; room?: {slug: string; name: string; hours: 12 | 24}}; guest: Guest; onClose: () => void; onTaken: () => void; onBooked: (r: Range) => void};
type Result = {booking: {id: string; villa: string; location: string; mapLink: string; ci: string; co: string; nights: number; guests: number; group: string; amount: number; paymentId: string; name: string; phone: string}; ownerPhone: string; ownerWa: string; ownerMsg: string; notified: {owner: boolean; guest: boolean}};
type Step = "who" | "pay" | "verifying" | "done";

/* Automatic gateway payment is used only when this is set to 1 (and the Razorpay keys are in .env). Otherwise the UPI QR step is shown. */
const AUTO_PAY = process.env.NEXT_PUBLIC_AUTO_PAY === "1";

declare global { interface Window { Razorpay?: any } }
const loadCheckout = () => new Promise<boolean>((res) => {
  if (window.Razorpay) return res(true);
  const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.async = true;
  s.onload = () => res(true); s.onerror = () => res(false); document.body.appendChild(s);
});

/* Book now: 1) who is coming  2) pay (UPI app / QR / card – confirmed automatically)  3) booking confirmed + WhatsApp */
export default function BookingModal({villa, guest, onClose, onTaken, onBooked}: Props) {
  const site = useSite();
  const [step, setStep] = useState<Step>("who");
  const [group, setGroup] = useState<"" | "family" | "friends">("");
  const [kids, setKids] = useState<"" | "yes" | "no">("");
  const [mode, setMode] = useState<"auto" | "manual">(AUTO_PAY ? "auto" : "manual");
  const [qrOpen, setQrOpen] = useState(false);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [count, setCount] = useState(0);
  const [waUrl, setWaUrl] = useState("");
  const orderRef = useRef("");


  const isRoom = !!villa.room;
  const half = villa.room?.hours === 12;
  const label = isRoom ? `${villa.name} – ${villa.room!.name}` : villa.name;
  const q = quote(guest.ci, guest.co, villa.price, villa.weekend);
  const link = upiLink(site.upi, site.upiName, q.total, `Booking ${label}`);
  const ready = agree && (group === "friends" || (group === "family" && !!kids));
  const groupText = group === "family" ? `Family (kids included: ${kids === "yes" ? "Yes" : "No"})` : "Friends";
  const payload = {room: villa.room?.slug, stay: villa.room?.hours, slug: villa.slug, name: guest.name, phone: guest.phone, ci: guest.ci, co: guest.co, guests: guest.guests, group, kids: group === "family" ? kids === "yes" : null};

  /* ---------- automatic payment (gateway) ---------- */
  const finish = (r: Result) => { setRes(r); onBooked({slug: villa.slug, ci: guest.ci, co: guest.co}); setStep("done"); };
  const taken = () => { onTaken(); };

  const poll = async (order: string) => {
    setStep("verifying"); setInfo("Payment received. Confirming your booking…");
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      try { const j = await (await fetch(`/api/pay/status?order=${order}`, {cache: "no-store"})).json(); if (j.status === "paid" && j.booking) return finish(j); } catch {}
    }
    setStep("pay"); setErr("We could not confirm your booking yet. If money was deducted, it will be confirmed shortly or refunded. Please WhatsApp us.");
  };

  const verify = async (r: any) => {
    setStep("verifying"); setInfo("Payment received. Confirming your booking…");
    try {
      const resp = await fetch("/api/pay/verify", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature})});
      const j = await resp.json();
      if (resp.ok) return finish(j);
      if (j.error === "not_available") { setStep("pay"); setErr("Sorry, these dates were booked by someone else a moment ago. Your payment will be refunded automatically in 5–7 working days."); return; }
      poll(orderRef.current);
    } catch { poll(orderRef.current); }
  };

  const startPay = async () => {
    setErr(""); setBusy(true);
    try {
      const resp = await fetch("/api/pay/create", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(payload)});
      const j = await resp.json();
      if (resp.status === 503) { setMode("manual"); setBusy(false); return; }
      if (resp.status === 409) { setBusy(false); taken(); return; }
      if (!resp.ok) { setErr(j.error || "Could not start the payment. Please try again."); setBusy(false); return; }
      orderRef.current = j.orderId;
      if (!(await loadCheckout())) { setErr("Could not load the payment window. Check your internet and try again."); setBusy(false); return; }
      const rz = new window.Razorpay({
        key: j.keyId, amount: j.amount * 100, currency: "INR", order_id: j.orderId, name: "Blue Waves Villas", description: `${j.villa} · ${j.nights} night${j.nights > 1 ? "s" : ""}`,
        prefill: {name: guest.name, contact: guest.phone}, theme: {color: "#014047"}, retry: {enabled: true},
        modal: {ondismiss: () => setBusy(false), confirm_close: true},
        handler: verify,
      });
      rz.on("payment.failed", (e: any) => { setErr(e?.error?.description || "Payment failed. You were not charged. Please try again."); setBusy(false); });
      rz.open(); setBusy(false);
    } catch { setErr("Could not start the payment. Please try again."); setBusy(false); }
  };

  const goPay = () => { setStep("pay"); setErr(""); if (AUTO_PAY) startPay(); };

  /* After a confirmed booking, if the server could not send the WhatsApp messages itself, open the owner's chat automatically. */
  useEffect(() => {
    if (step !== "done" || !res || res.notified.owner) return;
    const url = `https://wa.me/${res.ownerWa}?text=${encodeURIComponent(res.ownerMsg)}`; setWaUrl(url); setCount(6);
    const t = setInterval(() => setCount((c) => { if (c <= 1) { clearInterval(t); window.location.href = url; return 0; } return c - 1; }), 1000);
    return () => clearInterval(t);
  }, [step, res]);

  /* ---------- manual fallback (used only until the payment gateway keys are added) ---------- */
  const message = [`✅ *${label} is booked*`, `Name: ${guest.name}`, `Mobile: ${guest.phone}`, ...(isRoom ? [`Stay: ${villa.room!.hours} hrs`] : []), `Check-in: ${fmtDate(guest.ci)}`, ...(half ? [] : [`Check-out: ${fmtDate(guest.co)}`, `Nights: ${q.nights}`]), `Guests: ${guest.guests}`, `Group: ${groupText}`, `Amount (UPI): ${rupees(q.total)}`, `Payment: paid by customer, please verify`].join("\n");
  const confirmManual = async () => {
    if (!sb) { setErr("Booking is not available right now. Please WhatsApp us."); return; }
    const w = window.open("", "_blank"); setBusy(true); setErr("");
    const {error} = await sb.from("enquiries").insert({is_booking: true, villa: label, villa_slug: villa.slug, room_slug: villa.room?.slug ?? null, room_name: villa.room?.name ?? null, stay_hours: villa.room?.hours ?? null, guest_name: guest.name, phone: guest.phone, check_in: guest.ci, check_out: guest.co, guests: guest.guests, nights: q.nights, amount: q.total, group_type: group, kids: group === "family" ? kids === "yes" : null});
    setBusy(false);
    if (error) { w?.close(); if (/not_available/.test(error.message)) { onTaken(); return; } setErr(/invalid_/.test(error.message) ? "Please check your details and try again." : "Could not complete the booking. Please try again."); return; }
    const url = site.waLink(message); setWaUrl(url); onBooked({slug: villa.slug, ci: guest.ci, co: guest.co}); setStep("done"); if (w) w.location.href = url;
  };

  const opt = (on: boolean) => `flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${on ? "border-gold bg-gold/15 font-semibold" : "border-sand bg-white hover:border-gold"}`;
  const row = (k: string, v: string) => <div className="flex justify-between gap-4 py-1.5 text-sm"><span className="text-ink/60">{k}</span><b className="text-right">{v}</b></div>;
  const closable = step === "who" || step === "pay";

  return (
    <Portal>
      <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className="fixed inset-0 z-[60] grid place-items-center bg-ink/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Book now">
        <motion.div initial={{scale: 0.92, y: 20}} animate={{scale: 1, y: 0}} className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-ivory p-6 shadow-2xl">
          {closable && <button aria-label="Close" onClick={onClose} className="absolute right-4 top-4 text-ink/60 hover:text-ink"><X size={20} /></button>}
          <p className="text-xs tracking-[.25em] text-ink/60">{step === "who" ? "STEP 1 OF 2" : step === "pay" || step === "verifying" ? "STEP 2 OF 2" : "BOOKING CONFIRMED"}</p>
          <h2 className="mt-1 font-serif text-3xl">{isRoom ? villa.room!.name : villa.name}</h2>
          {isRoom && <p className="text-sm text-ink/60">in {villa.name}</p>}
          <p className="mt-1 text-sm text-ink/70">{half ? <>{fmtDate(guest.ci)} · 12 hrs stay</> : <>{fmtDate(guest.ci)} → {fmtDate(guest.co)} · {q.nights} night{q.nights > 1 ? "s" : ""}</>} · {guest.guests} guest{guest.guests > 1 ? "s" : ""}</p>

          {step === "who" && (
            <div className="mt-5 space-y-5">
              <div>
                <p className="mb-2 text-sm font-semibold">Who is coming?</p>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" className={opt(group === "family")} onClick={() => setGroup("family")}><Heart size={18} />Family</button>
                  <button type="button" className={opt(group === "friends")} onClick={() => { setGroup("friends"); setKids(""); }}><Users size={18} />Friends</button>
                </div>
              </div>
              {group === "family" && (
                <div>
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold"><Baby size={16} />Are kids included?</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" className={opt(kids === "yes")} onClick={() => setKids("yes")}>Yes, kids included</button>
                    <button type="button" className={opt(kids === "no")} onClick={() => setKids("no")}>No kids</button>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between rounded-xl bg-white p-4"><span className="text-sm text-ink/70">{half ? "Total for 12 hrs" : `Total for ${q.nights} night${q.nights > 1 ? "s" : ""}`}</span><b className="font-serif text-2xl">{rupees(q.total)}</b></div>
              <div className="rounded-xl bg-white p-4">
                <p className="mb-2 text-sm font-semibold">{isRoom ? "Room rules & terms" : "Rules & terms"}</p>
                <div className="max-h-44 overflow-y-auto pr-1"><Policies room={isRoom} compact /></div>
                <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#087A7D]" /><span>I have read and agree to the rules{isRoom ? ", the 12 hrs / 24 hrs stay terms and that ID proof is a must" : ""} and the cancellation policy.</span></label>
              </div>
              <button disabled={!ready} onClick={goPay} className="w-full rounded-xl bg-ink py-3 font-semibold text-ivory transition hover:bg-goldd disabled:cursor-not-allowed disabled:opacity-40">Continue to payment</button>
            </div>
          )}

          {step === "pay" && mode === "auto" && (
            <div className="mt-5 space-y-4 text-center">
              <div className="rounded-2xl bg-white p-5">
                <p className="text-sm text-ink/70">Total to pay</p>
                <p className="font-serif text-5xl">{rupees(q.total)}</p>
                <p className="mt-1 text-xs text-ink/60">{q.weekdayNights > 0 && <>{q.weekdayNights} × {rupees(villa.price)}</>}{q.weekdayNights > 0 && q.weekendNights > 0 && " + "}{q.weekendNights > 0 && <>{q.weekendNights} weekend × {rupees(villa.weekend || villa.price)}</>}</p>
              </div>
              {busy ? <p className="flex items-center justify-center gap-2 text-sm text-ink/70"><Loader2 className="animate-spin" size={16} />Opening secure payment…</p> : <p className="text-sm text-ink/70">Pay with any UPI app, QR code, card or net banking. Your booking is confirmed automatically as soon as the payment succeeds.</p>}
              {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
              <button disabled={busy} onClick={startPay} className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-3 font-semibold text-ivory transition hover:bg-goldd disabled:opacity-50"><ShieldCheck size={18} />{busy ? "Please wait…" : `Pay ${rupees(q.total)} securely`}</button>
              <button type="button" onClick={() => { setStep("who"); setErr(""); }} className="text-sm underline">Back</button>
            </div>
          )}

          {step === "pay" && mode === "manual" && (
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl bg-white p-4 text-center">
                <p className="text-sm text-ink/70">Amount to pay</p><p className="font-serif text-5xl">{rupees(q.total)}</p>
              </div>
              <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
                <p className="px-5 pb-2 pt-4 text-sm font-bold">UPI</p>
                <button type="button" role="radio" aria-checked={qrOpen} onClick={() => setQrOpen(true)} className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-ivory">
                  <QrCode size={22} /><span className="flex-1 text-sm font-medium">Pay through QR code</span>
                  <span className={`grid h-6 w-6 place-items-center rounded-full border-2 ${qrOpen ? "border-ink" : "border-ink/60"}`}>{qrOpen && <span className="h-3 w-3 rounded-full bg-ink" />}</span>
                </button>
                {qrOpen && (
                  <div className="border-t border-sand px-5 pb-5 pt-4 text-center">
                    <img src="/upi-qr.png" alt="UPI QR code. Scan with any UPI app to pay" width={240} className="mx-auto h-auto w-full max-w-[240px] rounded-xl border border-sand" />
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold"><span className="rounded-full border border-sand px-3 py-1">GPay</span><span className="rounded-full border border-sand px-3 py-1">PhonePe</span><span className="rounded-full border border-sand px-3 py-1">Paytm</span><span className="rounded-full border border-sand px-3 py-1">Any UPI app</span></div>
                    <p className="mt-3 text-sm font-semibold">Pay exactly {rupees(q.total)}</p>
                    <p className="mt-2 text-xs text-ink/60">Scan with Google Pay, PhonePe, Paytm or any UPI app and enter the amount shown above.</p>
                    <a href={link} className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-gold py-2.5 text-sm font-semibold transition hover:bg-gold/15 md:hidden"><Smartphone size={16} />Open UPI app on this phone</a>
                  </div>
                )}
              </div>
              {err && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
              {qrOpen && <button disabled={busy} onClick={confirmManual} className="w-full rounded-xl bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700 disabled:opacity-50">{busy ? "Confirming…" : "I have paid"}</button>}
              <p className="text-center text-xs text-ink/60">Press “I have paid” only after the payment is done. The owner verifies it before your stay.</p>
              <button type="button" onClick={() => { setStep("who"); setQrOpen(false); }} className="mx-auto block text-sm underline">Back</button>
            </div>
          )}

          {step === "verifying" && (
            <div className="mt-8 space-y-3 pb-4 text-center"><Loader2 className="mx-auto animate-spin text-goldd" size={44} /><p className="font-semibold">{info}</p><p className="text-sm text-ink/60">Please do not close this window.</p></div>
          )}

          {step === "done" && res && (
            <div className="mt-5 space-y-4">
              <div className="text-center"><CheckCircle2 className="mx-auto text-goldd" size={52} /><p className="mt-2 text-lg font-semibold">Booking successful, {res.booking.name.split(" ")[0]}!</p><p className="text-sm text-ink/70">Your payment of <b>{rupees(res.booking.amount)}</b> was received and your stay is confirmed.</p></div>
              <div className="rounded-2xl bg-white p-4 divide-y divide-sand">
                {row("Booking ID", res.booking.id)}{row("Check-in", fmtDate(res.booking.ci) + ` · from ${CHECK_IN}`)}{row("Check-out", fmtDate(res.booking.co) + ` · by ${CHECK_OUT}`)}{row("Nights / guests", `${res.booking.nights} / ${res.booking.guests}`)}{row("Group", res.booking.group)}{row("Amount paid", rupees(res.booking.amount))}{row("Payment ID", res.booking.paymentId)}
              </div>
              <div className="rounded-2xl bg-white p-4 text-sm"><p className="mb-1 flex items-center gap-2 font-semibold"><MapPin size={16} />Villa location</p><p className="text-ink/70">{res.booking.location}</p>
                <div className="mt-3 flex flex-wrap gap-2">{res.booking.mapLink && <a href={res.booking.mapLink} target="_blank" rel="noopener" className="rounded-lg border border-gold px-3 py-2 text-xs font-semibold hover:bg-gold/15">Open in Google Maps</a>}<a href={`tel:+${res.ownerWa}`} className="flex items-center gap-1 rounded-lg border border-gold px-3 py-2 text-xs font-semibold hover:bg-gold/15"><Phone size={13} />Call {res.ownerPhone}</a></div></div>
              {res.notified.owner && res.notified.guest
                ? <p className="rounded-xl bg-gold/15 p-3 text-center text-sm">📲 Your confirmation was sent to <b>+91 {res.booking.phone}</b> on WhatsApp, and the villa owner has your booking details.</p>
                : res.notified.owner
                  ? <p className="rounded-xl bg-gold/15 p-3 text-center text-sm">📲 The villa owner received your booking details on WhatsApp.</p>
                  : <div className="space-y-2 rounded-xl bg-gold/15 p-3 text-center text-sm"><p>{count > 0 ? <>Opening WhatsApp to send your details to the villa owner in <b>{count}</b>s…</> : "Send your booking details to the villa owner on WhatsApp."}</p>
                    <a href={waUrl} className="flex items-center justify-center gap-2 rounded-xl bg-ink py-2.5 font-semibold text-ivory transition hover:bg-goldd"><WhatsAppIcon size={18} />Send on WhatsApp now</a>
                    {count > 0 && <button type="button" onClick={() => setCount(0)} className="text-xs underline">Stay on this page</button>}</div>}
              <button type="button" onClick={onClose} className="mx-auto block text-sm underline">Close</button>
            </div>
          )}

          {step === "done" && !res && (
            <div className="mt-5 space-y-4 text-center"><CheckCircle2 className="mx-auto text-goldd" size={48} /><p className="text-ink/80">Thank you, {guest.name.split(" ")[0]}! Your booking for <b>{label}</b> is received and these dates are held for you. We will verify your payment and confirm on WhatsApp.</p>
              <a href={waUrl} target="_blank" rel="noopener" className="flex items-center justify-center gap-2 rounded-xl bg-ink py-3 font-semibold text-ivory transition hover:bg-goldd"><WhatsAppIcon size={18} />Send booking details on WhatsApp</a>
              <button type="button" onClick={onClose} className="text-sm underline">Close</button></div>
          )}
        </motion.div>
      </motion.div>
    </Portal>
  );
}
