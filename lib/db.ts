import {sbc as sb} from "./supabase";import {villas as sv,seedRooms,Room,heroSlides,Villa,WA,IG,ADDRESS,MAPS,MAP_EMBED} from "./data";import {toEmbed,isShort,resolveShort} from "./maps";
async function fixMaps(rows:any[]){await Promise.all((rows||[]).map(async r=>{if(r&&r.map_url&&isShort(r.map_url))r.map_url=await resolveShort(r.map_url)}));return rows}
const map=(r:any):Villa=>({slug:r.slug,name:r.name,type:r.type,location:r.location,price:Number(r.price)||0,guests:Number(r.guests)||1,beds:Number(r.beds)||1,baths:Number(r.baths)||1,pool:r.pool,img:r.cover,gallery:(r.gallery?.length?r.gallery:[r.cover,r.cover,r.cover]),video:r.video||"",desc:r.description||r.short_description||"",short:r.short_description||"",weekend:r.weekend_price||undefined,amenities:r.amenities||[],rating:Number(r.rating)||undefined,mapEmbed:toEmbed(r.map_url||"")?.embed,mapLink:toEmbed(r.map_url||"")?.link});
export async function getVillas():Promise<Villa[]>{try{if(!sb)return sv;const {data:raw}=await sb.from("villas").select("*").eq("active",true).order("created_at");const data=raw?await fixMaps(raw):raw;return data&&data.length?data.filter((r:any)=>r.cover).map(map):sv}catch{return sv}}
export async function getHero(){try{if(!sb)return heroSlides;const {data}=await sb.from("hero_banners").select("*").eq("active",true).order("sort");const ok=(data||[]).filter((r:any)=>r.image&&r.title);return ok.length?ok.map((r:any)=>({img:r.image,t:r.title,s:r.subtitle||""})):heroSlides}catch{return heroSlides}}
export async function getStories(){const v=await getVillas();try{if(!sb)return v;const {data}=await sb.from("stories").select("*").eq("active",true).order("sort");const ok=(data||[]).filter((r:any)=>r.thumbnail&&r.video);return ok.length?ok.map((r:any)=>({slug:r.id,name:r.title,img:r.thumbnail,video:r.video})):v}catch{return v}}
export async function getSettings():Promise<Record<string,string>>{try{if(!sb)return{};const {data}=await sb.from("settings").select("*");const rows=(data||[]) as any[];const mu=rows.find(r=>r.key==="map_url");if(mu&&isShort(mu.value||""))mu.value=await resolveShort(mu.value);return Object.fromEntries(rows.map(r=>[r.key,r.value]))}catch{return{}}}
/* Turns raw admin settings into the values the site uses */
export function siteInfo(raw:Record<string,string>){
  const d=(raw.whatsapp||"").replace(/\D/g,"");const wa=d.length===10?"91"+d:d.length===12&&d.startsWith("91")?d:WA;const t=wa.slice(2);
  const m=raw.map_url?toEmbed(raw.map_url):null;
  return{wa,phone:`+91 ${t.slice(0,5)} ${t.slice(5)}`,email:raw.email||"",instagram:raw.instagram||IG,address:raw.address||ADDRESS,embed:m?.embed||MAP_EMBED,mapLink:m?.link||MAPS};
}

/* Rooms belong to a villa. Location and map come from that villa. Rooms of hidden villas are not shown. */
export async function getRooms():Promise<Room[]>{try{if(!sb)return seedRooms;const [r,v]=await Promise.all([sb.from("rooms").select("*").eq("active",true).order("created_at"),sb.from("villas").select("slug,name,location,map_url").eq("active",true)]);
  const vm=new Map<string,any>(((await fixMaps((v.data||[]) as any[])) as any[]).map(x=>[x.slug,x]));
  return((r.data||[]) as any[]).filter(x=>x.cover&&vm.has(x.villa_slug)).map(x=>{const p=vm.get(x.villa_slug);const m=toEmbed(p.map_url||"");
  return{slug:x.slug,villaSlug:x.villa_slug,villaName:p.name,name:x.name,location:p.location||"",price:Number(x.price)||0,weekend:x.weekend_price||undefined,price12:x.price_12h||undefined,guests:Number(x.guests)||1,beds:Number(x.beds)||1,baths:Number(x.baths)||1,ac:x.ac!==false,short:x.short_description||"",desc:x.description||x.short_description||"",img:x.cover,gallery:x.gallery?.length?x.gallery:[x.cover],amenities:x.amenities||[],rating:Number(x.rating)||undefined,mapEmbed:m?.embed,mapLink:m?.link} as Room})}catch{return []}}

/* "Every Stay Has a Story" videos on the home page (managed separately from the round videos under the search bar) */
export async function getStoryVideos(){try{if(!sb)return[];const {data}=await sb.from("story_videos").select("*").eq("active",true).order("sort");return(data||[]).filter((r:any)=>r.video).map((r:any)=>({id:String(r.id),tag:r.title||"",video:r.video,poster:r.thumbnail||""}))}catch{return[]}}
