/* Colors that are written into the page itself (style="background: #eee", <font color>, the <style> blocks in the
   middle of Codeforces pages, blog posts) can't be listed in page.css. They are read here and given a version that
   works on dark glass: light fills become a thin tint of the same color, dark text is lightened but keeps its hue.
   Nothing is removed: it all hangs on html.r1-dark, so a light theme or "off" shows the originals. */
(() => {
  if (R1CF.skip) return;
  const { lum, rgb, ready, html } = R1CF;
  const ctx = document.createElement('canvas').getContext('2d');
  const seen = new Map();
  // any CSS color -> '#rrggbb', or '' when it has none / is see-through
  const hex = c => {
    if (!c || /^(inherit|initial|unset|revert|transparent|currentcolor|none)$/i.test(c) || c.includes('var(')) return '';
    if (seen.has(c)) return seen.get(c);
    ctx.fillStyle = '#010203'; ctx.fillStyle = c;
    const v = ctx.fillStyle, out = /^#[0-9a-f]{6}$/.test(v) && v !== '#010203' ? v : '';
    seen.set(c, out);
    return out;
  };
  const sat = h => { const c = rgb(h); return Math.max(...c) - Math.min(...c); };
  const fill = h => lum(h) < .32 ? '' : sat(h) < 12 ? 'var(--r1-soft)' : `color-mix(in srgb, ${h} 18%, transparent)`;
  const ENOUGH = .37;                                          // about 4 : 1 on the lightest of the dark themes (Nord)
  const ink = h => {
    const l = lum(h);
    if (l > ENOUGH) return '';
    if (sat(h) < 24) return l < .06 ? 'var(--r1-text)' : 'var(--r1-muted)';
    let k = 0, c = rgb(h);
    while (k < 1) {                                            // toward white until it reads on dark glass
      k += .08;
      const n = c.map(v => Math.round(v + (255 - v) * k));
      const x = '#' + n.map(v => v.toString(16).padStart(2, '0')).join('');
      if (lum(x) > ENOUGH) return x;
    }
    return '#ffffff';
  };

  const one = n => {
    const st = n.style;
    if (!st || n.id === 'r1-bg') return;
    const b = fill2(st.backgroundColor), f = ink2(st.color || (n.localName === 'font' && n.getAttribute('color')) || '');
    if (!b) n.removeAttribute('data-r1b');
    if (!f) n.removeAttribute('data-r1f');
    if (b) {
      if (st.getPropertyPriority('background-color')) st.setProperty('background-color', st.backgroundColor);
      n.setAttribute('data-r1b', ''); st.setProperty('--r1b', b);
    }
    if (f) {
      // an inline !important beats every stylesheet: the same color without it
      if (st.getPropertyPriority('color')) st.setProperty('color', st.color);
      n.setAttribute('data-r1f', ''); st.setProperty('--r1f', f);
    }
  };
  const fill2 = c => { const h = hex(c); return h && fill(h); };
  const ink2 = c => { const h = hex(c); return h && ink(h); };

  const SEL = '[style*="background"], [style*="color"], font[color]';
  const scan = root => {
    if (root.matches && root.matches(SEL)) one(root);
    if (root.querySelectorAll) for (const n of root.querySelectorAll(SEL)) one(n);
  };

  /* <style> blocks in the page (also the ones the code editor adds) */
  const done = new WeakSet();
  const BORDERS = ['top', 'right', 'bottom', 'left'];
  const rules = (list, pre = '') => {
    let out = '';
    for (const r of list) {
      if (r.type === 4) { const inner = rules(r.cssRules); if (inner) out += `@media ${r.conditionText} {${inner}}\n`; continue; }
      if (!r.selectorText || !r.style) continue;
      const d = [], st = r.style;
      const b = fill2(st.backgroundColor), f = ink2(st.color);
      if (b) d.push(`background-color: ${b} !important`);
      if (f) d.push(`color: ${f} !important`);
      for (const s of BORDERS) { const h = hex(st.getPropertyValue(`border-${s}-color`)); if (h && sat(h) < 40) d.push(`border-${s}-color: var(--r1-line) !important`); }
      if (d.length) out += `html.r1-dark :is(${r.selectorText}) { ${d.join('; ')} }\n`;
    }
    return out;
  };
  const sheet = node => {
    if (done.has(node) || node.dataset.r1 || /MathJax/i.test(node.id)) return;
    let css = '';
    try { if (!node.sheet || !node.sheet.cssRules.length) return; css = rules(node.sheet.cssRules); } catch { return; }
    done.add(node);
    if (!css) return;
    const s = document.createElement('style');
    s.dataset.r1 = '1';
    s.textContent = css;
    node.after(s);
  };

  /* What is still dark after all of that: text is checked by the color it really has, wherever that came from (a
     stylesheet, a script that recolors a cell, a graph label). Every read comes before the first write, so the page is
     laid out once and not once per element. */
  const isDark = () => html.classList.contains('r1-dark');
  const SKIP = new Set(['script', 'style', 'noscript', 'option', 'img', 'br', 'canvas', 'iframe', 'link', 'meta']);
  const hasText = n => { for (let c = n.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.data.trim()) return true; return false; };
  const TOO_DARK = .27;                                        // below about 3 : 1 there
  const sweep = roots => {
    if (!isDark()) return;
    const all = new Set();
    for (const r of roots) { all.add(r); for (const n of r.querySelectorAll('*')) all.add(n); }
    const list = [...all].filter(n => !SKIP.has(n.localName) && n.id !== 'r1-ui' && n.id !== 'r1-btn' && !n.closest('#r1-bg'));
    for (const n of list) if (n.hasAttribute('data-r1t') || n.hasAttribute('data-r1s')) { n.removeAttribute('data-r1t'); n.removeAttribute('data-r1s'); }
    const todo = [];
    for (const n of list) {
      const cs = getComputedStyle(n), svg = n.namespaceURI !== 'http://www.w3.org/1999/xhtml';
      const b = svg ? '' : hex(cs.backgroundColor), f = hasText(n) ? hex(svg ? cs.fill : cs.color) : '';
      const nb = b && lum(b) > .5 ? fill(b) : '', nf = f && lum(f) < TOO_DARK ? ink(f) : '';
      if (nb || nf) todo.push([n, nb, nf]);
    }
    for (const [n, b, f] of todo) {
      if (b) { n.setAttribute('data-r1s', ''); n.style.setProperty('--r1s', b); }
      if (f) { n.setAttribute('data-r1t', ''); n.style.setProperty('--r1t', f); }
    }
  };

  // changes are collected and handled once per frame, before it is painted
  let queue = new Set(), raf = 0, wasDark = isDark();
  const collect = ms => {
    for (const m of ms) {
      const n = m.target;
      if (m.type === 'attributes') {
        if (n === html) { const d = isDark(); if (d && !wasDark && document.body) queue.add(document.body); wasDark = d; }
        // a style change matters only when it is about color: scripts also move and fade things, many times a second
        else if (m.attributeName === 'class' || n.style && (n.style.color || n.style.backgroundColor || n.hasAttribute('data-r1f') || n.hasAttribute('data-r1b'))) queue.add(n);
        continue;
      }
      for (const a of m.addedNodes) {
        if (a.nodeType === 1) queue.add(a);
        else if (a.nodeType === 3 && n.nodeType === 1) queue.add(n);
      }
    }
    if (queue.size && !raf) raf = requestAnimationFrame(work);
  };
  const obs = new MutationObserver(collect);
  const work = () => {
    raf = 0;
    collect(obs.takeRecords());
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    const q = [...queue].filter(n => n.isConnected); queue = new Set();
    for (const n of q) {
      if (n.localName === 'style') sheet(n);
      else { if (n.style) one(n); scan(n); n.querySelectorAll('style').forEach(sheet); }
    }
    sweep(q.filter(n => document.body && document.body.contains(n)));
    obs.takeRecords();                                         // our own marks
  };
  obs.observe(html, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
  const full = () => { if (document.body) { queue.add(document.body); if (!raf) raf = requestAnimationFrame(work); } };
  ready(full);
  // a stylesheet that came late can change any color (several at once are still one sweep, on the next frame)
  document.addEventListener('load', e => { if (e.target.localName === 'link' && e.target.relList.contains('stylesheet')) full(); }, true);
})();
