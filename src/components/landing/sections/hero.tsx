import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppPreview } from "./app-preview";

export function Hero() {
  return (
    <section className="relative px-5 pt-16 pb-20 sm:pt-24">
      <div aria-hidden="true" className="bg-dots absolute inset-x-0 top-0 -z-10 h-[520px] mask-b-from-40%" />
      <div
        aria-hidden="true"
        className="glow-primary absolute top-40 left-1/2 -z-10 h-[420px] w-[820px] max-w-full -translate-x-1/2 opacity-35 blur-3xl"
      />
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl animate-rise text-center">
          <p className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 font-mono text-xs text-muted-foreground shadow-soft">
            <span className="size-1.5 rounded-full bg-sidebar-primary" />
            Coming soon · Chat · Calls · Tasks · Memory
          </p>
          <h1 className="mt-6 text-5xl leading-[1.02] font-semibold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
            The team hub that{" "}
            <span className="relative whitespace-nowrap">
              <span aria-hidden="true" className="absolute inset-x-0 bottom-1 -z-10 h-[38%] rounded-sm bg-primary" />
              never forgets
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-pretty text-muted-foreground">
            CollabHub is where small teams chat, call and plan — with an AI teammate that remembers every decision, task
            and deadline, so nobody has to scroll back.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              className="h-12 rounded-full px-7 text-base font-semibold"
              nativeButton={false}
              render={<Link href="/about#waitlist" />}
            >
              Join the waitlist <ArrowRight />
            </Button>
            <Button
              variant="outline"
              className="h-12 rounded-full px-7 text-base"
              nativeButton={false}
              render={<Link href="#features" />}
            >
              See what it does
            </Button>
          </div>
        </div>
        <div className="mt-16 animate-rise [animation-delay:150ms]">
          <AppPreview />
        </div>
      </div>
    </section>
  );
}
