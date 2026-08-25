"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const PAGE_SIZES = [20, 30, 50] as const;

export function DataTable({
  headers,
  footerLeft,
  footerRight,
  rows,
  pageSize: initialPageSize = 20,
  children,
}: {
  headers: { label: React.ReactNode; className?: string }[];
  /** Shown when `rows` is omitted (unpaginated mode). */
  footerLeft?: string;
  /** Extra label after the row range; shown alone when unpaginated. */
  footerRight?: string;
  /** Pass row nodes to enable pagination. */
  rows?: React.ReactNode[];
  pageSize?: number;
  children?: React.ReactNode;
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [prevLength, setPrevLength] = useState(rows?.length);

  // Reset to the first page whenever the row set changes shape.
  if (rows && prevLength !== rows.length) {
    setPrevLength(rows.length);
    setPage(1);
  }

  const paginated = rows !== undefined;
  const pageCount = Math.max(1, Math.ceil((rows?.length ?? 0) / pageSize));
  const safePage = Math.min(page, pageCount);
  const visible = paginated ? rows.slice((safePage - 1) * pageSize, safePage * pageSize) : children;

  const first = (safePage - 1) * pageSize + 1;
  const last = Math.min(safePage * pageSize, rows?.length ?? 0);

  return (
    <div className="overflow-hidden rounded-lg bg-surface">
      <div className="flex items-center gap-4 border-b border-line px-5 py-3">
        {headers.map((h, i) => (
          <div key={i} className={cn("font-mono text-[11px] uppercase tracking-wide text-ink-muted", h.className)}>
            {h.label}
          </div>
        ))}
      </div>
      <div className="divide-y divide-line [&>*]:animate-in [&>*]:fade-in-0 [&>*]:slide-in-from-bottom-1 [&>*]:duration-200 motion-reduce:[&>*]:animate-none">
        {visible}
      </div>
      <div className="flex items-center justify-between border-t border-line px-5 py-3 font-mono text-[11px]">
        {paginated ? (
          <>
            <span className="text-ink-muted">
              Showing {rows!.length === 0 ? 0 : first}–{last} of {rows!.length}
              {footerRight && ` · ${footerRight}`}
            </span>
            <div className="flex items-center gap-3">
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="cursor-pointer rounded-md border border-line bg-well px-2 py-1 text-[11px] text-ink-2 outline-none"
              >
                {PAGE_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s} / page
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-[26px] text-ink-muted hover:bg-well hover:text-ink disabled:opacity-40"
                  aria-label="Previous page"
                  disabled={safePage <= 1}
                  onClick={() => setPage(safePage - 1)}
                >
                  <ChevronLeft className="size-[13px]" />
                </Button>
                {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    aria-label={`Page ${p}`}
                    aria-current={p === safePage ? "page" : undefined}
                    className={cn(
                      "flex size-[26px] cursor-pointer items-center justify-center rounded-md transition-colors",
                      p === safePage ? "bg-accent-soft font-medium text-accent-strong" : "text-ink-2 hover:bg-well hover:text-ink",
                    )}
                  >
                    {p}
                  </button>
                ))}
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-[26px] text-ink-muted hover:bg-well hover:text-ink disabled:opacity-40"
                  aria-label="Next page"
                  disabled={safePage >= pageCount}
                  onClick={() => setPage(safePage + 1)}
                >
                  <ChevronRight className="size-[13px]" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            <span className="text-ink-muted">{footerLeft}</span>
            <span className="text-ink-2">{footerRight}</span>
          </>
        )}
      </div>
    </div>
  );
}
