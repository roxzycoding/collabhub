"use client";

import { useActionState, useEffect, useSyncExternalStore } from "react";
import { Check, Info } from "lucide-react";
import { joinWaitlist, type WaitlistState } from "@/app/about/actions";
import { Button } from "@/components/ui/button";

const initialState: WaitlistState = { status: "idle", message: "" };

const storageKey = "waitlist-joined";

// Storage can be blocked (for example by privacy settings), so reads and writes must not break the form.
function hasJoined() {
  try {
    return localStorage.getItem(storageKey) === "true";
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export function WaitlistForm() {
  const [state, action, pending] = useActionState(joinWaitlist, initialState);

  // The server can't see localStorage, so it always renders the form first.
  const joinedBefore = useSyncExternalStore(subscribe, hasJoined, () => false);

  useEffect(() => {
    if (state.status !== "success" && state.status !== "exists") return;
    try {
      localStorage.setItem(storageKey, "true");
    } catch {
      // Not being able to remember the signup is fine.
    }
  }, [state.status]);

  if (state.status === "success" || state.status === "exists" || joinedBefore) {
    // A fresh signup or duplicate has its own message; otherwise this is a returning visitor.
    const message = state.message || "You've already signed up for the waitlist.";
    return (
      <p role="status" className="inline-flex items-center gap-2 text-lg font-semibold">
        {state.status === "success" ? <Check className="size-5" /> : <Info className="size-5" />}
        {message}
      </p>
    );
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
