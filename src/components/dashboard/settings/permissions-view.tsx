"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { ROLES } from "@/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";

const MODULES = ["timesheets", "projects", "team", "tasks", "reports"] as const;
const VERBS = ["canCreate", "canRead", "canUpdate", "canDelete"] as const;

const MODULE_LABELS: Record<(typeof MODULES)[number], string> = {
  timesheets: "Time sheets",
  projects: "Projects",
  team: "Team",
  tasks: "Tasks",
  reports: "Reports",
};

const VERB_LABELS: Record<(typeof VERBS)[number], string> = {
  canCreate: "C",
  canRead: "R",
  canUpdate: "U",
  canDelete: "D",
};

type Flags = Record<(typeof VERBS)[number], boolean>;
type PermMap = Record<string, Record<(typeof MODULES)[number], Flags>>;

const allOff = (): Flags => ({ canCreate: false, canRead: false, canUpdate: false, canDelete: false });

export function PermissionsView() {
  const { toast } = useToast();
  const [perms, setPerms] = useState<PermMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/permissions");
      if (!res.ok) return;
      const data = (await res.json()) as {
        permissions: { role: string; module: string; canCreate: boolean; canRead: boolean; canUpdate: boolean; canDelete: boolean }[];
      };
      const map: PermMap = {};
      for (const role of ROLES) map[role] = { timesheets: allOff(), projects: allOff(), team: allOff(), tasks: allOff(), reports: allOff() };
      for (const p of data.permissions) {
        if (map[p.role]) map[p.role][p.module as (typeof MODULES)[number]] = { canCreate: p.canCreate, canRead: p.canRead, canUpdate: p.canUpdate, canDelete: p.canDelete };
      }
      setPerms(map);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function toggle(role: string, mod: (typeof MODULES)[number], verb: (typeof VERBS)[number]) {
    setPerms((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [mod]: { ...prev[role][mod], [verb]: !prev[role][mod][verb] },
      },
    }));
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/permissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permissions: perms }),
      });
      if (!res.ok) {
        toast({ variant: "error", title: "Failed to save permissions." });
        return;
      }
      toast({ title: "Permissions saved" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Permissions"
        subtitle="Control what each role can access across modules."
        actions={
          <Button className="h-9 gap-2 px-3.5" disabled={saving} onClick={save}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {saving ? "Saving…" : "Save permissions"}
          </Button>
        }
      />
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-2.5 rounded-lg bg-surface py-16">
          <Loader2 className="size-6 animate-spin text-accent-strong" />
          <span className="font-mono text-[11px] uppercase tracking-wide text-ink-2">Loading…</span>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg bg-surface">
          {/* Column headers */}
          <div className="flex items-end border-b border-line px-5 pt-4 pb-3">
            <span className="w-[160px] shrink-0 font-mono text-[11px] uppercase tracking-wide text-ink-muted">Role</span>
            {MODULES.map((mod) => (
              <div key={mod} className="flex w-[160px] shrink-0 flex-col gap-1">
                <span className="text-[12px] font-medium text-ink">{MODULE_LABELS[mod]}</span>
                <div className="flex gap-2">
                  {VERBS.map((v) => (
                    <span key={v} className="w-6 text-center font-mono text-[10px] text-ink-muted">{VERB_LABELS[v]}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {/* Rows */}
          {ROLES.map((role) => (
            <div key={role} className="flex items-center border-b border-line px-5 py-3 last:border-0">
              <span className="w-[160px] shrink-0 text-sm font-medium text-ink">{role}</span>
              {MODULES.map((mod) => (
                <div key={mod} className="flex w-[160px] shrink-0 gap-2">
                  {VERBS.map((verb) => {
                    const on = perms[role]?.[mod]?.[verb] ?? false;
                    return (
                      <button
                        key={verb}
                        type="button"
                        aria-label={`${role} · ${MODULE_LABELS[mod]} · ${VERB_LABELS[verb]}`}
                        onClick={() => toggle(role, mod, verb)}
                        className={`flex h-6 w-6 items-center justify-center rounded text-[10px] font-mono font-semibold transition-colors ${
                          on
                            ? "bg-accent-soft text-accent-strong"
                            : "bg-well text-ink-muted hover:bg-ink/5"
                        }`}
                      >
                        {on ? "✓" : "—"}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
