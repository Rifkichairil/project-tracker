import { Deco } from "@/components/deco";

export default function SetupLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-svh bg-bg">
      <Deco />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
