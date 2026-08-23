"use client";

import { useMemo, useState } from "react";
import { Popover } from "radix-ui";
import { Check, ChevronDown, Search } from "lucide-react";

export type ComboboxItem = { value: string; label: string; hint?: string };

const triggerClass =
  "flex h-10 w-full items-center justify-between gap-2 rounded-md bg-well px-3 text-sm text-ink outline-none";
const contentClass =
  "z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

/**
 * Dropdown with the role-select look plus optional search. Single mode via
 * `value`/`onSelect`, multi mode via `selected`/`onToggle` (stays open).
 */
export function Combobox({
  items,
  value,
  onSelect,
  selected,
  onToggle,
  placeholder,
  searchPlaceholder = "Search…",
  nullable = false,
  nullLabel,
  triggerClassName,
  contentClassName,
  disabled = false,
}: {
  items: ComboboxItem[];
  value?: string | null;
  onSelect?: (value: string | null) => void;
  selected?: string[];
  onToggle?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  nullable?: boolean;
  nullLabel?: string;
  triggerClassName?: string;
  contentClassName?: string;
  disabled?: boolean;
}) {
  const multi = Boolean(onToggle);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.label.toLowerCase().includes(q) || (i.hint ?? "").toLowerCase().includes(q)) : items;
  }, [items, query]);

  const current = items.find((i) => i.value === value);

  function pick(itemValue: string) {
    if (multi && onToggle) {
      onToggle(itemValue);
      return;
    }
    onSelect?.(itemValue);
    setOpen(false);
    setQuery("");
  }

  return (
    <Popover.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQuery(""); }}>
      <Popover.Trigger disabled={disabled} className={triggerClassName ?? triggerClass}>
        <span className="truncate">
          {multi
            ? selected && selected.length > 0
              ? `${selected.length} selected`
              : placeholder
            : current?.label ?? nullLabel ?? placeholder}
        </span>
        <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          onWheelCapture={(e) => e.stopPropagation()}
          onTouchMoveCapture={(e) => e.stopPropagation()}
          className={`${contentClass} ${contentClassName ?? "min-w-[220px] max-w-[320px]"}`}
        >
          <div className="relative mb-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-[14px] -translate-y-1/2 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-8 w-full rounded-sm bg-well pl-8 pr-2 text-[13px] text-ink outline-none placeholder:text-ink-muted"
            />
          </div>
          <div
            className="max-h-[260px] overflow-y-auto overscroll-contain"
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
          >
            {nullable && (
              <button
                onClick={() => { onSelect?.(null); setOpen(false); }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-sm text-ink outline-none select-none hover:bg-well"
              >
                {nullLabel ?? "All"}
                {(multi ? (selected?.length ?? 0) === 0 : value === null) && <Check className="ml-auto size-4 text-accent-strong" />}
              </button>
            )}
            {filtered.map((item) => {
              const isSel = multi ? selected?.includes(item.value) : item.value === value;
              return (
                <button
                  key={item.value}
                  onClick={() => pick(item.value)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-sm text-ink outline-none select-none hover:bg-well"
                >
                  <span className="grid gap-0.5">
                    <span>{item.label}</span>
                    {item.hint && <span className="font-mono text-[11px] text-ink-muted">{item.hint}</span>}
                  </span>
                  {isSel && <Check className="ml-auto size-4 shrink-0 text-accent-strong" />}
                </button>
              );
            })}
            {filtered.length === 0 && !nullable && (
              <p className="px-2.5 py-2 text-[13px] text-ink-muted">No matches</p>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
