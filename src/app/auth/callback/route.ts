import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient, safeNext } from "@/lib/supabase/server";

// Google sends people back here.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const siteUrl = process.env.SITE_URL ?? request.nextUrl.origin;
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext((await cookies()).get("next")?.value), siteUrl));
    console.error("OAuth callback:", error.message);
  }
  return NextResponse.redirect(new URL("/sign-in?error=oauth", siteUrl));
}
