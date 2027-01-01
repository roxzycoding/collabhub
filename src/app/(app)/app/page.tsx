import Link from "next/link";
import { createWorkspace } from "@/app/(app)/actions";
import { ActionForm } from "@/components/app/action-form";
import { input, list, row } from "@/components/app/styles";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/supabase/server";

export default async function WorkspacesPage() {
  const { supabase } = await requireUser();
  const { data: workspaces, error } = await supabase.from("workspaces").select("id, name").order("name");
  if (error) throw new Error(error.message);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">Your workspaces</h1>
      {workspaces.length === 0 ? (
        <p className="mt-3 text-muted-foreground">Create a workspace for your team, or open the invitation link you received.</p>
      ) : (
        <ul className={list}>
          {workspaces.map((workspace) => (
            <li key={workspace.id}>
              <Link href={`/app/${workspace.id}`} className="block py-3 font-medium hover:underline">{workspace.name}</Link>
            </li>
          ))}
        </ul>
      )}
      <h2 className="mt-10 mb-3 text-lg font-semibold">New workspace</h2>
      <ActionForm action={createWorkspace} className={row}>
        <input className={input} name="name" aria-label="Workspace name" placeholder="Team name" required minLength={2} maxLength={60} />
        <Button type="submit" className="h-10">Create workspace</Button>
      </ActionForm>
    </div>
  );
}
