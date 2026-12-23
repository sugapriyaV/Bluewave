"use client";
import Link from "next/link";
import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {Phone, Search} from "lucide-react";
import {AnimatePresence, motion} from "framer-motion";
import WhatsAppIcon from "./WhatsAppIcon";
import {useSite} from "@/lib/site";

/* Sticky header: logo on the left, a compact search pill that appears after you scroll past the big search bar,
   and the enquiry buttons on the right. Page links live in the footer and the breadcrumb bar. */
export default function Navbar({logo = "/logo.jpg"}: {logo?: string}) {
  const {waLink, phone, wa} = useSite();
  const router = useRouter();
  const [pill, setPill] = useState(false);

  useEffect(() => {
    const on = () => setPill(window.scrollY > 360);
    on();
    window.addEventListener("scroll", on, {passive: true});
    return () => window.removeEventListener("scroll", on);
  }, []);

  const toSearch = () => {
    const el = document.getElementById("search");
    if (el) el.scrollIntoView({behavior: "smooth", block: "center"});
    else router.push("/#search");
  };
  const seg = "px-4 text-sm font-semibold text-ink";

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-mist">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-3 px-4 md:h-[72px] md:grid-cols-[1fr_auto_1fr] md:px-5">
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="Blue Waves Villas And Resorts home">
          <img src={logo} alt="Blue Waves Villas And Resorts logo" className="h-10 w-10 shrink-0 rounded-full object-cover md:h-11 md:w-11" />
          <span className="text-sm leading-tight sm:text-lg font-extrabold tracking-tight text-gold md:text-xl">Blue Waves <span className="text-ink">Villas And Resorts</span></span>
        </Link>

        <div className="hidden md:block">
          <AnimatePresence>
            {pill && (
              <motion.button
                key="pill" type="button" onClick={toSearch} aria-label="Search stays"
                initial={{opacity: 0, y: -10, scale: .96}} animate={{opacity: 1, y: 0, scale: 1}} exit={{opacity: 0, y: -10, scale: .96}} transition={{duration: .25}}
                className="flex items-center rounded-full bg-white py-1.5 pl-1.5 pr-2 shadow-md ring-1 ring-black/5"
              >
                <span className="flex items-center gap-2 pr-1"><span className="grid h-9 w-9 place-items-center rounded-full bg-gold text-white"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg></span><span className={seg}>Villas</span></span>
                <span className="h-6 w-px bg-black/15" /><span className={seg + " px-6"}>When</span>
                <span className="h-6 w-px bg-black/15" /><span className={seg + " px-6"}>Who</span>
                <span className="ml-1 grid h-9 w-9 place-items-center rounded-full bg-ink text-white"><Search size={16} /></span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-end gap-2 md:gap-3">
          <a href={`tel:+${wa}`} aria-label={`Call ${phone}`} className="hidden items-center gap-2 rounded-lg border border-gold px-4 py-2 text-sm font-semibold text-gold transition hover:bg-gold hover:text-white lg:flex"><Phone size={15} />Call us</a>
          <a href={waLink("Hi, I would like to enquire about a villa.")} target="_blank" rel="noopener" className="flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-white transition hover:bg-goldd"><WhatsAppIcon size={16} /><span>Enquire <span className="hidden min-[400px]:inline">Now</span></span></a>
        </div>
      </div>
    </header>
  );
}
