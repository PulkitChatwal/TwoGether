import { cn } from "@/lib/utils";

/** Two interlocking hearts — the TwoGether mark. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg
        viewBox="0 0 32 24"
        className="h-6 w-8"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M11 21C11 21 2 15.5 2 8.8C2 5.6 4.5 3 7.6 3C9.4 3 11 3.9 11 3.9C11 3.9 12.6 3 14.4 3C17.5 3 20 5.6 20 8.8C20 15.5 11 21 11 21Z"
          fill="rgb(var(--blush-500))"
          fillOpacity="0.95"
        />
        <path
          d="M21 21C21 21 12 15.5 12 8.8C12 5.6 14.5 3 17.6 3C19.4 3 21 3.9 21 3.9C21 3.9 22.6 3 24.4 3C27.5 3 30 5.6 30 8.8C30 15.5 21 21 21 21Z"
          fill="rgb(var(--plum-500))"
          fillOpacity="0.9"
        />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight">
        TwoGether
      </span>
    </span>
  );
}
