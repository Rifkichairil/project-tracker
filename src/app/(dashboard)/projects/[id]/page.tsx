import { notFound } from "next/navigation";
import { loadProjectDetail } from "@/lib/project-detail";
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
  const loaded = await loadProjectDetail(id);
  if (!loaded) {
    notFound();
  }
  return (
    <ProjectDetailView
      project={loaded.project}
      tasks={loaded.tasks}
      taskDetails={loaded.taskDetails}
      members={loaded.members}
      approvalHistory={loaded.approvalHistory}
      documents={loaded.documents}
      tab={tab ?? "overview"}
    />
  );
}
