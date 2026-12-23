"use client";
import {useEffect,useState} from "react";import {sb} from "@/lib/supabase";import {FileField,Field,Modal,Confirm,Badge,useToast,inp,inpErr,btn,btnGold,btnLine,card} from "./ui";import {textErr,intErr} from "@/lib/validate";
type F={k:string;label:string;t:"text"|"number"|"image"|"video";required?:boolean;max?:number};
export default function Crud({table,title,hint,fields,folder,addLabel="Add"}:{table:string;title:string;hint?:string;fields:F[];folder:string;addLabel?:string}){
  const [rows,setRows]=useState<any[]|null>(null);const [ed,setEd]=useState<any|null>(null);const [er,setEr]=useState<Record<string,string>>({});const [del,setDel]=useState<any|null>(null);const [busy,setBusy]=useState(false);const [loadErr,setLoadErr]=useState("");const t=useToast();
  const load=async()=>{const r=await sb!.from(table).select("*").order("sort");if(r.error){setLoadErr(r.error.message);setRows([]);return}setLoadErr("");setRows(r.data||[])};useEffect(()=>{load()},[]);
  const imgKey=fields.find(f=>f.t==="image")?.k||"";
  const validate=(d:any)=>{const e:Record<string,string>={};for(const f of fields){const v=d[f.k];
    if(f.t==="text"){const x=String(v||"");if(f.required){const m=textErr(x,f.label,2,f.max||80);if(m)e[f.k]=m}else if(x.length>(f.max||120))e[f.k]=`${f.label} must be ${f.max||120} characters or fewer.`}
    if(f.t==="number"){const m=intErr(Number(v),1,999,f.label);if(m)e[f.k]=m}
    if((f.t==="image"||f.t==="video")&&f.required&&!v)e[f.k]=`${f.label} is required.`}return e};
  const save=async()=>{const e=validate(ed);setEr(e);if(Object.keys(e).length)return;setBusy(true);const {id,created_at,...rest}=ed;const r=id?await sb!.from(table).update(rest).eq("id",id):await sb!.from(table).insert(rest);setBusy(false);
    if(r.error){t.fail(r.error.message);return}t.ok("Saved");setEd(null);load()};
  const remove=async()=>{setBusy(true);const r=await sb!.from(table).delete().eq("id",del.id);setBusy(false);setDel(null);r.error?t.fail(r.error.message):t.ok("Deleted");load()};
  return <section className="mb-12"><div className="mb-3 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-serif text-2xl text-ink">{title}</h2>{hint&&<p className="text-sm text-ink/60">{hint}</p>}</div><button onClick={()=>{setEr({});setEd({sort:(rows?.length||0)+1,active:true})}} className={btnGold + " w-full sm:w-auto"}>+ {addLabel}</button></div>
  {loadErr&&<p role="alert" className="mb-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700">Could not load: {loadErr}. Run supabase/setup.sql in the Supabase SQL editor.</p>}
  {rows===null?<p className="text-sm text-ink/60">Loading…</p>:!rows.length&&!loadErr?<div className={card+" text-center text-sm text-ink/60"}>Nothing added yet. Click “+ {addLabel}”.</div>:
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map(r=>{const im=r[imgKey];return <div key={r.id} className={card+" !p-3"}>{im?<img src={im} alt="" className="h-32 w-full rounded-2xl object-cover"/>:<div className="grid h-32 place-items-center rounded-2xl bg-red-50 text-xs text-red-700">No image – this item is not shown on the site</div>}
  <p className="mt-2 font-semibold">{r.title||"Untitled"}</p><div className="mt-1 flex items-center justify-between text-xs text-ink/60"><span>Order {r.sort}</span><Badge on={!!r.active}/></div>
  <div className="mt-3 flex gap-2 text-xs"><button className={btnLine+" !py-1.5 !px-4"} onClick={()=>{setEr({});setEd(r)}}>Edit</button><button className={btnLine+" !py-1.5 !px-4"} onClick={async()=>{await sb!.from(table).update({active:!r.active}).eq("id",r.id);load()}}>{r.active?"Hide":"Show"}</button><button className={btnLine+" !py-1.5 !px-4 text-red-700"} onClick={()=>setDel(r)}>Delete</button></div></div>})}</div>}
  {ed&&<Modal title={`${ed.id?"Edit":"Add"} – ${title}`} onClose={()=>setEd(null)}><div className="space-y-4">
  {fields.map(f=>f.t==="image"||f.t==="video"?<FileField key={f.k} label={f.label} kind={f.t} folder={folder} required={f.required} error={er[f.k]} value={ed[f.k]||""} onChange={v=>setEd({...ed,[f.k]:v})}/>:
  <Field key={f.k} label={f.label} required={f.required} error={er[f.k]}><input className={er[f.k]?inpErr:inp} type={f.t==="number"?"number":"text"} min={1} maxLength={f.max||120} value={ed[f.k]??""} onChange={e=>setEd({...ed,[f.k]:f.t==="number"?Number(e.target.value):e.target.value})}/></Field>)}
  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!ed.active} onChange={e=>setEd({...ed,active:e.target.checked})}/>Show on the website</label>
  <div className="flex justify-end gap-2"><button className={btnLine} onClick={()=>setEd(null)}>Cancel</button><button disabled={busy} className={btn} onClick={save}>{busy?"Saving…":"Save"}</button></div></div></Modal>}
  {del&&<Confirm title={`Delete “${del.title||"item"}”?`} text="This will permanently remove it from the website. This cannot be undone." busy={busy} onYes={remove} onNo={()=>setDel(null)}/>}{t.node}</section>}
