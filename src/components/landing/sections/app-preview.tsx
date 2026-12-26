import { AtSign, Brain, CalendarClock, Check, Hash, Sparkles, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import { MemberAvatar, type Member } from "./member-avatar";

const channels = ["general", "northwind", "design", "launch"];

const memories = [
  { fact: "Board meeting is Jan 14", source: "Call · Dec 3" },
  { fact: "Mara owns the first draft", source: "#northwind · today" },
  { fact: "Budget capped at 12k", source: "#northwind · Nov 20" },
];

const sidebarLabel = "text-xs font-medium tracking-wide text-muted-foreground uppercase";
const chip =
  "inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground";

function Message({ member, name, time, children }: { member: Member; name: string; time: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <MemberAvatar member={member} />
      <div className="min-w-0">
        <p className="text-sm font-semibold">
          {name} <span className="ml-1 font-mono text-xs font-normal text-muted-foreground">{time}</span>
        </p>
        <div className="mt-0.5 text-sm leading-relaxed text-foreground/85">{children}</div>
      </div>
    </div>
  );
}

export function AppPreview() {
  return (
    <div className="overflow-hidden rounded-3xl border bg-card shadow-lift">
      <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-3">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-2.5 rounded-full bg-chart-1" />
        ))}
        <span className="ml-3 font-mono text-xs text-muted-foreground">collabhub.app / northwind</span>
      </div>

      <div className="grid md:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[190px_minmax(0,1fr)_260px]">
        <aside className="hidden border-r bg-sidebar p-4 md:block">
          <p className={sidebarLabel}>Chats</p>
          <ul className="mt-2 space-y-0.5 text-sm">
            {channels.map((channel) => (
              <li
                key={channel}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground",
                  channel === "northwind" && "bg-sidebar-accent font-medium text-foreground"
                )}
              >
                <Hash className="size-3.5" />
                {channel}
              </li>
            ))}
          </ul>
          <p className={cn(sidebarLabel, "mt-6")}>Live now</p>
          <div className="mt-2 flex items-center gap-2 rounded-md border bg-background px-2 py-2 text-sm">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary" />
              <span className="relative inline-flex size-2 rounded-full bg-sidebar-primary" />
            </span>
            <span className="truncate">Standup · 3</span>
          </div>
        </aside>

        <div className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between border-b px-5 py-3">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Hash className="size-4" />
              northwind
            </p>
            <div className="flex -space-x-2">
              {(["mara", "jonas", "priya"] as const).map((member) => (
                <MemberAvatar key={member} member={member} className="size-6 ring-2 ring-card" />
              ))}
            </div>
          </div>

          <div className="space-y-5 p-5">
            <Message member="mara" name="Mara" time="10:02">
              Kickoff with Northwind went well. They want a first draft before their board meeting.
            </Message>
            <Message member="jonas" name="Jonas" time="10:04">
              <span className="rounded-md bg-primary/40 px-1 py-0.5 font-medium text-primary-foreground">@ai</span> when
              is their board meeting again? And who owns the draft?
            </Message>
            <div className="flex gap-3">
              <span aria-hidden="true" className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Sparkles className="size-4" />
              </span>
              <div className="min-w-0 rounded-2xl rounded-tl-sm border border-primary/50 bg-primary/10 px-4 py-3">
                <p className="text-sm font-semibold">CollabHub AI</p>
                <p className="mt-0.5 text-sm leading-relaxed text-foreground/85">
                  The board meets <strong className="font-semibold">Thursday, Jan 14</strong> — Priya mentioned it in the
                  Dec 3 call. Mara owns the draft. I&apos;ll nudge you both on Friday.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={chip}>
                    <Video className="size-3" />
                    From call · Dec 3
                  </span>
                  <span className={chip}>
                    <Check className="size-3" />
                    Deadline set · Jan 11
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-auto border-t p-4">
            <div className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2.5 text-sm text-muted-foreground">
              <AtSign className="size-4" />
              Message #northwind — type @ai to ask
            </div>
          </div>
        </div>

        <aside className="hidden border-l bg-muted/40 p-5 lg:block">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Brain className="size-4" /> Remembered
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {memories.map((memory) => (
              <li key={memory.fact} className="rounded-xl border bg-card p-3 shadow-soft">
                <p className="font-medium">{memory.fact}</p>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">{memory.source}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex items-center gap-2 text-sm font-semibold">
            <CalendarClock className="size-4" /> Up next
          </p>
          <div className="mt-3 rounded-xl bg-foreground p-3 text-background">
            <p className="text-sm font-medium">Northwind first draft</p>
            <p className="mt-0.5 font-mono text-xs text-background/60">Mon, Jan 11 · Mara</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
