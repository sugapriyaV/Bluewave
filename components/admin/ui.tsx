"use client";
import {useEffect, useState} from "react";
import {upload} from "@/lib/upload";
import {X, CheckCircle2, AlertTriangle, UploadCloud} from "lucide-react";

/* Shared look of the admin (same theme as the user site): teal ink text, ivory background, cyan accents, pill shaped controls. */
export const inp = "w-full rounded-full border border-sand bg-white px-5 py-3 text-sm text-ink outline-none transition placeholder:text-ink/40 focus:border-gold focus:ring-2 focus:ring-gold/30";
export const inpErr = "w-full rounded-full border border-red-500 bg-white px-5 py-3 text-sm text-ink outline-none focus:ring-2 focus:ring-red-200";
export const ta = "w-full rounded-2xl border border-sand bg-white px-5 py-3 text-sm text-ink outline-none transition placeholder:text-ink/40 focus:border-gold focus:ring-2 focus:ring-gold/30";
export const taErr = "w-full rounded-2xl border border-red-500 bg-white px-5 py-3 text-sm text-ink outline-none focus:ring-2 focus:ring-red-200";
export const chk = "h-5 w-5 shrink-0 cursor-pointer rounded accent-[#0B57B7]";
export const btn = "inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3 text-sm font-semibold text-white transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-50";
export const btnGold = "inline-flex items-center justify-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-white transition hover:bg-gold/80 disabled:cursor-not-allowed disabled:opacity-50";
export const btnLine = "inline-flex items-center justify-center gap-2 rounded-full border border-ink/25 bg-transparent px-6 py-3 text-sm font-medium text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50";
export const btnDanger = "inline-flex items-center justify-center gap-2 rounded-full border border-red-300 bg-transparent px-6 py-3 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50";
export const card = "rounded-3xl border border-sand bg-white p-6";
export const h1 = "font-serif text-5xl font-medium text-ink";
export const h2 = "font-serif text-2xl font-medium text-ink";

export function Field({label, error, hint, required, children}: {label: string; error?: string; hint?: string; required?: boolean; children: React.ReactNode}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-ink">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink/55">{hint}</p>}
      {error && <p role="alert" className="mt-1.5 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function Modal({title, onClose, children, wide}: {title: string; onClose: () => void; children: React.ReactNode; wide?: boolean}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-3xl bg-ivory shadow-2xl ${wide ? "max-w-4xl" : "max-w-md"}`}>
        <div className="flex items-center justify-between border-b border-sand bg-white px-6 py-4">
          <h2 className="font-serif text-2xl text-ink">{title}</h2>
          <button aria-label="Close" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export function Confirm({title, text, label = "Delete", busy, onYes, onNo}: {title: string; text: string; label?: string; busy?: boolean; onYes: () => void; onNo: () => void}) {
  return (
    <Modal title={title} onClose={onNo}>
      <div className="flex gap-3">
        <AlertTriangle className="shrink-0 text-red-600" />
        <p className="text-sm text-ink/80">{text}</p>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button className={btnLine + " !py-2.5"} onClick={onNo}>Cancel</button>
        <button disabled={busy} className="rounded-full bg-red-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50" onClick={onYes}>
          {busy ? "Deleting…" : label}
        </button>
      </div>
    </Modal>
  );
}

export function useToast() {
  const [t, setT] = useState<{m: string; ok: boolean} | null>(null);
  useEffect(() => {
    if (!t) return;
    const id = setTimeout(() => setT(null), 3500);
    return () => clearTimeout(id);
  }, [t]);
  const node = t ? (
    <div role="status" className={`fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full px-6 py-3 text-sm text-white shadow-xl ${t.ok ? "bg-ink" : "bg-red-600"}`}>
      {t.ok ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
      {t.m}
    </div>
  ) : null;
  return {node, ok: (m: string) => setT({m, ok: true}), fail: (m: string) => setT({m, ok: false})};
}

export function Badge({on, yes = "Active", no = "Hidden"}: {on: boolean; yes?: string; no?: string}) {
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${on ? "bg-gold/30 text-goldd" : "bg-ink/10 text-ink/60"}`}>{on ? yes : no}</span>;
}

/* Single image or video upload with preview, size and type checks */
export function FileField({label, value, onChange, kind, folder, error, required}: {label: string; value: string; onChange: (v: string) => void; kind: "image" | "video"; folder: string; error?: string; required?: boolean}) {
  const [b, setB] = useState(false);
  const [e, setE] = useState("");
  const max = kind === "image" ? 5 : 50;
  return (
    <Field label={label} required={required} error={e || error} hint={kind === "image" ? "JPG, PNG or WebP, up to 5 MB" : "MP4 video, up to 50 MB"}>
      {value && (kind === "image" ? <img src={value} alt="" className="mb-3 h-28 rounded-2xl object-cover" /> : <video src={value} className="mb-3 h-28 rounded-2xl" controls />)}
      <div className="flex gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-5 py-2 text-xs font-semibold text-white">
          <UploadCloud size={14} />
          {b ? "Uploading…" : value ? "Change" : "Upload"}
          <input
            type="file"
            hidden
            accept={kind === "image" ? "image/jpeg,image/png,image/webp" : "video/mp4"}
            onChange={async (ev) => {
              const f = ev.target.files?.[0];
              ev.target.value = "";
              if (!f) return;
              setE("");
              if (!f.type.startsWith(kind + "/")) { setE(`Please choose a ${kind} file.`); return; }
              if (f.size > max * 1048576) { setE(`File is too large. Maximum ${max} MB.`); return; }
              setB(true);
              try { onChange(await upload(f, folder)); }
              catch (x: any) { setE("Upload failed: " + (x.message || "unknown error")); }
              setB(false);
            }}
          />
        </label>
        {value && <button type="button" onClick={() => onChange("")} className={btnLine + " !px-5 !py-2 !text-xs"}>Remove</button>}
      </div>
    </Field>
  );
}
