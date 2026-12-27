"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import { Info, Mail } from "lucide-react";
import { joinWaitlist, type WaitlistState } from "@/app/(landing)/about/actions";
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

  const [remember, setRemember] = useState(false);

  // The server can't see localStorage, so it always renders the form first.
  const joinedBefore = useSyncExternalStore(subscribe, hasJoined, () => false);

  useEffect(() => {
    if (!remember || (state.status !== "pending" && state.status !== "exists")) return;
    try {
      localStorage.setItem(storageKey, "true");
    } catch {
      // Not being able to remember the signup is fine.
    }
  }, [state.status, remember]);

  function forget() {
    try {
      localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event("storage"));
    } catch {
      // Nothing to forget if storage is blocked.
    }
  }

  if (state.status === "pending" || state.status === "exists" || joinedBefore) {
    // A fresh request has its own message; otherwise this is a returning visitor.
    const message = state.message || "You've already signed up. Check your inbox if you haven't confirmed yet.";
    const Icon = state.status === "pending" ? Mail : Info;
    return (
      <div>
        <p role="status" className="flex items-center justify-center gap-2 text-lg font-semibold">
          <Icon className="size-5 shrink-0" />
          {message}
        </p>
        {state.status === "idle" && (
          <button type="button" onClick={forget} className="mt-3 cursor-pointer text-sm underline underline-offset-4">
            No email? Sign up again
          </button>
        )}
      </div>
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
      <label className="mt-4 flex items-center justify-center gap-2 text-sm">
        <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
        Remember on this device that I signed up (optional)
      </label>
      <p className="mt-3 text-sm">
        By joining, you agree that I email you to confirm your address, to welcome you and once when CollabHub launches. You can
        unsubscribe at any time.{" "}
        <Link href="/privacy" className="underline underline-offset-4">Privacy policy</Link>
      </p>
    </form>
  );
}
