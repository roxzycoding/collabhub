"use server";

import { sendWelcomeEmail } from "@/lib/confirmation-email";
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
    if (updated) {
      // Only on the first confirmation. A failed email must not undo it.
      await sendWelcomeEmail(updated.email, updated.confirm_token).catch((error) => console.error("Welcome email:", error));
      return "confirmed";
    }
    // Clicking the link a second time is fine.
    const [existing] = await waitlistRequest(byToken);
    return existing ? "confirmed" : "invalid";
  } catch (error) {
    console.error("Confirm:", error);
    return "error";
  }
}
