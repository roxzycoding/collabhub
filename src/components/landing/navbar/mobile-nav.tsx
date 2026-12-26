"use client";

import * as React from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navItems } from "@/config/nav";
import Logo from "@/components/brand/logo";
import { appLaunched, getStartedHref } from "@/config/site";

export function MobileNav() {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" />}>
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle navigation menu</span>
      </SheetTrigger>
      <SheetContent side="right" className="flex flex-col justify-between">
        <div>
          <SheetHeader className="text-left">
            <SheetTitle>
              <Link href="/" onClick={() => setOpen(false)}>
                <Logo />
              </Link>
            </SheetTitle>
          </SheetHeader>
          <nav className="mt-8 flex flex-col gap-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="text-base font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-3 pt-4 border-t">
          {appLaunched && (
            <Button
              variant="ghost"
              className="w-full justify-center"
              nativeButton={false}
              render={<Link href="/sign-in" onClick={() => setOpen(false)} />}
            >
              Sign in
            </Button>
          )}
          <Button
            className="w-full justify-center"
            nativeButton={false}
            render={<Link href={getStartedHref} onClick={() => setOpen(false)} />}
          >
            Get Started
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
