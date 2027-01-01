export type Message = {
  id: number;
  channel_id: string;
  author_id: string | null;
  body: string;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  created_at: string;
  edited_at: string | null;
  deleted_at: string | null;
};

export type Channel = { id: string; name: string };

export const PAGE_SIZE = 50;
export const MAX_FILE_BYTES = 10 * 1024 * 1024; // same limit as the storage bucket

const errors: Record<string, string> = {
  not_allowed: "You don't have permission to do that.",
  empty_message: "Write something first.",
  too_long: "Messages can be up to 4000 characters.",
  slow_down: "You're sending very fast. Wait a minute.",
  invalid_file: "The file couldn't be attached.",
};

export const explainChat = (error: { message: string }) => errors[error.message] ?? "That didn't work. Please try again.";

// Adds new messages and replaces changed ones, ordered by id.
export function merge(current: Message[], incoming: Message[]) {
  const byId = new Map(current.map((message) => [message.id, message]));
  incoming.forEach((message) => byId.set(message.id, message));
  return [...byId.values()].sort((a, b) => a.id - b.id);
}
