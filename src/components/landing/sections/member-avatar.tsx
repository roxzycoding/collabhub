import { cn } from "@/lib/utils";

const members = {
    mara: { initial: "M", color: "bg-foreground text-background" },
    jonas: { initial: "J", color: "bg-chart-1 text-foreground" },
    priya: { initial: "P", color: "bg-chart-3 text-background" },
};

export type Member = keyof typeof members;

export function MemberAvatar({ member, className }: { member: Member; className?: string }) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                members[member].color,
                className
            )}
        >
            {members[member].initial}
        </span>
    );
}