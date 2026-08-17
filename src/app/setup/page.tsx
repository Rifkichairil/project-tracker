"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, KeyRound } from "lucide-react";
import { Brand } from "@/components/brand";
import { Field } from "@/components/field";
import { Button } from "@/components/ui/button";

const CODE_BOXES = ["4", "", "", "", "", ""];

export default function SetupPage() {
  const router = useRouter();
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="grid w-full max-w-[460px] gap-8">
        <div className="justify-self-center">
          <Brand size="sm" />
        </div>
        <div className="grid gap-6 rounded-lg bg-surface p-7">
          <div className="flex gap-2">
            <span className="flex items-center gap-1.5 rounded-pill bg-sage-soft px-2.5 py-1 text-[12.5px] text-sage">
              <Check className="size-3" />
              Enter code
            </span>
            <span className="flex items-center gap-1.5 rounded-pill bg-well px-2.5 py-1 text-[12.5px] text-ink-2">
              <span className="size-2 rounded-full bg-ink-muted" />
              Create password
            </span>
          </div>
          <div className="grid gap-1.5">
            <h1 className="font-heading text-[26px] font-semibold text-ink">Set up your account</h1>
            <p className="text-sm text-ink-2">
              Priya Nair — we emailed a 6-digit code to priya@studio.co.
            </p>
          </div>
          <Field label="Enter 6-digit code">
            <div className="flex gap-2">
              {CODE_BOXES.map((digit, i) => (
                <input
                  key={i}
                  defaultValue={digit}
                  inputMode="numeric"
                  maxLength={1}
                  className={`h-[54px] w-12 rounded-md text-center font-heading text-xl text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                    i === 0 ? "bg-accent-soft text-accent-strong" : "bg-well"
                  }`}
                />
              ))}
            </div>
          </Field>
          <button type="button" className="justify-self-start text-[13px] text-accent-strong hover:underline">
            Didn&apos;t get it? Resend code
          </button>
          <div className="h-px w-full bg-line" />
          <div className="grid gap-5">
            <Field label="New password" hint="min 8 characters">
              <div className="flex h-10 items-center rounded-md bg-well px-3">
                <input type="password" defaultValue="••••••••••" className="w-full bg-transparent text-sm text-ink outline-none" />
                <Eye className="size-4 shrink-0 text-ink-muted" />
              </div>
            </Field>
            <Field label="Confirm password">
              <div className="flex h-10 items-center rounded-md bg-well px-3">
                <input type="password" defaultValue="••••••••••" className="w-full bg-transparent text-sm text-ink outline-none" />
                <Eye className="size-4 shrink-0 text-ink-muted" />
              </div>
            </Field>
            <p className="text-[12.5px] text-ink-muted">
              Your password is stored securely and used for future sign-ins.
            </p>
            <Button className="h-10 w-full gap-2" onClick={() => router.push("/setup/ready")}>
              <KeyRound className="size-4" />
              Create password &amp; sign in
            </Button>
          </div>
        </div>
        <p className="text-center text-[13.5px] text-ink-2">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-accent-strong hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
