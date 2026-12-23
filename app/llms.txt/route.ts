import {SITE, CHECK_IN, CHECK_OUT, ADDRESS, CANCELLATION, RULES, ROOM_RULES} from "@/lib/data";
import {getVillas, getRooms, getSettings, siteInfo} from "@/lib/db";
import {FAQ} from "@/lib/faq";

export const revalidate = 3600;

/* /llms.txt: a plain-text summary written for AI assistants (ChatGPT, Claude, Perplexity, Gemini). */
export async function GET() {
  const [villas, rooms, set] = await Promise.all([getVillas(), getRooms(), getSettings()]);
  const site = siteInfo(set);
  const inr = (n: number) => `Rs ${n.toLocaleString("en-IN")}`;
  const txt = [
    "# Blue Waves Villas And Resorts",
    "",
    "> Private pool beach villas and rooms on East Coast Road (ECR), Chennai, near Muttukadu, Kovalam and Mahabalipuram. Book direct with the owner on WhatsApp. No online payment on the website.",
    "",
    "## Contact",
    `- Website: ${SITE}`,
    `- Address: ${ADDRESS}`,
    `- Phone / WhatsApp: ${site.phone}`,
    `- WhatsApp link: https://wa.me/${site.wa}`,
    `- Instagram: ${site.instagram}`,
    "",
    "## How booking works",
    "- Pick a villa or room, choose dates and guests, press Enquire on WhatsApp. The owner confirms availability and the total on WhatsApp.",
    `- Check-in ${CHECK_IN}, check-out ${CHECK_OUT}. Rooms may offer 12 hrs and 24 hrs stays.`,
    "- Booking the whole villa blocks all its rooms. Booking a room blocks the whole villa for those dates.",
    "",
    "## Cancellation",
    ...CANCELLATION.map((c) => `- ${c.t}: ${c.d}`),
    "",
    "## Villa rules",
    ...RULES.map((r) => `- ${r}`),
    "",
    "## Room rules",
    ...ROOM_RULES.map((r) => `- ${r}`),
    "",
    `## Villas (${villas.length})`,
    ...villas.map((v) => `- [${v.name}](${SITE}/villas/${v.slug}): ${v.location}, ${v.beds} bedrooms, up to ${v.guests} guests, from ${inr(v.price)} per night${v.weekend ? ` (weekends ${inr(v.weekend)})` : ""}. ${v.short || ""}`.trim()),
    "",
    ...(rooms.length ? [`## Rooms (${rooms.length})`, ...rooms.map((r) => `- [${r.name} in ${r.villaName}](${SITE}/rooms/${r.slug}): ${r.location}, up to ${r.guests} guests, ${inr(r.price)} for 24 hrs${r.price12 ? `, ${inr(r.price12)} for 12 hrs` : ""}.`), ""] : []),
    "## Frequently asked questions",
    ...FAQ.flatMap((x) => [`### ${x.q}`, x.a, ""]),
    "## Pages",
    `- [Villas and rooms](${SITE}/villas)`, `- [About](${SITE}/about)`, `- [Contact](${SITE}/contact)`, `- [FAQ](${SITE}/faq)`, `- [Sitemap](${SITE}/sitemap.xml)`,
  ].join("\n");
  return new Response(txt, {headers: {"content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600"}});
}
