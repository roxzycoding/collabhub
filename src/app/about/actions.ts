"use server";

import { sendConfirmationEmail } from "@/lib/confirmation-email";
import { waitlistRequest } from "@/lib/waitlist";

export type WaitlistState = { status: "idle" | "pending" | "exists" | "error"; message: string };

const pending: WaitlistState = { status: "pending", message: "Check your inbox to confirm your spot." };
const resendAfterMs = 10 * 60 * 1000;

export async function joinWaitlist(_previous: WaitlistState, formData: FormData): Promise<WaitlistState> {
  // Honeypot: people never see this field, so only bots fill it in.
  if (formData.get("website")) return pending;

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", message: "Please enter a valid email address." };
  }

  const byEmail = { email: `eq.${email}` };
  try {
    await waitlistRequest({}, { method: "POST", body: JSON.stringify({ email }) });

    // Claim the right to send: only unconfirmed addresses, at most once every 10 minutes.
    const cutoff = new Date(Date.now() - resendAfterMs).toISOString();
    const [claimed] = await waitlistRequest(
      { ...byEmail, confirmed_at: "is.null", or: `(last_sent_at.is.null,last_sent_at.lt.${cutoff})` },
      { method: "PATCH", body: JSON.stringify({ last_sent_at: new Date().toISOString() }) }
    );

    if (claimed) {
      try {
        await sendConfirmationEmail(email, claimed.confirm_token);
      } catch (error) {
        // Release the claim so the person can try again right away.
        await waitlistRequest(byEmail, { method: "PATCH", body: JSON.stringify({ last_sent_at: null }) });
        throw error;
      }
      return pending;
    }

    const [row] = await waitlistRequest(byEmail);
    return row?.confirmed_at ? { status: "exists", message: "This email is already on the waitlist." } : pending;
  } catch (error) {
    console.error("Waitlist:", error);
    return { status: "error", message: "That didn't work. Please try again later." };
  }
}
