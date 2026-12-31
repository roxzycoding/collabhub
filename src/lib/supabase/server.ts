// Server only. Runs with the signed-in user's rights, so row level security applies.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function createClient() {
  // First, so that Next.js never prerenders these pages at build time.
  const store = await cookies();
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is missing.");

  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Pages can't set cookies. The middleware refreshes the session for them.
        }
      },
    },
  });
}

// Call this in every protected page and action, not only in the middleware.
export async function requireUser(next = "/app") {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  return { supabase, userId: data.claims.sub };
}

// Only allow paths on this website as a redirect target.
export function safeNext(value: unknown) {
  return typeof value === "string" && /^\/(app|invite)(\/[\w-]+)*$/.test(value) ? value : "/app";
}
