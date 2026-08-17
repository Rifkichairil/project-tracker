import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Deco } from "@/components/deco";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) {
    redirect("/dashboard");
  }
  return (
    <div className="relative min-h-svh bg-bg">
      <Deco />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
