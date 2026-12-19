/* Refraction ("liquid glass") for the menu bar, from r1ytm: an SVG displacement filter in backdrop-filter. The map is
   drawn for the bar's exact size, and near the rim each pixel samples the page further inside, like the edge of a pane.
   Only Chromium draws url() filters there; Firefox would drop the whole filter, so the setting is off in it. */
(() => {
  if (R1CF.skip) return;
  const { S, html } = R1CF;
  const canRefract = !!(navigator.userAgentData && (navigator.userAgentData.brands || []).some(b => /chromium/i.test(b.brand)));
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  };
  let parts = null, bar = null, key = '', drawT = 0;
  const build = () => {
    const root = svgEl('svg', { 'aria-hidden': 'true', width: 0, height: 0 });
    root.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    const f = svgEl('filter', { id: 'r1-refract', x: 0, y: 0, width: 1, height: 1, 'color-interpolation-filters': 'sRGB' }, root);
    const blur = svgEl('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 10, edgeMode: 'duplicate', result: 'blur' }, f);
    const sat = svgEl('feColorMatrix', { in: 'blur', type: 'saturate', values: 1.7, result: 'sat' }, f);
    const map = svgEl('feImage', { x: 0, y: 0, width: 1, height: 1, preserveAspectRatio: 'none', result: 'map' }, f);
    // red, green and blue bend by slightly different amounts: the color split at the rim of real glass
    const disp = [['r', 1, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'], ['g', 1.06, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
      ['b', 1.12, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0']].map(([c, k, m]) => {
      const d = svgEl('feDisplacementMap', { in: 'sat', in2: 'map', scale: 90, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + c }, f);
      svgEl('feColorMatrix', { in: 'd' + c, type: 'matrix', values: m, result: 'c' + c }, f);
      return [d, k];
    });
    svgEl('feComposite', { in: 'cr', in2: 'cg', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0, result: 'rg' }, f);
    svgEl('feComposite', { in: 'rg', in2: 'cb', operator: 'arithmetic', k1: 0, k2: 1, k3: 1, k4: 0 }, f);
    document.body.append(root);
    parts = { blur, sat, map, disp };
  };
  const draw = () => {
    if (!bar || !parts || !S.refract) return;
    const w = bar.offsetWidth, h = bar.offsetHeight;
    if (!w || !h) return;
    const rad = Math.min(parseFloat(getComputedStyle(bar).borderTopLeftRadius) || 0, w / 2, h / 2), k = `${w}x${h}r${rad}s${S.refractStrength}`;
    if (k === key) return;
    key = k;
    const cw = Math.ceil(w / 2), ch = Math.ceil(h / 2);
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const ctx = c.getContext('2d'), img = ctx.createImageData(cw, ch), d = img.data;
    const edge = Math.max(8, Math.min(h * .6, 48)), hw = w / 2, hh = h / 2, reach = S.refractStrength * 1.12 / 2;
    // never sample past the bar's own edge: there is nothing there, and a missing color channel shows as a red / yellow stripe
    const lim = (v, at, half) => Math.max(-1, (1 - half - at) / reach, Math.min(1, (half - 1 - at) / reach, v));
    for (let cy = 0, i = 0; cy < ch; cy++) for (let cx = 0; cx < cw; cx++, i += 4) {
      const px = (cx + .5) * w / cw - hw, py = (cy + .5) * h / ch - hh;
      const qx = Math.abs(px) - (hw - rad), qy = Math.abs(py) - (hh - rad);
      let dist, nx, ny;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; dist = rad - l; nx = Math.sign(px) * qx / l; ny = Math.sign(py) * qy / l; }
      else if (qx > qy) { dist = rad - qx; nx = Math.sign(px); ny = 0; }
      else { dist = rad - qy; nx = 0; ny = Math.sign(py); }
      const t = Math.max(0, 1 - Math.max(0, dist) / edge) ** 1.6;
      d[i] = 128 + lim(-nx * t * .88 - px / hw * .12, px, hw) * 127;
      d[i + 1] = 128 + lim(-ny * t * .88 - py / hh * .22, py, hh) * 127;
      d[i + 2] = 128; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    parts.map.setAttribute('width', w); parts.map.setAttribute('height', h);
    parts.map.setAttribute('href', c.toDataURL());
  };
  const apply = () => {
    const on = !!(S.on && S.refract && canRefract && document.body);
    if (on) {
      if (!parts) build();
      parts.blur.setAttribute('stdDeviation', S.menuBlur / 3);        // a heavy blur would hide the bending
      parts.sat.setAttribute('values', S.sat / 100);
      for (const [n, k] of parts.disp) n.setAttribute('scale', Math.round(S.refractStrength * k));
      draw();
    }
    html.classList.toggle('r1-refract', on);
  };
  R1CF.onLook = apply;
  R1CF.canRefract = canRefract;
  R1CF.setBar = el => {
    bar = el;
    new ResizeObserver(() => { clearTimeout(drawT); drawT = setTimeout(draw, 150); }).observe(el);
    apply();
  };
})();
