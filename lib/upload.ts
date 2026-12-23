import {sb} from "./supabase";
/* Uploads to the public "media" bucket and returns the public URL. Throws a plain-English error. */
/* Photos are shrunk in the browser (max 1800 px, WebP) before upload, so pages stay fast even with phone photos. */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/webp", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", {type: "image/webp"});
  } catch { return file; }
}
export async function upload(file: File, folder: string) {
  file = await shrink(file);
  if (!sb) throw new Error("Supabase is not configured. Check the .env file.");
  const p = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${file.name.replace(/[^\w.-]/g, "_")}`;
  const {error} = await sb.storage.from("media").upload(p, file, {contentType: file.type, upsert: false});
  if (error) {
    const m = error.message || "";
    if (/row-level security|policy|not authorized|unauthorized|jwt/i.test(m)) throw new Error("Upload is not allowed yet. Run the database setup (supabase/setup.sql) in Supabase, and make sure you are signed in.");
    if (/bucket/i.test(m)) throw new Error("The “media” storage bucket is missing. Run the database setup (supabase/setup.sql) in Supabase.");
    throw new Error(m);
  }
  return sb.storage.from("media").getPublicUrl(p).data.publicUrl;
}
