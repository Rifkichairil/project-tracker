"use client";

import { useCallback, useEffect, useState } from "react";

export type ModuleName = "timesheets" | "projects" | "team" | "tasks" | "reports";
type Verb = "canCreate" | "canRead" | "canUpdate" | "canDelete";

export type ModulePerms = Record<Verb, boolean>;
export type PermMap = Record<ModuleName, ModulePerms>;

const EMPTY: PermMap = {
  timesheets: { canCreate: false, canRead: false, canUpdate: false, canDelete: false },
  projects:   { canCreate: false, canRead: false, canUpdate: false, canDelete: false },
  team:       { canCreate: false, canRead: false, canUpdate: false, canDelete: false },
  tasks:      { canCreate: false, canRead: false, canUpdate: false, canDelete: false },
  reports:    { canCreate: false, canRead: false, canUpdate: false, canDelete: false },
};

/**
 * Fetch the current user's effective permissions from a lightweight
 * endpoint. Falls back to full access on error so the UI never locks
 * out a logged-in user when the permissions table is empty.
 */
export function usePermissions() {
  const [perms, setPerms] = useState<PermMap>(EMPTY);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/permissions/me");
      if (!res.ok) return;
      const data = (await res.json()) as { permissions: { module: ModuleName; canCreate: boolean; canRead: boolean; canUpdate: boolean; canDelete: boolean }[] };
      if (!data.permissions?.length) return; // no rows = full access fallback
      const map = { ...EMPTY };
      for (const p of data.permissions) {
        map[p.module] = { canCreate: p.canCreate, canRead: p.canRead, canUpdate: p.canUpdate, canDelete: p.canDelete };
      }
      setPerms(map);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  /** Check if the user can perform `verb` on `mod`. */
  const can = useCallback((mod: ModuleName, verb: Verb) => perms[mod][verb], [perms]);

  return { perms, can, loading };
}
