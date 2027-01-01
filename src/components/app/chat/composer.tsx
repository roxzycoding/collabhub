"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { Paperclip } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { explainChat, MAX_FILE_BYTES, type Message } from "@/lib/chat";

export function Composer({ supabase, channelId, onSent }: {
  supabase: SupabaseClient;
  channelId: string;
  onSent: (message: Message) => void;
}) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const busy = useRef(false); // stops a double send before React has re-rendered

  function clearFile() {
    setFile(null);
    if (picker.current) picker.current.value = "";
  }

  async function send() {
    if (busy.current || (!text.trim() && !file)) return;
    busy.current = true;
    setSending(true);
    setError("");
    try {
      let path: string | null = null;
      if (file) {
        path = `${channelId}/${crypto.randomUUID()}`;
        const upload = await supabase.storage.from("files").upload(path, file);
        if (upload.error) return setError("The upload failed. The workspace may be out of storage.");
      }
      const { data, error } = await supabase.rpc("send_message", {
        channel: channelId,
        message_body: text,
        attachment_path: path,
        attachment_name: file?.name ?? null,
      });
      if (error) {
        if (path) await supabase.storage.from("files").remove([path]);
        return setError(explainChat(error));
      }
      onSent(data as Message);
      setText("");
      clearFile();
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  return (
    <div className="border-t pt-2">
      {error && <p role="alert" className="mb-1 text-sm font-medium">{error}</p>}
      {file && (
        <p className="mb-1 flex items-center gap-2 text-sm">
          <span className="truncate">{file.name}</span>
          <button type="button" className="underline" onClick={clearFile}>Remove</button>
        </p>
      )}
      <div className="flex items-end gap-2">
        <input
          ref={picker}
          type="file"
          hidden
          onChange={(event) => {
            const chosen = event.target.files?.[0] ?? null;
            if (chosen && chosen.size > MAX_FILE_BYTES) {
              setError("Files can be up to 10 MB.");
              return clearFile();
            }
            setError("");
            setFile(chosen);
          }}
        />
        <Button type="button" variant="outline" className="h-10" aria-label="Attach file" onClick={() => picker.current?.click()}>
          <Paperclip />
        </Button>
        <textarea
          className="max-h-40 min-h-10 w-full resize-none rounded-md border bg-background px-3 py-2 text-base outline-none [field-sizing:content] focus-visible:ring-3 focus-visible:ring-ring/50"
          rows={1}
          aria-label="Message"
          placeholder="Write a message"
          maxLength={4000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
        />
        <Button type="button" className="h-10" disabled={sending} onClick={send}>Send</Button>
      </div>
    </div>
  );
}
