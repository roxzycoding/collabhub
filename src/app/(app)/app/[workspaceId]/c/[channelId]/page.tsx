import { notFound } from "next/navigation";
import { Chat } from "@/components/app/chat/chat";
import { PAGE_SIZE, type Message } from "@/lib/chat";
import { requireUser } from "@/lib/supabase/server";

export default async function ChannelPage({ params }: { params: Promise<{ workspaceId: string; channelId: string }> }) {
  const { workspaceId, channelId } = await params;
  const { supabase, userId } = await requireUser(`/app/${workspaceId}/c/${channelId}`);

  // Row level security: other teams' rows come back empty, so they look like they don't exist.
  const [workspace, channels, members, messages, unread] = await Promise.all([
    supabase.from("workspaces").select("id, name").eq("id", workspaceId).maybeSingle(),
    supabase.from("channels").select("id, name").eq("workspace_id", workspaceId).order("created_at"),
    supabase.from("workspace_members").select("user_id, role, profiles(display_name)").eq("workspace_id", workspaceId),
    supabase.from("messages").select("*").eq("channel_id", channelId).order("id", { ascending: false }).limit(PAGE_SIZE),
    supabase.rpc("unread_counts", { ws: workspaceId }),
  ]);
  if (!workspace.data || !channels.data?.some((channel) => channel.id === channelId)) notFound();
  const failed = channels.error ?? members.error ?? messages.error ?? unread.error;
  if (failed) throw new Error(failed.message);

  const people = members.data as unknown as { user_id: string; role: string; profiles: { display_name: string } }[];
  const myRole = people.find((person) => person.user_id === userId)?.role;

  return (
    <Chat
      key={channelId}
      supabaseUrl={process.env.SUPABASE_URL!}
      supabaseKey={process.env.SUPABASE_PUBLISHABLE_KEY!}
      workspace={workspace.data}
      channels={channels.data}
      channelId={channelId}
      userId={userId}
      names={Object.fromEntries(people.map((person) => [person.user_id, person.profiles.display_name]))}
      canModerate={myRole === "owner" || myRole === "admin"}
      initialMessages={(messages.data as Message[]).reverse()}
      initialUnread={Object.fromEntries(
        (unread.data as { channel_id: string; unread: number }[]).map((row) => [row.channel_id, row.unread]),
      )}
    />
  );
}
