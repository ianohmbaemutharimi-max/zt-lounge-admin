import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/supabase";

export const supabaseAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    }
  }
);

/* SERVER-ONLY: This client uses the service-role key and should only be used in server-side contexts.
   The getSupabaseAdmin() function has been consolidated to src/lib/supabase/server.ts.
   Using this client in browser contexts or Server Components may lead to security vulnerabilities.
   Never import the service-role key into client code. */


export function getSupabaseAdmin() {
  return supabaseAdmin;
}
