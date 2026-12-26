import { AtSign, Bell, Brain, CalendarClock, Check, Mic, MicOff, MonitorUp, PhoneOff, Sparkles, Video, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { MemberAvatar, type Member } from "./member-avatar";

const timeline = [
  { when: "3 weeks ago · #product", what: "Pricing is per seat, not per workspace" },
  { when: "Last Tuesday · Standup call", what: "Ben is out Jan 4–8, Lena covers support" },
  { when: "Yesterday · #launch", what: "Launch moved to Feb 2 after legal review" },
];

const tasks: { title: string; due: string; member: Member; done?: boolean; reminder?: boolean }[] = [
  { title: "Send Northwind first draft", due: "Mon, Jan 11", member: "mara", reminder: true },
  { title: "Book venue for offsite", due: "Fri, Jan 15", member: "jonas" },
  { title: "Renew domain", due: "Done", member: "priya", done: true },
];

const callers: { name: string; member: Member; speaking?: boolean; muted?: boolean }[] = [
  { name: "Mara", member: "mara", speaking: true },
  { name: "Jonas", member: "jonas", muted: true },
  { name: "Priya", member: "priya" },
];

const outgoing = "ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-foreground px-4 py-2.5 text-sm text-background";
const control = "flex size-8 items-center justify-center rounded-full bg-card";

function FeatureCard({ icon: Icon, label, title, description, className, children }: {
  icon: LucideIcon;
  label: string;
  title: string;
  description: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <article
      className={cn("flex flex-col gap-8 rounded-3xl border bg-muted/50 p-6 transition-shadow hover:shadow-soft sm:p-8", className)}
    >
      <div>
        <p className="inline-flex items-center gap-2 font-mono text-xs tracking-wide text-muted-foreground uppercase">
          <span className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Icon className="size-3.5" />
          </span>
          {label}
        </p>
        <h3 className="mt-4 text-2xl font-semibold tracking-tight">{title}</h3>
        <p className="mt-2 max-w-md text-muted-foreground">{description}</p>
      </div>
      <div className="mt-auto">{children}</div>
    </article>
  );
}

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 px-5 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-wide text-muted-foreground uppercase">Features · Coming soon</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Four tools your team already needs, sharing one memory.
          </h2>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-5">
          <FeatureCard
            icon={Brain}
            label="Long-term memory"
            title="Everything you decide, kept for good"
            description="CollabHub builds a living record of decisions, facts and context from every chat and call — and always shows where it came from."
            className="lg:col-span-3"
          >
            <ol className="relative space-y-3 border-l border-dashed pl-6">
              {timeline.map((entry) => (
                <li key={entry.what} className="relative">
                  <span className="absolute top-4 -left-[1.85rem] size-2.5 rounded-full border-2 border-card bg-sidebar-primary" />
                  <div className="rounded-2xl border bg-background p-4 shadow-soft">
                    <p className="font-mono text-xs text-muted-foreground">{entry.when}</p>
                    <p className="mt-1 text-sm font-medium">{entry.what}</p>
                  </div>
                </li>
              ))}
            </ol>
          </FeatureCard>

          <FeatureCard
            icon={AtSign}
            label="Team chats with @ai"
            title="Ask right where you talk"
            description="Mention @ai in any chat and get an answer drawn from your team's own history."
            className="lg:col-span-2"
          >
            <div className="space-y-3">
              <div className={outgoing}>
                <span className="rounded-md bg-primary px-1 py-0.5 font-medium text-primary-foreground">@ai</span> what did
                we agree on pricing?
              </div>
              <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-sm border border-primary/50 bg-primary/10 px-4 py-2.5 text-sm leading-relaxed">
                Per seat, not per workspace. Decided in #product three weeks ago — Lena and Ben both agreed.
              </div>
              <div className={outgoing}>Perfect, thanks</div>
            </div>
          </FeatureCard>

          <FeatureCard
            icon={CalendarClock}
            label="Tasks & deadlines"
            title="Said it once? It's tracked."
            description="“I'll send it Monday” becomes a task with an owner, a date and a timely reminder."
            className="lg:col-span-2"
          >
            <ul className="space-y-2">
              {tasks.map((task) => (
                <li key={task.title} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-background p-3 shadow-soft">
                  <span className={cn("flex size-5 items-center justify-center rounded-md border", task.done && "border-primary bg-primary text-primary-foreground")}>
                    {task.done && <Check className="size-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <p className={cn("truncate text-sm font-medium", task.done && "text-muted-foreground line-through")}>{task.title}</p>
                    <p className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
                      {task.reminder && <Bell className="size-3" />}
                      {task.due}
                    </p>
                  </div>
                  <MemberAvatar member={task.member} className="size-6" />
                </li>
              ))}
            </ul>
          </FeatureCard>

          <FeatureCard
            icon={Video}
            label="Team calls"
            title="Calls that leave a trail"
            description="Start a call from any chat. CollabHub listens in, writes the notes and files decisions and tasks into memory when you hang up."
            className="lg:col-span-3"
          >
            <div className="dark rounded-2xl bg-background p-3 text-foreground">
              <div className="grid grid-cols-3 gap-2">
                {callers.map(({ name, member, speaking, muted }) => {
                  const MicIcon = muted ? MicOff : Mic;
                  return (
                    <div key={name} className={cn("relative flex aspect-square items-center justify-center rounded-xl bg-card pb-4 sm:aspect-[4/3] sm:pb-0", speaking && "ring-2 ring-primary")}>
                      <MemberAvatar member={member} className="size-10 text-sm" />
                      <span className="absolute bottom-1.5 left-2 flex items-center gap-1 text-xs text-muted-foreground">
                        <MicIcon className="size-3" />
                        {name}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <p className="flex min-w-0 items-center gap-2 rounded-full bg-card px-3 py-2 text-xs text-muted-foreground">
                  <Sparkles className="size-3.5 shrink-0 text-primary" />
                  <span className="truncate">Taking notes · 2 decisions, 1 task so far</span>
                </p>
                <div aria-hidden="true" className="flex gap-1.5">
                  <span className={control}><Mic className="size-4" /></span>
                  <span className={control}><MonitorUp className="size-4" /></span>
                  <span className={cn(control, "bg-destructive text-destructive-foreground")}><PhoneOff className="size-4" /></span>
                </div>
              </div>
            </div>
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}
