/* The r1e9 button in the menu bar, its menu, and the settings. All of it is in a shadow root, so Codeforces' styles and
   scripts can't reach it. The controls are r1ytm's. */
(() => {
  if (R1CF.skip || R1CF.frame) return;
  const R = R1CF, { S, THEMES, html, save } = R;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, cls, parent, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    if (parent) parent.append(e);
    return e;
  };
  const icon = (d, stroke) => {
    const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', d);
    if (stroke) s.classList.add('stroke');
    s.append(p);
    return s;
  };
  const I = {
    logo: 'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19M10 8.5 6.8 12l3.2 3.5M14 8.5l3.2 3.5-3.2 3.5',
    x: 'M6 6l12 12M18 6 6 18',
    gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4',
  };

  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .root { --t: var(--r1-text); --soft: color-mix(in srgb, var(--t) 7%, transparent); --soft2: color-mix(in srgb, var(--t) 14%, transparent);
      --line: color-mix(in srgb, var(--t) 12%, transparent); --mut: color-mix(in srgb, var(--t) 62%, transparent);
      color: var(--t); font: 400 13.5px/1.4 var(--r1-font, system-ui, sans-serif); }
    button, input, a { font: inherit; color: inherit; }
    button { all: unset; box-sizing: border-box; cursor: pointer; }
    svg { display: block; width: 20px; height: 20px; fill: currentColor; }
    svg.stroke { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    :focus-visible { outline: 2px solid color-mix(in srgb, var(--r1-accent) 80%, transparent); outline-offset: 1px; }
    .glass { color: var(--t); border: 1px solid var(--line); background: color-mix(in srgb, var(--r1-tint) var(--a), transparent);
      backdrop-filter: blur(var(--r1-menu-blur)) saturate(var(--r1-sat)); -webkit-backdrop-filter: blur(var(--r1-menu-blur)) saturate(var(--r1-sat));
      box-shadow: 0 24px 70px rgb(0 0 0 / .42), 0 2px 8px rgb(0 0 0 / .2), inset 0 1px 0 color-mix(in srgb, #fff var(--r1-rim), transparent); }

    /* menu */
    .menu { --a: var(--r1-menu-a); position: fixed; z-index: 2147483000; width: 296px; padding: 8px; border-radius: 18px; max-height: calc(100vh - 16px); overflow-y: auto; scrollbar-width: none;
      animation: down .2s cubic-bezier(.2,.8,.2,1); }
    @keyframes down { from { opacity: 0; translate: 0 -8px; } }
    @keyframes up { from { opacity: 0; translate: 0 8px; } }
    @keyframes fade { from { opacity: 0; } }
    .sws { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; padding: 4px; }
    .sw { display: block; height: 38px; border-radius: 10px; position: relative; box-shadow: inset 0 0 0 1px rgb(255 255 255 / .16); overflow: hidden; }
    .sw.on::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 2px var(--r1-accent), inset 0 0 0 3px rgb(0 0 0 / .4); }
    .now { padding: 2px 8px 8px; font-size: 12px; color: var(--mut); }
    .sep { height: 1px; background: var(--line); margin: 6px 4px; }
    .row { display: flex; align-items: center; gap: 12px; width: 100%; height: 38px; padding: 0 10px; border-radius: 10px; transition: background .12s; }
    button.row:hover { background: var(--soft); }
    .row > :first-child { flex: 1; }
    .row svg { flex: none; color: var(--mut); }

    /* settings */
    .back { position: fixed; inset: 0; z-index: 2147483001; display: grid; place-items: center; padding: 16px; background: rgb(0 0 0 / .3); animation: shade .2s; }
    @keyframes shade { from { background: none; } }      /* not opacity: a see-through parent turns the panel's blur off */
    .set { --a: max(var(--r1-menu-a), 60%); width: min(860px, 100%); height: min(640px, calc(100vh - 32px)); border-radius: 22px; overflow: hidden;
      display: grid; grid-template: auto minmax(0, 1fr) auto / 190px minmax(0, 1fr); animation: up .18s cubic-bezier(.2,.8,.2,1); }
    /* while a glass / color / background control is in use the page behind has to be visible */
    .back.peek { background: none; transition: background .2s; }
    .head { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
    .head svg { width: 30px; height: 30px; stroke-width: 1.5; }
    .head .ttl { flex: 1; font-size: 17px; font-weight: 700; line-height: 1.2; }
    .head .ttl small { display: block; font-size: 12.5px; font-weight: 400; color: var(--mut); margin-top: 2px; }
    .x { width: 32px; height: 32px; display: grid; place-items: center; border-radius: 10px; }
    .x:hover { background: var(--soft2); }
    .x svg { width: 20px; height: 20px; }
    nav { display: flex; flex-direction: column; gap: 2px; padding: 10px; border-right: 1px solid var(--line); overflow: auto; scrollbar-width: none; }
    nav button { padding: 9px 12px; border-radius: 10px; color: var(--mut); white-space: nowrap; transition: background .15s, color .15s; }
    nav button:hover { color: var(--t); background: var(--soft); }
    nav button.on { color: var(--t); background: var(--soft2); font-weight: 600; }
    .pane { overflow-y: auto; padding: 4px 22px 22px; scrollbar-width: thin; scrollbar-color: var(--soft2) transparent; }
    h2 { font-size: 20px; font-weight: 700; margin: 16px 2px 12px; }
    h3 { font-size: 12.5px; font-weight: 600; color: var(--mut); margin: 16px 8px 6px; }
    .card { border-radius: 14px; background: var(--soft); padding: 2px 14px; }
    .it { padding: 11px 0; }
    .it + .it { border-top: 1px solid var(--line); }
    .line { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .val, .note { color: var(--mut); font-size: 12.5px; font-variant-numeric: tabular-nums; }
    .note { margin-top: 3px; font-size: 12px; }
    .note:empty { display: none; }
    .dim { opacity: .4; pointer-events: none; }
    input[type=range] { -webkit-appearance: none; appearance: none; display: block; width: 100%; height: 4px; margin: 12px 0 5px; border-radius: 2px; cursor: pointer;
      background: linear-gradient(to right, color-mix(in srgb, var(--t) 85%, transparent) var(--p), color-mix(in srgb, var(--t) 16%, transparent) var(--p)); }
    input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgb(0 0 0 / .45); transition: scale .12s; }
    input[type=range]:hover::-webkit-slider-thumb { scale: 1.15; }
    input[type=range]::-moz-range-thumb { width: 16px; height: 16px; border: 0; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgb(0 0 0 / .45); }
    .switch { position: relative; flex: none; width: 40px; height: 24px; border-radius: 12px; background: color-mix(in srgb, var(--t) 22%, transparent); transition: background .2s; }
    .switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgb(0 0 0 / .4); transition: translate .22s cubic-bezier(.2,.8,.2,1); }
    [aria-checked=true] .switch, .switch[aria-checked=true] { background: var(--r1-accent); }
    [aria-checked=true] .switch::after, .switch[aria-checked=true]::after { translate: 16px 0; }
    .seg { display: flex; padding: 3px; border-radius: 10px; background: rgb(0 0 0 / .2); }
    .seg button { flex: 1; text-align: center; padding: 5px 12px; border-radius: 8px; font-size: 12.5px; color: var(--mut); white-space: nowrap; transition: background .15s, color .15s; }
    .seg button:hover { color: var(--t); }
    .seg button.on { background: var(--soft2); color: var(--t); }
    .btn { padding: 8px 14px; border-radius: 10px; font-size: 13px; background: var(--soft); white-space: nowrap; transition: background .15s; }
    .btn:hover { background: var(--soft2); }
    .btn.main { background: var(--r1-accent); color: var(--r1-on-accent); font-weight: 600; padding: 8px 20px; }
    .btn.main:hover { filter: brightness(1.1); }
    .btn.plain { background: none; color: var(--mut); }
    .txt { flex: 1; min-width: 0; padding: 8px 12px; border: 0; border-radius: 10px; background: rgb(0 0 0 / .2); outline-offset: 0; }
    .light .txt, .light .seg { background: rgb(0 0 0 / .06); }
    .light .seg button.on { background: #fff; }
    .txt::placeholder { color: var(--mut); }
    .cols { display: flex; gap: 6px; }
    input[type=color] { width: 44px; height: 28px; padding: 0; border: 1px solid var(--line); border-radius: 8px; background: none; cursor: pointer; overflow: hidden; }
    input[type=color]::-webkit-color-swatch-wrapper { padding: 3px; }
    input[type=color]::-webkit-color-swatch { border: 0; border-radius: 5px; }
    input[type=color]::-moz-color-swatch { border: 0; border-radius: 5px; }
    .foot { grid-column: 1 / -1; display: flex; justify-content: space-between; gap: 10px; padding: 12px 18px; border-top: 1px solid var(--line); }

    /* theme tiles: a small Codeforces page */
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(136px, 1fr)); gap: 10px; padding: 12px 0; }
    .tile { position: relative; padding: 6px; border-radius: 12px; background: var(--soft); transition: background .15s; }
    .tile:hover { background: var(--soft2); }
    .tile.on { box-shadow: inset 0 0 0 2px var(--r1-accent); }
    .pv { position: relative; display: block; height: 78px; border-radius: 8px; overflow: hidden; background-size: cover; background-position: center; box-shadow: inset 0 0 0 1px rgb(255 255 255 / .08); }
    .pv i { position: absolute; border-radius: 4px; border: 1px solid; }
    .pv b { position: absolute; left: 12px; top: 25px; font-size: 15px; line-height: 1; }
    .pv u { position: absolute; left: 12px; height: 3px; border-radius: 2px; }
    .nm { display: block; margin: 6px 3px 1px; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .del { position: absolute; top: 2px; right: 2px; width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; background: rgb(0 0 0 / .6); color: #fff; opacity: 0; }
    .del svg { width: 13px; height: 13px; stroke-width: 2.4; }
    .tilebox { position: relative; display: grid; }
    .tilebox:hover .del, .del:focus-visible { opacity: 1; }
    .toast { --a: 85%; position: fixed; z-index: 2147483002; left: 50%; bottom: 24px; translate: -50% 0; padding: 10px 16px; border-radius: 12px; animation: fade .2s; }

    @media (max-width: 640px) {
      .set { grid-template: auto auto minmax(0, 1fr) auto / minmax(0, 1fr); }
      nav { flex-direction: row; border-right: 0; border-bottom: 1px solid var(--line); }
    }
    .still, .still * { animation: none !important; transition: none !important; }
    @media (prefers-reduced-motion: reduce) { *, *::after { animation: none !important; transition: none !important; } }
  `;

  const host = el('div');
  host.id = 'r1-ui';
  const shadow = host.attachShadow({ mode: 'open' });
  el('style', '', shadow, CSS);
  const root = el('div', 'root', shadow);
  // typing in the settings must not reach Codeforces' own keyboard shortcuts
  for (const t of ['keydown', 'keypress', 'keyup']) host.addEventListener(t, e => e.stopPropagation());
  const sync = () => { syncLogo(); root.classList.toggle('light', !R.palette().dark); root.classList.toggle('still', !S.anim); };

  let toastEl = null, toastT = 0;
  const toast = msg => {
    if (toastEl) toastEl.remove();
    toastEl = el('div', 'toast glass', root, msg);
    toastEl.setAttribute('role', 'status');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.remove(), 2600);
  };

  /* ---------- controls ---------- */
  let raf = 0, dirty = new Set();
  // apply once a frame while a slider moves
  const changed = what => {
    save();
    dirty.add(what || 'look');
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      const d = dirty; dirty = new Set();
      R.applyLook(); sync();
      if (d.has('bg')) R.applyBg();
    });
  };
  const range = (card, label, key, min, max, step, unit, what) => {
    const it = el('label', 'it', card);
    it.style.display = 'block';
    const top = el('span', 'line', it);
    el('span', '', top, label);
    const val = el('span', 'val', top), r = el('input', '', it);
    Object.assign(r, { type: 'range', min, max, step, value: S[key] });
    const show = () => { val.textContent = S[key] + unit; r.style.setProperty('--p', (S[key] - min) / (max - min) * 100 + '%'); };
    r.addEventListener('input', () => { S[key] = +r.value; show(); changed(what); });
    show();
    return it;
  };
  const toggle = (card, label, key, { note = '', off = false, then } = {}) => {
    const it = el('div', 'it line' + (off ? ' dim' : ''), card), t = el('div', '', it);
    el('div', '', t, label);
    if (note) el('div', 'note', t, note);
    const b = el('button', 'switch', it);
    b.setAttribute('role', 'switch'); b.setAttribute('aria-label', label);
    const show = () => b.setAttribute('aria-checked', String(!!S[key]));
    b.addEventListener('click', () => { S[key] = S[key] ? 0 : 1; show(); changed(); if (then) then(); });
    if (off) b.disabled = true;
    show();
    return it;
  };
  const seg = (parent, opts, get, set) => {
    const s = el('div', 'seg', parent);
    const show = () => [...s.children].forEach((b, i) => { b.classList.toggle('on', get() === opts[i][1]); b.setAttribute('aria-pressed', String(get() === opts[i][1])); });
    for (const [t, v] of opts) el('button', '', s, t).addEventListener('click', () => { set(v); show(); });
    show();
    return show;
  };
  const color = (parent, value, label, fn) => {
    const c = el('input', '', parent);
    c.type = 'color'; c.value = value; c.setAttribute('aria-label', label); c.title = label;
    c.addEventListener('input', () => fn(c.value));
    return c;
  };
  const btn = (parent, text, fn, cls = '') => { const b = el('button', 'btn ' + cls, parent, text); b.addEventListener('click', fn); return b; };
  const pick = (accept, fn) => {
    const i = el('input');
    i.type = 'file'; i.accept = accept;
    i.addEventListener('change', () => i.files[0] && fn(i.files[0]));
    i.click();
  };

  /* ---------- settings pages ---------- */
  const preview = (pv, s) => {
    const t = THEMES.find(x => x.id === s.theme), p = R.palette(s);
    pv.style.backgroundColor = p.base;
    const g = s.bg === 'theme' ? t.glows : s.bg === 'glows' ? [[.15, .8, .75, s.bgGlows[0], .42], [.85, .15, .7, s.bgGlows[1], .46], [.55, .55, .6, s.bgGlows[2], .28]] : [];
    // the glows are sized in vw: here in the tile's own width
    pv.style.backgroundImage = R.glowCss(g).replace(/([\d.]+)vw/g, (_, n) => (n * 1.3).toFixed(1) + 'px') || 'none';
    const mix = (c, a) => `color-mix(in srgb, ${c} ${a}%, transparent)`;
    for (const [l, tp, w, h, r] of [[6, 6, 'calc(100% - 12px)', 10, 4], [6, 20, '62%', 52, 5], [null, 20, '26%', 30, 5]]) {
      const i = el('i', '', pv);
      Object.assign(i.style, { top: tp + 'px', width: w, height: h + 'px', borderRadius: r + 'px', background: mix(p.tint, s.panelAlpha), borderColor: mix(p.text, 16) });
      if (l === null) i.style.right = '6px'; else i.style.left = l + 'px';
    }
    const b = el('b', '', pv, 'Aa');
    b.style.color = p.text;
    for (const [tp, w, c] of [[46, '46%', mix(p.text, 45)], [53, '38%', mix(p.text, 45)], [60, '22%', p.accent]]) { const u = el('u', '', pv); Object.assign(u.style, { top: tp + 'px', width: w, background: c }); }
  };

  const PAGES = {
    Themes(p) {
      const card = el('div', 'card', p), grid = el('div', 'grid', card);
      const tile = (name, s, on, use, del) => {
        const box = el('div', 'tilebox', grid), t = el('button', 'tile' + (on ? ' on' : ''), box), pv = el('span', 'pv', t);
        preview(pv, s);
        el('span', 'nm', t, name);
        t.addEventListener('click', async () => { const w = use(); sync(); await w; draw(); });
        if (del) { const x = el('button', 'del', box); x.append(icon(I.x, 1)); x.setAttribute('aria-label', 'Delete ' + name); x.addEventListener('click', async () => { await del(); draw(); }); }
      };
      for (const t of THEMES) tile(t.name, R.clean({ theme: t.id, panelAlpha: S.panelAlpha }), S.theme === t.id, () => R.useTheme(t.id));
      for (const pr of R.presets) tile(pr.name, pr.s, false, () => R.usePreset(pr), () => R.delPreset(pr));
      const row = el('div', 'it line', card), inp = el('input', 'txt', row);
      inp.placeholder = 'Name for the current look'; inp.maxLength = 40;
      const go = async () => {
        try { const n = await R.addPreset(inp.value); draw(); toast(`Saved “${n.name}”`); } catch { toast('Could not save this look'); }
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
      btn(row, 'Save current look', go);
      toggle(card, 'Themes bring their own fonts', 'themeFont', { note: 'Off: the Codeforces fonts, unless you pick one under Fonts', then: () => R.applyFonts() });

      el('h3', '', p, 'Colors');
      const c = el('div', 'card', p);
      const pal = R.palette();
      for (const [k, label] of [['accent', 'Accent'], ['text', 'Text'], ['link', 'Links'], ['tint', 'Glass tint'], ['base', 'Page']]) {
        if (k === 'base' && S.bg === 'color') continue;       // that one is the color under Background
        const it = el('div', 'it line', c);
        el('span', '', it, label);
        const r = el('div', 'cols', it);
        const undo = btn(r, 'Reset', () => { delete S.colors[k]; changed(); draw(); }, 'plain');
        undo.style.visibility = S.colors[k] ? '' : 'hidden';
        undo.style.padding = '4px 10px';
        color(r, pal[k], label, v => { S.colors[k] = v; undo.style.visibility = ''; changed(); });
      }
    },
    Glass(p) {
      el('h3', '', p, 'Panels');
      let c = el('div', 'card', p);
      range(c, 'Opacity', 'panelAlpha', 0, 100, 1, '%');
      range(c, 'Blur', 'panelBlur', 0, 60, 1, 'px');
      el('h3', '', p, 'Menus');
      c = el('div', 'card', p);
      range(c, 'Opacity', 'menuAlpha', 20, 100, 1, '%');
      range(c, 'Blur', 'menuBlur', 0, 80, 1, 'px');
      el('h3', '', p, 'Glass');
      c = el('div', 'card', p);
      range(c, 'Color boost', 'sat', 100, 220, 5, '%');
      range(c, 'Edge light', 'rim', 0, 40, 1, '%');
      range(c, 'Corner radius', 'radius', 0, 28, 1, 'px');
      let st;
      toggle(c, 'Refraction', 'refract', { off: !R.canRefract, note: R.canRefract ? 'Bends the page at the edges of the menu bar' : 'Needs Chrome, Edge or Brave', then: () => st.classList.toggle('dim', !S.refract) });
      st = range(c, 'Refraction strength', 'refractStrength', 10, 200, 1, 'px');
      st.classList.toggle('dim', !S.refract || !R.canRefract);
    },
    Fonts(p) {
      const slot = (title, key, list, kinds) => {
        el('h3', '', p, title);
        const c = el('div', 'card', p), it = el('div', 'it', c), body = el('div', '', c);
        let note;
        const run = async () => { const m = await R.applyFonts(); if (note) note.textContent = m[key]; };
        const file = () => pick('.ttf,.otf,.woff,.woff2', async f => {
          try { await R.setFontFile(f); show(); render(); } catch { toast('That is not a font file the browser can read'); }
        });
        const render = () => {
          body.replaceChildren();
          note = null;
          const kind = S[key];
          if (kind === 'google' || kind === 'device') {
            const b = el('div', 'it', body), l = el('div', 'line', b), inp = el('input', 'txt', l);
            Object.assign(inp, { type: 'text', spellcheck: false, value: S[key + 'Name'], placeholder: kind === 'google' ? `Family, e.g. ${list[0]}` : 'A font installed on this device' });
            inp.setAttribute('aria-label', title + ' name');
            if (kind === 'google') {
              const dl = el('datalist', '', b);
              dl.id = 'fonts-' + key;
              inp.setAttribute('list', dl.id);
              for (const f of list) el('option', '', dl).value = f;
              const a = el('a', 'btn', l, 'Browse');
              Object.assign(a, { href: 'https://fonts.google.com/', target: '_blank', rel: 'noopener' });
              a.style.textDecoration = 'none';
            }
            const commit = () => { const v = R.cleanName(inp.value); if (v !== S[key + 'Name']) { S[key + 'Name'] = v; save(); run(); } };
            inp.addEventListener('change', commit);
            inp.addEventListener('input', e => { if (!e.inputType || e.inputType === 'insertReplacementText') commit(); });    // picked from the list
            note = el('div', 'note', b);
          } else if (kind === 'file') {
            const b = el('div', 'it', body), l = el('div', 'line', b);
            el('span', '', l, S.fontFile || 'No file');
            btn(l, 'Change', file);
            note = el('div', 'note', b);
          } else if (kind === 'theme') {
            const b = el('div', 'it', body);
            el('div', 'note', b, (S.themeFont && R.theme()[key]) ? `${R.theme().name} uses ${R.theme()[key]}` : 'The Codeforces font');
          }
          run();
        };
        const show = seg(it, kinds, () => S[key], v => {
          if (v === 'file' && !S.fontFile) { file(); return; }
          if (v !== S[key]) S[key + 'Name'] = '';
          S[key] = v; save(); render();
        });
        render();
      };
      const K = [['Theme', 'theme'], ['Codeforces', 'default'], ['Google', 'google'], ['Device', 'device']];
      slot('Page', 'font', R.GOOGLE_FONTS, [...K, ['File', 'file']]);
      slot('Code', 'code', R.GOOGLE_CODE, K);
      el('h3', '', p, 'Reading');
      const c = el('div', 'card', p);
      range(c, 'Text size', 'textSize', 80, 150, 5, '%');
      range(c, 'Line height of statements and blogs', 'lineHeight', 120, 210, 5, '%');
    },
    Background(p) {
      const c = el('div', 'card', p), it = el('div', 'it', c), body = el('div', '', c);
      const img = () => pick('image/*', async f => {
        try { await R.setBgImage(f); R.applyBg(); show(); render(); } catch { toast('Could not read that image'); }
      });
      const render = () => {
        body.replaceChildren();
        if (S.bg === 'color') {
          const l = el('div', 'it line', body);
          el('span', '', l, 'Color');
          color(l, S.bgColor, 'Background color', v => { S.bgColor = v; changed('bg'); });
        } else if (S.bg === 'glows') {
          const l = el('div', 'it line', body);
          el('span', '', l, 'Glow colors');
          const r = el('div', 'cols', l);
          S.bgGlows.forEach((v, i) => color(r, v, `Glow ${i + 1}`, x => { S.bgGlows[i] = x; changed('bg'); }));
        } else if (S.bg === 'image') {
          const l = el('div', 'it line', body);
          el('span', '', l, S.bgImageName || 'Image');
          btn(l, 'Change', img);
          range(body, 'Dim', 'bgDim', 0, 90, 1, '%', 'bg');
          range(body, 'Blur', 'bgBlur', 0, 60, 1, 'px', 'bg');
        } else el('div', 'note it', body, `The ${R.theme().name} background`);
      };
      const show = seg(it, [['Theme', 'theme'], ['Color', 'color'], ['Glows', 'glows'], ['Image', 'image']], () => S.bg, v => {
        if (v === 'image' && !S.bgImageName) { img(); return; }
        S.bg = v; changed('bg'); render();
      });
      render();
    },
    Layout(p) {
      el('h3', '', p, 'Problem pages');
      let c = el('div', 'card', p);
      toggle(c, 'LeetCode layout', 'lc', { note: 'Statement on the left, code editor and tests on the right. Needs a window at least 900 px wide' });
      el('h3', '', p, 'Code editor');
      c = el('div', 'card', p);
      range(c, 'Font size', 'edSize', 10, 26, 1, 'px');
      toggle(c, 'Wrap long lines', 'edWrap');
      toggle(c, 'Minimap', 'edMap');
      el('h3', '', p, 'All pages');
      c = el('div', 'card', p);
      toggle(c, 'Floating menu bar', 'floatNav', { note: 'Stays at the top while you scroll' });
      toggle(c, 'Sidebar', 'sidebar');
      range(c, 'Page width', 'width', 920, 1800, 20, 'px');
      toggle(c, 'Animations', 'anim');
    },
    Backup(p) {
      const c = el('div', 'card', p);
      let it = el('div', 'it line', c), t = el('div', '', it);
      el('div', '', t, 'Export');
      el('div', 'note', t, 'Your settings as a file, without the background image or font file');
      btn(it, 'Export', () => {
        const u = URL.createObjectURL(new Blob([JSON.stringify({ r1cf: 1, settings: S }, null, 2)], { type: 'application/json' }));
        const a = el('a');
        a.href = u; a.download = 'r1e9-settings.json'; a.click();
        setTimeout(() => URL.revokeObjectURL(u), 10000);
      });
      it = el('div', 'it line', c);
      el('span', '', it, 'Import');
      btn(it, 'Choose file', () => pick('.json,application/json', async f => {
        try {
          const d = JSON.parse(await f.text());
          if (!d || !d.r1cf || !d.settings) throw 0;
          R.load(d.settings); sync(); draw(); toast('Settings imported');
        } catch { toast('That is not an r1e9 settings file'); }
      }));
    },
  };

  let back = null, pane = null, page = 'Themes', focusBack = null;
  const draw = () => {
    if (!pane) return;
    const y = pane.scrollTop;
    pane.replaceChildren();
    el('h2', '', pane, page);
    PAGES[page](pane);
    pane.scrollTop = y;
  };
  const closeSettings = () => {
    if (!back) return;
    R.flush();
    back.remove(); back = pane = null;
    if (focusBack) focusBack.focus();
  };
  const openSettings = () => {
    closeMenu();
    if (back) return;
    focusBack = button;
    back = el('div', 'back', root);
    back.addEventListener('pointerdown', e => { if (e.target === back) closeSettings(); });
    const set = el('div', 'set glass', back);
    set.setAttribute('role', 'dialog'); set.setAttribute('aria-modal', 'true'); set.setAttribute('aria-label', 'r1e9 settings');
    set.tabIndex = -1;
    // keep Tab inside the dialog
    set.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = [...set.querySelectorAll('button:not(:disabled), input, a[href]')].filter(n => n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden');
      const a = shadow.activeElement;
      if (e.shiftKey && (a === f[0] || a === set)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    const head = el('div', 'head', set);
    head.append(icon(I.logo, 1));
    const ttl = el('div', 'ttl', head, 'r1e9');
    el('small', '', ttl, 'Themes, fonts and glass for Codeforces');
    const x = el('button', 'x', head);
    x.append(icon(I.x, 1)); x.setAttribute('aria-label', 'Close');
    x.addEventListener('click', closeSettings);
    const nav = el('nav', '', set);
    pane = el('div', 'pane', set);
    for (const n in PAGES) {
      const b = el('button', n === page ? 'on' : '', nav, n);
      b.addEventListener('click', () => {
        page = n;
        for (const o of nav.children) o.classList.toggle('on', o === b);
        back.classList.toggle('peek', n !== 'Backup');
        pane.scrollTop = 0;
        draw();
      });
    }
    back.classList.toggle('peek', page !== 'Backup');
    const foot = el('div', 'foot', set);
    let sure = 0;
    const rs = btn(foot, 'Reset everything', async () => {
      if (!sure) { rs.textContent = 'Click again to reset'; sure = setTimeout(() => { sure = 0; rs.textContent = 'Reset everything'; }, 3000); return; }
      clearTimeout(sure); sure = 0; rs.textContent = 'Reset everything';
      const w = R.reset(); sync(); await w; draw(); toast('Settings reset (saved looks are kept)');
    }, 'plain');
    btn(foot, 'Done', closeSettings, 'main');
    draw();
    set.focus({ preventScroll: true });
  };

  /* ---------- the menu ---------- */
  let menu = null, button = null;
  const closeMenu = () => { if (menu) { menu.remove(); menu = null; document.documentElement.classList.remove('r1-menu'); button.setAttribute('aria-expanded', 'false'); } };
  const openMenu = () => {
    if (menu) return closeMenu();
    document.documentElement.classList.add('r1-menu');
    menu = el('div', 'menu glass', root);
    button.setAttribute('aria-expanded', 'true');
    const sws = el('div', 'sws', menu), now = el('div', 'now', menu);
    const mark = () => { [...sws.children].forEach((b, i) => b.classList.toggle('on', !!S.on && S.theme === THEMES[i].id)); now.textContent = S.on ? R.theme().name : 'Off'; };
    const rows = [];
    for (const t of THEMES) {
      const b = el('button', 'sw', sws);
      b.title = t.name; b.setAttribute('aria-label', t.name);
      b.style.backgroundColor = t.base;
      // a flat background alone would make them all look alike: their colors go on it
      if (t.syn) b.style.backgroundImage = `linear-gradient(135deg, ${t.tint} 46%, ${t.accent} 46% 64%, ${t.syn[1]} 64% 82%, ${t.syn[2]} 82%)`;
      else b.style.backgroundImage = R.glowCss(t.glows).replace(/([\d.]+)vw/g, (_, n) => (n * .7).toFixed(1) + 'px') || 'none';
      b.addEventListener('click', () => { R.useTheme(t.id); sync(); mark(); rows.forEach(f => f()); });
      b.addEventListener('pointerenter', () => { now.textContent = t.name; });
      b.addEventListener('pointerleave', mark);
    }
    mark();
    el('div', 'sep', menu);
    const tog = (label, key) => {
      const r = el('button', 'row', menu);
      el('span', '', r, label); el('span', 'switch', r);
      r.setAttribute('role', 'switch');
      const show = () => r.setAttribute('aria-checked', String(!!S[key]));
      r.addEventListener('click', () => { S[key] = S[key] ? 0 : 1; save(); rows.forEach(f => f()); mark(); R.applyAll(); sync(); });
      rows.push(show); show();
    };
    tog('r1e9 on', 'on');
    tog('LeetCode layout', 'lc');
    tog('Floating menu bar', 'floatNav');
    tog('Sidebar', 'sidebar');
    if (R.canRefract) tog('Refraction', 'refract');
    el('div', 'sep', menu);
    const all = el('button', 'row', menu);
    el('span', '', all, 'All settings'); all.append(icon(I.gear, 1));
    all.addEventListener('click', openSettings);
    const b = button.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = R.clamp(b.right - w, 8, Math.max(8, innerWidth - w - 8)) + 'px';
    menu.style.top = (b.bottom + 10 + h <= innerHeight ? b.bottom + 10 : Math.max(8, b.top - 10 - h)) + 'px';
  };
  addEventListener('pointerdown', e => { if (menu && !e.composedPath().includes(menu) && !e.composedPath().includes(button)) closeMenu(); }, true);
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || (!menu && !back)) return;
    e.stopPropagation(); e.preventDefault();
    if (menu) { closeMenu(); button.focus(); } else closeSettings();
  }, true);
  // a floating bar stays under its menu; a bar that scrolls away takes the menu with it
  addEventListener('scroll', () => { if (menu && !(S.on && S.floatNav)) closeMenu(); }, { passive: true });
  addEventListener('resize', closeMenu);

  /* ---------- logo ----------
     The Codeforces logo is drawn on white. On dark glass: the white goes, the black letters become the text color and the
     blue ones lighter; the three bars keep their colors. "Off" and light themes get the original back. */
  let logo = null;
  const syncLogo = () => {
    const im = logo ? logo.im : document.querySelector('#header img[src*="codeforces-logo"]');
    if (!im) return;
    const want = S.on && R.palette().dark;
    if (!want) { if (logo && im.src !== logo.src) { im.src = logo.src; im.classList.remove('r1-logo'); logo.text = ''; } return; }
    if (!logo) {
      if (!im.complete || !im.naturalWidth) { im.addEventListener('load', syncLogo, { once: true }); return; }
      logo = { im, src: im.src, text: '', px: null };
      const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas');
      c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0);
      try { if (Math.abs(w / h - 555 / 130) < .1) logo.px = x.getImageData(0, 0, w, h); } catch {}      // another shape or another site's image: the CSS does it
      logo.c = c; logo.x = x;
    }
    const text = R.palette().text;
    if (!logo.px || logo.text === text) return;
    logo.text = text;
    const { px, c, x } = logo, out = x.createImageData(px.width, px.height), T = R.rgb(text), B = [139, 172, 255];
    for (let i = 0; i < px.data.length; i += 4) {
      const p = px.data, al = p[i + 3] / 255, [r, g, b] = [0, 1, 2].map(k => p[i + k] * al + 255 * (1 - al));
      const a = 1 - Math.min(r, g, b) / 255;                  // how much ink there is on the white
      if (a < .01) continue;
      const bars = (i / 4) % px.width < px.width * .16;
      const k = Math.min(1, Math.max(0, (b - r) / 89 / a * .73));
      for (let j = 0; j < 3; j++) out.data[i + j] = bars ? ([r, g, b][j] - 255 * (1 - a)) / a : T[j] + (B[j] - T[j]) * k;
      out.data[i + 3] = 255 * (bars ? a : Math.min(1, a * (1 + .37 * k)));
    }
    x.putImageData(out, 0, 0);
    im.src = c.toDataURL();
    im.classList.add('r1-logo');
  };

  /* ---------- the button: in the menu bar, or in the corner on pages without one ---------- */
  const start = () => {
    const box = document.querySelector('.menu-box'), list = box && box.querySelector('.menu-list-container');
    if (!box && !document.getElementById('body') && !document.querySelector('#pageContent, .content')) return;      // e.g. the "checking your browser" page
    const bhost = el('span');
    bhost.id = 'r1-btn';
    const bs = bhost.attachShadow({ mode: 'open' });
    el('style', '', bs, `
      button { all: unset; box-sizing: border-box; cursor: pointer; display: grid; place-items: center; width: 30px; height: 30px; border-radius: var(--r1-r2, 10px); color: var(--r1-text, #333); transition: background .15s; }
      :host(.off) button { color: #333; width: 26px; height: 26px; }
      button:hover, button[aria-expanded=true] { background: color-mix(in srgb, currentColor 13%, transparent); }
      button:focus-visible { outline: 2px solid var(--r1-accent); }
      /* first launch: a ring, with a second one that grows out of it, until the menu has been opened once */
      :host(.new) button { position: relative; box-shadow: 0 0 0 2px var(--r1-accent, #2f7fe0); background: color-mix(in srgb, var(--r1-accent, #2f7fe0) 22%, transparent); }
      :host(.new) button::after { content: ""; position: absolute; inset: -2px; border: 2px solid var(--r1-accent, #2f7fe0); border-radius: 12px; pointer-events: none; animation: ping 1.8s ease-out infinite; }
      :host(.new.still) button::after { animation: none; }
      @keyframes ping { from { transform: scale(1); opacity: .9; } 70%, to { transform: scale(1.45); opacity: 0; } }
      @media (prefers-reduced-motion: reduce) { :host(.new) button::after { animation: none; } }
      svg { width: 21px; height: 21px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }`);
    button = el('button', '', bs);
    button.title = 'r1e9: themes and settings';
    button.setAttribute('aria-label', 'r1e9: themes and settings');
    button.setAttribute('aria-haspopup', 'true'); button.setAttribute('aria-expanded', 'false');
    button.append(icon(I.logo, 1));
    button.addEventListener('click', openMenu);
    // no saved settings and the menu never opened: someone who has just installed it
    if (!R.store.get('seen', 0) && !R.store.get('settings', null)) {
      const known = () => { bhost.classList.remove('new'); removeEventListener('storage', other); };
      const other = e => { if (e.key === 'r1cf-seen') known(); };      // opened in another tab
      bhost.classList.add('new');
      button.addEventListener('click', () => { R.store.set('seen', 1); known(); }, { once: true });
      addEventListener('storage', other);
    }
    if (list) {
      bhost.style.cssText = 'flex:none;margin-left:6px;float:right;';
      const form = list.querySelector('form');
      if (form) form.after(bhost); else list.append(bhost);
      R.setBar(box);
    } else bhost.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2147482999;border-radius:12px;background:var(--r1-tint,#fff);box-shadow:0 4px 16px rgb(0 0 0 / .35);', document.body.append(bhost);
    const look = R.onLook;
    R.onLook = () => { look(); bhost.classList.toggle('off', !S.on); bhost.classList.toggle('still', !S.anim); };
    R.onLook();
    sync();
    document.body.append(host);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
