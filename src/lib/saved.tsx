"use client";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { useAuth } from "./auth";

type SavedState = {
  /** null until the ids for the logged-in user are loaded */
  ids: Set<number> | null;
  count: number;
  isSaved: (id: number) => boolean;
  /** Save / unsave. Sends a visitor who is not logged in to the login page and back. */
  toggle: (id: number) => Promise<void>;
  /** Called by the Saved ads page after it loads the list, so counts stay in step. */
  sync: (ids: number[]) => void;
};

const Ctx = createContext<SavedState>({
  ids: null, count: 0, isSaved: () => false, toggle: async () => {}, sync: () => {},
});

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const { token, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [ids, setIds] = useState<Set<number> | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!token) { setIds(null); return; }
    let cancelled = false;
    api<number[]>("/me/saved/ids", { token })
      .then((list) => { if (!cancelled) setIds(new Set(list)); })
      .catch(() => { if (!cancelled) setIds(new Set()); });
    return () => { cancelled = true; };
  }, [token, ready]);

  const toggle = useCallback(async (id: number) => {
    if (!token) {
      router.push(`/login?next=${encodeURIComponent(pathname || "/")}`);
      return;
    }
    const wasSaved = ids?.has(id) ?? false;
    // optimistic: the heart changes at once, and is put back if the request fails
    setIds((prev) => {
      const next = new Set(prev ?? []);
      if (wasSaved) next.delete(id); else next.add(id);
      return next;
    });
    try {
      await api(`/me/saved/${id}`, { method: wasSaved ? "DELETE" : "PUT", token });
    } catch (err) {
      setIds((prev) => {
        const next = new Set(prev ?? []);
        if (wasSaved) next.add(id); else next.delete(id);
        return next;
      });
      throw err;
    }
  }, [token, ids, router, pathname]);

  const sync = useCallback((list: number[]) => setIds(new Set(list)), []);

  const value = useMemo<SavedState>(() => ({
    ids, count: ids?.size ?? 0, isSaved: (id) => ids?.has(id) ?? false, toggle, sync,
  }), [ids, toggle, sync]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSaved = () => useContext(Ctx);
