import "server-only";
import { cache } from "react";
import { getCurrentUser, type CurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { generateDataset } from "@/lib/demo/seed/generate";
import { iso, startOfDayUTC } from "@/lib/demo/seed/dates";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { scopeTable, visibleProjectIds } from "./scope";
import { columnMeta, type Dataset, type RowOf, type TableKey } from "./tables";

/**
 * Accès aux données, identique quel que soit le backend :
 *  - mode démo : jeu de données généré en mémoire (une instance par jour et par processus),
 *    filtré par `scope.ts` qui reproduit la RLS ;
 *  - mode Supabase : lecture des tables via PostgREST, filtrage par la RLS Postgres.
 */
export interface DataAccess {
  user: CurrentUser;
  get<K extends TableKey>(key: K): Promise<RowOf<K>[]>;
  /** Lecture filtrée sur une colonne (ex. tout ce qui concerne un chantier). */
  where<K extends TableKey>(key: K, prop: keyof RowOf<K> & string, value: string): Promise<RowOf<K>[]>;
  update<K extends TableKey>(key: K, id: string, patch: Partial<RowOf<K>>): Promise<void>;
  insert<K extends TableKey>(key: K, row: RowOf<K>): Promise<void>;
}

declare global {
  var __baticoreDemo: { day: string; ds: Dataset } | undefined;
}

export function demoDataset(): Dataset {
  const day = iso(startOfDayUTC());
  if (!globalThis.__baticoreDemo || globalThis.__baticoreDemo.day !== day) {
    globalThis.__baticoreDemo = { day, ds: generateDataset(new Date()) };
  }
  return globalThis.__baticoreDemo.ds;
}

function fromDb<K extends TableKey>(key: K, row: Record<string, unknown>): RowOf<K> {
  const out: Record<string, unknown> = {};
  for (const c of columnMeta(key).columns) {
    const v = row[c.name];
    out[c.prop] = c.numeric && v != null ? Number(v) : v;
  }
  return out as RowOf<K>;
}

function toDb<K extends TableKey>(key: K, patch: Partial<RowOf<K>>) {
  const out: Record<string, unknown> = {};
  for (const c of columnMeta(key).columns) if (c.prop in patch) out[c.name] = (patch as Record<string, unknown>)[c.prop];
  return out;
}

export const getData = cache(async (): Promise<DataAccess> => {
  const user = await getCurrentUser();
  if (!user) throw new Error("Non authentifié");

  if (!isSupabaseConfigured) {
    const ds = demoDataset();
    const scopeUser = { id: user.id, role: user.role };
    const memo = new Map<TableKey, unknown[]>();
    const visible = () => visibleProjectIds(ds, scopeUser);
    const get = async <K extends TableKey>(key: K): Promise<RowOf<K>[]> => {
      if (!memo.has(key)) memo.set(key, scopeTable(ds, key, scopeUser, visible()));
      return memo.get(key) as RowOf<K>[];
    };
    return {
      user,
      get,
      async where(key, prop, value) {
        return (await get(key)).filter((r) => (r as Record<string, unknown>)[prop] === value);
      },
      async update(key, id, patch) {
        const row = (ds[key] as { id?: string }[]).find((r) => r.id === id);
        if (!row) throw new Error("Introuvable");
        Object.assign(row, patch, "updatedAt" in row ? { updatedAt: new Date().toISOString() } : {});
        memo.clear();
      },
      async insert(key, row) {
        (ds[key] as RowOf<typeof key>[]).push(row);
        memo.clear();
      },
    };
  }

  const supabase = await createSupabaseServerClient();
  const loaded = new Map<TableKey, Promise<unknown[]>>();
  const load = async (key: TableKey) => {
    const { sqlName } = columnMeta(key);
    const rows: Record<string, unknown>[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from(sqlName).select("*").range(from, from + 999);
      if (error) throw new Error(`${sqlName}: ${error.message}`);
      rows.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
    return rows.map((r) => fromDb(key, r));
  };
  return {
    user,
    get(key) {
      if (!loaded.has(key)) loaded.set(key, load(key));
      return loaded.get(key) as Promise<RowOf<typeof key>[]>;
    },
    async where(key, prop, value) {
      if (loaded.has(key)) return ((await loaded.get(key)) as RowOf<typeof key>[]).filter((r) => (r as Record<string, unknown>)[prop] === value);
      const meta = columnMeta(key);
      const col = meta.columns.find((c) => c.prop === prop)!.name;
      const { data, error } = await supabase.from(meta.sqlName).select("*").eq(col, value).limit(5000);
      if (error) throw new Error(`${meta.sqlName}: ${error.message}`);
      return (data ?? []).map((r) => fromDb(key, r));
    },
    async update(key, id, patch) {
      const { error } = await supabase.from(columnMeta(key).sqlName).update(toDb(key, patch)).eq("id", id);
      if (error) throw new Error(error.message);
      loaded.delete(key);
    },
    async insert(key, row) {
      const { error } = await supabase.from(columnMeta(key).sqlName).insert(toDb(key, row));
      if (error) throw new Error(error.message);
      loaded.delete(key);
    },
  };
});
