import { notFound } from "next/navigation";
import { projectDetails } from "@/data/projects";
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
  const project = projectDetails[id];
  if (!project) {
    notFound();
  }
  return <ProjectDetailView project={project} tab={tab ?? "overview"} />;
}
