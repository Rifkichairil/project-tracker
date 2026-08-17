import { SignOutButton } from "@/components/dashboard/sign-out-button";

export function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b px-6">
      <h1 className="text-sm font-semibold">Dashboard</h1>
      <SignOutButton />
    </header>
  );
}
