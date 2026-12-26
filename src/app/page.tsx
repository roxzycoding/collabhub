import type { Metadata } from "next";
import { Cta } from "@/components/landing/sections/cta";
import { Features } from "@/components/landing/sections/features";
import { Footer } from "@/components/landing/sections/footer";
import { Hero } from "@/components/landing/sections/hero";
import { HowItWorks } from "@/components/landing/sections/how-it-works";

export const metadata: Metadata = {
    title: "CollabHub - the collab hub that remembers",
    description: "Team chat, calls and tasks for small teams, with an AI teammate that remembers every decision and deadline.",
};

export default function Home() {
    return (
        <div className="overflow-x-clip font-[family-name:var(--font-geist-sans)]">
            <main>
                <Hero />
                <Features />
                <HowItWorks />
                <Cta />
            </main>
            <Footer />
        </div>
    );
}