import {sb} from "./supabase";
export async function upload(file:File,folder:string){if(!sb)throw new Error("Supabase not configured");const p=`${folder}/${Date.now()}-${file.name.replace(/[^\w.-]/g,"_")}`;const {error}=await sb.storage.from("media").upload(p,file);if(error)throw error;return sb.storage.from("media").getPublicUrl(p).data.publicUrl}
