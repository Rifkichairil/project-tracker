import { Timer } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({ size = "lg" }: { size?: "lg" | "sm" }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={cn(
          "flex items-center justify-center rounded-md bg-accent-soft",
          size === "lg" ? "size-8" : "size-[34px]",
        )}
      >
        <Timer className={cn("text-accent-strong", size === "lg" ? "size-4" : "size-[17px]")} />
      </div>
      <span className={cn("font-heading font-semibold text-ink", size === "lg" ? "text-[22px]" : "text-2xl")}>
        Gantt
      </span>
    </div>
  );
}
