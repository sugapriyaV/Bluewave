"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";
import {sb} from "@/lib/supabase";

/* Records one page view per page per browser session so the admin Dashboard and Reports can show visits. */
export default function VisitTracker() {
  const path = usePathname();
  useEffect(() => {
    if (!sb || !path) return;
    try {
      const k = "visit:" + path;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, "1");
    } catch {
      /* storage blocked: still count the view */
    }
    sb.from("visits").insert({path}).then(() => {});
  }, [path]);
  return null;
}
