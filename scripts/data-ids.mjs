// Gives every question in public/subjects/*.csv a stable id, so its wording can be corrected later
// without students losing their progress on it. Adds the `id` column if a file has none, and fills empty ids.
// A new id is the hash of the question text: for questions that existed before ids, that is exactly the key
// their saved progress is already stored under. Usage: npm run data:ids
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { hashText, parseCSV } from '../src/lib/quiz.ts';

const DIR = 'public/subjects';
const cell = (v) => (/[",\r\n]|^\s|\s$/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

for (const file of readdirSync(DIR).filter((f) => f.endsWith('.csv'))) {
  const path = join(DIR, file);
  const text = readFileSync(path, 'utf8');
  const rows = parseCSV(text);
  if (rows.openQuoteRow !== undefined) { console.error(`${file}: unclosed quote near row ${rows.openQuoteRow + 1}, not changed`); process.exitCode = 1; continue; }
  const hasId = rows[0][0].trim().toLowerCase() === 'id';
  let filled = 0;
  const out = rows.map((r, i) => {
    if (i === 0) return hasId ? r : ['id', ...r];
    if (!hasId) { filled++; return [hashText(r[2] ?? ''), ...r]; }
    if (!r[0].trim()) { filled++; return [hashText(r[3] ?? ''), ...r.slice(1)]; }
    return r;
  });
  const bom = text.charCodeAt(0) === 0xfeff ? '﻿' : '';
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  writeFileSync(path, bom + out.map((r) => r.map(cell).join(',')).join(eol) + eol);
  console.log(`${file}: ${filled} id${filled === 1 ? '' : 's'} added`);
}
