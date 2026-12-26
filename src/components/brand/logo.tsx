export default function Logo() {
  return (
    <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
      <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
          <circle cx="25" cy="32" r="12" fill="none" stroke="currentColor" strokeWidth="6" />
          <circle cx="39" cy="32" r="12" fill="none" stroke="currentColor" strokeWidth="6" />
        </svg>
      </span>
      CollabHub
    </span>
  );
}
