/**
 * Génère supabase/seed.sql depuis le générateur de démo (source unique).
 * Usage : npm run db:seed:generate   (dates relatives au jour de génération)
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { DEMO_PASSWORD } from "@/lib/auth/demo-users";
import { generateDataset } from "@/lib/demo/seed/generate";
import { columnMeta, TABLES, type TableKey } from "@/lib/data/tables";

const ds = generateDataset(new Date());

function lit(v: unknown, kind: { json: boolean; array: boolean }): string {
  if (v === null || v === undefined) return "NULL";
  if (kind.json) return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
  if (kind.array) {
    const arr = v as string[];
    return arr.length ? `ARRAY[${arr.map((x) => `'${x.replace(/'/g, "''")}'`).join(",")}]::text[]` : "'{}'::text[]";
  }
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "NULL";
  if (typeof v === "boolean") return v ? "true" : "false";
  return `'${String(v).replace(/'/g, "''")}'`;
}

function insert(key: TableKey, rows: Record<string, unknown>[], conflict = "") {
  if (rows.length === 0) return "";
  const meta = columnMeta(key);
  const cols = meta.columns;
  const head = `insert into public.${meta.sqlName} (${cols.map((c) => `"${c.name}"`).join(", ")}) values\n`;
  const chunks: string[] = [];
  for (let i = 0; i < rows.length; i += 400) {
    const values = rows
      .slice(i, i + 400)
      .map((r) => `(${cols.map((c) => lit(r[c.prop], c)).join(", ")})`)
      .join(",\n");
    chunks.push(`${head}${values}${conflict ? `\n${conflict}` : ""};`);
  }
  return `-- ${meta.sqlName} (${rows.length})\n${chunks.join("\n")}\n`;
}

const out: string[] = [];
out.push(`-- =====================================================================
-- BâtiCore — données de démo Batisud Construction (GÉNÉRÉ, ne pas éditer)
-- Généré le ${new Date().toISOString().slice(0, 10)} par scripts/generate-seed.ts
-- Mot de passe des 7 comptes de démo : ${DEMO_PASSWORD}
-- =====================================================================
select set_config('baticore.seeding', 'on', false);
`);
out.push(insert("companies", ds.companies as never, "on conflict (id) do nothing"));

// Comptes Supabase Auth
const authValues = ds.users
  .map((u) => `('${u.id}'::uuid, '${u.email}', '${u.fullName.replace(/'/g, "''")}')`)
  .join(",\n    ");
out.push(`-- auth.users / auth.identities
do $$
declare u record;
begin
  for u in select * from (values
    ${authValues}
  ) as t(id, email, full_name)
  loop
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
                            created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated', u.email, crypt('${DEMO_PASSWORD}', gen_salt('bf')), now(),
            jsonb_build_object('provider', 'email', 'providers', array['email']), jsonb_build_object('full_name', u.full_name), now(), now(), '', '', '', '')
    on conflict (id) do nothing;
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), u.id, u.id::text, jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true), 'email', now(), now(), now())
    on conflict do nothing;
  end loop;
end $$;
`);
out.push(insert("users", ds.users.map((u) => ({ ...u, clientId: null, subcontractorId: null })) as never, "on conflict (id) do nothing"));
out.push(insert("userRoles", ds.userRoles as never, "on conflict do nothing"));

const SKIP = new Set<TableKey>(["companies", "users", "userRoles", "roles"]);
for (const key of Object.keys(TABLES) as TableKey[]) {
  if (SKIP.has(key)) continue;
  out.push(insert(key, ds[key] as never));
}
for (const u of ds.users.filter((x) => x.clientId || x.subcontractorId)) {
  out.push(`update public.users set client_id = ${lit(u.clientId, { json: false, array: false })}, subcontractor_id = ${lit(u.subcontractorId, { json: false, array: false })} where id = '${u.id}';`);
}
out.push("\nselect set_config('baticore.seeding', 'off', false);\n");

const file = resolve(process.cwd(), "supabase/seed.sql");
writeFileSync(file, out.join("\n"));
const total = (Object.keys(TABLES) as TableKey[]).reduce((s, k) => s + ds[k].length, 0);
console.log(`✓ ${file} — ${total} lignes`);
