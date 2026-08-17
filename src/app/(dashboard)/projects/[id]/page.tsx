import { notFound } from "next/navigation";
import { projectDetail } from "@/data/projects";
import { ProjectDetailView } from "@/components/dashboard/projects/project-detail-view";

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab } = await searchParams;
  if (id !== projectDetail.id) {
    notFound();
  }
  return <ProjectDetailView project={projectDetail} tab={tab ?? "overview"} />;
}
