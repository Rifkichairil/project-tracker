"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Eye, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Brand } from "@/components/brand";
import { Field, WellInput } from "@/components/field";
import { Button } from "@/components/ui/button";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.2 3.7-8.6z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.2-6.9-5.2l-3.9 3C3.1 21.2 7.2 24 12 24z" />
      <path fill="#FBBC05" d="M5.1 14.2c-.2-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2l-3.9-3C.4 8.4 0 10.1 0 12s.4 3.6 1.2 5.2l3.9-3z" />
      <path fill="#EA4335" d="M12 4.6c2.2 0 3.7 1 4.6 1.8l3.3-3.3C17.9 1.2 15.2 0 12 0 7.2 0 3.1 2.8 1.2 6.8l3.9 3c1-3 3.7-5.2 6.9-5.2z" />
    </svg>
  );
}

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("ada@studio.co");
  const [password, setPassword] = useState("••••••••••");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    await authClient.signIn.email(
      { email, password, rememberMe: remember },
      {
        onSuccess: () => router.push("/dashboard"),
        onError: (ctx) => setError(ctx.error.message),
      },
    );
    setLoading(false);
  }

  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="grid w-full max-w-[400px] gap-8">
        <div className="justify-self-center">
          <Brand size="sm" />
        </div>
        <div className="grid gap-6 rounded-lg bg-surface p-7">
          <div className="grid gap-1.5">
            <h1 className="font-heading text-[30px] font-semibold text-ink">Sign in to Gantt</h1>
            <p className="text-sm text-ink-2">Enter your details to keep tracking your week.</p>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-5">
            <Field label="Email">
              <WellInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field
              label="Password"
              hint={
                <button type="button" className="text-[13px] text-accent-strong hover:underline">
                  Forgot password?
                </button>
              }
            >
              <div className="flex h-10 items-center rounded-md bg-well px-3">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-transparent text-sm text-ink outline-none"
                />
                <Eye className="size-4 shrink-0 text-ink-muted" />
              </div>
            </Field>
            <label className="flex items-center gap-2.5">
              <span
                onClick={() => setRemember((r) => !r)}
                className={`flex size-[18px] cursor-pointer items-center justify-center rounded-[4px] ${
                  remember ? "bg-accent-strong" : "ring-1 ring-line"
                }`}
              >
                {remember && <Check className="size-3 text-on-accent" />}
              </span>
              <span className="text-[13.5px] text-ink-2">Keep me signed in</span>
            </label>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" disabled={loading} className="h-10 w-full gap-2">
              {loading && <Loader2 className="size-4 animate-spin" />}
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-[10.5px] text-ink-muted">OR</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <Button variant="secondary" className="h-10 w-full gap-2.5" type="button">
            <GoogleMark />
            Continue with Google
          </Button>
        </div>
        <p className="text-center text-[13.5px] text-ink-2">
          New to Gantt?{" "}
          <Link href="/sign-up" className="text-accent-strong hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
