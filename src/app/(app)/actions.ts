"use server";

// Permissions are checked inside the database functions, so calling these directly can't bypass them.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sendInvitationEmail } from "@/lib/confirmation-email";
import { requireUser } from "@/lib/supabase/server";

const messages: Record<string, string> = {
  workspace_limit: "You can create up to 5 workspaces.",
  not_allowed: "You don't have permission to do that.",
  invalid_email: "Please enter a valid email address.",
  already_member: "This person is already in the workspace.",
  too_soon: "An invitation was just sent there. Try again in 10 minutes.",
  invite_limit: "Daily invitation limit reached. Try again tomorrow.",
  last_owner: "A workspace needs at least one owner.",
  invalid_invitation: "This invitation is no longer valid.",
  channel_limit: "A workspace can have up to 50 channels.",
  channel_exists: "A channel with this name already exists.",
  channel_name: "Use letters, numbers and hyphens, up to 40 characters.",
};

function explain(error: { message: string }) {
  if (!messages[error.message]) console.error("Database:", error.message);
  return messages[error.message] ?? "That didn't work. Please try again.";
}

const text = (formData: FormData, name: string) => String(formData.get(name) ?? "");

export async function createWorkspace(_previous: string, formData: FormData) {
  const { supabase } = await requireUser();
  const name = text(formData, "name").trim();
  if (name.length < 2 || name.length > 60) return "Use 2 to 60 characters.";
  const { data, error } = await supabase.rpc("create_workspace", { workspace_name: name });
  if (error) return explain(error);
  redirect(`/app/${data}`);
}

export async function invite(_previous: string, formData: FormData) {
  const { supabase } = await requireUser();
  const ws = text(formData, "workspace");
  const email = text(formData, "email").trim().toLowerCase();
  const { data: token, error } = await supabase.rpc("create_invitation", {
    ws,
    invite_email: email,
    invite_role: text(formData, "role") === "admin" ? "admin" : "member",
  });
  if (error) return explain(error);
  revalidatePath(`/app/${ws}`);

  const { data: workspace } = await supabase.from("workspaces").select("name").eq("id", ws).single();
  try {
    await sendInvitationEmail(email, workspace?.name ?? "a team", String(token));
  } catch (mailError) {
    console.error("Invitation email:", mailError);
    return "The invitation was saved, but the email failed. Try again in 10 minutes.";
  }
  return `Invitation sent to ${email}.`;
}

export async function revokeInvitation(_previous: string, formData: FormData) {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("revoke_invitation", { invitation: text(formData, "invitation") });
  if (error) return explain(error);
  revalidatePath(`/app/${text(formData, "workspace")}`);
  return "";
}

export async function removeMember(_previous: string, formData: FormData) {
  const { supabase, userId } = await requireUser();
  const ws = text(formData, "workspace");
  const member = text(formData, "member");
  const { error } = await supabase.rpc("remove_member", { ws, member });
  if (error) return explain(error);
  if (member === userId) redirect("/app");
  revalidatePath(`/app/${ws}`);
  return "";
}

export async function changeRole(_previous: string, formData: FormData) {
  const { supabase } = await requireUser();
  const ws = text(formData, "workspace");
  const { error } = await supabase.rpc("set_member_role", {
    ws,
    member: text(formData, "member"),
    new_role: text(formData, "role"),
  });
  if (error) return explain(error);
  revalidatePath(`/app/${ws}`);
  return "Role saved.";
}

export async function acceptInvitation(_previous: string, formData: FormData) {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("accept_invitation", { token: text(formData, "token") });
  if (error) return explain(error);
  redirect(`/app/${data}`);
}

export async function createChannel(_previous: string, formData: FormData) {
  const { supabase } = await requireUser();
  const ws = text(formData, "workspace");
  const name = text(formData, "name").trim().toLowerCase().replace(/\s+/g, "-");
  const { data, error } = await supabase.rpc("create_channel", { ws, channel_name: name });
  if (error) return explain(error);
  redirect(`/app/${ws}/c/${data}`);
}
