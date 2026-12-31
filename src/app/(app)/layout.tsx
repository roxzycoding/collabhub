import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/(auth)/sign-in/actions";
import Logo from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "CollabHub", robots: { index: false }, referrer: "no-referrer" };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="flex h-14 items-center justify-between border-b px-4">
        <Link href="/app"><Logo /></Link>
        <form action={signOut}>
          <Button type="submit" variant="ghost">Sign out</Button>
        </form>
      </header>
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-10">{children}</main>
    </>
  );
}
