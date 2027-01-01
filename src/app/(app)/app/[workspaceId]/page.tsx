import Link from "next/link";
import { notFound } from "next/navigation";
import { changeRole, createChannel, invite, removeMember, revokeInvitation } from "@/app/(app)/actions";
import { ActionForm } from "@/components/app/action-form";
import { input, list, row } from "@/components/app/styles";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/supabase/server";

type Member = { user_id: string; role: "owner" | "admin" | "member"; profiles: { display_name: string; email: string } };

export default async function WorkspacePage({ params }: { params: Promise<{ workspaceId: string }> }) {
  const { workspaceId } = await params;
  const { supabase, userId } = await requireUser(`/app/${workspaceId}`);

  // Returns nothing for other teams' workspaces, so they look like they don't exist.
  const { data: workspace } = await supabase.from("workspaces").select("id, name").eq("id", workspaceId).maybeSingle();
  if (!workspace) notFound();

  const { data, error } = await supabase
    .from("workspace_members")
    .select("user_id, role, profiles(display_name, email)")
    .eq("workspace_id", workspace.id)
    .order("joined_at");
  if (error) throw new Error(error.message);
  const members = data as unknown as Member[];
  const myRole = members.find((member) => member.user_id === userId)?.role;
  const manages = myRole === "owner" || myRole === "admin";

  const { data: invitations } = manages
    ? await supabase
        .from("invitations")
        .select("id, email, role")
        .eq("workspace_id", workspace.id)
        .is("closed_at", null)
        .gt("expires_at", new Date().toISOString())
    : { data: null };

  const { data: channels, error: channelError } = await supabase
    .from("channels")
    .select("id, name")
    .eq("workspace_id", workspace.id)
    .order("created_at");
  if (channelError) throw new Error(channelError.message);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">{workspace.name}</h1>

      <h2 className="mt-8 text-lg font-semibold">Channels</h2>
      <ul className={list}>
        {channels.map((channel) => (
          <li key={channel.id}>
            <Link href={`/app/${workspace.id}/c/${channel.id}`} className="block py-3 font-medium hover:underline">
              # {channel.name}
            </Link>
          </li>
        ))}
      </ul>
      <ActionForm action={createChannel} className={`${row} mt-3`}>
        <input type="hidden" name="workspace" value={workspace.id} />
        <input className={input} name="name" aria-label="Channel name" placeholder="new-channel" required maxLength={40} />
        <Button type="submit" variant="outline" className="h-10">Create channel</Button>
      </ActionForm>

      <h2 className="mt-10 text-lg font-semibold">Members</h2>
      <ul className={list}>
        {members.map((member) => {
          const self = member.user_id === userId;
          const removable = self || myRole === "owner" || (myRole === "admin" && member.role === "member");
          return (
            <li key={member.user_id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{member.profiles.display_name}{self && " (you)"}</p>
                <p className="truncate text-sm text-muted-foreground">{member.profiles.email}</p>
              </div>
              <div className="flex items-start gap-2">
                {myRole === "owner" ? (
                  <ActionForm action={changeRole} className="flex gap-2">
                    <input type="hidden" name="workspace" value={workspace.id} />
                    <input type="hidden" name="member" value={member.user_id} />
                    <select name="role" aria-label="Role" defaultValue={member.role} key={member.role} className="h-9 rounded-md border bg-background px-2 text-sm">
                      <option value="owner">Owner</option>
                      <option value="admin">Admin</option>
                      <option value="member">Member</option>
                    </select>
                    <Button type="submit" variant="outline">Save</Button>
                  </ActionForm>
                ) : (
                  <span className="py-2 text-sm text-muted-foreground capitalize">{member.role}</span>
                )}
                {removable && (
                  <ActionForm action={removeMember}>
                    <input type="hidden" name="workspace" value={workspace.id} />
                    <input type="hidden" name="member" value={member.user_id} />
                    <Button type="submit" variant="ghost">{self ? "Leave" : "Remove"}</Button>
                  </ActionForm>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {manages && (
        <>
          <h2 className="mt-10 mb-3 text-lg font-semibold">Invite someone</h2>
          <ActionForm action={invite} className={row}>
            <input type="hidden" name="workspace" value={workspace.id} />
            <input className={input} name="email" type="email" aria-label="Email" placeholder="name@company.com" required />
            <select name="role" aria-label="Role" className="h-10 rounded-md border bg-background px-2 text-sm">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <Button type="submit" className="h-10">Send invitation</Button>
          </ActionForm>

          {invitations && invitations.length > 0 && (
            <ul className={list}>
              {invitations.map((invitation) => (
                <li key={invitation.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="truncate">{invitation.email} · {invitation.role}, not accepted yet</span>
                  <ActionForm action={revokeInvitation}>
                    <input type="hidden" name="workspace" value={workspace.id} />
                    <input type="hidden" name="invitation" value={invitation.id} />
                    <Button type="submit" variant="ghost">Revoke</Button>
                  </ActionForm>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
