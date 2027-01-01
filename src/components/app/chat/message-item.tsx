"use client";

import { Paperclip } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import type { Message } from "@/lib/chat";

// False on the server, true in the browser: times are shown in the reader's time zone.
const subscribe = () => () => {};
const useInBrowser = () => useSyncExternalStore(subscribe, () => true, () => false);

export function MessageItem({ message, author, own, canDelete, onEdit, onDelete, onDownload }: {
  message: Message;
  author: string;
  own: boolean;
  canDelete: boolean;
  onEdit: (message: Message, body: string) => Promise<boolean>;
  onDelete: (message: Message) => void;
  onDownload: (message: Message) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const inBrowser = useInBrowser();
  const time = inBrowser
    ? new Date(message.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "";

  return (
    <li className="group">
      <p className="text-sm">
        <span className="font-semibold">{author}</span>{" "}
        <span className="text-muted-foreground">
          {time}{message.edited_at && !message.deleted_at && " (edited)"}
        </span>
      </p>
      {message.deleted_at ? (
        <p className="text-sm text-muted-foreground italic">Message deleted</p>
      ) : draft !== null ? (
        <div className="mt-1">
          <textarea
            className="w-full rounded-md border bg-background p-2 text-base"
            aria-label="Edit message"
            value={draft}
            maxLength={4000}
            autoFocus
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="flex gap-2">
            <Button type="button" onClick={async () => (await onEdit(message, draft)) && setDraft(null)}>Save</Button>
            <Button type="button" variant="ghost" onClick={() => setDraft(null)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <>
          {message.body && <p className="break-words whitespace-pre-wrap">{message.body}</p>}
          {message.file_path && (
            <button type="button" onClick={() => onDownload(message)} className="mt-1 flex max-w-full items-center gap-1 text-sm underline">
              <Paperclip className="size-4 shrink-0" />
              <span className="truncate">{message.file_name}</span>
              <span className="shrink-0 text-muted-foreground">({Math.max(1, Math.round((message.file_size ?? 0) / 1024))} KB)</span>
            </button>
          )}
          {/* Always visible on touch screens, on hover or keyboard focus with a mouse. */}
          {(own || canDelete) && (
            <div className="flex gap-3 text-xs text-muted-foreground md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100">
              {own && <button type="button" className="py-1 hover:underline" onClick={() => setDraft(message.body)}>Edit</button>}
              {canDelete && (
                <button
                  type="button"
                  className="py-1 hover:underline"
                  onClick={() => (confirming ? onDelete(message) : setConfirming(true))}
                  onBlur={() => setConfirming(false)}
                >
                  {confirming ? "Really delete?" : "Delete"}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </li>
  );
}
