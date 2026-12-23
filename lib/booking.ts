import {sb} from "./supabase";

/* Dates are plain "YYYY-MM-DD" strings, so they can be compared directly. A stay occupies the nights from
   check-in up to (not including) check-out, so one guest can check out the day another checks in. */
export type Range = {slug: string; ci: string; co: string; room?: string};

export const overlaps = (aIn: string, aOut: string, bIn: string, bOut: string) => aIn < bOut && aOut > bIn;
export const nightsBetween = (ci: string, co: string) => Math.round((Date.parse(co) - Date.parse(ci)) / 864e5);
export const MAX_NIGHTS = 30;

/* Dates other guests have already booked. Only dates are public, never names or numbers. */
export async function fetchBooked(slug?: string): Promise<Range[]> {
  try {
    if (!sb) return [];
    const {data, error} = await sb.rpc("booked_ranges", {p_slug: slug ?? null});
    if (error) return [];
    return ((data as any[]) || []).map((r) => ({slug: r.villa_slug, room: r.room_slug || undefined, ci: String(r.check_in), co: String(r.check_out)}));
  } catch {
    return [];
  }
}
/* A whole-villa booking blocks every room, and a room booking blocks the whole villa and that same room (other rooms stay free). */
export const isTaken = (ranges: Range[], ci: string, co: string, slug?: string, room?: string) =>
  !!ci && !!co && co > ci && ranges.some((r) => (!slug || r.slug === slug) && (!room || !r.room || r.room === room) && overlaps(ci, co, r.ci, r.co));

/* Price for the stay. Friday and Saturday nights use the weekend price (if one is set); other nights the weekday price.
   The database applies the same rule, so the amount on the QR always matches the booking. */
export function quote(ci: string, co: string, price: number, weekend?: number) {
  const n = Math.max(0, nightsBetween(ci, co));
  let total = 0, wkEnd = 0;
  for (let i = 0; i < n; i++) {
    const dow = new Date(Date.parse(ci) + i * 864e5).getUTCDay();
    if ((dow === 5 || dow === 6) && weekend) { total += weekend; wkEnd++; } else total += price;
  }
  return {nights: n, total, weekendNights: wkEnd, weekdayNights: n - wkEnd};
}


/* 12 hrs stay: one chosen date, flat price. It blocks that date (check-out is stored as the next day). */
export const nextDay = (d: string) => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10);
export const quote12 = (price12: number) => ({nights: 1, total: price12, weekendNights: 0, weekdayNights: 1});

export const fmtDate = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", {day: "numeric", month: "short", year: "numeric", timeZone: "UTC"});
export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
