"use client";

import { useActionState } from "react";
import { input } from "@/components/app/styles";
import { Button } from "@/components/ui/button";
import { signInWithEmail, signInWithGoogle } from "./actions";

export function SignInForm({ next, failed }: { next: string; failed: boolean }) {
  const [state, action, pending] = useActionState(signInWithEmail, { email: "", codeSent: false, message: "" });

  return (
    <div className="space-y-4">
      <form action={signInWithGoogle}>
        <input type="hidden" name="next" value={next} />
        <Button type="submit" variant="outline" className="h-10 w-full">Continue with Google</Button>
      </form>
      {failed && <p role="alert" className="text-sm font-medium">Google sign-in didn&apos;t work. Please try again.</p>}

      <form action={action} className="space-y-3 border-t pt-4">
        <input type="hidden" name="next" value={next} />
        <label className="block text-sm font-medium">
          Email
          <input className={`${input} mt-1`} name="email" type="email" required autoComplete="email"
            defaultValue={state.email} readOnly={state.codeSent} />
        </label>
        {state.codeSent && (
          <label className="block text-sm font-medium">
            Code
            <input className={`${input} mt-1 tracking-widest`} name="code" required autoFocus
              inputMode="numeric" autoComplete="one-time-code" maxLength={10} />
          </label>
        )}
        <Button type="submit" disabled={pending} className="h-10 w-full">
          {state.codeSent ? "Sign in" : "Email me a code"}
        </Button>
        {state.message && <p role="status" className="text-sm">{state.message}</p>}
      </form>
      {state.codeSent && (
        <a href="/sign-in" className="block text-sm underline underline-offset-4">Use another email</a>
      )}
    </div>
  );
}
