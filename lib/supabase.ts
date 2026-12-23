import {createClient} from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
/* no-store: Next.js must never cache database answers, so admin changes show on the site straight away */
export const sb = url && key ? createClient(url, key, {global: {fetch: (i: RequestInfo | URL, init?: RequestInit) => fetch(i, {...init, cache: "no-store"})}}) : null;
export const projectRef = (url || "").replace(/^https?:\/\//, "").split(".")[0];

/* Used only for server-side page reads (lib/db.ts). Answers are cached for 20 seconds, so pages open instantly and
   admin changes still show within about 20 seconds. Bookings and availability always use the live client above. */
export const sbc = typeof window === "undefined" && url && key ? createClient(url, key, {global: {fetch: (i: RequestInfo | URL, init?: RequestInit) => fetch(i, {...init, next: {revalidate: 20}} as RequestInit)}}) : null;
