import {createClient} from "@supabase/supabase-js";
/* Server-only database client with the service key. Never import this from a client component. */
export const admin=()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false},global:{fetch:(i:RequestInfo|URL,init?:RequestInit)=>fetch(i,{...init,cache:"no-store"})}});
