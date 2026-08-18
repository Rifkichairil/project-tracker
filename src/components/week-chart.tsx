"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function WeekChart({ hours, activeIndex = 3 }: { hours: number[]; activeIndex?: number }) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="flex h-[112px] items-end gap-3">
      {hours.map((h, i) => (
        <div
          key={i}
          className="relative flex h-full w-5 flex-col items-center justify-end gap-1.5"
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
        >
          {hovered === i && (
            <div className="pointer-events-none absolute -top-10 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 font-mono text-[11px] leading-none text-bg shadow-sm">
              {h.toFixed(1)} h
            </div>
          )}
          {h === 0 ? (
            <div className="h-1 w-5 rounded-sm bg-line" />
          ) : (
            <div
              className={cn("w-5 rounded-sm", i === activeIndex ? "bg-accent-strong" : "bg-accent-soft")}
              style={{ height: h * 9.5 }}
            />
          )}
          <span className={cn("font-mono text-[11px]", i === activeIndex ? "text-accent-strong" : "text-ink-muted")}>
            {DAYS[i]}
          </span>
        </div>
      ))}
    </div>
  );
}
