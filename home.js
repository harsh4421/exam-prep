// Home page: one card per subject in subjects/subjects.json, with its question count.
{
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const el = document.getElementById('list');

  async function count(s) {
    try {
      const r = await fetch('subjects/' + s.file);
      if (!r.ok) return null;
      return window.MCQ.toQuestions(window.MCQ.parseCSV(await r.text()), s.modules.length).questions.length;
    } catch (e) { return null; }
  }

  (async () => {
    let subjects;
    try {
      const r = await fetch('subjects/subjects.json');
      if (!r.ok) throw new Error(r.status);
      subjects = await r.json();
    } catch (e) {
      el.innerHTML = '<p>The subject list could not be loaded. Check your connection and reload the page.</p>';
      return;
    }
    if (!Array.isArray(subjects) || !subjects.length) { el.innerHTML = '<p>No subjects yet.</p>'; return; }
    const counts = await Promise.all(subjects.map(count));
    el.innerHTML = subjects.map((s, i) => {
      const n = counts[i];
      const facts = [n === null ? 'Questions unavailable' : `${n} questions`, `${s.modules.length} modules`].join(' · ');
      return `<a class="subj" href="quiz.html#${encodeURIComponent(s.id)}">
        ${s.note ? `<span class="small">${esc(s.note)}</span>` : ''}
        <h2>${esc(s.name)}</h2>
        <span class="small">${esc(facts)}</span>
        <span class="go">Start practising →</span></a>`;
    }).join('');
  })();
}
