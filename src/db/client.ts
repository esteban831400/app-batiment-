import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Client Drizzle côté serveur (connexion directe Postgres, rôle service).
 * Réservé aux jobs/back-office : les requêtes utilisateur passent par Supabase (RLS).
 */
let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function db() {
  if (!_db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL manquant");
    _db = drizzle(postgres(url, { prepare: false, max: 5 }), { schema });
  }
  return _db;
}
