"use server";

export type WaitlistState = { status: "idle" | "success" | "error"; message: string };

const success: WaitlistState = { status: "success", message: "You're on the list. Thank you!" };

export async function joinWaitlist(_previous: WaitlistState, formData: FormData): Promise<WaitlistState> {
  // Honeypot: people never see this field, so only bots fill it in.
  if (formData.get("website")) return success;

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "Please enter a valid email address." };
  }

  const failure: WaitlistState = { status: "error", message: "That didn't work. Please try again later." };
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    console.error("Waitlist: SUPABASE_URL or SUPABASE_SECRET_KEY is missing.");
    return failure;
  }

  try {
    const response = await fetch(`${url}/rest/v1/waitlist`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ email }),
    });
    // 409 means the address is already on the list.
    if (response.ok || response.status === 409) return success;
    console.error("Waitlist: Supabase returned", response.status);
    return failure;
  } catch (error) {
    console.error("Waitlist: request failed", error);
    return failure;
  }
}
