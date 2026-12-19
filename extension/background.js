/* The only part of r1e9 that talks to the runner (server/r1e9_runner.py), which runs programs on this computer. It takes
   orders from r1e9's own script on Codeforces and nobody else: a page cannot send messages here. */
const SITE = /^https:\/\/((www|mirror)\.)?codeforces\.com\//;
chrome.runtime.onMessage.addListener((m, from, reply) => {
  if (from.id !== chrome.runtime.id || !SITE.test(from.url || '') || !m || m.r1cf !== 'runner' || !/^\/(compile|test)$/.test(m.path)) return;
  fetch('http://127.0.0.1:8017' + m.path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m.body) })
    .then(r => r.json().catch(() => ({ error: 'Something else on this computer uses the runner\'s port (8017)' })), () => ({ off: true }))
    .then(reply);
  return true;                                                 // the answer comes later
});
