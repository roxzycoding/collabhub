import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Cta() {
  return (
    <section id="start" className="scroll-mt-16 px-5 py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-4xl bg-primary px-6 py-16 text-center text-primary-foreground sm:py-24">
        <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-40" />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-4xl font-semibold tracking-tighter text-balance sm:text-6xl">
            Stop scrolling back. Start remembering.
          </h2>
          <p className="mx-auto mt-5 max-w-md text-lg">
            Set up your team&apos;s hub in a couple of minutes and invite everyone with a link.
          </p>
          <Button
            className="mt-8 h-12 rounded-full bg-foreground px-7 text-base font-semibold text-background hover:bg-foreground/85"
            nativeButton={false}
            render={<Link href="/get-started" />}
          >
            Create your team hub <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}