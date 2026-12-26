"use client";

import { useActionState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/about/actions";
import { Button } from "@/components/ui/button";

const initialState: WaitlistState = { status: "idle", message: "" };

export function WaitlistForm() {
  const [state, action, pending] = useActionState(joinWaitlist, initialState);

  if (state.status === "success") {
    return <p role="status" className="text-lg font-semibold">{state.message}</p>;
  }

  return (
    <form action={action} className="mx-auto max-w-md">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="email" className="sr-only">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          className="h-12 flex-1 rounded-full border bg-background px-5 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-foreground/40"
        />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <Button
          type="submit"
          disabled={pending}
          className="h-12 rounded-full bg-foreground px-7 text-base font-semibold text-background hover:bg-foreground/85"
        >
          {pending ? "Joining…" : "Join the waitlist"}
        </Button>
      </div>
      {state.status === "error" && <p role="alert" className="mt-3 text-sm font-medium">{state.message}</p>}
      <p className="mt-4 text-sm">I&apos;ll only use your email to send you news about CollabHub.</p>
    </form>
  );
}
