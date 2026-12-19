/* LeetCode layout for problem pages. Left: the statement, the sidebar or your submissions. Right: the code editor, with
   the tests below. Run sends the code to the runner on this computer (background.js, server/r1e9_runner.py). The editor is r1e9's own (Monaco, editor/editor.html) and works signed out too.
   Submissions and Codeforces' own custom test are its pages in frames, and so is the submit form, which stays hidden and only
   carries the code (form.js). The frames are children of the page, not of the shadow root (they show through slots): a
   form can only be sent to a frame that the browser can find by name. */
(() => {
  const R = R1CF;
  if (R.skip) return;
  const { S, html, problem } = R;

  /* ---------- inside a frame ---------- */
  if (R.frame) {
    const kind = R.frame.slice(3);
    html.setAttribute('data-r1-frame', kind);
    if (kind === 'subs') return;
    const prep = () => {
      const lang = document.querySelector('form [name="programTypeId"]'), form = lang && lang.form;
      const tell = m => parent.postMessage({ r1cf: kind === 'form' ? 'form' : 'test', ...m }, location.origin);
      if (!form) { tell({ none: true }); return; }
      if (kind === 'form') {
        form.target = 'r1-subs';                               // the result opens in the submissions pane
        addEventListener('submit', e => { if (e.target === form && !e.defaultPrevented) tell({ sent: true }); });
      }
      tell({ langs: [...lang.options].filter(o => o.value).map(o => [o.value, o.textContent.trim()]), lang: lang.value });
    };
    // after form.js, which runs when the page has been read
    if (document.readyState === 'complete') prep(); else addEventListener('load', prep);
    return;
  }
  if (!problem) return;

  /* ---------- the page ---------- */
  const el = (tag, cls, parent, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    if (parent) parent.append(e);
    return e;
  };
  const CSS = `
    :host { display: none; --ok: #4cc38a; --no: #ff7b7b; }
    :host(.light) { --ok: #11703f; --no: #b42323; }
    :host(.on) { display: block; }
    * { box-sizing: border-box; }
    .area { position: fixed; z-index: 40; inset: 66px 10px 10px; display: grid; grid-template-columns: var(--lc-left) 8px minmax(0, 1fr); color: var(--r1-text); font: 400 13.5px/1.4 var(--r1-font, system-ui, sans-serif); }
    .card { min-width: 0; min-height: 0; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--r1-line); border-radius: var(--r1-radius); background: var(--r1-panel);
      box-shadow: var(--r1-shadow), inset 0 1px 0 var(--r1-edge); backdrop-filter: var(--r1-glass); -webkit-backdrop-filter: var(--r1-glass); }
    .right { min-width: 0; min-height: 0; display: grid; grid-template-rows: minmax(0, 1fr) 8px calc((100vh - 84px) * var(--r1-lc-y)); }
    .right.shut { grid-template-rows: minmax(0, 1fr) 8px 42px; }
    .bar { flex: none; display: flex; align-items: center; gap: 2px; height: 42px; padding: 0 6px; border-bottom: 1px solid var(--r1-line); background: var(--r1-soft); }
    .shut .tests .bar { border-bottom: none; }
    .sp { flex: 1; }
    button, a { all: unset; box-sizing: border-box; cursor: pointer; padding: 5px 11px; border-radius: min(8px, var(--r1-r2)); color: var(--r1-muted); white-space: nowrap; transition: background .15s, color .15s; }
    button:hover, a:hover { color: var(--r1-text); background: var(--r1-soft); }
    button[aria-selected=true] { color: var(--r1-text); background: var(--r1-hover); font-weight: 600; }
    :focus-visible { outline: 2px solid var(--r1-accent); outline-offset: -2px; }
    .body { position: relative; flex: 1; min-height: 0; }
    ::slotted(iframe) { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; visibility: hidden; background: transparent; }
    ::slotted(iframe.show) { visibility: visible; }
    .drag ::slotted(iframe) { pointer-events: none; }
    select { all: unset; box-sizing: border-box; max-width: 230px; height: 28px; line-height: 28px; padding: 0 24px 0 10px; border-radius: min(8px, var(--r1-r2)); background: linear-gradient(45deg, #0000 50%, var(--r1-muted) 50%) right 13px center / 4px 4px no-repeat, linear-gradient(-45deg, #0000 50%, var(--r1-muted) 50%) right 9px center / 4px 4px no-repeat, var(--r1-soft); white-space: nowrap; overflow: hidden; color: var(--r1-text); font-size: 12.5px; cursor: pointer; text-overflow: ellipsis; }
    select option { background: var(--r1-tint); color: var(--r1-text); }
    button.run { background: var(--r1-hover); color: var(--r1-text); font-weight: 600; }
    button:disabled { opacity: .55; cursor: default; }
    .ok { color: var(--ok); } .no { color: var(--no); }
    button.ok, button.no, button.ok:hover, button.no:hover { color: var(--r1-text); }
    button.ok::before { content: "✓ "; color: var(--ok); } button.no::before { content: "✗ "; color: var(--no); }
    .how { margin: 2px 0 10px; font-weight: 600; } .how small { margin-left: 8px; font-size: 12.5px; font-weight: 400; color: var(--r1-muted); }
    textarea { all: unset; box-sizing: border-box; display: block; width: 100%; min-height: 84px; margin: 0 0 10px; padding: 10px 12px; border-radius: var(--r1-r2); background: var(--r1-soft); color: var(--r1-text); font: 13px/1.5 var(--r1-mono, monospace); white-space: pre; overflow: auto; resize: vertical; }
    textarea::placeholder { color: var(--r1-muted); }
    button.go { margin-left: 4px; background: var(--r1-accent); color: var(--r1-on-accent); font-weight: 600; }
    button.go:hover { background: var(--r1-accent); color: var(--r1-on-accent); filter: brightness(1.12); }
    button.go:disabled { opacity: .55; cursor: default; }
    .msg { flex: none; display: flex; align-items: center; gap: 12px; padding: 8px 14px; border-top: 1px solid var(--r1-line); background: var(--r1-tone); }
    .msg[hidden], .out[hidden], select[hidden] { display: none; }
    .msg span { flex: 1; }
    .out { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 12px; padding: 20px; text-align: center; color: var(--r1-muted); }
    .out a { background: var(--r1-hover); color: var(--r1-text); }
    .grip { position: relative; touch-action: none; padding: 0; }
    .grip::after { content: ""; position: absolute; inset: 0; margin: auto; width: 3px; height: 36px; border-radius: 2px; background: var(--r1-line); transition: background .15s; }
    .grip.h::after { width: 36px; height: 3px; }
    .grip:is(:hover, :focus-visible)::after, .drag .grip.now::after { background: var(--r1-accent); }
    .grip.v { cursor: col-resize; } .grip.h { cursor: row-resize; }
    .shut .grip.h { pointer-events: none; visibility: hidden; }
    .io { overflow: auto; height: 100%; padding: 10px 14px 14px; scrollbar-width: thin; scrollbar-color: var(--r1-line) transparent; }
    .shut .tests .body { display: none; }
    .lab { display: flex; align-items: center; justify-content: space-between; margin: 4px 0; font-size: 12.5px; color: var(--r1-muted); }
    .lab button { padding: 2px 8px; font-size: 12px; }
    pre { margin: 0 0 10px; padding: 10px 12px; border-radius: var(--r1-r2); background: var(--r1-soft); font: 13px/1.5 var(--r1-mono, monospace); white-space: pre-wrap; overflow-wrap: anywhere; }
  `;
  let host = null, root = null, frames = {}, show = {}, pending = false;

  /* ---------- code: language, drafts ---------- */
  const signedIn = () => !document.querySelector('#header a[href^="/enter"]');
  const enter = '/enter?back=' + encodeURIComponent(location.pathname);
  // Codeforces' name of a language -> Monaco's
  const MODES = [[/javascript|node/i, 'javascript'], [/^c#|mono c#|\.net.*c#|c# /i, 'csharp'], [/f#/i, 'fsharp'], [/c\+\+|g\+\+/i, 'cpp'], [/^(gnu )?(gcc )?c(11|17|99)?\b|gnu c\d/i, 'c'], [/kotlin/i, 'kotlin'],
    [/pypy|python/i, 'python'], [/java/i, 'java'], [/rust/i, 'rust'], [/^go\b/i, 'go'], [/pascal|delphi|fpc/i, 'pascal'], [/perl/i, 'perl'], [/php/i, 'php'], [/ruby/i, 'ruby'], [/scala/i, 'scala']];
  const modeOf = name => (MODES.find(([re]) => re.test(name)) || [0, 'plaintext'])[1];
  // until Codeforces' form has been seen once (it needs you to be signed in): the languages without their compilers
  const PLAIN = ['C++', 'C11', 'Python', 'Java', 'Kotlin', 'Rust', 'Go', 'C#', 'JavaScript', 'Ruby', 'PHP', 'Pascal', 'Scala', 'Perl'].map(n => ['', n]);
  const DRAFTS = 'r1cf-drafts', key = (location.pathname.includes('/gym/') ? 'gym' : '') + problem.id, MAX = 60;
  const drafts = () => { try { return JSON.parse(localStorage.getItem(DRAFTS)) || {}; } catch { return {}; } };
  const isList = l => Array.isArray(l) && l.length && l.every(x => Array.isArray(x) && x.length === 2);
  let langs = (l => isList(l) ? l : PLAIN)(R.store.get('langs', null));
  const mine = drafts()[key] || {};
  let code = typeof mine.code === 'string' ? mine.code : '', input = typeof mine.input === 'string' ? mine.input : '', lang = '', saveT = 0;
  // the same language by name, else the same kind of language, else what the form has chosen
  const bestLang = (name, chosen) => {
    const has = langs.find(l => l[1] === name);
    if (has) return has[1];
    const pre = langs.find(l => l[0] && l[0] === chosen), same = name && langs.filter(l => modeOf(l[1]) === modeOf(name));
    if (pre && (!name || modeOf(pre[1]) === modeOf(name))) return pre[1];
    return (same && same.length ? same[same.length - 1] : pre || langs[0])[1];
  };
  lang = bestLang(mine.lang || R.store.get('lang', ''), '');
  const saveDraft = () => {
    clearTimeout(saveT); saveT = 0;
    const d = drafts();
    if (code.trim() || input.trim()) d[key] = { code, lang, input, at: Date.now() }; else delete d[key];
    for (const k of Object.keys(d).sort((a, b) => d[b].at - d[a].at).slice(MAX)) delete d[k];
    try { localStorage.setItem(DRAFTS, JSON.stringify(d)); } catch (e) { console.warn('[r1e9] could not save the code', e); }
  };
  const saveSoon = () => { if (!saveT) saveT = setTimeout(saveDraft, 300); };
  addEventListener('pagehide', () => { if (saveT) saveDraft(); });

  /* ---------- the editor's frame ---------- */
  let port = null, lastLook = '', pick = null, go = null, msg = null, formState = 'none', sendT = 0;
  const lookNow = () => { const p = R.palette(), t = R.theme(); return { dark: !!p.dark, syn: p.dark === !!t.dark && t.syn || null, text: p.text, tint: p.tint, accent: p.accent, size: S.edSize, wrap: S.edWrap, map: S.edMap, ...R.codeFont() }; };
  const syncLook = () => {
    if (!port) return;
    const l = lookNow(), j = JSON.stringify(l);
    if (j !== lastLook) { lastLook = j; frames.editor.style.colorScheme = l.dark ? 'dark' : 'light'; port.postMessage({ look: l }); }
  };
  const openEditor = () => {
    const f = frames.editor, at = chrome.runtime.getURL('editor/editor.html');
    f.addEventListener('load', () => {
      const ch = new MessageChannel(), l = lookNow();
      port = ch.port1;
      lastLook = JSON.stringify(l);
      f.style.colorScheme = l.dark ? 'dark' : 'light';
      port.onmessage = ({ data: m }) => {
        if (typeof m.code === 'string') { code = m.code; saveSoon(); }
        if (m.ready) f.dataset.ready = '1';
      };
      f.contentWindow.postMessage({ r1cf: 'editor', code, lang: modeOf(lang), look: l }, at.slice(0, at.indexOf('/editor/')), [ch.port2]);
    }, { once: true });
    f.src = at;
  };
  const fillLangs = () => {
    pick.replaceChildren(...langs.map(([, n]) => { const o = document.createElement('option'); o.textContent = o.value = n; return o; }));
    pick.value = lang;
  };
  const setLang = n => { lang = n; R.store.set('lang', n); if (pick.value !== n) pick.value = n; if (port) port.postMessage({ lang: modeOf(n) }); if (code.trim()) saveDraft(); };
  const say = (text, act) => {
    msg.replaceChildren();
    msg.hidden = !text;
    if (!text) return;
    el('span', '', msg, text);
    if (act) el('button', '', msg, act[0]).addEventListener('click', act[1]);
    el('button', '', msg, 'Close').addEventListener('click', () => say(''));
  };

  /* ---------- submitting ---------- */
  const idle = () => { clearTimeout(sendT); sendT = 0; go.disabled = false; go.textContent = signedIn() ? 'Submit' : 'Sign in to submit'; };
  const showForm = () => { for (const k of ['editor', 'test', 'form']) frames[k].classList.toggle('show', k === 'form'); };
  const openTab = ['Open the submit page', () => window.open(problem.submit, '_blank', 'noopener')];
  const submit = () => {
    if (!signedIn()) { saveDraft(); location.href = enter; return; }
    if (!code.trim()) return say('There is no code to submit');
    if (formState === 'wait') return say('Codeforces\' submit form is still loading: try again in a moment');
    if (formState === 'none') return say('Codeforces shows no submit form for this problem. You may have to register for the contest first', openTab);
    const id = (langs.find(l => l[1] === lang) || [''])[0];
    if (!id) return say('Choose a language first');
    say('');
    saveDraft();
    go.disabled = true; go.textContent = 'Submitting…';
    frames.form.contentWindow.postMessage({ r1cf: 'fill', send: true, code, langId: id, problem: { id: problem.id, index: problem.index } }, location.origin);
    // nothing sent: the form wants something from the person (a check, a missing field), so it is shown as it is
    sendT = setTimeout(() => { idle(); showForm(); say('Codeforces did not take it yet. Your code is in its form above: finish there', ['Back to the editor', () => { show.right('code'); say(''); }]); }, 6000);
  };
  const fromForm = m => {
    if (m.langs && isList(m.langs)) {
      formState = 'ready';
      const had = langs === PLAIN ? lang : drafts()[key]?.lang || R.store.get('lang', '');
      langs = m.langs; R.store.set('langs', langs);
      const n = bestLang(had, m.lang);
      fillLangs();
      if (n !== lang) setLang(n); else pick.value = n;
    } else if (m.none) {
      // the address with the problem in it did not give a form: the general one, where form.js fills in the problem
      if (/^\/problemset\/submit\//.test(problem.submit) && !frames.form.dataset.again) { frames.form.dataset.again = '1'; frames.form.src = '/problemset/submit'; }
      else formState = 'none';
    } else if (m.error) { idle(); say(m.error, openTab); }
    else if (m.sent) {
      idle(); say('');
      pending = true;
      formState = 'wait';
      frames.subs.dataset.on = '1';
      show.left('subs');
      if (frames.form.classList.contains('show')) show.right('code');
      // the submissions are there: a fresh form for the next time
      frames.subs.addEventListener('load', () => { pending = false; frames.form.contentWindow.location.reload(); }, { once: true });
    }
  };

  /* ---------- running on this computer ---------- */
  const ask = async (path, body) => {
    try { return await chrome.runtime.sendMessage({ r1cf: 'runner', path, body }) || { error: 'r1e9 did not answer: reload the page' }; }
    catch { return { error: 'r1e9 was updated: reload the page' }; }
  };
  const OFF = 'The runner is not running. Start r1e9_runner.py on this computer, then press Run again';
  const seconds = () => { const t = document.querySelector('.problem-statement .time-limit'), m = t && t.textContent.match(/([\d.]+)\s*(?:second|секунд)/i); return m ? +m[1] : 2; };
  // some old problems read and write files
  const fileName = cls => { const f = document.querySelector(`.problem-statement .${cls}:not(.${cls.replace('-file', '-standard')})`), n = f && [...f.childNodes].filter(x => x.nodeType === 3).map(x => x.data).join('').trim(); return n && /^[\w-]+\.\w+$/.test(n) ? n : ''; };
  const words = s => s.trim().split(/\s+/);
  const same = (a, b) => { const x = words(a), y = words(b); return x.length === y.length && x.every((w, i) => w === y[i]); };
  // -> { error } or { using, all: [one answer per input] }
  const runAll = async (inputs, step) => {
    const body = { lang: modeOf(lang), name: lang, code }, limit = seconds(), files = { infile: fileName('input-file'), outfile: fileName('output-file') };
    step('Compiling…');
    let c, again = 0;
    do c = await ask('/compile', body); while (c.wait && ++again < 10);
    if (c.off) return { error: OFF };
    if (c.compile) return { compile: c.compile, using: c.using };
    if (!c.ok) return { error: c.error || 'Compiling took too long' };
    const all = [];
    for (const i of inputs) {
      step(inputs.length > 1 ? `Running ${all.length + 1}/${inputs.length}…` : 'Running…');
      const t = await ask('/test', { id: c.id, input: i, limit, ...files });
      if (t.off) return { error: OFF };
      if (t.error || t.gone) return { error: t.error || 'The runner was restarted: press Run again' };
      all.push(t);
    }
    return { using: c.using, limit, all };
  };

  const tabs = (bar, list, pick) => {
    bar.setAttribute('role', 'tablist');
    const bs = list.map(([id, label]) => {
      const b = el('button', '', bar, label);
      b.setAttribute('role', 'tab');
      b.addEventListener('click', () => { const again = b.getAttribute('aria-selected') === 'true'; set(id); pick(id, again); });
      return [id, b];
    });
    const set = id => bs.forEach(([x, b]) => b.setAttribute('aria-selected', String(x === id)));
    return id => { set(id); pick(id, false); };
  };
  // a sample as text: Codeforces writes it either as one element per line or with <br>
  const sample = pre => {
    const lines = pre.querySelectorAll('.test-example-line');
    if (lines.length) return [...lines].map(l => l.textContent.replace(/\n$/, '')).join('\n').trim();
    const c = pre.cloneNode(true);
    c.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
    return c.textContent.trim();
  };
  const load = k => { frames[k].src = { form: problem.submit, test: problem.test, subs: problem.subs }[k]; frames[k].dataset.on = '1'; };
  const grip = (parent, dir, key, lo, hi, measure) => {
    const g = el('div', 'grip ' + dir, parent);
    g.tabIndex = 0;
    g.setAttribute('role', 'separator');
    g.setAttribute('aria-orientation', dir === 'v' ? 'vertical' : 'horizontal');
    g.setAttribute('aria-label', dir === 'v' ? 'Width of the statement' : 'Height of the tests');
    const put = v => {
      S[key] = Math.round(R.clamp(v, lo, hi) * 10) / 10;
      html.style.setProperty(key === 'lcX' ? '--r1-lc-x' : '--r1-lc-y', S[key] / 100);
      g.setAttribute('aria-valuenow', Math.round(S[key]));
      R.save();
    };
    g.setAttribute('aria-valuenow', Math.round(S[key]));
    g.addEventListener('pointerdown', e => {
      e.preventDefault();
      g.setPointerCapture(e.pointerId);
      const area = root.querySelector('.area');
      area.classList.add('drag'); g.classList.add('now');
      const move = ev => put(measure(ev));
      const end = () => { area.classList.remove('drag'); g.classList.remove('now'); g.removeEventListener('pointermove', move); };
      g.addEventListener('pointermove', move);
      g.addEventListener('lostpointercapture', end, { once: true });
    });
    g.addEventListener('dblclick', () => put(R.DEF[key]));
    g.addEventListener('keydown', e => {
      const d = { ArrowLeft: -2, ArrowRight: 2, ArrowUp: 2, ArrowDown: -2 }[e.key];
      if (d && (dir === 'v') === /Left|Right/.test(e.key)) { e.preventDefault(); put(S[key] + d); }
    });
  };

  const build = () => {
    host = el('div');
    host.id = 'r1-lc';
    root = host.attachShadow({ mode: 'open' });
    el('style', '', root, CSS);
    for (const k of ['editor', 'form', 'test', 'subs']) {
      const f = frames[k] = el('iframe', '', host);
      f.name = 'r1-' + k; f.slot = k;
      f.title = { editor: 'Code editor', form: 'Codeforces submit form', test: 'Codeforces custom test', subs: 'My submissions' }[k];
    }
    const slot = (k, parent) => { el('slot', '', parent).name = k; };
    // signed out, Codeforces answers these pages with another one: say so instead of showing that
    const signed = signedIn();
    const out = (parent, text) => { const o = el('div', 'out', parent); el('div', '', o, text); el('a', '', o, 'Sign in').href = enter; o.hidden = true; return o; };
    const area = el('div', 'area', root);

    const left = el('section', 'card', area), lbar = el('div', 'bar', left), lbody = el('div', 'body', left);
    slot('subs', lbody);
    const subsOut = out(lbody, 'Sign in to see your submissions');
    show.left = tabs(lbar, [['desc', 'Description'], ['info', 'Details'], ['subs', 'Submissions']], (id, again) => {
      html.setAttribute('data-r1-lc', id);
      subsOut.hidden = signed || id !== 'subs';
      if (!signed) return;
      frames.subs.classList.toggle('show', id === 'subs');
      if (id === 'subs' && !pending && (again || !frames.subs.dataset.on)) load('subs');      // a second click reloads it
    });

    grip(area, 'v', 'lcX', 25, 75, e => (e.clientX - 14) / (innerWidth - 28) * 100);

    const right = el('div', 'right', area), code_ = el('section', 'card', right), cbar = el('div', 'bar', code_), cbody = el('div', 'body', code_);
    slot('editor', cbody); slot('form', cbody); slot('test', cbody);
    const testOut = out(cbody, 'Sign in to run tests on Codeforces');
    show.right = tabs(cbar, [['code', 'Code'], ['test', 'Codeforces test']], id => {
      frames.form.classList.remove('show');
      frames.editor.classList.toggle('show', id === 'code');
      testOut.hidden = signed || id !== 'test';
      if (pick) pick.hidden = id !== 'code';
      if (!signed) return;
      frames.test.classList.toggle('show', id === 'test');
      if (id === 'test') { if (!frames.test.dataset.on) load('test'); else fillTest(); }
    });
    el('span', 'sp', cbar);
    pick = el('select', '', cbar);
    pick.setAttribute('aria-label', 'Language');
    pick.addEventListener('change', () => setLang(pick.value));
    fillLangs();
    const run = el('button', 'run', cbar, 'Run');
    run.title = 'Run on this computer, with the tests below';
    go = el('button', 'go', cbar);
    go.addEventListener('click', submit);
    msg = el('div', 'msg', code_);
    msg.setAttribute('role', 'status');
    msg.hidden = true;
    idle();
    openEditor();
    if (signed) { formState = 'wait'; load('form'); }

    const ins = [...document.querySelectorAll('.problem-statement .sample-test .input pre')], outs = [...document.querySelectorAll('.problem-statement .sample-test .output pre')];
    const samples = ins.map((p, i) => ({ input: sample(p) + '\n', want: outs[i] ? sample(outs[i]) : null }));
    right.classList.toggle('shut', !S.lcTests);
    grip(right, 'h', 'lcY', 12, 70, e => (innerHeight - 10 - e.clientY) / (innerHeight - 84) * 100);
    const tests = el('section', 'card tests', right), tbar = el('div', 'bar', tests), io = el('div', 'io', el('div', 'body', tests));
    let fold = null, at = 0, results = {}, broken = null;
    const open = v => { S.lcTests = v; R.save(); right.classList.toggle('shut', !v); fold.textContent = v ? 'Hide' : 'Show'; fold.setAttribute('aria-expanded', String(!!v)); };
    const block = (name, text) => {
      const lab = el('div', 'lab', io, name), b = el('button', '', lab, 'Copy');
      b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(text.replace(/\n*$/, '\n')); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; }
        setTimeout(() => { b.textContent = 'Copy'; }, 1500);
      });
      const shown = text.replace(/\n+$/, '');
      el('pre', '', io, shown.length > 2e4 ? shown.slice(0, 2e4) + '\n… (Copy gives all of it)' : shown);
    };
    const verdict = (r, want) => r.full ? ['no', 'Too much output'] : r.late ? ['no', 'Time limit exceeded'] : r.why ? ['no', `Runtime error (${r.why})`]
      : want === null ? ['', 'Finished'] : same(r.out, want) ? ['ok', 'Passed'] : ['no', 'Different from the expected output'];
    const how = (cls, text, small) => { const h = el('div', 'how ' + cls, io, text); el('small', '', h, small); return h; };
    const edited = r => r.code !== code || r.lang !== lang ? ' · before your last change' : '';
    const draw = () => {
      io.replaceChildren();
      const s = samples[at], r = results[at];
      if (broken) { how('no', 'Compilation error', broken.using + edited(broken)); block('Compiler', broken.compile); }
      if (r) how(...verdict(r, s ? s.want : null), `${r.ms} ms of ${r.limit * 1000} · ${r.using}${edited(r)}`);
      if (s) block('Input', s.input);
      else {
        el('div', 'lab', io, 'Input');
        const a = el('textarea', '', io);
        a.setAttribute('aria-label', 'Custom input'); a.placeholder = 'Type your own input, then press Run'; a.spellcheck = false; a.value = input;
        a.addEventListener('input', () => { input = a.value; saveSoon(); });
      }
      if (r) { block('Your output', r.out); if (r.err.trim()) block('Error output', r.err); }
      if (s && s.want !== null) block('Expected output', s.want);
    };
    const list = [...samples.map((_, i) => [i, samples.length > 1 ? `Test ${i + 1}` : 'Sample test']), ['custom', 'Custom']];
    const pickTest = tabs(tbar, list, i => { at = i; draw(); if (fold && !S.lcTests) open(1); });
    const marks = [...tbar.children];
    const mark = () => list.forEach(([id], i) => { const v = results[id] && id !== 'custom' ? verdict(results[id], samples[id].want)[0] : ''; marks[i].className = v; marks[i].title = v && (v === 'ok' ? 'Passed' : 'Failed'); });
    el('span', 'sp', tbar);
    fold = el('button', '', tbar);
    fold.addEventListener('click', () => open(S.lcTests ? 0 : 1));
    open(S.lcTests);
    pickTest(samples.length ? 0 : 'custom');
    if (!S.lcTests) open(0);
    // on a sample: all samples. On Custom: your own input.
    run.addEventListener('click', async e => {
      if (!e.isTrusted) return;                                // it starts a program on this computer: only for a real click
      if (!code.trim()) return say('There is no code to run');
      const mine = at === 'custom', was = { code, lang };
      say(''); saveDraft();
      run.disabled = true;
      const r = await runAll(mine ? [input] : samples.map(s => s.input), s => { run.textContent = s; });
      run.disabled = false; run.textContent = 'Run';
      if (r.error) return say(r.error);
      results = {}; broken = r.compile ? { ...was, compile: r.compile, using: r.using } : null;
      if (r.all) r.all.forEach((x, i) => { results[mine ? 'custom' : i] = { ...x, ...was, using: r.using, limit: r.limit }; });
      mark();
      const wrong = mine ? -1 : samples.findIndex((s, i) => results[i] && verdict(results[i], s.want)[0] === 'no');
      pickTest(mine ? 'custom' : wrong >= 0 ? wrong : at === 'custom' ? 0 : at);
      if (!S.lcTests) open(1);
      io.scrollTop = 0;
    });

    // the custom test page gets the code from the editor, and the first sample when its input is empty
    const fillTest = () => frames.test.contentWindow.postMessage({ r1cf: 'fill', code, langId: (langs.find(l => l[1] === lang) || [''])[0], input: input || (samples.length ? samples[0].input : '') }, location.origin);
    addEventListener('message', e => {
      if (e.origin !== location.origin || !e.data) return;
      if (e.source === frames.form.contentWindow && e.data.r1cf === 'form') fromForm(e.data);
      else if (e.source === frames.test.contentWindow && e.data.r1cf === 'test' && e.data.langs) fillTest();
    });
    document.body.append(host);
  };

  // built the first time the layout is on; turning it off only hides it, so code in the editor is not lost
  const sync = () => {
    const on = html.classList.contains('r1-lc');
    if (on && !host) { build(); show.left('desc'); show.right('code'); }
    if (host) { host.classList.toggle('on', on); host.classList.toggle('light', html.classList.contains('r1-light')); }
  };
  const start = () => {
    // a problem that is only a PDF, or no such problem: the normal page
    if (!document.querySelector('#pageContent .problem-statement')) { R.noLc = 1; R.applyLook(); return; }
    const look = R.onLook;
    R.onLook = () => { look(); sync(); syncLook(); };
    sync();
  };
  html.setAttribute('data-r1-lc', 'desc');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
