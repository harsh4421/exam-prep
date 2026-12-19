// Core quiz logic: CSV parsing, question loading, option shuffling and mock-exam selection.
// A typed port of the original lib.js; behaviour is unchanged so stored progress keys stay valid.

export type Q = { key: string; m: number; d: 1 | 2 | 3; q: string; o: string[]; a: number; e: string };
export type Rows = string[][] & { openQuoteRow?: number };

const LEVELS: Record<string, 1 | 2 | 3> = { easy: 1, medium: 2, tough: 3 };

// RFC 4180 CSV: quoted fields, "" escapes, embedded newlines, CRLF or LF, optional BOM.
// A quote opens a quoted field only at the start of a field; elsewhere it is plain text (as in Excel).
// If a quoted field is never closed, rows.openQuoteRow is the index of the row where it opened.
export function parseCSV(text: string): Rows {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows: Rows = [];
  let row: string[] = [], field = '', quoted = false, atStart = true, openedAt = -1;
  const endRow = () => {
    row.push(field);
    if (!(row.length === 1 && row[0] === '')) rows.push(row);
    row = []; field = ''; atStart = true;
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += c;
    } else if (c === '"' && atStart) { quoted = true; atStart = false; openedAt = rows.length; }
    else if (c === ',') { row.push(field); field = ''; atStart = true; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      endRow();
    } else { field += c; atStart = false; }
  }
  if (field !== '' || row.length || quoted) endRow();
  if (quoted) rows.openQuoteRow = openedAt;
  return rows;
}

// 32-bit FNV-1a of the trimmed text, as 8 hex chars.
export function hashText(s: string): string {
  s = String(s).trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const ID = /^[0-9a-f]{8}$/;

// Rows may start with an `id` column. With it, a question keeps its key (and so the student's progress and its option order)
// when its wording is corrected. Without it, the key is the hash of the question text, as in the original site.
export function toQuestions(rows: Rows, moduleCount: number): { questions: Q[]; errors: string[] } {
  const questions: Q[] = [], errors: string[] = [], seenText: Record<string, number> = {}, seenId: Record<string, number> = {};
  const open = rows.openQuoteRow;
  const hasId = rows[0]?.[0]?.trim().toLowerCase() === 'id';
  const width = hasId ? 10 : 9;
  rows.slice(1).forEach((raw, i) => {
    const n = i + 2;
    if (open !== undefined && i + 1 >= open) {
      if (i + 1 === open) errors.push(`row ${n}: a quote (") opened here is never closed, so this row and everything after it was skipped`);
      return;
    }
    if (raw.length !== width) { errors.push(`row ${n}: expected ${width} columns, found ${raw.length}`); return; }
    const r = raw.map((x) => x.trim());
    const id = hasId ? r.shift()!.toLowerCase() : '';
    const [mod, level, q, a, b, c, d, ans, e] = r;
    const m = Number(mod);
    const dl = LEVELS[level.toLowerCase()];
    const ai = 'ABCD'.indexOf(ans.toUpperCase());
    if (hasId && !id) { errors.push(`row ${n}: id is empty (run npm run data:ids to fill it in)`); return; }
    if (hasId && !ID.test(id)) { errors.push(`row ${n}: id "${id}" must be 8 characters of 0-9 and a-f`); return; }
    if (hasId && seenId[id]) { errors.push(`row ${n}: id "${id}" is already used in row ${seenId[id]}`); return; }
    if (!Number.isInteger(m) || m < 1 || m > moduleCount) { errors.push(`row ${n}: module "${mod}" is not between 1 and ${moduleCount}`); return; }
    if (!dl) { errors.push(`row ${n}: level "${level}" must be easy, medium or tough`); return; }
    if (ans.length !== 1 || ai < 0) { errors.push(`row ${n}: answer "${ans}" must be A, B, C or D`); return; }
    if (!q) { errors.push(`row ${n}: question is empty`); return; }
    const textKey = hashText(q);
    if (seenText[textKey]) { errors.push(`row ${n}: duplicate of the question in row ${seenText[textKey]}`); return; }
    seenText[textKey] = n;
    if (hasId) seenId[id] = n;
    questions.push({ key: hasId ? id : textKey, m, d: dl, q, o: [a, b, c, d], a: ai, e });
  });
  return { questions, errors };
}

function lcg(seed: number) {
  let s = seed % 2147483648;
  return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
}

export function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Options that only make sense in last place, because they refer to the options before them.
export const PINNED = /^(all|none) of (the above|these)\b/i;

// Stable per-question option order, seeded from the question's key. Pinned options stay at the end, in their order.
// Questions without pinned options shuffle exactly as they always have, so saved mock answers keep pointing at the same option.
export function shuffleOptions(q: Q): Q {
  const rand = lcg(parseInt(q.key, 16));
  rand();
  const pinned = [0, 1, 2, 3].filter((i) => PINNED.test(q.o[i]));
  const p = pinned.length
    ? [...shuffle([0, 1, 2, 3].filter((i) => !pinned.includes(i)), rand), ...pinned]
    : shuffle([0, 1, 2, 3], rand);
  return { ...q, o: p.map((x) => q.o[x]), a: p.indexOf(q.a) };
}

export function buildMock(qs: Q[], moduleCount: number, moduleFilter: number, rand: () => number = Math.random): Q[] {
  const SIZE = 20;
  const pool = moduleFilter ? qs.filter((q) => q.m === moduleFilter) : qs;
  const picked: Q[] = [];
  if (!moduleFilter && moduleCount > 0) {
    const quota = Math.floor(SIZE / moduleCount);
    for (let m = 1; m <= moduleCount; m++) {
      picked.push(...shuffle(pool.filter((q) => q.m === m), rand).slice(0, quota));
    }
  }
  const chosen = new Set(picked);
  const rest = shuffle(pool.filter((q) => !chosen.has(q)), rand);
  picked.push(...rest.slice(0, Math.max(0, SIZE - picked.length)));
  return shuffle(picked, rand);
}
