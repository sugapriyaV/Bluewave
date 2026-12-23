import type {MetadataRoute} from "next";
import {villas, seedRooms, SITE} from "@/lib/data";
import {getVillas, getRooms} from "@/lib/db";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [v, r] = await Promise.all([getVillas().catch(() => villas), getRooms().catch(() => seedRooms)]);
  const now = new Date();
  return [
    {url: SITE, lastModified: now, changeFrequency: "weekly", priority: 1},
    {url: `${SITE}/villas`, lastModified: now, changeFrequency: "daily", priority: 0.9},
    {url: `${SITE}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.6},
    {url: `${SITE}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5},
    ...["terms", "privacy", "refund", "cancellation", "house-rules"].map((x) => ({url: `${SITE}/${x}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.3})),
    {url: `${SITE}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6},
    ...v.map((x) => ({url: `${SITE}/villas/${x.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8})),
    ...r.map((x) => ({url: `${SITE}/rooms/${x.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7})),
  ];
}
