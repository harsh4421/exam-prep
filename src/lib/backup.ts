// Progress lives only in this browser. A backup file lets a student keep it safe, or move it to another device.
// It holds the raw localStorage values under the site's own keys (mcq:...), so a restore puts back exactly what was saved.
import { localDay } from './storage';

export type Backup = { app: 'sprint'; version: 1; exportedAt: string; data: Record<string, string> };
export type ReadResult =
  | { ok: true; backup: Backup; summary: { subjects: number; answered: number } }
  | { ok: false; error: string };

const PREFIX = 'mcq:';
const ANSWERS = /^mcq:[^:]+$/; // mcq:<subject>, the per-question right/wrong record

export function makeBackup(storage: Storage, now = new Date()): Backup {
  const data: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k?.startsWith(PREFIX)) data[k] = storage.getItem(k) ?? '';
  }
  return { app: 'sprint', version: 1, exportedAt: now.toISOString(), data };
}

export const backupFileName = (d = new Date()) => `sprint-progress-${localDay(d)}.json`;

function isObjectJSON(v: unknown): boolean {
  if (typeof v !== 'string') return false;
  try { const x = JSON.parse(v); return !!x && typeof x === 'object' && !Array.isArray(x); } catch { return false; }
}

// Checks a file without writing anything, so the student can confirm before their progress is replaced.
export function readBackup(text: string): ReadResult {
  let b: Partial<Backup> & { version?: number };
  try { b = JSON.parse(text); } catch { return { ok: false, error: 'This file is not a sprint backup.' }; }
  if (!b || b.app !== 'sprint' || typeof b.data !== 'object' || !b.data) return { ok: false, error: 'This file is not a sprint backup.' };
  if (b.version !== 1) return { ok: false, error: 'This backup was made by a newer version of sprint. Reload the page and try again.' };
  const entries = Object.entries(b.data as Record<string, unknown>);
  if (!entries.length) return { ok: false, error: 'This backup has no progress in it.' };
  if (entries.some(([k, v]) => !k.startsWith(PREFIX) || !isObjectJSON(v))) return { ok: false, error: 'This backup file is damaged, so nothing was restored.' };
  const answerKeys = entries.filter(([k]) => ANSWERS.test(k) && k !== 'mcq:site');
  const answered = answerKeys.reduce((n, [, v]) => n + Object.keys(JSON.parse(v as string)).length, 0);
  return { ok: true, backup: b as Backup, summary: { subjects: answerKeys.length, answered } };
}

// Replaces the keys in the backup. Subjects that are not in the file keep their progress on this device.
export function applyBackup(storage: Storage, b: Backup) {
  for (const [k, v] of Object.entries(b.data)) storage.setItem(k, v);
}
