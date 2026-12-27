"use server";

import { waitlistRequest } from "@/lib/waitlist";

export type UnsubscribeState = "idle" | "done" | "error";

export async function unsubscribe(_previous: UnsubscribeState, formData: FormData): Promise<UnsubscribeState> {
  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)) return "error";
  try {
    // Deletes the row. A link used twice finds nothing, which is fine.
    await waitlistRequest({ confirm_token: `eq.${token}` }, { method: "DELETE" });
    return "done";
  } catch (error) {
    console.error("Unsubscribe:", error);
    return "error";
  }
}
