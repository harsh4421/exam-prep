// Core quiz logic: CSV parsing, question loading, option shuffling and mock-exam selection.
// Works in the browser (window.MCQ) and in Node (module.exports) for tests.
(function () {
  const LEVELS = { easy: 1, medium: 2, tough: 3 };

  // RFC 4180 CSV: quoted fields, "" escapes, embedded newlines, CRLF or LF, optional BOM.
  // A quote opens a quoted field only at the start of a field; elsewhere it is plain text (as in Excel).
  // If a quoted field is never closed, rows.openQuoteRow is the index of the row where it opened.
  function parseCSV(text) {
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
    const rows = [];
    let row = [], field = '', quoted = false, atStart = true, openedAt = -1;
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
  function hashText(s) {
    s = String(s).trim();
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function toQuestions(rows, moduleCount) {
    const questions = [], errors = [], seen = {};
    const open = rows.openQuoteRow;
    rows.slice(1).forEach((r, i) => {
      const n = i + 2;
      if (open !== undefined && i + 1 >= open) {
        if (i + 1 === open) errors.push(`row ${n}: a quote (") opened here is never closed, so this row and everything after it was skipped`);
        return;
      }
      if (r.length !== 9) return errors.push(`row ${n}: expected 9 columns, found ${r.length}`);
      const [mod, level, q, a, b, c, d, ans, e] = r.map((x) => x.trim());
      const m = Number(mod);
      const dl = LEVELS[level.toLowerCase()];
      const ai = 'ABCD'.indexOf(ans.toUpperCase());
      if (!Number.isInteger(m) || m < 1 || m > moduleCount) return errors.push(`row ${n}: module "${mod}" is not between 1 and ${moduleCount}`);
      if (!dl) return errors.push(`row ${n}: level "${level}" must be easy, medium or tough`);
      if (ans.length !== 1 || ai < 0) return errors.push(`row ${n}: answer "${ans}" must be A, B, C or D`);
      if (!q) return errors.push(`row ${n}: question is empty`);
      const key = hashText(q);
      if (seen[key]) return errors.push(`row ${n}: duplicate of the question in row ${seen[key]}`);
      seen[key] = n;
      questions.push({ key, m, d: dl, q, o: [a, b, c, d], a: ai, e });
    });
    return { questions, errors };
  }

  function lcg(seed) {
    let s = seed % 2147483648;
    return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  }

  function shuffle(arr, rand) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Stable per-question option order, seeded from the question's key.
  function shuffleOptions(q) {
    const rand = lcg(parseInt(q.key, 16));
    rand();
    const p = shuffle([0, 1, 2, 3], rand);
    return Object.assign({}, q, { o: p.map((x) => q.o[x]), a: p.indexOf(q.a) });
  }

  function buildMock(qs, moduleCount, moduleFilter, rand = Math.random) {
    const SIZE = 20;
    const pool = moduleFilter ? qs.filter((q) => q.m === moduleFilter) : qs;
    let picked = [];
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

  const api = { parseCSV, toQuestions, hashText, shuffleOptions, buildMock };
  if (typeof window !== 'undefined') window.MCQ = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
