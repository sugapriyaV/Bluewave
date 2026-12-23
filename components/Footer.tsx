import Link from "next/link";
import {Instagram, MapPin, Mail, Phone} from "lucide-react";
import WhatsAppIcon from "./WhatsAppIcon";
import {opt} from "@/lib/img";
import type {SiteInfo} from "@/lib/site";

const BEACH = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80";

/* Beach footer: a curved top edge, a dark sea-photo background and four columns: Contact Us, Company, Support, Social. */
export default function Footer({logo = "/logo.jpg", site, image}: {logo?: string; site: SiteInfo; image?: string}) {
  const h = "mb-5 text-lg font-bold";
  const link = "text-[15px] text-white/80 transition hover:text-white hover:underline";
  const ic = "grid h-11 w-11 place-items-center rounded-full bg-gold text-white transition hover:-translate-y-1 hover:bg-white hover:text-gold";
  return (
    <footer className="relative mt-20 bg-ink text-white">
      <div className="relative overflow-hidden">
      <img src={opt(image || BEACH.replace("w=2000&q=80", "w=2400&q=90"), 2048)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/80 to-ink/95" />
      <svg aria-hidden viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-12 w-full md:h-20"><path d="M0 0H1440V30C1200 90 960 70 720 40S240 0 0 60Z" fill="#fff" /></svg>

      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-28 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className={h}>Contact Us</h3>
          <ul className="space-y-4 text-[15px] text-white/80">
            <li className="flex gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-white/60" /><span>Need support?<br /><a href={`tel:+${site.wa}`} className="font-semibold text-white hover:underline">{site.phone}</a></span></li>
            {site.email && <li className="flex gap-3"><Mail size={18} className="mt-0.5 shrink-0 text-white/60" /><a href={`mailto:${site.email}`} className="font-semibold text-white hover:underline">{site.email}</a></li>}
            <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-white/60" /><a href={site.mapLink} target="_blank" rel="noopener" className="hover:text-white hover:underline">{site.address}</a></li>
          </ul>
        </div>
        <div>
          <h3 className={h}>Company</h3>
          <ul className="space-y-3">{[["About Us", "/about"], ["Our Villas", "/villas?type=villa"], ["Rooms", "/villas?type=room"], ["FAQs", "/faq"]].map(([n, l]) => <li key={l}><Link href={l} className={link}>{n}</Link></li>)}</ul>
        </div>
        <div>
          <h3 className={h}>Support</h3>
          <ul className="space-y-3">{[["Contact Us", "/contact"], ["Terms and Conditions", "/terms"], ["Privacy Policy", "/privacy"], ["Refund Policy", "/refund"], ["Cancellation Policy", "/cancellation"], ["House Rules", "/house-rules"]].map(([n, l]) => <li key={l}><Link href={l} className={link}>{n}</Link></li>)}</ul>
        </div>
        <div>
          <h3 className={h}>Social</h3>
          <div className="flex gap-3"><a href={site.instagram} target="_blank" rel="noopener" aria-label="Instagram" className={ic}><Instagram size={20} /></a><a href={`https://wa.me/${site.wa}?text=${encodeURIComponent("Hi, I would like to enquire.")}`} target="_blank" rel="noopener" aria-label="WhatsApp" className={ic}><WhatsAppIcon size={20} /></a></div>
          <div className="mt-6 flex items-center gap-3"><img src={logo} alt="Blue Waves Villas And Resorts logo" className="h-12 w-12 rounded-full border-2 border-white/70 object-cover" /><p className="text-lg font-bold">Blue Waves <span className="text-white/80">Villas And Resorts</span></p></div>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-5"><div className="flex flex-col items-center justify-between gap-2 border-t border-white/20 py-5 pb-24 text-sm text-white/70 sm:pb-5 sm:pr-20 sm:flex-row"><p>© {new Date().getFullYear()} Blue Waves Villas And Resorts. All rights reserved.</p><p>Developed by Designs.By.Suga</p></div></div>
    </div>
    </footer>
  );
}
