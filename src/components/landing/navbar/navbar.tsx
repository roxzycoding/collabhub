import Link from "next/link";
import { Button } from "@/components/ui/button";
import { navItems } from "@/config/nav";
import { MobileNav } from "./mobile-nav";
import Logo from "@/components/brand/logo";
import { appLaunched, getStartedHref } from "@/config/site";

export function Navbar() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-3 lg:px-8">

                <div className="flex items-center justify-start">
                    <Link href="/" className="flex items-center space-x-2">
                    <Logo />
                    </Link>
                </div>

                <nav className="hidden md:flex items-center justifycenter gap-8">
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {item.title}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center justify-end gap-4">
                    <div className="hidden md:flex items-center gap-4">
                        {appLaunched && (
                            <Button variant="ghost" nativeButton={false} render={<Link href="/sign-in" />}>
                                Sign in
                            </Button>
                        )}
                        <Button size="lg" className="rounded-lg px-6" nativeButton={false} render={<Link href={getStartedHref} />}>
                            Get Started
                        </Button>
                    </div>

                    <MobileNav />
                </div>

            </div>
        </header>
    );
}