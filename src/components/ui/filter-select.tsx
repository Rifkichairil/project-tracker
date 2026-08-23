"use client";

import { ChevronDown } from "lucide-react";
import { Popover } from "radix-ui";
import { useState } from "react";
import { Combobox } from "@/components/ui/combobox";

/**
 * Toolbar filter chip backed by the searchable Combobox panel.
 * Same props API as the old DropdownMenu-based FilterSelect.
 */
export function FilterSelect<T extends string>({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: T | null;
  options: readonly T[] | string[];
  onSelect: (v: T | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const display = value ?? label;
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="flex h-9 items-center gap-1.5 rounded-lg border border-ink/10 bg-well px-3 text-[13px] text-ink-2 outline-none transition-colors hover:bg-ink/5 data-[state=open]:bg-ink/5">
        {display}
        <ChevronDown className="size-[13px] text-ink-muted" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={4} className="z-50">
          <Combobox
            items={options.map((o) => ({ value: o, label: o }))}
            value={value}
            onSelect={(v) => {
              onSelect(v as T | null);
              setOpen(false);
            }}
            nullable
            nullLabel={label}
            searchPlaceholder={`Search ${label.toLowerCase()}…`}
            contentClassName="w-[200px]"
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

