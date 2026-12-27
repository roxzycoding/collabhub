"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { unsubscribe, type UnsubscribeState } from "./actions";

export function UnsubscribeForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(unsubscribe, "idle" as UnsubscribeState);

  return (
    <div role="status">
      <h1 className="text-4xl font-semibold tracking-tighter text-balance">
        {state === "done" ? "Your address is deleted" : "Leave the waitlist?"}
      </h1>
      {state !== "done" && (
        <form action={action} className="mt-8">
          <input type="hidden" name="token" value={token} />
          <Button type="submit" disabled={pending} className="h-12 rounded-full px-7 text-base font-semibold">
            {pending ? "Deleting…" : "Delete my address"}
          </Button>
        </form>
      )}
      {state === "error" && <p className="mt-4">That didn&apos;t work. Please email hello@collab-hub.com.de.</p>}
    </div>
  );
}
