/* Turns whatever the admin pastes (Google Maps link, embed code, or coordinates) into an exact-location embed. Never searches by name. */
export type MapRes={embed:string;link:string}|null;
const okLat=(n:string)=>Math.abs(parseFloat(n))<=90,okLng=(n:string)=>Math.abs(parseFloat(n))<=180;
const mk=(la:string,ln:string)=>({embed:`https://maps.google.com/maps?q=${la},${ln}&z=17&output=embed`,link:`https://www.google.com/maps?q=${la},${ln}`});
export function toEmbed(input:string):MapRes{
  const s=(input||"").trim();if(!s)return null;
  const ifr=s.match(/src=["']([^"']+)["']/i);
  if(ifr){const u=ifr[1];return /^https:\/\/(www\.)?google\.[a-z.]+\/maps/i.test(u)||/^https:\/\/maps\.google\.[a-z.]+/i.test(u)?{embed:u,link:u}:null}
  const plain=s.match(/^(-?\d{1,3}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if(plain)return okLat(plain[1])&&okLng(plain[2])?mk(plain[1],plain[2]):null;
  if(!/^https?:\/\//i.test(s)||/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(s))return null;
  if(/\/maps\/embed/i.test(s))return{embed:s,link:s};
  const cid=s.match(/[?&]cid=(\d+)/);if(cid)return{embed:`https://www.google.com/maps?cid=${cid[1]}&output=embed`,link:`https://www.google.com/maps?cid=${cid[1]}`};
  const pin=s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);if(pin&&okLat(pin[1])&&okLng(pin[2]))return mk(pin[1],pin[2]);
  const at=s.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);if(at&&okLat(at[1])&&okLng(at[2]))return mk(at[1],at[2]);
  const q=s.match(/[?&](?:q|ll|query|destination|center)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i);if(q&&okLat(q[1])&&okLng(q[2]))return mk(q[1],q[2]);
  return null;
}
export function mapErr(input:string){
  const s=(input||"").trim();if(!s)return "";
  if(toEmbed(s))return "";
  if(isShort(s))return "";
  return "We could not find an exact location in this. Paste the Google Maps link (full or short maps.app.goo.gl), the embed (iframe) code, or coordinates like 12.646432, 80.203842.";
}

/* ---- Coordinates for the interactive "price pin" map (never shows an address, only a pin) ---- */
export type Pin = {slug: string; name: string; price: number; lat: number; lng: number; img: string; rating?: number; href: string; unit: string; current?: boolean};
const num = (s: string) => parseFloat(s);
const ok = (la: number, ln: number) => Number.isFinite(la) && Number.isFinite(ln) && Math.abs(la) <= 90 && Math.abs(ln) <= 180 && !(la === 0 && ln === 0);
/** Reads latitude/longitude out of the saved map link or embed address. Returns null when none can be found. */
export function coordsOf(...inputs: (string | undefined)[]): {lat: number; lng: number} | null {
  for (const raw of inputs) {
    const s = (raw || "").trim(); if (!s) continue;
    let t = s; try { t = decodeURIComponent(s); } catch {} t = t.replace(/%2C/gi, ",");
    let m = t.match(/[?&](?:q|ll|query|destination|center)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/i);
    if (m && ok(num(m[1]), num(m[2]))) return {lat: num(m[1]), lng: num(m[2])};
    m = t.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (m && ok(num(m[1]), num(m[2]))) return {lat: num(m[1]), lng: num(m[2])};
    m = t.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (m && ok(num(m[1]), num(m[2]))) return {lat: num(m[1]), lng: num(m[2])};
    m = t.match(/!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/); // Google embed code: longitude first, then latitude
    if (m && ok(num(m[2]), num(m[1]))) return {lat: num(m[2]), lng: num(m[1])};
    m = t.match(/^(-?\d{1,3}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)$/);
    if (m && ok(num(m[1]), num(m[2]))) return {lat: num(m[1]), lng: num(m[2])};
  }
  return null;
}
type Stay = {slug: string; name: string; price: number; img: string; rating?: number; mapEmbed?: string; mapLink?: string};
export function villaPin(v: Stay, current = false): Pin | null {
  const c = coordsOf(v.mapEmbed, v.mapLink); if (!c) return null;
  return {slug: v.slug, name: v.name, price: v.price, img: v.img, rating: v.rating, href: `/villas/${v.slug}`, unit: "per night", current, ...c};
}

/* ---- Short Google Maps links (maps.app.goo.gl) are followed on the server to find the exact spot ---- */
export const isShort = (s: string) => /^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test((s || "").trim());
const GOOGLE_HOST = /^(maps\.app\.goo\.gl|goo\.gl|([a-z0-9-]+\.)*google\.[a-z.]+)$/i;
const seen = new Map<string, {v: string; t: number}>();
export async function resolveShort(input: string): Promise<string> {
  const s = (input || "").trim();
  if (!isShort(s)) return input;
  const hit = seen.get(s);
  if (hit && Date.now() - hit.t < 864e5) return hit.v;
  let url = s;
  try {
    for (let i = 0; i < 6 && !coordsOf(url); i++) {
      const u = new URL(url);
      if (!/^https?:$/.test(u.protocol) || !GOOGLE_HOST.test(u.hostname)) break; // only ever follow Google addresses
      const res = await fetch(url, {redirect: "manual", headers: {"user-agent": "Mozilla/5.0 (compatible; BlueWavesVillas/1.0)"}, signal: AbortSignal.timeout(6000)});
      const loc = res.headers.get("location");
      if (!loc) break;
      url = new URL(loc, url).toString();
    }
  } catch {}
  const out = coordsOf(url) ? url : input;
  if (out !== input) seen.set(s, {v: out, t: Date.now()});
  return out;
}
