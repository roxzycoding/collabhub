// Server only: uses the Supabase secret key. Never import this from a client component.
export async function waitlistRequest(query: Record<string, string>, init: RequestInit = {}) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL or SUPABASE_SECRET_KEY is missing.");

  const response = await fetch(`${url}/rest/v1/waitlist?${new URLSearchParams(query)}`, {
    ...init,
    cache: "no-store",
    headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=representation" },
  });
  // 409 means the address is already on the list, which callers handle.
  if (!response.ok && response.status !== 409) {
    throw new Error(`Supabase returned ${response.status}: ${await response.text()}`);
  }
  return response.status === 409 ? [] : ((await response.json()) as { email: string; confirm_token: string; confirmed_at: string | null }[]);
}
