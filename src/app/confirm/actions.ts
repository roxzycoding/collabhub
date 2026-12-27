"use server";

import { waitlistRequest } from "@/lib/waitlist";

export type ConfirmState = "idle" | "confirmed" | "invalid" | "error";

export async function confirmEmail(_previous: ConfirmState, formData: FormData): Promise<ConfirmState> {
  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) return "invalid";

  const byToken = { confirm_token: `eq.${token}` };
  try {
    const [updated] = await waitlistRequest(
      { ...byToken, confirmed_at: "is.null" },
      { method: "PATCH", body: JSON.stringify({ confirmed_at: new Date().toISOString() }) }
    );
    if (updated) return "confirmed";
    // Clicking the link a second time is fine.
    const [existing] = await waitlistRequest(byToken);
    return existing ? "confirmed" : "invalid";
  } catch (error) {
    console.error("Confirm:", error);
    return "error";
  }
}
