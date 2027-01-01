"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { explainChat, merge, PAGE_SIZE, type Channel, type Message } from "@/lib/chat";
import { browserClient } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";
import { Composer } from "./composer";
import { MessageItem } from "./message-item";

type Props = {
  supabaseUrl: string;
  supabaseKey: string;
  workspace: { id: string; name: string };
  channels: Channel[];
  channelId: string;
  userId: string;
  names: Record<string, string>;
  canModerate: boolean;
  initialMessages: Message[];
  initialUnread: Record<string, number>;
};

export function Chat(props: Props) {
  const { workspace, channels, channelId, userId, names, canModerate, initialMessages } = props;
  const router = useRouter();
  const [supabase] = useState(() => browserClient(props.supabaseUrl, props.supabaseKey));
  const [messages, setMessages] = useState(initialMessages);
  const [unread, setUnread] = useState(props.initialUnread);
  const [hasOlder, setHasOlder] = useState(initialMessages.length === PAGE_SIZE);
  const [live, setLive] = useState(true);
  const [error, setError] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const known = useRef(names);
  useEffect(() => {
    known.current = names;
  }, [names]);

  const loadUnread = useCallback(async () => {
    const { data } = await supabase.rpc("unread_counts", { ws: workspace.id });
    if (data) {
      setUnread(Object.fromEntries((data as { channel_id: string; unread: number }[]).map((r) => [r.channel_id, r.unread])));
    }
  }, [supabase, workspace.id]);

  // Fetches the newest messages. Used after (re)connecting, so nothing is missed.
  const sync = useCallback(async () => {
    const { data } = await supabase.from("messages").select("*").eq("channel_id", channelId)
      .order("id", { ascending: false }).limit(PAGE_SIZE);
    if (!data) return;
    const latest = (data as Message[]).reverse();
    setMessages((current) => {
      // More was missed than one page: start over, "Load older" fills the rest.
      const gap = latest.length === PAGE_SIZE && (current.at(-1)?.id ?? 0) < latest[0].id;
      if (gap) setHasOlder(true);
      return gap ? latest : merge(current, latest);
    });
    loadUnread();
  }, [supabase, channelId, loadUnread]);

  useEffect(() => {
    let stopped = false;
    const subscription = supabase.channel(`chat:${channelId}`).on(
      "postgres_changes",
      // No channel filter: new messages elsewhere update the unread counts.
      { event: "*", schema: "public", table: "messages" },
      (payload) => {
        const message = payload.new as Message;
        if (message.channel_id !== channelId) {
          loadUnread();
          return;
        }
        setMessages((current) => merge(current, [message]));
        // Someone who joined after this page was loaded.
        if (message.author_id && !known.current[message.author_id]) router.refresh();
      },
    );
    // Realtime needs the user's token first, otherwise row level security hides everything.
    supabase.realtime.setAuth().then(() => {
      if (stopped) return;
      subscription.subscribe((status) => {
        setLive(status === "SUBSCRIBED");
        if (status === "SUBSCRIBED") sync();
      });
    });
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisible);
      supabase.removeChannel(subscription);
    };
  }, [supabase, channelId, router, sync, loadUnread]);

  // Mark as read while the tab is actually visible.
  const lastId = messages.at(-1)?.id;
  useEffect(() => {
    if (!lastId) return;
    const mark = () => {
      if (document.visibilityState !== "visible") return;
      supabase.rpc("mark_read", { channel: channelId, up_to: lastId }).then(({ error }) => {
        if (!error) setUnread((current) => ({ ...current, [channelId]: 0 }));
      });
    };
    mark();
    document.addEventListener("visibilitychange", mark);
    return () => document.removeEventListener("visibilitychange", mark);
  }, [supabase, channelId, lastId]);

  // Follow new messages, unless the user scrolled up to read.
  useLayoutEffect(() => {
    const box = scroller.current;
    if (box && atBottom.current) box.scrollTop = box.scrollHeight;
  }, [messages]);

  async function loadOlder() {
    const { data, error } = await supabase.from("messages").select("*").eq("channel_id", channelId)
      .lt("id", messages[0].id).order("id", { ascending: false }).limit(PAGE_SIZE);
    if (error) return setError(explainChat(error));
    atBottom.current = false;
    setHasOlder(data.length === PAGE_SIZE);
    setMessages((current) => merge(current, data as Message[]));
  }

  async function edit(message: Message, body: string) {
    const { data, error } = await supabase.rpc("edit_message", { message: message.id, message_body: body });
    setError(error ? explainChat(error) : "");
    if (error) return false;
    setMessages((current) => merge(current, [data as Message]));
    return true;
  }

  async function remove(message: Message) {
    const { data, error } = await supabase.rpc("delete_message", { message: message.id });
    setError(error ? explainChat(error) : "");
    if (error) return;
    setMessages((current) => merge(current, [data as Message]));
    if (message.file_path) await supabase.storage.from("files").remove([message.file_path]);
  }

  async function download(message: Message) {
    // A short-lived link that always downloads, so a file is never opened as a web page.
    const { data, error } = await supabase.storage.from("files")
      .createSignedUrl(message.file_path!, 60, { download: message.file_name ?? true });
    if (error) return setError("The file couldn't be downloaded.");
    window.location.assign(data.signedUrl);
  }

  const current = channels.find((channel) => channel.id === channelId);

  return (
    <div className="flex h-[calc(100dvh-7.5rem)] flex-col gap-3 md:flex-row md:gap-6">
      <nav aria-label="Channels" className="shrink-0 md:w-48">
        <Link href={`/app/${workspace.id}`} className="block truncate text-sm font-semibold hover:underline">
          {workspace.name}
        </Link>
        <ul className="mt-2 flex gap-1 overflow-x-auto md:flex-col">
          {channels.map((channel) => {
            const count = channel.id === channelId ? 0 : (unread[channel.id] ?? 0);
            return (
              <li key={channel.id}>
                <Link
                  href={`/app/${workspace.id}/c/${channel.id}`}
                  aria-current={channel.id === channelId ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm whitespace-nowrap hover:bg-muted",
                    channel.id === channelId && "bg-muted font-medium",
                    count > 0 && "font-semibold",
                  )}
                >
                  # {channel.name}
                  {count > 0 && (
                    <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                      {count > 99 ? "99+" : count}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <section className="flex min-h-0 min-w-0 flex-1 flex-col">
        <h1 className="border-b pb-2 text-lg font-semibold"># {current?.name}</h1>
        <div
          ref={scroller}
          className="min-h-0 flex-1 overflow-y-auto py-3"
          onScroll={(event) => {
            const box = event.currentTarget;
            atBottom.current = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
          }}
        >
          {hasOlder && (
            <div className="text-center">
              <Button type="button" variant="ghost" onClick={loadOlder}>Load older messages</Button>
            </div>
          )}
          {messages.length === 0 && <p className="text-muted-foreground">No messages yet. Say hello.</p>}
          <ul className="space-y-3">
            {messages.map((message) => (
              <MessageItem
                key={message.id}
                message={message}
                author={(message.author_id && names[message.author_id]) || "Former member"}
                own={message.author_id === userId}
                canDelete={message.author_id === userId || canModerate}
                onEdit={edit}
                onDelete={remove}
                onDownload={download}
              />
            ))}
          </ul>
        </div>
        {!live && <p role="status" className="text-sm text-muted-foreground">Connecting to live updates…</p>}
        {error && <p role="alert" className="text-sm font-medium">{error}</p>}
        <Composer
          supabase={supabase}
          channelId={channelId}
          onSent={(message) => {
            atBottom.current = true;
            setMessages((current) => merge(current, [message]));
          }}
        />
      </section>
    </div>
  );
}
