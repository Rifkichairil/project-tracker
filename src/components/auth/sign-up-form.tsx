"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Brand } from "@/components/brand";
import { Field, WellInput } from "@/components/field";
import { Button } from "@/components/ui/button";

export function SignUpForm() {
  return (
    <Suspense>
      <SignUpFormInner />
    </Suspense>
  );
}

function SignUpFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState(searchParams.get("code") ?? "");
  // Arriving from the invite email locks code + email — they must match the
  // team_member row the admin created.
  const fromInvite = searchParams.get("code") !== null && searchParams.get("email") !== null;
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    try {
      // Redeem the invite code first — it marks the member Active so the
      // server-side sign-up guard accepts this email. The display name comes
      // from the admin's invite; there is no name field on this form.
      // A 409 means already redeemed but no account yet (e.g. a previous
      // attempt failed) — that's fine, continue to sign-up.
      let redeemedName: string | undefined;
      const redeemRes = await fetch("/api/team/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: inviteCode, email }),
      });
      if (redeemRes.ok) {
        redeemedName = ((await redeemRes.json()) as { name?: string }).name;
      } else if (redeemRes.status !== 409) {
        const data = (await redeemRes.json()) as { error?: string };
        setError(data.error ?? "Invalid invite code.");
        return;
      }
      await authClient.signUp.email(
        { name: redeemedName ?? email.split("@")[0], email, password },
        {
          onSuccess: () => router.push("/dashboard"),
          onError: (ctx) => setError(ctx.error.message),
        },
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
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
            <p className="text-sm text-ink-2">Sign up with the invite code from your team admin.</p>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-5">
            <Field label="Invite code" hint={fromInvite ? "from your invite email" : undefined}>
              <WellInput
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="e.g. K7M2XQ4A"
                required
                readOnly={fromInvite}
                autoComplete="one-time-code"
              />
            </Field>
            <Field label="Email">
              <WellInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} required readOnly={fromInvite} />
            </Field>
            <Field label="Password" hint="min 8 characters">
              <WellInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
            </Field>
            <Field label="Confirm password">
              <WellInput type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required autoComplete="new-password" />
            </Field>
            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" disabled={loading} className="h-10 w-full gap-2">
              {loading && <Loader2 className="size-4 animate-spin" />}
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
