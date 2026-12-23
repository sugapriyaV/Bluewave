"use client";
import Link from "next/link";
import {useCallback, useEffect, useRef, useState} from "react";
import {Expand, LocateFixed, Minus, Plus, Shrink, Star, X} from "lucide-react";
import "leaflet/dist/leaflet.css";
import {opt} from "@/lib/img";
import type {Pin} from "@/lib/maps";

const TILES = {
  street: ["https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", "© OpenStreetMap contributors © CARTO"],
  terrain: ["https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", "© OpenStreetMap contributors, SRTM | © OpenTopoMap (CC-BY-SA)"],
  sat: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", "Imagery © Esri, Maxar, Earthstar Geographics"],
  labels: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", "Labels © Esri"],
} as const;
const price = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/* Interactive map: a price pin for the stay (and nearby stays), Map / Satellite switch, full screen, zoom and recentre.
   Only pins are shown to guests. No address or place name is written anywhere in this component. */
export default function StayMap({pins, label}: {pins: Pin[]; label: string}) {
  const wrap = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const lib = useRef<any>(null);
  const layers = useRef<Record<string, any>>({});
  const [ready, setReady] = useState(false);
  const mode = "sat" as "map" | "sat"; // satellite view only
  const terrain = false;
  const [labels, setLabels] = useState(true);
  const [full, setFull] = useState(false);
  const [active, setActive] = useState<Pin | null>(null);
  const [touch, setTouch] = useState(false);
  const [locked, setLocked] = useState(true);
  const cur = pins.find((p) => p.current) || pins[0];

  useEffect(() => {
    let dead = false;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setTouch(coarse);
    (async () => {
      const mod: any = await import("leaflet");
      const L = mod.default || mod;
      if (dead || !el.current || map.current) return;
      lib.current = L;
      const m = L.map(el.current, {zoomControl: false, scrollWheelZoom: false, dragging: !coarse, tap: false, keyboard: true, minZoom: 3, maxZoom: 19});
      m.attributionControl.setPrefix(false);
      (Object.keys(TILES) as (keyof typeof TILES)[]).forEach((k) => {
        layers.current[k] = L.tileLayer(TILES[k][0], {attribution: TILES[k][1], maxZoom: 19, subdomains: k === "street" ? "abcd" : "abc", detectRetina: k === "street"});
      });
      pins.forEach((p) => {
        const icon = L.divIcon({className: "bw-pin", iconSize: [0, 0], iconAnchor: [0, 0], html: `<div class="bw-pin-in${p.current ? " is-cur" : ""}">${price(p.price)}</div>`});
        const mk = L.marker([p.lat, p.lng], {icon, title: `${p.name}, ${price(p.price)} ${p.unit}`, alt: `${p.name}, ${price(p.price)} ${p.unit}`, keyboard: true, zIndexOffset: p.current ? 1000 : 0}).addTo(m);
        mk.on("click", () => { setActive(p); m.panTo([p.lat, p.lng], {animate: true}); });
      });
      if (pins.length > 1) m.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng])), {padding: [60, 60], maxZoom: 15});
      else m.setView([cur.lat, cur.lng], 15);
      m.on("focus click", () => { if (!coarse) m.scrollWheelZoom.enable(); });
      m.on("mouseout blur", () => { if (!coarse) m.scrollWheelZoom.disable(); });
      map.current = m;
      setReady(true);
    })();
    return () => { dead = true; if (map.current) { map.current.remove(); map.current = null; } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* switch base layers */
  useEffect(() => {
    const m = map.current; if (!ready || !m) return;
    const want = mode === "sat" ? ["sat", ...(labels ? ["labels"] : [])] : [terrain ? "terrain" : "street"];
    Object.entries(layers.current).forEach(([k, l]: [string, any]) => { if (want.includes(k)) { if (!m.hasLayer(l)) l.addTo(m); } else if (m.hasLayer(l)) m.removeLayer(l); });
    if (layers.current.labels && mode === "sat" && labels) layers.current.labels.bringToFront();
  }, [ready, mode, terrain, labels]);

  /* full screen (works on every phone, no browser API needed) */
  useEffect(() => {
    document.body.style.overflow = full ? "hidden" : "";
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    window.addEventListener("keydown", esc);
    const t = setTimeout(() => map.current?.invalidateSize(), 60);
    return () => { clearTimeout(t); window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [full]);

  const recentre = useCallback(() => map.current?.setView([cur.lat, cur.lng], 15, {animate: true}), [cur]);
  const unlock = () => { setLocked(false); map.current?.dragging.enable(); };

    const btn = "grid h-10 w-10 place-items-center rounded-lg bg-white text-ink shadow-md ring-1 ring-black/10 transition hover:bg-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";

  return (
    <div ref={wrap} className={full ? "fixed inset-0 z-[70] bg-white" : "relative"}>
      <div className={`relative isolate overflow-hidden bg-mist ${full ? "h-full" : "h-[360px] rounded-2xl md:h-[440px]"}`} role="region" aria-label={label}>
        <div ref={el} className="absolute inset-0" />
        {!ready && <p className="absolute inset-0 grid place-items-center text-sm text-ink/60">Loading map…</p>}

        <div className="absolute left-3 top-3 z-[1000] flex flex-col items-start gap-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-xs font-medium shadow-md ring-1 ring-black/10">
            <input type="checkbox" className="accent-[#1570EF]" checked={labels} onChange={(e) => setLabels(e.target.checked)} />Labels
          </label>
        </div>

        <button type="button" onClick={() => setFull(!full)} aria-label={full ? "Exit full screen map" : "View map full screen"} className={`${btn} absolute right-3 top-3 z-[1000]`}>{full ? <Shrink size={18} /> : <Expand size={18} />}</button>

        <div className="absolute bottom-6 right-3 z-[1000] flex flex-col gap-2">
          <button type="button" onClick={recentre} aria-label="Go back to the stay" className={btn}><LocateFixed size={18} /></button>
          <div className="flex flex-col overflow-hidden rounded-lg shadow-md ring-1 ring-black/10">
            <button type="button" onClick={() => map.current?.zoomIn()} aria-label="Zoom in" className="grid h-10 w-10 place-items-center bg-white transition hover:bg-mist"><Plus size={18} /></button>
            <button type="button" onClick={() => map.current?.zoomOut()} aria-label="Zoom out" className="grid h-10 w-10 place-items-center border-t border-black/10 bg-white transition hover:bg-mist"><Minus size={18} /></button>
          </div>
        </div>

        {touch && locked && <button type="button" onClick={unlock} className="absolute inset-0 z-[900] flex items-end justify-center bg-transparent pb-8 text-xs font-semibold text-white"><span className="rounded-full bg-black/70 px-4 py-2">Tap to explore the map</span></button>}

        {active && (
          <div className="absolute bottom-4 left-3 right-16 z-[1000] w-[260px] max-w-[calc(100%-5rem)] overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black/10" role="dialog" aria-label={active.name}>
            <button type="button" onClick={() => setActive(null)} aria-label="Close" className="absolute right-2 top-2 z-10 grid h-7 w-7 place-items-center rounded-full bg-white shadow"><X size={14} /></button>
            <img src={opt(active.img, 480)} alt="" className="h-32 w-full object-cover" />
            <div className="p-3">
              <p className="flex items-start justify-between gap-2 text-sm font-semibold"><span>{active.name}</span>{!!active.rating && <span className="flex shrink-0 items-center gap-1"><Star size={13} className="fill-gold text-gold" />{Number(active.rating).toFixed(1).replace(/\.0$/, "")}</span>}</p>
              <p className="mt-0.5 text-sm text-ink/70">{price(active.price)} {active.unit}</p>
              {!active.current && <Link href={active.href} className="mt-2 inline-block text-sm font-semibold text-gold hover:underline">View details</Link>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
