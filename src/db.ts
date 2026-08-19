import Dexie, { type EntityTable } from "dexie";
import type { Shot } from "./types";

type KvRow = { key: string; value: unknown };

class GleamDB extends Dexie {
  kv!: EntityTable<KvRow, "key">;
  constructor() {
    super("gleamkit");
    this.version(1).stores({ kv: "key" });
  }
}

export const db = new GleamDB();

export async function saveKv(key: string, value: unknown) {
  await db.kv.put({ key, value });
}

export async function loadKv<T>(key: string, fallback: T): Promise<T> {
  const row = await db.kv.get(key);
  return row && row.value !== undefined ? (row.value as T) : fallback;
}

export async function loadShot(fallback: Shot): Promise<Shot> {
  const shot = await loadKv<Shot | null>("shot", null);
  if (!shot || !Array.isArray(shot.steps) || shot.steps.length === 0) return fallback;
  return { ...fallback, ...shot, steps: shot.steps };
}

export async function persistShot(shot: Shot) {
  await saveKv("shot", shot);
}
