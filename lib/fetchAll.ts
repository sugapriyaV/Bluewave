import {sb} from "./supabase";
/* Supabase returns at most 1000 rows per request, so read in pages until everything is loaded. */
export async function fetchAll(table: string, cols: string, since?: string, order = "created_at"): Promise<any[]> {
  const out: any[] = [];
  for (let from = 0; from < 100000; from += 1000) {
    let q = sb!.from(table).select(cols).order(order, {ascending: false}).range(from, from + 999);
    if (since) q = q.gte("created_at", since);
    const r = await q;
    if (r.error) throw r.error;
    out.push(...(r.data || []));
    if ((r.data || []).length < 1000) break;
  }
  return out;
}
