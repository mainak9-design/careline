import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/data";

/**
 * Opens a report original she chose to keep. Row and storage rules decide who may:
 * the patient herself, or her doctor while sharing is active. The link lasts 60 seconds.
 */
export async function GET(_: NextRequest, ctx: RouteContext<"/report-file/[id]">) {
  const { id } = await ctx.params;
  const { supabase, user } = await getSession();
  if (!supabase || !user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (!/^[0-9a-f-]{36}$/.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data } = await supabase.from("lab_reports").select("file_path").eq("id", id).maybeSingle();
  if (!data?.file_path) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data: signed } = await supabase.storage.from("lab-reports").createSignedUrl(data.file_path, 60);
  if (!signed?.signedUrl) return NextResponse.json({ error: "Not available" }, { status: 403 });
  return NextResponse.redirect(signed.signedUrl, { headers: { "Cache-Control": "no-store" } });
}
