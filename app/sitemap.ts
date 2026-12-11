import {villas,SITE} from "@/lib/data";
export default function sitemap(){return [...["","/villas","/about","/contact"].map(p=>({url:SITE+p})),...villas.map(v=>({url:`${SITE}/villas/${v.slug}`}))]}
