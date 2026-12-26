const steps = [
  {
    title: "Work like you already do",
    description: "Chat in channels, jump on a call, share files. No new habits, no forms to fill in.",
  },
  {
    title: "CollabHub quietly takes note",
    description: "Decisions, owners and dates are picked up from chats and calls and stored as team memory.",
  },
  {
    title: "Ask, or get nudged",
    description: "Type @ai for an answer with its source, and get a reminder before anything slips.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="dark scroll-mt-16 bg-background px-5 py-24 text-foreground">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <p className="font-mono text-xs tracking-wide text-primary uppercase">How it works · Coming soon</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            You talk. CollabHub keeps track.
          </h2>
          <p className="mt-4 max-w-sm text-muted-foreground">
            Built for teams of two to twenty who would rather do the work than document it.
          </p>
        </div>
        <ol className="divide-y border-y">
          {steps.map((step, index) => (
            <li key={step.title} className="grid gap-2 py-7 sm:grid-cols-[5rem_minmax(0,1fr)]">
              <span className="font-mono text-sm text-primary">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-xl font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-1.5 text-muted-foreground">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
