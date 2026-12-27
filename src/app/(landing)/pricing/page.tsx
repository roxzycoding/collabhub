import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Footer } from "@/components/landing/sections/footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing — CollabHub",
  description: "Free, Team and Business plans for small teams, priced per user with monthly limits shared across the team.",
};

const plans = [
  {
    name: "Free",
    price: "€0",
    unit: "",
    summary: "Try CollabHub with a few people.",
    features: ["Up to 5 people", "30 @ai questions per user", "2 call hours for the whole team", "Fast AI model"],
  },
  {
    name: "Team",
    price: "€9",
    unit: "per user / month",
    summary: "For teams that work in CollabHub every day.",
    featured: true,
    features: [
      "2–20 people",
      "200 @ai questions per user",
      "4 call hours per user",
      "About 1 in 5 questions on our stronger model",
    ],
  },
  {
    name: "Business",
    price: "€19",
    unit: "per user / month",
    summary: "For teams that ask and call a lot.",
    features: [
      "2–20 people",
      "600 @ai questions per user",
      "8 call hours per user",
      "About 3 in 10 questions on our stronger model",
    ],
  },
];

const faqs = [
  {
    question: "How do the monthly limits work?",
    answer:
      "Limits are pooled across your team, so one busy person can use what others don't. A call hour counts once, however many people are on the call.",
  },
  {
    question: "What happens when we run out of questions?",
    answer:
      "@ai keeps answering with our fast model, within fair use. On Team and Business you can also add 100 stronger-model questions for €5.",
  },
  {
    question: "What happens when we run out of call hours?",
    answer:
      "Calls keep working, but without AI notes. On Team and Business you can keep the notes for €2 per extra hour.",
  },
  {
    question: "Which AI does CollabHub use?",
    answer:
      "Claude by Anthropic. Claude Haiku handles memory, call summaries and simple questions, and Claude Sonnet takes harder ones. Call audio is turned into text by a separate transcription service.",
  },
];

export default function PricingPage() {
  return (
    <div className="overflow-x-clip font-[family-name:var(--font-geist-sans)]">
      <main>
        <section className="relative px-5 pt-16 pb-20 sm:pt-24">
          <div aria-hidden="true" className="bg-dots absolute inset-x-0 top-0 -z-10 h-[420px] mask-b-from-40%" />
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl animate-rise text-center">
              <p className="mb-5 inline-flex rounded-full border bg-background px-3 py-1 font-mono text-xs text-muted-foreground shadow-soft">
                Coming soon · planned pricing
              </p>
              <h1 className="text-5xl font-semibold tracking-tighter text-balance sm:text-6xl">
                One memory for the whole team
              </h1>
              <p className="mx-auto mt-5 max-w-md text-lg text-muted-foreground">
                Pay per user. Questions and call hours are shared across your team each month.
              </p>
            </div>

            <div className="mt-14 grid gap-4 lg:grid-cols-3">
              {plans.map((plan) => (
                <article
                  key={plan.name}
                  className={cn(
                    "flex flex-col rounded-3xl border bg-muted/50 p-6 sm:p-8",
                    plan.featured && "border-primary bg-card shadow-lift ring-1 ring-primary"
                  )}
                >
                  <h2 className="text-2xl font-semibold tracking-tight">{plan.name}</h2>
                  <p className="mt-2 text-muted-foreground">{plan.summary}</p>
                  <p className="mt-6 flex items-baseline gap-2">
                    <span className="text-5xl font-semibold tracking-tighter">{plan.price}</span>
                    <span className="text-sm text-muted-foreground">{plan.unit}</span>
                  </p>
                  <ul className="mt-6 mb-8 space-y-3 border-t pt-6 text-sm">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                          <Check className="size-3.5" />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.featured ? "default" : "outline"}
                    className="mt-auto h-12 rounded-full text-base font-semibold"
                    nativeButton={false}
                    render={<Link href="/about#waitlist" />}
                  >
                    Join the waitlist
                  </Button>
                </article>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-muted-foreground">Prices exclude VAT.</p>
          </div>
        </section>

        <section className="px-5 pb-24">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-4xl font-semibold tracking-tight">Limits and extras</h2>
            <Accordion className="mt-8 border-y">
              {faqs.map((faq) => (
                <AccordionItem key={faq.question} value={faq.question}>
                  <AccordionTrigger className="py-5 text-base">{faq.question}</AccordionTrigger>
                  <AccordionContent className="pb-5 text-base text-muted-foreground">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
