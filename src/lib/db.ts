import { Database } from "bun:sqlite";
import settingsDefaults from "@/config/settings.json";
import type { UserSettings } from "./types";

export const db = new Database("db.sqlite", { strict: true, create: true });

db.run("PRAGMA journal_mode = WAL;");
db.run(`
  CREATE TABLE IF NOT EXISTS user_settings (
    id TEXT PRIMARY KEY,
    consonants INTEGER NOT NULL DEFAULT 1 CHECK (consonants IN (0, 1)),
    vowels INTEGER NOT NULL DEFAULT 1 CHECK (vowels IN (0, 1)),
    double_consonants INTEGER NOT NULL DEFAULT 1 CHECK (double_consonants IN (0, 1)),
    diphthongs INTEGER NOT NULL DEFAULT 1 CHECK (diphthongs IN (0, 1)),
    mode TEXT NOT NULL DEFAULT 'pronunciation' CHECK (mode IN ('pronunciation', 'name'))
  );
`);

const selectQuery = db.query("SELECT * FROM user_settings WHERE id = ?");

export function getUserSettings(id: string): UserSettings | null {
  const row = selectQuery.get(id);
  if (!row) {
    return null;
  }

  return Object.fromEntries(
    Object.entries(row).map(([k, v]) => [
      k,
      typeof v === "number" ? v === 1 : v,
    ]),
  ) as UserSettings;
}

export function upsertUserSettings(
  id: string,
  patch: Partial<Omit<UserSettings, "id">> = {},
): UserSettings {
  const current = getUserSettings(id);
  const base: UserSettings =
    current ?? ({ id, ...settingsDefaults } as UserSettings);
  const next = { ...base, ...patch, id };

  db.run(
    `INSERT INTO user_settings (id, consonants, vowels, double_consonants, diphthongs, mode)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       consonants = excluded.consonants,
       vowels = excluded.vowels,
       double_consonants = excluded.double_consonants,
       diphthongs = excluded.diphthongs,
       mode = excluded.mode`,
    [
      next.id,
      next.consonants,
      next.vowels,
      next.double_consonants,
      next.diphthongs,
      next.mode,
    ],
  );

  return next;
}
