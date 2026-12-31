"use client";

import { useActionState } from "react";

// A form that shows the message its server action returns.
export function ActionForm({ action, className, children }: {
  action: (previous: string, formData: FormData) => Promise<string>;
  className?: string;
  children: React.ReactNode;
}) {
  const [message, formAction, pending] = useActionState(action, "");
  return (
    <form action={formAction}>
      <fieldset disabled={pending} className={className}>{children}</fieldset>
      {message && <p role="status" className="mt-2 text-sm font-medium">{message}</p>}
    </form>
  );
}
