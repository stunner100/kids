import { cn } from "@/lib/cn";

export function Stepper({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className={cn(
              "h-7 w-7 rounded-full grid place-items-center text-xs font-semibold border",
              i <= current
                ? "bg-[var(--foreground)] text-[var(--background)] border-transparent"
                : "bg-transparent text-[var(--foreground)] border-[var(--border)] opacity-70",
            )}
          >
            {i + 1}
          </div>
          <div className={cn("text-xs", i <= current ? "opacity-90" : "opacity-55")}>
            {s}
          </div>
          {i < steps.length - 1 ? <div className="w-6 h-px bg-[var(--border)]" /> : null}
        </div>
      ))}
    </div>
  );
}

