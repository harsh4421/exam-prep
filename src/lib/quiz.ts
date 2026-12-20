// Core quiz logic: CSV parsing, question loading, option shuffling and mock-exam selection.
// A typed port of the original lib.js; behaviour is unchanged so stored progress keys stay valid.

// p: where each shown option sits in the original file (shown option i is file option p[i]); set by arrangeOptions.
export type Q = { key: string; m: number; d: 1 | 2 | 3; q: string; o: string[]; a: number; e: string; p?: number[] };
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

// The option order the site used before arrangeOptions, seeded from the question's key. Pinned options stay at the end.
// Kept so a mock saved under that order can be moved to the new one.
export function legacyOrder(q: Q): number[] {
  const rand = lcg(parseInt(q.key, 16));
  rand();
  const pinned = [0, 1, 2, 3].filter((i) => PINNED.test(q.o[i]));
  return pinned.length
    ? [...shuffle([0, 1, 2, 3].filter((i) => !pinned.includes(i)), rand), ...pinned]
    : shuffle([0, 1, 2, 3], rand);
}

export function shuffleOptions(q: Q): Q {
  const p = legacyOrder(q);
  return { ...q, o: p.map((x) => q.o[x]), a: p.indexOf(q.a) };
}

// A good small generator, seeded from the question's key, for the order of the wrong options.
function mulberry(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Puts the options of a whole subject in order so that, in every module, the right answer is A, B, C and D
// about equally often and never the same letter three times in a row. The order depends only on the file,
// so it is the same on every visit. Pinned options ("All of the above") stay at the end.
export function arrangeOptions(qs: Q[]): Q[] {
  const seen: Record<number, { counts: number[]; last: number[] }> = {};
  return qs.map((q) => {
    const rand = mulberry(parseInt(hashText(q.key), 16));
    const pinned = [0, 1, 2, 3].filter((i) => PINNED.test(q.o[i]));
    const free = [0, 1, 2, 3].filter((i) => !pinned.includes(i));
    const t = seen[q.m] ?? (seen[q.m] = { counts: [0, 0, 0, 0], last: [] });
    let slot: number;
    if (pinned.includes(q.a)) {
      slot = free.length + pinned.indexOf(q.a);
    } else {
      const slots = free.map((_, i) => i);
      const tooMany = t.last.length >= 2 && t.last[0] === t.last[1] ? t.last[0] : -1;
      const allowed = slots.filter((x) => x !== tooMany);
      const low = Math.min(...allowed.map((x) => t.counts[x]));
      const best = allowed.filter((x) => t.counts[x] === low);
      slot = best[Math.floor(rand() * best.length)];
    }
    t.counts[slot]++;
    t.last = [slot, ...t.last].slice(0, 2);
    const others = shuffle(free.filter((i) => i !== q.a), rand);
    const p = [...others.slice(0, slot), ...(pinned.includes(q.a) ? [] : [q.a]), ...others.slice(slot)];
    const order = [...p.slice(0, free.length), ...pinned];
    return { ...q, o: order.map((x) => q.o[x]), a: order.indexOf(q.a), p: order };
  });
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
