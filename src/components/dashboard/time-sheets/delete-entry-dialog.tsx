"use client";

import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { Entry } from "@/types";
import { formatEntryDate } from "@/data/entries";
import { Modal, ModalFooter } from "@/components/modal";
import { Button } from "@/components/ui/button";

export function DeleteEntryDialog({
  entry,
  onOpenChange,
  onConfirm,
}: {
  entry: Entry | null;
  onOpenChange: (open: boolean) => void;
  /** Returns false when the delete failed — the dialog stays open for a retry. */
  onConfirm: () => void | Promise<boolean>;
}) {
  const [deleting, setDeleting] = useState(false);

  const confirm = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      if ((await onConfirm()) !== false) onOpenChange(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal open={entry !== null} onOpenChange={onOpenChange}>
      {entry && (
        <div className="w-[440px] max-w-full">
          <div className="grid justify-items-center gap-4 px-8 pt-8 pb-6 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-danger-soft">
              <AlertTriangle className="size-[18px] text-danger" />
            </span>
            <div className="grid gap-1.5">
              <h2 className="font-heading text-[22px] font-semibold text-ink">Delete this entry?</h2>
              <p className="text-sm text-ink-2">
                This will permanently remove the entry from your time sheets. This action cannot be undone.
              </p>
            </div>
            <div className="grid w-full gap-0.5 rounded-md bg-well px-4 py-3 text-left">
              <span className="text-sm text-ink">{entry.project}</span>
              <span className="font-mono text-[11.5px] text-ink-muted">
                {formatEntryDate(entry.date)} · {entry.span} · {entry.hours}
              </span>
            </div>
          </div>
          <ModalFooter>
            <Button variant="secondary" className="h-9 px-4" disabled={deleting} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <span className="flex-1" />
            <Button
              className="h-9 bg-danger px-4 text-on-danger hover:bg-danger/85"
              disabled={deleting}
              onClick={confirm}
            >
              {deleting ? <Loader2 className="size-4 animate-spin" /> : null}
              {deleting ? "Deleting…" : "Delete Entry"}
            </Button>
          </ModalFooter>
        </div>
      )}
    </Modal>
  );
}
