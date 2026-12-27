import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Mail, UserPlus } from "lucide-react";
import { Footer } from "@/components/landing/sections/footer";
import { Button } from "@/components/ui/button";
import { instagramUrl, owner } from "@/config/site";

export const metadata: Metadata = {
  title: "Community — CollabHub",
  description: "Follow how CollabHub is built, share your ideas and join the waitlist.",
};

const ways = [
  {
    icon: Camera,
    title: "Follow the build",
    text: "I share progress, mistakes and decisions on Instagram.",
    label: "Open Instagram",
    href: instagramUrl,
  },
  {
    icon: Mail,
    title: "Tell me your problem",
    text: "Where does your team lose track? Your answer helps decide what I build.",
    label: "Write to me",
    href: `mailto:${owner.email}?subject=My%20team%27s%20problem`,
  },
  {
    icon: UserPlus,
    title: "Join the waitlist",
    text: "Get an email when CollabHub launches.",
    label: "Join the waitlist",
    href: "/about#waitlist",
  },
];

const questions = [
  "Where do your decisions and tasks get lost today?",
  "Which tools does your team use, and what annoys you about them?",
  "What should an AI teammate never do?",
];

export default function CommunityPage() {
  return (
    <div className="overflow-x-clip font-[family-name:var(--font-geist-sans)]">
      <main>
        <section className="relative px-5 pt-16 pb-20 sm:pt-24">
          <div aria-hidden="true" className="bg-dots absolute inset-x-0 top-0 -z-10 h-[420px] mask-b-from-40%" />
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl animate-rise text-center">
              <h1 className="text-5xl font-semibold tracking-tighter text-balance sm:text-6xl">Build it with me</h1>
              <p className="mx-auto mt-5 max-w-md text-lg text-muted-foreground">
                The community is just getting started. This is how you can take part today.
              </p>
            </div>
            <ul className="mt-14 grid gap-4 md:grid-cols-3">
              {ways.map(({ icon: Icon, title, text, label, href }) => (
                <li key={title} className="flex flex-col rounded-3xl border bg-muted/50 p-6 sm:p-8">
                  <span className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                    <Icon className="size-5" />
                  </span>
                  <h2 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h2>
                  <p className="mt-2 mb-8 text-muted-foreground">{text}</p>
                  <Button
                    variant="outline"
                    className="mt-auto h-12 rounded-full text-base font-semibold"
                    nativeButton={false}
                    render={href.startsWith("/") ? <Link href={href} /> : <a href={href} />}
                  >
                    {label}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="dark bg-background px-5 py-20 text-foreground">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-4xl font-semibold tracking-tight">What I want to know</h2>
            <ul className="mt-8 divide-y border-y">
              {questions.map((question) => (
                <li key={question} className="py-5 text-lg">{question}</li>
              ))}
            </ul>
            <p className="mt-6 text-muted-foreground">Send me a message on Instagram or by email. I read all of it.</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
