"use client";
import {useState} from "react";

export default function Share({title}: {title: string}) {
  const [done, setDone] = useState(false);
  const open = (base: string) => window.open(base + encodeURIComponent(location.href), "_blank", "noopener");
  const b = "rounded-full px-5 py-2.5 text-sm font-semibold";
  return (
    <div className="flex flex-wrap gap-3">
      <button className={`${b} bg-black text-white`} onClick={() => open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=`)}>Twitter</button>
      <button className={`${b} bg-goldd text-white`} onClick={() => open("https://www.facebook.com/sharer/sharer.php?u=")}>Facebook</button>
      <button className={`${b} bg-[#25D366] text-ink`} onClick={() => open(`https://wa.me/?text=${encodeURIComponent(title + " ")}`)}>WhatsApp</button>
      <button className={`${b} border border-black/20`} onClick={() => navigator.clipboard?.writeText(location.href).then(() => setDone(true))}>{done ? "Link copied" : "Copy link"}</button>
    </div>
  );
}
