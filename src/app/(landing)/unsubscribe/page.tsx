import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/landing/sections/footer";
import { UnsubscribeForm } from "./unsubscribe-form";

export const metadata: Metadata = {
  title: "Unsubscribe — CollabHub",
  robots: { index: false },
  referrer: "no-referrer",
};

async function Unsubscribe({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return <UnsubscribeForm token={typeof token === "string" ? token : ""} />;
}

export default function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  return (
    <div className="flex flex-1 flex-col font-[family-name:var(--font-geist-sans)]">
      <main className="bg-dots flex flex-1 items-center justify-center px-5 py-24 text-center">
        <div className="max-w-md">
          <Suspense>
            <Unsubscribe searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
