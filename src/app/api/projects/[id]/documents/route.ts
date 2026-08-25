import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { desc, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { project, projectDocument, teamMember } from "@/db/schema";

/** GET /api/projects/[id]/documents — list documents for a project. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const rows = await db
    .select({
      doc: projectDocument,
      uploaderName: teamMember.name,
    })
    .from(projectDocument)
    .leftJoin(teamMember, eq(projectDocument.uploadedBy, teamMember.id))
    .where(eq(projectDocument.projectId, id))
    .orderBy(desc(projectDocument.createdAt));

  return NextResponse.json({
    documents: rows.map((r) => ({
      id: r.doc.id,
      name: r.doc.name,
      storagePath: r.doc.storagePath,
      mimeType: r.doc.mimeType,
      sizeBytes: r.doc.sizeBytes,
      uploadedBy: r.uploaderName ?? "—",
      createdAt: new Date(r.doc.createdAt).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    })),
  });
}

/** POST /api/projects/[id]/documents — save document metadata after UploadThing upload. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json()) as {
    name?: string;
    storagePath?: string;
    mimeType?: string;
    sizeBytes?: number;
  };

  if (!body.name || !body.storagePath) {
    return NextResponse.json({ error: "name and storagePath are required" }, { status: 400 });
  }

  // Verify project exists
  const projRows = await db.select({ id: project.id }).from(project).where(eq(project.id, id)).limit(1);
  if (projRows.length === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  // Find the actor's team member id
  const actorRows = await db
    .select({ id: teamMember.id })
    .from(teamMember)
    .where(eq(teamMember.userId, session.user.id))
    .limit(1);

  const [created] = await db
    .insert(projectDocument)
    .values({
      id: crypto.randomUUID(),
      projectId: id,
      name: body.name,
      storagePath: body.storagePath,
      mimeType: body.mimeType ?? null,
      sizeBytes: body.sizeBytes ?? null,
      uploadedBy: actorRows[0]?.id ?? null,
    })
    .returning();

  return NextResponse.json({ document: created }, { status: 201 });
}

/** DELETE /api/projects/[id]/documents?id=xxx — delete a document. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const url = new URL(request.url);
  const docId = url.searchParams.get("id");
  if (!docId) {
    return NextResponse.json({ error: "Document id is required" }, { status: 400 });
  }

  // Delete row (cascade handles it, but verify ownership)
  const deleted = await db
    .delete(projectDocument)
    .where(eq(projectDocument.id, docId))
    .returning({ id: projectDocument.id, storagePath: projectDocument.storagePath });

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
