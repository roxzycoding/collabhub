// Next.js 16 prefers proxy.ts, but that runs on Node.js, which the Cloudflare adapter
// only supports experimentally. middleware.ts is deprecated, yet works there.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // Keeps the app closed on the live site until you switch it on.
  if (process.env.APP_ENABLED !== "true") return new NextResponse("Not found", { status: 404 });

  // Login cookies belong to one host, so always use the address without www.
  if (request.nextUrl.hostname.startsWith("www.")) {
    const url = new URL(request.url);
    url.hostname = url.hostname.slice(4);
    return NextResponse.redirect(url, 308);
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });
  // Refreshes an expired session. Keep this directly after creating the client.
  await supabase.auth.getClaims();
  return response;
}

export const config = { matcher: ["/app/:path*", "/sign-in", "/auth/:path*", "/invite/:path*"] };
