// Builds ../extension/editor/ (Monaco, only the editor and the languages Codeforces has). Run: npm i && npm run build
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
const out = '../extension/editor';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const common = { bundle: true, minify: true, format: 'iife', target: ['chrome111', 'firefox140'], legalComments: 'none', logLevel: 'warning', outdir: out };
await build({ ...common, entryPoints: { editor: 'main.js' }, loader: { '.ttf': 'file' }, assetNames: '[name]' });
await build({ ...common, entryPoints: { 'editor.worker': 'node_modules/monaco-editor/esm/vs/editor/editor.worker.js' } });
writeFileSync(out + '/editor.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Code editor</title>
<link rel="stylesheet" href="editor.css">
<style>html, body, #ed { height: 100%; margin: 0; background: transparent; overflow: hidden; }</style>
</head><body><div id="ed"></div><script src="editor.js"></script></body></html>
`);
copyFileSync('node_modules/monaco-editor/LICENSE', out + '/LICENSE-monaco.txt');
copyFileSync('node_modules/monaco-editor/ThirdPartyNotices.txt', out + '/ThirdPartyNotices.txt');
for (const f of readdirSync(out)) console.log(f, (statSync(`${out}/${f}`).size / 1024).toFixed(0) + ' KB');
