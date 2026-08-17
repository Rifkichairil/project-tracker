import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProjectNotFound() {
  return (
    <div className="grid justify-items-center gap-4 py-24 text-center">
      <h1 className="font-heading text-2xl font-semibold text-ink">Project not found</h1>
      <p className="text-sm text-ink-2">That project doesn&apos;t exist or you don&apos;t have access to it.</p>
      <Link href="/projects">
        <Button variant="secondary" className="h-9 px-4">Back to Projects</Button>
      </Link>
    </div>
  );
}
