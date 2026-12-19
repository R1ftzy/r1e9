/* Codeforces' own submit and custom test forms, in the LeetCode layout's hidden frames. The code is written in r1e9's
   editor; this puts it into the real form and, for a submission, presses its real button, so Codeforces' own checks run as
   always. Runs in the page's own world, because that is where Codeforces' editor (Ace) can be reached. */
(() => {
  if (window === window.top || !/^r1-(form|test)$/.test(window.name)) return;
  try { if (window.parent.location.origin !== location.origin) return; } catch { return; }
  const lang = document.querySelector('form [name="programTypeId"]'), form = lang && lang.form;
  if (!form) return;
  const tell = m => window.parent.postMessage({ r1cf: 'form', ...m }, location.origin);
  const set = (n, v) => { n.value = v; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); };
  // the form must be for the problem on the left: a wrong one is never sent
  const rightProblem = p => {
    const code = form.querySelector('[name="submittedProblemCode"]'), index = form.querySelector('[name="submittedProblemIndex"]');
    if (code) { if (code.value.toUpperCase() !== p.id.toUpperCase()) set(code, p.id); return code.value.toUpperCase() === p.id.toUpperCase(); }
    if (index) { if (index.value !== p.index) set(index, p.index); return index.value === p.index; }
    return false;
  };
  addEventListener('message', e => {
    const m = e.data;
    if (e.source !== window.parent || e.origin !== location.origin || !m || m.r1cf !== 'fill') return;
    const send = m.send && window.name === 'r1-form';
    if (send && !rightProblem(m.problem)) return tell({ error: 'Codeforces\' form is not for this problem' });
    if (m.langId) {
      if (![...lang.options].some(o => o.value === m.langId)) { if (send) return tell({ error: 'Codeforces does not offer that language here' }); }
      else if (lang.value !== m.langId) set(lang, m.langId);
    }
    const box = document.getElementById('editor'), ace = box && box.env && box.env.editor, src = form.querySelector('textarea[name="source"]');
    if (ace && ace.getValue() !== m.code) ace.setValue(m.code, -1);
    if (src) set(src, m.code);
    if (!ace && !src) { if (send) tell({ error: 'Could not find the code field in Codeforces\' form' }); return; }
    const input = form.querySelector('textarea[name="input"]');
    if (input && m.input && !input.value) set(input, m.input);
    if (!send) return;
    const b = form.querySelector('input[type="submit"], button[type="submit"]');
    if (!b || b.disabled) return tell({ error: 'Codeforces\' submit button is not available yet' });
    b.click();
  });
})();
