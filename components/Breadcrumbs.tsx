"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {ChevronRight, Home} from "lucide-react";

/* Breadcrumb trail shown under the header on every inner page (replaces the old menu links). */
const NAMES: Record<string, string> = {
  villas: "Villas", rooms: "Rooms", about: "About Us", contact: "Contact Us", faq: "FAQs",
  terms: "Terms and Conditions", privacy: "Privacy Policy", refund: "Refund Policy", cancellation: "Cancellation Policy", "house-rules": "House Rules",
};
const pretty = (s: string) => s.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

export default function Breadcrumbs() {
  const path = usePathname() || "/";
  const parts = path.split("/").filter(Boolean);
  if (!parts.length) return null;
  const crumbs = parts.map((p, i) => {
    let href = "/" + parts.slice(0, i + 1).join("/");
    if (p === "rooms" && i === 0) href = "/villas?type=room";
    return {label: NAMES[p] || pretty(decodeURIComponent(p)), href};
  });
  return (
    <nav aria-label="Breadcrumb" className="border-b border-black/5 bg-white">
      <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 py-3 text-sm text-ink/60 md:px-5">
        <li className="flex items-center gap-1.5"><Link href="/" className="flex items-center gap-1.5 transition hover:text-gold"><Home size={14} />Home</Link></li>
        {crumbs.map((c, i) => (
          <li key={c.href} className="flex items-center gap-1.5">
            <ChevronRight size={14} className="text-ink/30" />
            {i === crumbs.length - 1 ? <span aria-current="page" className="font-semibold text-gold">{c.label}</span> : <Link href={c.href} className="transition hover:text-gold">{c.label}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
