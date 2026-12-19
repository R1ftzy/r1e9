/* r1e9 (first called r1cf: the storage keys keep that name, so nothing saved is lost) core: settings, themes, fonts, background.
   Runs at document_start, before the first paint: the settings are in localStorage (read at once), so the page never
   flashes white. Files (background image, font file) are too big for localStorage and live in IndexedDB.
   The scripts share one object, R1CF: core.js -> adapt.js -> glass.js -> ui.js (the order in manifest.json). */
'use strict';
var R1CF = {};
// in a frame: only the ones the LeetCode layout makes (lc.js), by name. Every other frame is left alone
R1CF.frame = window === window.top ? '' : window.name;
R1CF.skip = window !== window.top && !/^r1-(form|test|subs)$/.test(window.name);
(() => {
  if (R1CF.skip) return;
  const html = document.documentElement;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ---------- storage ---------- */
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('r1cf-' + k)); return v === null ? d : v; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('r1cf-' + k, JSON.stringify(v)); } catch (e) { console.warn('[r1e9] could not save', k, e); } },
    del(k) { try { localStorage.removeItem('r1cf-' + k); } catch {} },
  };
  const idb = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open('r1cf', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('files');
      r.onsuccess = () => res(r.result);
      r.onerror = () => { dbp = null; rej(r.error); };
    }));
    const run = (mode, fn) => open().then(db => new Promise((res, rej) => {
      const t = db.transaction('files', mode), q = fn(t.objectStore('files'));
      t.oncomplete = () => res(q.result);
      t.onerror = t.onabort = () => rej(t.error);
    }));
    return {
      get: k => run('readonly', s => s.get(k)),
      set: (k, v) => run('readwrite', s => s.put(v, k)),
      del: k => run('readwrite', s => s.delete(k)),
    };
  })();

  /* ---------- themes ----------
     base: the page color. tint: the color of the glass. glows: [x, y, size, color, strength], x / y as a share of the
     window, size as a share of its width. font / code: Google fonts.
     syn: the theme's own colors for code: keyword, string, number, comment, type, preprocessor (without: VS Code's).
     For the well-known themes the base is their darkest background and the tint a raised one, so that the glass over it comes
     out close to their usual background. */
  const THEMES = [
    { id: 'midnight', name: 'Midnight', dark: 1, base: '#000000', tint: '#131315', text: '#e6e6e8', accent: '#5aa2ff', link: '#8ab8ff', font: 'Inter', code: '', glows: [] },
    { id: 'catppuccin', name: 'Catppuccin Mocha', dark: 1, base: '#11111b', tint: '#1e1e2e', text: '#cdd6f4', accent: '#cba6f7', link: '#89b4fa', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#cba6f7', '#a6e3a1', '#fab387', '#9399b2', '#f9e2af', '#f5c2e7'] },
    { id: 'gruvbox', name: 'Gruvbox Dark', dark: 1, base: '#1d2021', tint: '#32302f', text: '#ebdbb2', accent: '#fe8019', link: '#83a598', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#fb4934', '#b8bb26', '#d3869b', '#928374', '#fabd2f', '#8ec07c'] },
    { id: 'tokyonight', name: 'Tokyo Night', dark: 1, base: '#16161e', tint: '#24283b', text: '#c0caf5', accent: '#7aa2f7', link: '#7dcfff', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#bb9af7', '#9ece6a', '#ff9e64', '#565f89', '#2ac3de', '#7dcfff'] },
    { id: 'nord', name: 'Nord', dark: 1, base: '#2e3440', tint: '#3b4252', text: '#d8dee9', accent: '#88c0d0', link: '#88c0d0', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#81a1c1', '#a3be8c', '#b48ead', '#616e88', '#8fbcbb', '#5e81ac'] },
    { id: 'dracula', name: 'Dracula', dark: 1, base: '#21222c', tint: '#343746', text: '#f8f8f2', accent: '#bd93f9', link: '#8be9fd', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#ff79c6', '#f1fa8c', '#bd93f9', '#6272a4', '#8be9fd', '#ff79c6'] },
    { id: 'rosepine', name: 'Rosé Pine', dark: 1, base: '#191724', tint: '#26233a', text: '#e0def4', accent: '#ebbcba', link: '#9ccfd8', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#31748f', '#f6c177', '#ebbcba', '#6e6a86', '#9ccfd8', '#c4a7e7'] },
    { id: 'everforest', name: 'Everforest', dark: 1, base: '#232a2e', tint: '#343f44', text: '#d3c6aa', accent: '#a7c080', link: '#7fbbb3', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#e67e80', '#a7c080', '#d699b6', '#859289', '#dbbc7f', '#d699b6'] },
    { id: 'kanagawa', name: 'Kanagawa', dark: 1, base: '#16161d', tint: '#2a2a37', text: '#dcd7ba', accent: '#7e9cd8', link: '#7fb4ca', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#957fb8', '#98bb6c', '#d27e99', '#727169', '#7aa89f', '#e46876'] },
    { id: 'onedark', name: 'One Dark', dark: 1, base: '#21252b', tint: '#2c313a', text: '#abb2bf', accent: '#61afef', link: '#61afef', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#c678dd', '#98c379', '#d19a66', '#5c6370', '#e5c07b', '#c678dd'] },
    { id: 'aurora', name: 'Aurora', dark: 1, base: '#04060d', tint: '#141a24', text: '#e9eef5', accent: '#2dd4bf', link: '#7cc4ff', font: 'Manrope', code: 'JetBrains Mono',
      glows: [[.18, .82, .75, '#00c7be', .42], [.55, .35, .6, '#34c759', .24], [.86, .18, .7, '#5856d6', .48], [.5, 1, .55, '#30b0ff', .3]] },
    { id: 'latte', name: 'Catppuccin Latte', dark: 0, base: '#dce0e8', tint: '#eff1f5', text: '#4c4f69', accent: '#8839ef', link: '#1a59d8', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#8839ef', '#40a02b', '#fe640b', '#7c7f93', '#df8e1d', '#ea76cb'] },
    { id: 'gruvbox-light', name: 'Gruvbox Light', dark: 0, base: '#ebdbb2', tint: '#fbf1c7', text: '#3c3836', accent: '#af3a03', link: '#076678', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#9d0006', '#79740e', '#8f3f71', '#928374', '#b57614', '#427b58'] },
    { id: 'solarized', name: 'Solarized Light', dark: 0, base: '#eee8d5', tint: '#fdf6e3', text: '#073642', accent: '#268bd2', link: '#1a6ba3', font: 'Inter', code: 'JetBrains Mono', glows: [],
      syn: ['#859900', '#2aa198', '#d33682', '#93a1a1', '#b58900', '#cb4b16'] },
    { id: 'frost', name: 'Frost', dark: 0, base: '#e6edf6', tint: '#ffffff', text: '#1c2530', accent: '#2f6fe0', link: '#2257b8', font: 'Figtree', code: '',
      glows: [[.15, .2, .65, '#a5d0ff', .75], [.85, .3, .6, '#cfc2ff', .7], [.5, 1, .7, '#b5f0e4', .7]] },
  ];
  // themes that are gone -> the nearest one there is
  const WAS = { sunset: 'dracula', nebula: 'catppuccin', candy: 'rosepine', ember: 'gruvbox', graphite: 'midnight', forest: 'everforest', paper: 'gruvbox-light' };
  const COLOR_KEYS = ['base', 'tint', 'text', 'accent', 'link'];

  /* ---------- settings ---------- */
  const DEF = {
    on: 1, theme: 'midnight', colors: {}, themeFont: 1,
    // glass
    panelAlpha: 55, panelBlur: 22, menuAlpha: 66, menuBlur: 36, sat: 170, rim: 12, radius: 16, refract: 0, refractStrength: 90,
    // fonts. kind: theme | default | device | google | file
    font: 'theme', fontName: '', fontFile: '', code: 'theme', codeName: '', textSize: 100, lineHeight: 150,
    // background. kind: theme | color | glows | image
    bg: 'theme', bgColor: '#14161c', bgGlows: ['#00c7be', '#5856d6', '#ff2d55'], bgImageName: '', bgDim: 35, bgBlur: 0,
    // layout
    floatNav: 1, sidebar: 1, width: 1200, anim: 1,
    // LeetCode layout on problem pages: on, the statement's share of the width, the tests' share of the height, tests open
    lc: 0, lcX: 46, lcY: 30, lcTests: 1,
    edSize: 14, edWrap: 0, edMap: 0,
  };
  const RANGES = { panelAlpha: [0, 100], panelBlur: [0, 60], menuAlpha: [20, 100], menuBlur: [0, 80], sat: [100, 220], rim: [0, 40],
    radius: [0, 28], refractStrength: [10, 200], textSize: [80, 150], lineHeight: [120, 210], bgDim: [0, 90], bgBlur: [0, 60], width: [920, 1800], lcX: [25, 75], lcY: [12, 70], edSize: [10, 26] };
  const isHex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  const cleanName = v => String(v || '').trim().replace(/["\\;{}<>]/g, '').slice(0, 80);
  const ONE_OF = { font: ['theme', 'default', 'device', 'google', 'file'], code: ['theme', 'default', 'device', 'google'], bg: ['theme', 'color', 'glows', 'image'] };
  // whatever was saved or imported becomes valid settings: unknown keys dropped, numbers in range, colors real colors
  const clean = raw => {
    const s = JSON.parse(JSON.stringify(DEF));
    if (!raw || typeof raw !== 'object') return s;
    for (const k in DEF) {
      const v = raw[k];
      if (v === undefined || v === null) continue;
      if (RANGES[k]) { if (Number.isFinite(+v)) s[k] = clamp(+v, ...RANGES[k]); }
      else if (ONE_OF[k]) { if (ONE_OF[k].includes(v)) s[k] = v; }
      else if (k === 'colors') { for (const c of COLOR_KEYS) if (isHex(v[c])) s.colors[c] = v[c]; }
      else if (k === 'bgGlows') { if (Array.isArray(v) && v.length === 3 && v.every(isHex)) s.bgGlows = v.slice(); }
      else if (k === 'bgColor') { if (isHex(v)) s.bgColor = v; }
      else if (typeof DEF[k] === 'number') s[k] = v ? 1 : 0;
      else s[k] = cleanName(v);
    }
    if (Object.hasOwn(WAS, s.theme)) s.theme = WAS[s.theme];
    if (!THEMES.some(t => t.id === s.theme)) s.theme = DEF.theme;
    return s;
  };
  const S = clean(store.get('settings', null));
  let saveT = 0;
  const flush = () => { clearTimeout(saveT); saveT = 0; store.set('settings', S); };
  const save = () => { if (!saveT) saveT = setTimeout(flush, 150); };      // a slider drag is one write, not hundreds
  addEventListener('pagehide', () => { if (saveT) flush(); });

  const theme = () => THEMES.find(t => t.id === S.theme) || THEMES[0];
  const palette = (s = S) => {
    const t = THEMES.find(x => x.id === s.theme) || THEMES[0];
    const p = {};
    for (const k of COLOR_KEYS) p[k] = s.colors[k] || t[k];
    if (s.bg === 'color') p.base = s.bgColor;
    // light or dark: what the text color needs, so a custom color can't leave dark text on dark glass
    p.dark = s.colors.text || s.colors.tint ? lum(p.text) > lum(p.tint) : !!t.dark;
    return p;
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };

  /* the problem this page is about, and the addresses that go with it */
  const problem = (() => {
    const p = location.pathname;
    let m = p.match(/^((?:\/group\/[^/]+)?\/(?:contest|gym)\/(\d+))\/problem\/([^/]+)\/?$/);
    if (m) return { id: m[2] + m[3], index: m[3], submit: `${m[1]}/submit/${m[3]}`, test: `${m[1]}/customtest`, subs: `${m[1]}/my` };
    m = p.match(/^\/problemset\/problem\/(\d+)\/([^/]+)\/?$/);
    return m && { id: m[1] + m[2], index: m[2], submit: `/problemset/submit/${m[1]}/${m[2]}`, test: '/problemset/customtest', subs: '/problemset/status?my=on' };
  })();
  const wide = matchMedia('(min-width: 900px)');               // two panes need the room: narrower windows get the normal page
  wide.addEventListener('change', () => applyLook());

  /* ---------- look ---------- */
  // how much of the text color quieter text needs (%) to be read on both the page and the glass: soft themes need more
  const share = (p, want, least) => {
    const t = rgb(p.text);
    for (let a = least; a < 100; a += 2) {
      if ([p.base, p.tint].every(b => {
        const s = rgb(b).map((v, i) => v + (t[i] - v) * .07), c = t.map((v, i) => Math.round(s[i] + (v - s[i]) * a / 100));
        const [x, y] = [c, s.map(Math.round)].map(q => lum('#' + q.map(v => v.toString(16).padStart(2, '0')).join('')) + .05);
        return Math.max(x, y) / Math.min(x, y) >= want;
      })) return a;
    }
    return 100;
  };
  const setVar = (k, v) => html.style.setProperty('--r1-' + k, v);
  const applyLook = () => {
    const p = palette();
    html.classList.toggle('r1', !!S.on);
    html.classList.toggle('r1-dark', !!S.on && p.dark);
    html.classList.toggle('r1-light', !!S.on && !p.dark);
    html.classList.toggle('r1-float', !!S.on && !!S.floatNav);
    html.classList.toggle('r1-noside', !!S.on && !S.sidebar);
    html.classList.toggle('r1-lc', !!(S.on && S.lc && problem && !R1CF.frame && !R1CF.noLc && wide.matches));
    html.classList.toggle('r1-in', !!(S.on && R1CF.frame));
    setVar('lc-x', S.lcX / 100); setVar('lc-y', S.lcY / 100);
    html.classList.toggle('r1-noblur', !S.panelBlur);          // blur(0) still costs a pass per panel: no filter at all
    html.classList.toggle('r1-still', !S.anim);
    for (const k of COLOR_KEYS) setVar(k, p[k]);
    setVar('muted-a', share(p, 4.5, p.dark ? 64 : 74) + '%'); setVar('faint-a', share(p, 3.5, p.dark ? 42 : 62) + '%');
    setVar('on-accent', lum(p.accent) > .35 ? '#101014' : '#ffffff');
    setVar('panel-a', S.panelAlpha + '%'); setVar('panel-blur', S.panelBlur + 'px');
    setVar('menu-a', S.menuAlpha + '%'); setVar('menu-blur', S.menuBlur + 'px');
    setVar('sat', S.sat + '%'); setVar('rim', S.rim + '%');
    setVar('radius', S.radius + 'px');
    setVar('width', S.width + 'px');
    setVar('fs', S.textSize / 100); setVar('lh', S.lineHeight / 100);
    R1CF.onLook && R1CF.onLook();
  };

  /* ---------- fonts ----------
     A Google font's CSS is fetched once and kept, so on the next page it is there before the first paint. */
  const GOOGLE_FONTS = ['Inter', 'Roboto', 'Poppins', 'Montserrat', 'Manrope', 'DM Sans', 'Outfit', 'Plus Jakarta Sans', 'Figtree',
    'Urbanist', 'Sora', 'Lexend', 'Space Grotesk', 'Bricolage Grotesque', 'Rubik', 'Nunito', 'Quicksand', 'Work Sans', 'Lato', 'Open Sans',
    'Raleway', 'Syne', 'Lora', 'Merriweather', 'Fraunces', 'Source Serif 4', 'Atkinson Hyperlegible', 'Pixelify Sans', 'Comfortaa'];
  const GOOGLE_CODE = ['JetBrains Mono', 'Fira Code', 'Source Code Pro', 'IBM Plex Mono', 'Space Mono', 'Roboto Mono', 'Inconsolata', 'Ubuntu Mono', 'Geist Mono', 'DM Mono'];
  const FILE_FONT = 'r1cf file font';
  const fontStyle = document.createElement('style');
  fontStyle.dataset.r1 = '1';
  const fontCss = {};                                         // family -> css in use
  const cache = store.get('fontcss', {});
  let fileFace = null, fontRun = 0;
  const loadGoogle = async fam => {
    if (cache[fam]) return cache[fam];
    const f = encodeURIComponent(fam).replace(/%20/g, '+');
    for (const w of [':wght@400;500;600;700', ':wght@400;700', '']) {        // a font without those weights is refused: ask for fewer
      // Google's "no such font / weight" answer has no CORS header, so fetch throws: that is not the end, ask for fewer
      const r = await fetch(`https://fonts.googleapis.com/css2?family=${f}${w}&display=swap`).catch(() => null);
      if (r && r.ok) {
        const css = await r.text();
        cache[fam] = css;
        const ks = Object.keys(cache);
        while (ks.length > 8) delete cache[ks.shift()];
        store.set('fontcss', cache);
        return css;
      }
    }
    return '';
  };
  const installed = name => {
    const c = document.createElement('canvas').getContext('2d'), t = 'mmmmmmmmmlli1WQ@#&';
    return ['monospace', 'serif', 'sans-serif'].some(b => {
      c.font = `72px ${b}`; const w = c.measureText(t).width;
      c.font = `72px "${name}", ${b}`; return c.measureText(t).width !== w;
    });
  };
  // what a font slot ('font' or 'code') asks for: [kind, name]
  const wanted = slot => {
    const kind = S[slot], name = S[slot + 'Name'];
    if (kind === 'theme') { const n = S.themeFont && theme()[slot]; return n ? ['google', n] : ['default', '']; }
    return [kind, name];
  };
  const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const MONO = 'Consolas, "SF Mono", Menlo, "DejaVu Sans Mono", "Liberation Mono", monospace';
  const placeFonts = fam => {
    fontStyle.textContent = [...new Set(Object.values(fontCss))].join('\n');
    if (!fontStyle.isConnected) (document.head || html).append(fontStyle);
    setVar('font', fam.font ? `"${fam.font}", ${SANS}` : SANS);
    setVar('mono', fam.code ? `"${fam.code}", ${MONO}` : MONO);
    html.classList.toggle('r1-font', !!S.on && !!fam.font);
    html.classList.toggle('r1-code', !!S.on && !!fam.code);
    R1CF.onLook && R1CF.onLook();
  };
  // for the editor's frame, which is a page of its own: the fonts and what they are called
  const codeFont = () => ({ mono: html.style.getPropertyValue('--r1-mono') || MONO, fontCss: fontCss.code || '' });
  // resolves to a status line per slot for the settings
  const applyFonts = async () => {
    const run = ++fontRun, fam = {}, msg = { font: '', code: '' }, waits = [];
    for (const slot of ['font', 'code']) {
      delete fontCss[slot];
      const [kind, name] = wanted(slot);
      if (kind === 'google' && name) {
        fam[slot] = name;
        if (cache[name]) { fontCss[slot] = cache[name]; msg[slot] = 'Loaded from Google Fonts'; }
        else waits.push(loadGoogle(name).then(css => {
          if (run !== fontRun) return;
          if (css) { fontCss[slot] = css; msg[slot] = 'Loaded from Google Fonts'; }
          else { fam[slot] = ''; msg[slot] = navigator.onLine ? 'Not found on Google Fonts (check the spelling)' : 'Could not reach Google Fonts'; }
        }, () => { msg[slot] = 'Could not reach Google Fonts'; }));
      } else if (kind === 'device' && name) {
        fam[slot] = name;
        if (!installed(name)) msg[slot] = 'Not found on this device';
      } else if (kind === 'file') {
        waits.push((async () => {
          try {
            if (!fileFace) {
              const buf = await idb.get('font');
              if (buf) { const f = new FontFace(FILE_FONT, buf); await f.load(); fileFace = f; document.fonts.add(f); }
            }
            if (fileFace) fam[slot] = FILE_FONT; else msg[slot] = 'The saved font file is gone: choose it again';
          } catch { msg[slot] = 'Could not load the saved font file'; }
        })());
      }
    }
    placeFonts(fam);
    if (waits.length) { await Promise.all(waits); if (run === fontRun) placeFonts(fam); }
    return msg;
  };
  const setFontFile = async file => {
    const buf = await file.arrayBuffer();
    await new FontFace(FILE_FONT, buf).load();                // throws when it isn't a usable font
    await idb.set('font', buf);
    if (fileFace) document.fonts.delete(fileFace);
    fileFace = null;
    S.font = 'file'; S.fontFile = cleanName(file.name);
    save();
  };

  /* ---------- background ----------
     One fixed layer behind the page. A blurred image is drawn once, blurred, on a canvas: a CSS blur on a layer the
     size of the window would be worked out again while you scroll. */
  const bg = document.createElement('div');
  bg.id = 'r1-bg';
  const bgPic = document.createElement('div'), bgDim = document.createElement('div');
  bgPic.className = 'r1-bg-pic'; bgDim.className = 'r1-bg-dim';
  bg.append(bgPic, bgDim);
  const glowCss = glows => glows.map(([x, y, s, c, a]) => {
    const k = v => `rgb(${rgb(c).join(' ')} / ${(a * v).toFixed(3)})`;
    return `radial-gradient(circle ${(s * 50).toFixed(1)}vw at ${x * 100}% ${y * 100}%, ${k(1)}, ${k(.72)} 25%, ${k(.33)} 55%, ${k(.09)} 80%, ${k(0)})`;
  }).join(', ');
  let imgBlob = null, imgUrl = '', imgEl = null, bgRun = 0, blurT = 0;
  const drawBlur = () => {
    const W = innerWidth, H = innerHeight, b = S.bgBlur, k = b < 8 ? 1 : .5;
    const c = document.createElement('canvas');
    c.width = Math.max(1, W * k | 0); c.height = Math.max(1, H * k | 0);
    const x = c.getContext('2d');
    x.filter = `blur(${b * k}px)`;
    const s = Math.max((W + 4 * b) / imgEl.naturalWidth, (H + 4 * b) / imgEl.naturalHeight) * k;       // past the edges, so they stay bright
    const w = imgEl.naturalWidth * s, h = imgEl.naturalHeight * s;
    x.drawImage(imgEl, (c.width - w) / 2, (c.height - h) / 2, w, h);
    bgPic.style.backgroundImage = 'none';
    bgPic.replaceChildren(c);
  };
  const applyBg = async () => {
    const run = ++bgRun;
    bgDim.style.opacity = S.bg === 'image' ? S.bgDim / 100 : 0;
    if (S.bg !== 'image') {
      bgPic.replaceChildren();
      const g = S.bg === 'theme' ? theme().glows : S.bg === 'glows'
        ? [[.15, .8, .75, S.bgGlows[0], .42], [.85, .15, .7, S.bgGlows[1], .46], [.55, .55, .6, S.bgGlows[2], .28]] : [];
      bgPic.style.backgroundImage = glowCss(g) || 'none';
      return;
    }
    if (!imgUrl) {
      try { imgBlob = await idb.get('bg-image'); } catch {}
      if (run !== bgRun) return;
      if (!imgBlob) { bgPic.style.backgroundImage = 'none'; return; }
      imgUrl = URL.createObjectURL(imgBlob);
      const im = new Image();
      im.src = imgUrl;
      try { await im.decode(); } catch {}
      imgEl = im;
      if (run !== bgRun) return;
    }
    if (S.bgBlur && imgEl && imgEl.naturalWidth) drawBlur();
    else { bgPic.replaceChildren(); bgPic.style.backgroundImage = `url("${imgUrl}")`; }                  // not blurred: the image itself, so a GIF moves
  };
  const dropImage = () => { if (imgUrl) URL.revokeObjectURL(imgUrl); imgUrl = ''; imgEl = imgBlob = null; };
  const setBgImage = async file => {
    const u = URL.createObjectURL(file), im = new Image();
    im.src = u;
    try { await im.decode(); } finally { URL.revokeObjectURL(u); }    // throws when it isn't an image
    await idb.set('bg-image', file);
    dropImage();
    S.bg = 'image'; S.bgImageName = cleanName(file.name);
    save();
  };
  addEventListener('resize', () => { clearTimeout(blurT); blurT = setTimeout(() => { if (S.bg === 'image' && S.bgBlur) applyBg(); }, 200); });

  const applyAll = () => { applyLook(); applyBg(); return applyFonts(); };

  /* ---------- presets ---------- */
  // "Save current look": the settings, and the image / font file if it uses one
  const presets = (() => { const a = store.get('presets', []); return Array.isArray(a) ? a.filter(p => p && p.id && p.s).map(p => ({ id: String(p.id), name: String(p.name || 'My look').slice(0, 40), s: clean(p.s) })) : []; })();
  const savePresets = () => store.set('presets', presets);
  const FILES = { 'bg-image': s => s.bg === 'image', font: s => s.font === 'file' };
  const addPreset = async name => {
    const p = { id: Date.now().toString(36), name: name.trim().slice(0, 40) || 'My look ' + (presets.length + 1), s: clean(S) };
    for (const k in FILES) if (FILES[k](S)) { const f = await idb.get(k); if (f) await idb.set(`preset:${p.id}:${k}`, f); }
    presets.push(p);
    savePresets();
    return p;
  };
  const usePreset = async p => {
    for (const k in FILES) if (FILES[k](p.s)) { const f = await idb.get(`preset:${p.id}:${k}`); if (f) await idb.set(k, f); }
    dropImage();
    if (fileFace) { document.fonts.delete(fileFace); fileFace = null; }
    Object.assign(S, clean(p.s), { on: 1 });
    save();
    return applyAll();
  };
  const delPreset = async p => {
    presets.splice(presets.indexOf(p), 1);
    savePresets();
    for (const k in FILES) await idb.del(`preset:${p.id}:${k}`);
  };
  const useTheme = id => {
    Object.assign(S, { theme: id, colors: {}, on: 1 });
    if (S.bg === 'color' || S.bg === 'glows') S.bg = 'theme';       // your own image stays
    save();
    return applyAll();
  };
  const reset = async () => {
    Object.assign(S, clean(null));
    flush();
    dropImage();
    return applyAll();
  };
  const load = raw => { Object.assign(S, clean(raw)); flush(); dropImage(); return applyAll(); };

  applyAll();
  // the body doesn't exist yet: the layer goes in as soon as it does
  const ready = fn => {
    if (document.body) return fn();
    new MutationObserver((_, o) => { if (document.body) { o.disconnect(); fn(); } }).observe(html, { childList: true });
  };
  if (!R1CF.frame) ready(() => document.body.prepend(bg));
  // a frame follows the settings of the page it is in
  else addEventListener('storage', e => { if (e.key === 'r1cf-settings') { Object.assign(S, clean(store.get('settings', null))); applyAll(); } });

  Object.assign(R1CF, { S, DEF, THEMES, COLOR_KEYS, GOOGLE_FONTS, GOOGLE_CODE, html, store, idb, save, flush, clean, cleanName, clamp, rgb, lum, theme, palette,
    problem, codeFont, glowCss, applyLook, applyFonts, applyBg, applyAll, setFontFile, setBgImage, presets, addPreset, usePreset, delPreset, useTheme, reset, load, ready });
})();
