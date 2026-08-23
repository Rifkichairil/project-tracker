"use client";

import { useState } from "react";
import { Calendar, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Popover, Select } from "radix-ui";
import { cn } from "@/lib/utils";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const displayDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}/${y}`;
};

const selectContentClass =
  "z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

/** Clean date picker chip with calendar popup. Matches the app's well/chip look. */
export function CalendarInput({
  value,
  onChange,
  placeholder = "mm/dd/yyyy",
  min,
  max,
  label,
  className,
}: {
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  min?: string;
  max?: string;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => {
    const d = value ? new Date(`${value}T00:00:00`) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const changeMonth = (delta: number) =>
    setView((v) => new Date(v.getFullYear(), v.getMonth() + delta, 1));

  const firstDay = new Date(view.getFullYear(), view.getMonth(), 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, d) => {
      const day = String(d + 1).padStart(2, "0");
      const month = String(view.getMonth() + 1).padStart(2, "0");
      return `${view.getFullYear()}-${month}-${day}`;
    }),
  ];

  const today = toISO(new Date());

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        className={cn(
          "flex h-10 w-full items-center gap-2.5 rounded-md bg-well px-3 text-left text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          className,
        )}
      >
        <Calendar className="size-[15px] shrink-0 text-ink-2" />
        <span className={cn("flex-1", !value && "text-ink-muted")}>
          {value ? displayDate(value) : placeholder}
        </span>
        <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className="z-50 rounded-lg border border-line bg-surface p-3 shadow-2xl"
        >
          {/* Month / Year row */}
          <div className="flex items-center justify-between px-1 pb-2">
            <button
              type="button"
              aria-label="Previous month"
              onClick={(e) => { e.stopPropagation(); changeMonth(-1); }}
              className="flex size-7 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-well hover:text-ink"
            >
              <ChevronLeft className="size-4" />
            </button>
            <div className="flex items-center gap-1">
              <Select.Root
                value={String(view.getMonth())}
                onValueChange={(m) => setView(new Date(view.getFullYear(), Number(m), 1))}
              >
                <Select.Trigger className="flex h-7 items-center gap-1 rounded-md bg-well px-2 font-heading text-[15px] font-semibold text-ink outline-none">
                  <Select.Value />
                  <Select.Icon>
                    <ChevronDown className="size-3.5 text-ink-2" />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                    <Select.Viewport className="max-h-[240px]">
                      {MONTHS.map((m, i) => (
                        <Select.Item
                          key={m}
                          value={String(i)}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                        >
                          <Select.ItemText>{m}</Select.ItemText>
                          {i === view.getMonth() && <Check className="size-4 text-accent-strong" />}
                        </Select.Item>
                      ))}
                    </Select.Viewport>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
              <span className="font-heading text-[15px] font-semibold text-ink">
                {view.getFullYear()}
              </span>
            </div>
            <button
              type="button"
              aria-label="Next month"
              onClick={(e) => { e.stopPropagation(); changeMonth(1); }}
              className="flex size-7 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-well hover:text-ink"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Day grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
              <span key={d} className="pb-1 text-center font-mono text-[10px] uppercase text-ink-muted">
                {d}
              </span>
            ))}
            {cells.map((iso, i) =>
              iso === null ? (
                <span key={i} />
              ) : (
                <button
                  key={i}
                  type="button"
                  disabled={Boolean((min && iso < min) || (max && iso > max))}
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md text-[13px] transition-colors",
                    iso === value
                      ? "bg-accent-strong font-semibold text-on-accent"
                      : iso === today
                        ? "bg-accent-soft font-medium text-accent-strong"
                        : "text-ink hover:bg-well",
                    ((min && iso < min) || (max && iso > max)) && "cursor-not-allowed opacity-30",
                  )}
                >
                  {Number(iso.slice(-2))}
                </button>
              )
            )}
          </div>

          {/* Footer: Clear + Today */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onChange(""); setOpen(false); }}
              className="rounded-md px-2 py-1 text-[12px] text-accent-strong transition-colors hover:bg-accent-soft"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onChange(today); setOpen(false); }}
              className="rounded-md px-2 py-1 text-[12px] text-accent-strong transition-colors hover:bg-accent-soft"
            >
              Today
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
