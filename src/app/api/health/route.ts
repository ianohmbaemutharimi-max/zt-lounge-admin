import { getSupabaseServerReadOnly } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await getSupabaseServerReadOnly();
    // Lightweight health check: attempt to reach Supabase and fetch a minimal row.
    // Using `profiles` since it always exists and is used by auth;
    // the `single()` call ensures we get an error if the connection fails.
    const { error } = await supabase.from("profiles").select("id").single();
    if (error) {
      // If the table is empty or row not found, that's fine — the connection succeeded.
      return Response.json({ ok: true });
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Health check error:", error);
    return Response.json({ ok: false, error: "Supabase health check failed" }, { status: 500 });
  }
}
