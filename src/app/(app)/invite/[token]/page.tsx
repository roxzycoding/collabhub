import { acceptInvitation } from "@/app/(app)/actions";
import { ActionForm } from "@/components/app/action-form";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/supabase/server";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { supabase } = await requireUser(`/invite/${token}`);
  const { data } = await supabase.rpc("get_invitation", { token });
  const invitation = (data as { workspace_name: string; role: string }[] | null)?.[0];

  if (!invitation) {
    return (
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">This invitation doesn&apos;t work</h1>
        <p className="mt-3 text-muted-foreground">
          It may have expired, or it was sent to another address. Sign out and sign in with the invited email, or ask for a new one.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">Join {invitation.workspace_name}</h1>
      <p className="mt-3 mb-6 text-muted-foreground">You were invited as {invitation.role}.</p>
      {/* A button, not an automatic join: email scanners open links. */}
      <ActionForm action={acceptInvitation}>
        <input type="hidden" name="token" value={token} />
        <Button type="submit" className="h-10">Join workspace</Button>
      </ActionForm>
    </div>
  );
}
