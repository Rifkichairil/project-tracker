"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Brand } from "@/components/brand";
import { Field, WellInput } from "@/components/field";
import { Button } from "@/components/ui/button";

export function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    await authClient.signUp.email(
      { name, email, password },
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
            <h1 className="font-heading text-[30px] font-semibold text-ink">Create your account</h1>
            <p className="text-sm text-ink-2">Start tracking time with your team.</p>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-5">
            <Field label="Name">
              <WellInput value={name} onChange={(e) => setName(e.target.value)} required />
            </Field>
            <Field label="Email">
              <WellInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="Password" hint="min 8 characters">
              <WellInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </Field>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" disabled={loading} className="h-10 w-full">
              {loading ? "Creating account…" : "Create account"}
            </Button>
          </form>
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
