"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import { Toast } from "radix-ui";

type Variant = "success" | "error";

interface ToastItem {
  id: number;
  variant: Variant;
  title: string;
  description?: string;
}

type PushToast = (t: { variant?: Variant; title: string; description?: string }) => void;

const ToastContext = createContext<PushToast>(() => {});

/** Fire-and-forget toast: `const { toast } = useToast()` → `toast({ title: "Entry saved" })`. */
export const useToast = () => ({ toast: useContext(ToastContext) });

export function Toaster({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const toast = useCallback<PushToast>((t) => {
    const id = nextId.current++;
    setItems((prev) => [...prev.slice(-3), { id, variant: t.variant ?? "success", ...t }]);
  }, []);

  const dismiss = useCallback(
    (id: number) => setItems((prev) => prev.filter((i) => i.id !== id)),
    [],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <Toast.Provider swipeDirection="right" duration={4000}>
        {items.map((item) => (
          <Toast.Root
            key={item.id}
            duration={item.variant === "error" ? 7000 : undefined} // errors stay longer
            className="grid grid-cols-[auto_1fr_auto] items-start gap-x-2.5 gap-y-0.5 rounded-md border border-line bg-surface px-3.5 py-3 shadow-xl outline-none data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-2 data-closed:animate-out data-closed:fade-out-80 data-closed:slide-in-from-right-4 data-swipe-end:animate-out data-swipe-end:fade-out-80"
          >
            {item.variant === "error" ? (
              <span className="flex size-5 items-center justify-center rounded-full bg-danger-soft">
                <AlertTriangle className="size-3 text-danger" />
              </span>
            ) : (
              <span className="flex size-5 items-center justify-center rounded-full bg-accent-soft">
                <Check className="size-3 text-accent-strong" />
              </span>
            )}
            <div className="min-w-0">
              <Toast.Title className="text-sm font-medium text-ink">{item.title}</Toast.Title>
              {item.description && (
                <Toast.Description className="text-[12.5px] leading-snug text-ink-2">
                  {item.description}
                </Toast.Description>
              )}
            </div>
            <Toast.Close
              aria-label="Dismiss"
              onClick={() => dismiss(item.id)}
              className="flex size-6 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-well hover:text-ink"
            >
              <X className="size-3.5" />
            </Toast.Close>
          </Toast.Root>
        ))}
        {/* Bottom-right: near primary actions, clear of dashboard headings/avatars */}
        <Toast.Viewport className="fixed bottom-4 right-4 z-[100] flex w-[380px] max-w-[calc(100vw-2rem)] flex-col gap-2 outline-none" />
      </Toast.Provider>
    </ToastContext.Provider>
  );
}
