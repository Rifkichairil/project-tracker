import Link from "next/link";
import { Check, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SetupReadyPage() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="grid w-full max-w-[420px] gap-4 rounded-lg bg-surface p-8 text-center">
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-sage-soft">
          <Check className="size-5 text-sage" />
        </span>
        <div className="grid gap-1.5">
          <h1 className="font-heading text-[26px] font-semibold text-ink">You&apos;re all set, Priya</h1>
          <p className="text-sm text-ink-2">
            Your password was created and your account is active. You&apos;re signed in and ready to log time.
          </p>
        </div>
        <Link href="/dashboard">
          <Button className="h-10 w-full gap-2">
            <LayoutGrid className="size-4" />
            Go to dashboard
          </Button>
        </Link>
        <span className="font-mono text-[11px] text-ink-muted">
          Password updated · Member role · Access granted
        </span>
      </div>
    </div>
  );
}
