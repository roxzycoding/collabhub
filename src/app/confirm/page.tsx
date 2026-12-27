import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/landing/sections/footer";
import { ConfirmForm } from "./confirm-form";

export const metadata: Metadata = {
  title: "Confirm your email — CollabHub",
  robots: { index: false },
  referrer: "no-referrer",
};

async function Confirm({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return <ConfirmForm token={typeof token === "string" ? token : ""} />;
}

export default function ConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  return (
    <div className="flex flex-1 flex-col font-[family-name:var(--font-geist-sans)]">
      <main className="bg-dots flex flex-1 items-center justify-center px-5 py-24 text-center">
        <div className="max-w-md">
          <Suspense>
            <Confirm searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
