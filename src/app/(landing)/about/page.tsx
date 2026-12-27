import type { Metadata } from "next";
import { WaitlistForm } from "@/components/landing/about/waitlist-form";
import { Footer } from "@/components/landing/sections/footer";
import { instagramUrl } from "@/config/site";

export const metadata: Metadata = {
  title: "About — CollabHub",
  description: "Why I'm building CollabHub, what it will always do, and how to follow along.",
};

const principles = [
  { title: "Your data is not for sale", text: "CollabHub will never sell user data." },
  {
    title: "You can check the source",
    text: "If an answer comes from your notes or calls, CollabHub will show exactly where it came from.",
  },
  {
    title: "No guessing in disguise",
    text: "If an answer comes from the AI model's general knowledge and not from your team, CollabHub will say so.",
  },
];

const status = [
  { title: "Now", text: "The website is taking shape. The app itself is not built yet." },
  { title: "Next", text: "Development of the app begins, and I share the progress in public." },
  {
    title: "Data",
    text: "Sign-in and the database will run on Supabase, most likely in Western Europe. AI answers will use Claude by Anthropic. Other data details are still open, and I'll share them as I decide them.",
  },
];

const heading = "text-4xl font-semibold tracking-tight text-balance";

export default function AboutPage() {
  return (
    <div className="overflow-x-clip font-[family-name:var(--font-geist-sans)]">
      <main>
        <section className="relative px-5 pt-16 pb-20 sm:pt-24">
          <div aria-hidden="true" className="bg-dots absolute inset-x-0 top-0 -z-10 h-[420px] mask-b-from-40%" />
          <div className="mx-auto max-w-3xl animate-rise">
            <h1 className="text-5xl font-semibold tracking-tighter text-balance sm:text-6xl">
              It started with a school project
            </h1>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted-foreground">
              <p>
                We had a group project, and no one knew what was already done, where we stood or who was doing what.
              </p>
              <p>A few years later, at work, I ran into the same problems.</p>
              <p className="text-foreground">
                So I&apos;m building CollabHub: one place to chat, call and plan, with an AI teammate that remembers
                decisions, tasks and deadlines.
              </p>
              <p>
                It&apos;s meant first for startups and agencies with small to medium teams. If your school group wants
                to use it, you&apos;re welcome too.
              </p>
              <p>
                Right now it&apos;s just me, working on the technical side. I&apos;m building in public, so you can see
                how it goes.
              </p>
            </div>
          </div>
        </section>

        <section className="dark bg-background px-5 py-20 text-foreground">
          <div className="mx-auto max-w-6xl">
            <h2 className={heading}>What I promise</h2>
            <ul className="mt-10 grid gap-8 md:grid-cols-3">
              {principles.map((item) => (
                <li key={item.title} className="border-t pt-5">
                  <h3 className="text-xl font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-muted-foreground">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="px-5 py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className={heading}>Where things stand</h2>
            <dl className="mt-8 divide-y border-y">
              {status.map((item) => (
                <div key={item.title} className="grid gap-2 py-5 sm:grid-cols-[6rem_minmax(0,1fr)]">
                  <dt className="font-semibold">{item.title}</dt>
                  <dd className="text-muted-foreground">{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="waitlist" className="scroll-mt-20 px-5 pb-20">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-4xl bg-primary px-6 py-16 text-center text-primary-foreground">
            <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-40" />
            <div className="relative">
              <h2 className={heading}>Be there from the start</h2>
              <p className="mx-auto mt-4 mb-8 max-w-md text-lg">Join the waitlist to hear when you can try CollabHub.</p>
              <WaitlistForm />
              {instagramUrl && (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-block font-semibold underline underline-offset-4"
                >
                  Follow the journey on Instagram
                </a>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
