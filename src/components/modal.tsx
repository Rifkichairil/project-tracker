"use client";

import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function Modal({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90vh] max-w-none sm:max-w-none gap-0 overflow-y-auto rounded-lg border-0 bg-surface p-0 text-ink shadow-2xl"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Dialog</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-5">
      <h2 className="font-heading text-[26px] font-semibold text-ink">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex size-[34px] shrink-0 items-center justify-center rounded-md bg-well text-ink-2 transition-colors hover:text-ink"
      >
        <X className="size-[15px]" />
      </button>
    </div>
  );
}

export function ModalFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-end gap-2 border-t border-line px-6 py-4">{children}</div>
  );
}
