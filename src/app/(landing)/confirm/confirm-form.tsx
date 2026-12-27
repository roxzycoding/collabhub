"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { confirmEmail, type ConfirmState } from "./actions";

const texts: Record<ConfirmState, { title: string; text: string }> = {
  idle: { title: "One click left", text: "Confirm that you want to join the CollabHub waitlist." },
  confirmed: { title: "You're on the list", text: "Thank you! I'll let you know when you can try CollabHub." },
  invalid: { title: "This link doesn't work", text: "Please sign up again to get a new one." },
  error: { title: "Something went wrong", text: "Please try again in a moment." },
};

export function ConfirmForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(confirmEmail, "idle" as ConfirmState);
  const { title, text } = texts[state];

  return (
    <div role="status">
      <h1 className="text-4xl font-semibold tracking-tighter text-balance sm:text-5xl">{title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{text}</p>
      {/* A button, not an automatic check: email scanners open links and must not confirm for people. */}
      {(state === "idle" || state === "error") && (
        <form action={action} className="mt-8">
          <input type="hidden" name="token" value={token} />
          <Button type="submit" disabled={pending} className="h-12 rounded-full px-7 text-base font-semibold">
            {pending ? "Confirming…" : "Confirm my email"}
          </Button>
        </form>
      )}
      {state === "invalid" && (
        <Link href="/about#waitlist" className="mt-8 inline-block font-semibold underline underline-offset-4">
          Back to the waitlist
        </Link>
      )}
    </div>
  );
}
