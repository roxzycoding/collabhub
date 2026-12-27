import { Footer } from "@/components/landing/sections/footer";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="font-[family-name:var(--font-geist-sans)]">
      <main className="px-5 py-16 sm:py-24">
        <article className="mx-auto max-w-3xl leading-relaxed text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          <h1 className="text-5xl font-semibold tracking-tighter text-foreground">{title}</h1>
          {children}
        </article>
      </main>
      <Footer />
    </div>
  );
}
