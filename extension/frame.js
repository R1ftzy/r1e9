/* Every Codeforces page stops loading when it finds itself in a frame (window.stop()). Its server does allow frames on
   Codeforces itself (X-Frame-Options: sameorigin), and the LeetCode layout needs them, so that one call does nothing in
   the layout's own frames. Runs in the page's own world, before the page's scripts. */
(() => {
  if (window === window.top || !/^r1-(form|test|subs)$/.test(window.name)) return;
  try { if (window.parent.location.origin !== location.origin) return; } catch { return; }     // framed by another site: not ours
  window.stop = () => {};
})();
