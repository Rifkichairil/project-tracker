import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">{label}</span>
        {hint && <span className="font-mono text-[11px] text-ink-muted">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

const wellClasses =
  "flex w-full items-center rounded-md border-0 bg-well px-3 text-sm text-ink outline-none placeholder:text-ink-muted focus-visible:ring-2 focus-visible:ring-ring/50";

export function WellInput({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(wellClasses, "h-10", className)} {...props} />;
}

export function WellTextarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(wellClasses, "min-h-[80px] py-2.5", className)} {...props} />;
}
