import Logo from "@/components/brand/logo";

export function Footer() {
  return (
    <footer className="border-t px-5 py-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
        <Logo />
        <span>© 2026 CollabHub. The collab hub for small teams.</span>
      </div>
    </footer>
  );
}
