// Quiz page: loads the subject named in the URL hash (quiz.html#sepm) and runs practice, mock and mistakes modes.
{
  const { parseCSV, toQuestions, shuffleOptions, buildMock } = window.MCQ;
  const DN = ['', 'Easy', 'Medium', 'Tough'];
  const $ = (i) => document.getElementById(i);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  let SUBJ = null, Q = [], byKey = {}, store = {}, storeKey = '';
  let S;

  const fresh = () => ({ mode: 'practice', mod: 0, diff: 0, order: null, pos: 0, picked: {}, mock: null });
  const save = () => { try { localStorage.setItem(storeKey, JSON.stringify(store)); } catch (e) { /* private mode: still works, just doesn't save */ } };
  function load() { try { return JSON.parse(localStorage.getItem(storeKey) || '{}') || {}; } catch (e) { return {}; } }
  const modName = (m) => `Module ${m} · ${SUBJ.modules[m - 1]}`;

  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function pool() { return Q.filter((q) => (!S.mod || q.m === S.mod) && (!S.diff || q.d === S.diff) && (S.mode !== 'wrong' || store[q.key] === 0)); }
  function list() {
    const p = pool().map((q) => q.key);
    if (S.order) { const set = new Set(p); const o = S.order.filter((k) => set.has(k)); if (o.length === p.length) return o; }
    return p;
  }

  function notFound(msg) {
    document.title = 'Subject not found · MCQ practice';
    $('title').textContent = 'Subject not found';
    $('sub').textContent = '';
    $('bar').hidden = true; $('side').hidden = true;
    $('stage').innerHTML = `<div class="card"><h2>Subject not found</h2><p>${esc(msg)}</p><p><a href="./">← Go to all subjects</a></p></div>`;
  }

  async function start() {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (e) { /* malformed %-escape: use it as typed */ }
    S = fresh(); SUBJ = null;
    if (!id) return notFound('No subject was chosen.');
    let list;
    try {
      const r = await fetch('subjects/subjects.json');
      if (!r.ok) throw new Error(r.status);
      list = await r.json();
    } catch (e) { return notFound('The subject list could not be loaded. Check your connection and reload.'); }
    const subj = Array.isArray(list) && list.find((s) => s.id === id);
    if (!subj) return notFound(`There is no subject called “${id}”.`);
    let text;
    try {
      const r = await fetch('subjects/' + subj.file);
      if (!r.ok) throw new Error(r.status);
      text = await r.text();
    } catch (e) { return notFound(`The questions for ${subj.name} could not be loaded.`); }
    const { questions, errors } = toQuestions(parseCSV(text), subj.modules.length);
    errors.forEach((e) => console.warn(`${subj.file}: skipped ${e}`));
    SUBJ = subj;
    Q = questions.map(shuffleOptions);
    byKey = Object.fromEntries(Q.map((q) => [q.key, q]));
    storeKey = 'mcq:' + subj.id;
    store = load();
    document.title = subj.name + ' · MCQ practice';
    $('title').textContent = subj.name;
    $('sub').textContent = [subj.note, 'Practise with instant explanations, or take a 20-question mock exam.'].filter(Boolean).join(' · ');
    $('fMod').innerHTML = ['<option value="0">All modules</option>', ...subj.modules.map((n, i) => `<option value="${i + 1}">${esc(modName(i + 1))}</option>`)].join('');
    $('tipsCard').hidden = !subj.tips;
    $('tips').textContent = subj.tips || '';
    $('bar').hidden = false; $('side').hidden = false;
    render();
  }

  function stats() {
    const keys = Object.keys(store).filter((k) => k in byKey);
    const ok = keys.filter((k) => store[k] === 1).length;
    $('sDone').textContent = keys.length;
    $('sAcc').textContent = keys.length ? Math.round(ok / keys.length * 100) + '%' : '–';
    $('sTot').textContent = Q.length;
    $('mods').innerHTML = SUBJ.modules.map((n, k) => {
      const qs = Q.filter((q) => q.m === k + 1);
      const d = qs.filter((q) => q.key in store).length;
      const c = qs.filter((q) => store[q.key] === 1).length;
      return `<div class="mod"><div class="row"><span>${esc(modName(k + 1))}</span><span class="small">${c}/${qs.length}</span></div><div class="prog"><i style="width:${qs.length ? d / qs.length * 100 : 0}%"></i></div></div>`;
    }).join('');
  }

  function optsHTML(q, picked, reveal) {
    return q.o.map((t, i) => {
      let c = 'opt';
      if (reveal) { if (i === q.a) c += ' right'; else if (i === picked) c += ' wrong'; } else if (i === picked) c += ' pick';
      return `<button class="${c}" data-o="${i}" ${reveal ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span>${esc(t)}</span></button>`;
    }).join('');
  }
  const metaHTML = (q, n, tot) => `<div class="meta"><span class="tag">Module ${q.m}</span><span class="d${q.d}">● ${DN[q.d]}</span><span>Question ${n} of ${tot}</span></div>`;

  function render() {
    if (!SUBJ) return;
    stats();
    document.querySelectorAll('#modeG button').forEach((b) => b.classList.toggle('on', b.dataset.m === S.mode));
    document.querySelectorAll('#diffG button').forEach((b) => {
      b.classList.toggle('on', +b.dataset.d === S.diff);
      b.disabled = S.mode === 'mock'; // a mock mixes all levels; switching away would throw the exam away
    });
    $('fMod').value = S.mod;
    const st = $('stage');
    if (S.mode === 'mock') return renderMock(st);
    const L = list();
    if (!L.length) {
      st.innerHTML = `<div class="card"><h2>${S.mode === 'wrong' ? 'No mistakes here yet' : 'No questions match'}</h2><p class="small">${S.mode === 'wrong' ? 'Questions you answer wrong show up here so you can retry them.' : 'Try another module or level.'}</p></div>`;
      return;
    }
    S.pos = Math.max(0, Math.min(S.pos, L.length - 1));
    const q = byKey[L[S.pos]];
    const p = S.picked[q.key];
    const rev = p !== undefined;
    st.innerHTML = `<div class="card">${metaHTML(q, S.pos + 1, L.length)}<div class="prog"><i style="width:${(S.pos + 1) / L.length * 100}%"></i></div>
      <p class="q">${esc(q.q)}</p><div class="opts">${optsHTML(q, p, rev)}</div>
      ${rev ? `<div class="exp"><b>${p === q.a ? 'Correct.' : 'Answer: ' + 'ABCD'[q.a] + '.'}</b> ${esc(q.e)}</div>` : ''}
      <div class="nav"><button id="prev" ${S.pos ? '' : 'disabled'}>← Previous</button><button id="next" class="pri" ${S.pos < L.length - 1 ? '' : 'disabled'}>Next →</button></div></div>`;
  }

  function newMock() {
    const ids = buildMock(Q, SUBJ.modules.length, S.mod).map((q) => q.key);
    S.mock = { ids, ans: {}, pos: 0, start: Date.now(), done: false };
  }
  function finishMock() {
    const M = S.mock;
    M.done = true;
    M.ids.forEach((k) => { if (k in M.ans) store[k] = M.ans[k] === byKey[k].a ? 1 : 0; });
    save();
  }

  function renderMock(st) {
    if (!S.mock) newMock();
    const M = S.mock;
    if (!M.ids.length) { st.innerHTML = '<div class="card"><h2>No questions for a mock exam</h2><p class="small">Pick another module.</p></div>'; return; }
    if (M.done) {
      const sc = M.ids.filter((k) => M.ans[k] === byKey[k].a).length;
      const n = M.ids.length;
      st.innerHTML = `<div class="card"><p class="small">Mock exam result</p><div class="big">${sc}/${n}</div>
        <p>${sc >= n * 0.85 ? "Excellent, you're exam-ready." : sc >= n * 0.65 ? 'Good. Revise the ones you missed below.' : 'Keep practising: go through each module in Practice mode.'}</p>
        <button class="pri" id="again">New mock exam</button>
        <div class="rev">${M.ids.map((k, i) => {
          const q = byKey[k], a = M.ans[k], ok = a === q.a;
          return `<div class="card"><p class="small">${i + 1}. ${ok ? '<span class="d1">Correct</span>' : '<span class="d3">' + (a === undefined ? 'Not answered' : 'Wrong') + '</span>'}</p><p><b>${esc(q.q)}</b></p>${ok ? '' : `<p>${a !== undefined ? 'Your answer: ' + esc(q.o[a]) + '<br>' : ''}Correct: <b class="d1">${esc(q.o[q.a])}</b></p>`}<p class="small">${esc(q.e)}</p></div>`;
        }).join('')}</div></div>`;
      return;
    }
    const q = byKey[M.ids[M.pos]];
    st.innerHTML = `<div class="card"><div class="nav" style="margin:0 0 10px"><span class="timer" id="tm"></span><button id="finish" class="pri">Submit exam</button></div>
      ${metaHTML(q, M.pos + 1, M.ids.length)}<p class="q">${esc(q.q)}</p><div class="opts">${optsHTML(q, M.ans[q.key], false)}</div>
      <div class="nav"><button id="prev" ${M.pos ? '' : 'disabled'}>← Previous</button><button id="next" class="pri" ${M.pos < M.ids.length - 1 ? '' : 'disabled'}>Next →</button></div>
      <div class="dots">${M.ids.map((k, i) => `<button data-j="${i}" class="${k in M.ans ? 'ans' : ''} ${i === M.pos ? 'cur' : ''}" aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}</div></div>`;
    tick();
  }

  function tick() {
    const el = $('tm');
    if (!el || !S.mock || S.mock.done) return;
    const M = S.mock;
    const secs = Math.floor((Date.now() - M.start) / 1000);
    const answered = `${Object.keys(M.ans).length}/${M.ids.length} answered`;
    const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (SUBJ.mockMinutes > 0) {
      const left = SUBJ.mockMinutes * 60 - secs;
      if (left <= 0) { finishMock(); render(); return; }
      el.textContent = `⏱ ${fmt(left)} left · ${answered}`;
      el.classList.toggle('low', left <= 60);
    } else el.textContent = `⏱ ${fmt(secs)} · ${answered}`;
  }
  setInterval(tick, 1000);

  $('stage').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !SUBJ) return;
    if (S.mode === 'mock') {
      const M = S.mock;
      if (b.dataset.o !== undefined) { M.ans[M.ids[M.pos]] = +b.dataset.o; if (M.pos < M.ids.length - 1) M.pos++; }
      else if (b.id === 'prev') M.pos--;
      else if (b.id === 'next') M.pos++;
      else if (b.dataset.j !== undefined) M.pos = +b.dataset.j;
      else if (b.id === 'finish') finishMock();
      else if (b.id === 'again') newMock();
      render();
      window.scrollTo({ top: 0 });
      return;
    }
    if (b.dataset.o !== undefined) {
      const q = byKey[list()[S.pos]];
      const o = +b.dataset.o;
      S.picked[q.key] = o;
      store[q.key] = o === q.a ? 1 : 0;
      save();
      render();
    } else if (b.id === 'prev') { S.pos--; render(); }
    else if (b.id === 'next') { S.pos++; render(); $('stage').scrollIntoView({ block: 'start' }); }
  });
  $('modeG').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; S.mode = b.dataset.m; S.pos = 0; S.picked = {}; if (S.mode === 'mock') S.mock = null; render(); });
  $('diffG').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (S.mode === 'mock') return; S.diff = +b.dataset.d; S.pos = 0; render(); });
  $('fMod').addEventListener('change', (e) => { S.mod = +e.target.value; S.pos = 0; if (S.mode === 'mock') S.mock = null; render(); });
  $('shuf').addEventListener('click', () => { if (S.mode === 'mock') S.mock = null; else { S.order = shuffle(Q.map((q) => q.key)); S.pos = 0; S.picked = {}; } render(); });
  $('reset').addEventListener('click', () => { store = {}; try { localStorage.removeItem(storeKey); } catch (e) { /* ignore */ } S.picked = {}; render(); });
  document.addEventListener('keydown', (e) => {
    if (!SUBJ || e.target.tagName === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = 'ABCD1234'.indexOf(e.key.toUpperCase());
    if (i >= 0) { const btn = document.querySelector(`.opt[data-o="${i % 4}"]:not(:disabled)`); if (btn) btn.click(); }
    else if (e.key === 'ArrowRight') $('next')?.click();
    else if (e.key === 'ArrowLeft') $('prev')?.click();
  });
  addEventListener('hashchange', start);
  start();
}
