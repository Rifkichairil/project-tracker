"use client";

import { useCallback, useRef, useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import type { ProjectDocument } from "@/types";
import { useUploadThing } from "@/lib/uploadthing";
import { useToast } from "@/components/ui/toaster";
import { Button } from "@/components/ui/button";

/* ── helpers ────────────────────────────────────────────────────────── */

function fmtSize(bytes: number | null): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileIcon(mime: string | null) {
  if (!mime) return <FileText className="size-5 text-ink-muted" />;
  if (mime.startsWith("image/")) return <ImageIcon className="size-5 text-accent-strong" />;
  if (mime.includes("pdf")) return <FileText className="size-5 text-danger" />;
  if (mime.includes("spreadsheet") || mime.includes("excel") || mime.includes("csv"))
    return <FileSpreadsheet className="size-5 text-sage" />;
  return <FileText className="size-5 text-ink-muted" />;
}

function fileIconLarge(mime: string | null) {
  if (!mime) return <FileText className="size-10 text-ink-muted" />;
  if (mime.startsWith("image/")) return <ImageIcon className="size-10 text-accent-strong" />;
  if (mime.includes("pdf")) return <FileText className="size-10 text-danger" />;
  if (mime.includes("spreadsheet") || mime.includes("excel") || mime.includes("csv"))
    return <FileSpreadsheet className="size-10 text-sage" />;
  return <FileText className="size-10 text-ink-muted" />;
}

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

/** Compress an image via canvas — max 1920px wide, quality 0.8. */
async function compressImage(file: File): Promise<File> {
  if (!IMAGE_TYPES.has(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const maxW = 1920;
  const w = Math.min(bitmap.width, maxW);
  const h = Math.round((bitmap.height / bitmap.width) * w);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return new Promise<File>((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) return resolve(file);
        resolve(new File([blob], file.name, { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.8,
    );
  });
}

/* ── component ──────────────────────────────────────────────────────── */

export function DocumentsTab({
  projectId,
  initialDocs = [],
}: {
  projectId: string;
  initialDocs?: ProjectDocument[];
}) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [docs, setDocs] = useState<ProjectDocument[]>(initialDocs);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { startUpload } = useUploadThing("projectDocument", {
    onClientUploadComplete: async (res: { name: string; ufsUrl: string; type: string; size: number }[]) => {
      if (!res?.length) return;
      // Save metadata to our DB for each uploaded file
      for (const file of res) {
        await fetch(`/api/projects/${projectId}/documents`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: file.name,
            storagePath: file.ufsUrl,
            mimeType: file.type,
            sizeBytes: file.size,
          }),
        });
      }
      setUploading(false);
      toast({ title: `${res.length} file${res.length > 1 ? "s" : ""} uploaded.` });
      // Refresh doc list
      const r = await fetch(`/api/projects/${projectId}/documents`);
      if (r.ok) {
        const data = (await r.json()) as { documents: ProjectDocument[] };
        setDocs(data.documents);
      }
    },
    onUploadError: (err: Error) => {
      setUploading(false);
      toast({ variant: "error", title: "Upload failed", description: err.message });
    },
  });

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files?.length) return;
      setUploading(true);
      const arr = Array.from(files);
      const compressed = await Promise.all(arr.map(compressImage));
      startUpload(compressed);
    },
    [startUpload],
  );

  async function handleDelete(doc: ProjectDocument) {
    setDeletingId(doc.id);
    try {
      const r = await fetch(`/api/projects/${projectId}/documents?id=${doc.id}`, {
        method: "DELETE",
      });
      if (!r.ok) {
        toast({ variant: "error", title: "Delete failed" });
        return;
      }
      setDocs((prev) => prev.filter((d) => d.id !== doc.id));
      toast({ title: "Document deleted." });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <div className="grid gap-1">
          <h2 className="font-heading text-[22px] font-semibold text-ink">Documents</h2>
          <p className="text-[13px] text-ink-2">Upload and manage project files. Images are compressed automatically.</p>
        </div>
        <Button
          className="h-9 gap-2 px-3.5"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          {uploading ? "Uploading…" : "Upload"}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {docs.length === 0 && !uploading && (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line py-12 text-center">
          <Upload className="size-8 text-ink-muted" />
          <p className="text-sm text-ink-2">No documents yet. Click Upload to add files.</p>
        </div>
      )}

      {docs.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="group grid gap-2 rounded-lg bg-surface p-3 transition-colors hover:bg-well"
            >
              {/* Thumbnail / icon area */}
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-well">
                {doc.mimeType?.startsWith("image/") ? (
                  <img
                    src={doc.storagePath}
                    alt={doc.name}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="grid place-items-center">{fileIconLarge(doc.mimeType)}</div>
                )}
                {/* Hover actions */}
                <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-md bg-ink/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <a
                    href={doc.storagePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-8 items-center gap-1.5 rounded-lg bg-surface px-3 text-[13px] font-medium text-ink shadow-sm"
                  >
                    View
                  </a>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={deletingId === doc.id}
                    onClick={() => handleDelete(doc)}
                    className="bg-surface text-ink shadow-sm hover:text-danger"
                  >
                    {deletingId === doc.id ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </Button>
                </div>
              </div>
              {/* Info */}
              <div className="grid gap-0.5">
                <span className="truncate text-[13px] font-medium text-ink">{doc.name}</span>
                <span className="truncate font-mono text-[11px] text-ink-muted">
                  {fmtSize(doc.sizeBytes)} · {doc.uploadedBy}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
