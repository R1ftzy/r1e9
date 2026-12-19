/* The code editor of the LeetCode layout: Monaco in a page of the extension, shown in a frame on the problem page.
   It keeps nothing itself. lc.js opens a private channel to it and sends the code, language and look; it sends back edits. */
import 'monaco-editor/features/register.all.js';
import * as monaco from 'monaco-editor/editor/editor.api.js';
import 'monaco-editor/languages/definitions/cpp/register.js';
import 'monaco-editor/languages/definitions/csharp/register.js';
import 'monaco-editor/languages/definitions/fsharp/register.js';
import 'monaco-editor/languages/definitions/go/register.js';
import 'monaco-editor/languages/definitions/java/register.js';
import 'monaco-editor/languages/definitions/javascript/register.js';
import 'monaco-editor/languages/definitions/kotlin/register.js';
import 'monaco-editor/languages/definitions/pascal/register.js';
import 'monaco-editor/languages/definitions/perl/register.js';
import 'monaco-editor/languages/definitions/php/register.js';
import 'monaco-editor/languages/definitions/python/register.js';
import 'monaco-editor/languages/definitions/ruby/register.js';
import 'monaco-editor/languages/definitions/rust/register.js';
import 'monaco-editor/languages/definitions/scala/register.js';

self.MonacoEnvironment = { getWorker: () => new Worker('editor.worker.js') };

const root = document.documentElement;
let ed = null, port = null, quiet = false;
const fonts = document.head.appendChild(document.createElement('style'));
// '#rrggbb' + a share (0-1) -> '#rrggbbaa'
const a = (hex, v) => hex + Math.round(v * 255).toString(16).padStart(2, '0');

// a theme's own colors for code, in the order of core.js
const syntax = s => s ? [['keyword', 0], ['string', 1], ['string.escape', 2], ['number', 2], ['comment', 3], ['type', 4], ['annotation', 5], ['keyword.directive', 5], ['keyword.directive.include', 5], ['string.include', 1],
  ['string.include.identifier', 1]].map(([token, i]) => ({ token, foreground: s[i].slice(1) })) : [];

const look = l => {
  root.style.colorScheme = l.dark ? 'dark' : 'light';          // has to match the page around it, or the frame isn't see-through
  if (fonts.textContent !== l.fontCss) fonts.textContent = l.fontCss;
  const c = l.text, box = l.tint;
  monaco.editor.defineTheme('r1cf', {
    base: l.dark ? 'vs-dark' : 'vs', inherit: true, rules: [{ token: '', foreground: c.slice(1) }, ...syntax(l.syn)],
    colors: {
      ...(l.syn && Object.fromEntries([2, 0, 4, 2, 0, 4].map((s, i) => ['editorBracketHighlight.foreground' + (i + 1), l.syn[s]]))),
      'editor.background': '#00000000', 'editorGutter.background': '#00000000', 'editor.foreground': c,
      'editorLineNumber.foreground': a(c, .38), 'editorLineNumber.activeForeground': a(c, .85),
      'editor.lineHighlightBackground': a(c, .06), 'editor.lineHighlightBorder': '#00000000',
      'editor.selectionBackground': a(l.accent, .35), 'editor.inactiveSelectionBackground': a(l.accent, .2),
      'editorCursor.foreground': l.accent, 'editorIndentGuide.background1': a(c, .1), 'editorIndentGuide.activeBackground1': a(c, .3),
      'editorStickyScroll.background': box, 'minimap.background': '#00000000', 'editorOverviewRuler.border': '#00000000',
      'editorWidget.background': box, 'editorWidget.foreground': c, 'editorWidget.border': a(c, .15),
      'editorSuggestWidget.background': box, 'editorSuggestWidget.foreground': c, 'editorSuggestWidget.selectedBackground': a(l.accent, .3), 'editorSuggestWidget.highlightForeground': l.accent,
      'editorHoverWidget.background': box, 'quickInput.background': box, 'quickInput.foreground': c, 'menu.background': box, 'menu.foreground': c,
      'input.background': a(c, .08), 'input.foreground': c, 'focusBorder': a(l.accent, .7),
      'scrollbarSlider.background': a(c, .14), 'scrollbarSlider.hoverBackground': a(c, .22), 'scrollbarSlider.activeBackground': a(c, .3), 'scrollbar.shadow': '#00000000',
    },
  });
  monaco.editor.setTheme('r1cf');
  return { fontFamily: l.mono, fontSize: l.size, wordWrap: l.wrap ? 'on' : 'off', minimap: { enabled: !!l.map } };
};

const start = m => {
  const opts = look(m.look);
  ed = monaco.editor.create(document.getElementById('ed'), {
    ...opts, value: m.code, language: m.lang, theme: 'r1cf', ariaLabel: 'Code editor',
    automaticLayout: true, scrollBeyondLastLine: false, padding: { top: 10, bottom: 10 }, tabSize: 4, insertSpaces: true, detectIndentation: false,
    mouseWheelZoom: true, smoothScrolling: true, bracketPairColorization: { enabled: true }, fixedOverflowWidgets: true, renderLineHighlight: 'all',
    'semanticHighlighting.enabled': false, unicodeHighlight: { ambiguousCharacters: false }, overviewRulerLanes: 0, scrollbar: { useShadows: false, verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
  });
  ed.getModel().setEOL(monaco.editor.EndOfLineSequence.LF);
  ed.onDidChangeModelContent(() => { if (!quiet) port.postMessage({ code: ed.getValue() }); });
  // Monaco measures letters once: again when a web font arrives, or the cursor sits beside them
  document.fonts.addEventListener('loadingdone', () => monaco.editor.remeasureFonts());
  port.postMessage({ ready: true });
};

addEventListener('message', e => {
  if (port || e.source !== parent || !e.ports[0] || !e.data || e.data.r1cf !== 'editor') return;
  port = e.ports[0];
  port.onmessage = ({ data: m }) => {
    if (m.look) ed.updateOptions(look(m.look));
    if (m.lang) monaco.editor.setModelLanguage(ed.getModel(), m.lang);
    if (typeof m.code === 'string' && m.code !== ed.getValue()) { quiet = true; ed.setValue(m.code); quiet = false; }
    if (m.focus) ed.focus();
  };
  start(e.data);
});
