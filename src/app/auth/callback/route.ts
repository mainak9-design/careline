import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { homeFor, safeNext } from "@/lib/safe-next";

// Google sends the user back here; we swap the one-time code for a session.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Returning users go straight to their home; only new users see onboarding.
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      const dest = next.startsWith("/admin") ? next : profile ? homeFor(profile.role, next) : `/onboarding?next=${encodeURIComponent(next)}`;
      // Signed in from the phone view: reopen the app inside the phone frame.
      if (searchParams.get("phone") === "1") return NextResponse.redirect(`${origin}/phone?src=${encodeURIComponent(dest)}`);
      return NextResponse.redirect(`${origin}${dest}`);
    }
  }
  return NextResponse.redirect(`${origin}/login?error=signin`);
}
