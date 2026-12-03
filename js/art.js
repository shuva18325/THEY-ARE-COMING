/* ===== THEY ARE COMING — ART: procedural hi-res battlegrounds, detailed props,
   baked sun shadows, and the living menu diorama ===== */
(function (T) {
  'use strict';
  const FX = T.FX, RES = FX.RES, TAU = Math.PI * 2;
  const R = FX.R, RI = FX.RI, CH = FX.CH, PK = FX.PK, cv = FX.cv, sh = FX.sh, rr = FX.rr, blobPath = FX.blobPath, parseCol = FX.parseCol;

  // ---------------------------------------------------------------- texture helpers
  function blots(g, n, col, x0, y0, w, h, rmin, rmax, amin, amax) {
    const p = parseCol(col), spr = FX.puff(p[0], p[1], p[2]);
    for (let i = 0; i < n; i++) { const r = R(rmin, rmax); g.globalAlpha = R(amin, amax); g.drawImage(spr, x0 + R(0, w) - r, y0 + R(0, h) - r, r * 2, r * 2); }
    g.globalAlpha = 1;
  }
  function grain(g, x0, y0, w, h, a, s) {
    s = s || 1; g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay';
    g.setTransform(s, 0, 0, s, 0, 0); g.fillStyle = g.createPattern(FX.noiseTile(256, 90), 'repeat');
    const k = RES / s; g.fillRect(x0 * k, y0 * k, w * k, h * k); g.restore();
  }
  function crackWalk(g, x, y, len, a, depth) {
    g.moveTo(x, y);
    for (let i = 0; i < len; i++) {
      a += R(-0.55, 0.55); const st = R(2.5, 6.5); x += Math.cos(a) * st; y += Math.sin(a) * st; g.lineTo(x, y);
      if (depth < 2 && CH(0.1)) { crackWalk(g, x, y, (len * 0.45) | 0, a + PK([-1, 1]) * R(0.6, 1.3), depth + 1); g.moveTo(x, y); }
    }
  }
  function cracks(g, n, x0, y0, w, h, alpha, width) {
    if (n <= 0) return;
    g.save(); g.beginPath();
    for (let i = 0; i < n; i++) crackWalk(g, x0 + R(0, w), y0 + R(0, h), RI(5, 20), R(0, TAU), 0);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.shadowColor = 'rgba(255,255,255,0.07)'; g.shadowOffsetX = 1; g.shadowOffsetY = 1; g.shadowBlur = 0;
    g.strokeStyle = 'rgba(0,0,0,' + alpha + ')'; g.lineWidth = width || 0.85; g.stroke(); g.restore();
  }
  function grass(g, n, x0, y0, w, h, cols, len, width) {
    g.save(); g.lineCap = 'round'; g.lineWidth = width || 0.6;
    const per = Math.ceil(n / cols.length);
    for (const col of cols) {
      g.strokeStyle = col; g.beginPath();
      for (let i = 0; i < per; i++) {
        const cx = x0 + R(0, w), cy = y0 + R(0, h), base = R(0, TAU), k = RI(2, 4);
        for (let j = 0; j < k; j++) { const a = base + R(-0.9, 0.9), l = R(len * 0.4, len); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); }
      }
      g.stroke();
    }
    g.restore();
  }
  function pebbles(g, n, x0, y0, w, h, cols) {
    for (let i = 0; i < n; i++) {
      const px = x0 + R(0, w), py = y0 + R(0, h), r = R(0.45, 1.6);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(px + 0.4, py + 0.5, r, 0, TAU); g.fill();
      g.fillStyle = PK(cols); g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill();
    }
  }
  function concrete(g, x0, y0, w, h, base, slab, opt) {
    opt = opt || {};
    g.fillStyle = base; g.fillRect(x0, y0, w, h);
    for (let yy = y0; yy < y0 + h; yy += slab) for (let xx = x0; xx < x0 + w; xx += slab) {
      const sw = Math.min(slab, x0 + w - xx), sh2 = Math.min(slab, y0 + h - yy);
      g.fillStyle = sh(base, R(-0.11, 0.07)); g.fillRect(xx, yy, sw, sh2);
      if (CH(0.1)) { g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(xx, yy, sw, sh2); }
    }
    const A = w * h;
    blots(g, (A / 6000) | 0, '#000000', x0, y0, w, h, 8, 40, 0.04, 0.13);
    blots(g, (A / 9000) | 0, '#ffffff', x0, y0, w, h, 8, 30, 0.02, 0.05);
    grain(g, x0, y0, w, h, 0.45, 1); grain(g, x0, y0, w, h, 0.22, 3);
    g.save(); g.lineWidth = 0.7; g.strokeStyle = 'rgba(0,0,0,0.5)';
    g.shadowColor = 'rgba(255,255,255,0.08)'; g.shadowOffsetX = 1; g.shadowOffsetY = 1;
    g.beginPath();
    for (let xx = x0 + slab; xx < x0 + w; xx += slab) { g.moveTo(xx, y0); g.lineTo(xx, y0 + h); }
    for (let yy = y0 + slab; yy < y0 + h; yy += slab) { g.moveTo(x0, yy); g.lineTo(x0 + w, yy); }
    g.stroke(); g.restore();
    cracks(g, (A / 15000) | 0, x0, y0, w, h, 0.5, 0.7);
    if (opt.weeds) {
      g.save(); g.lineCap = 'round'; g.lineWidth = 0.55; g.strokeStyle = opt.weedCol || '#4a5a2a'; g.beginPath();
      const n = (A / 1400) | 0;
      for (let i = 0; i < n; i++) {
        const onX = CH(0.5);
        const cx = onX ? x0 + RI(1, Math.max(1, (w / slab) | 0)) * slab + R(-0.6, 0.6) : x0 + R(0, w);
        const cy = onX ? y0 + R(0, h) : y0 + RI(1, Math.max(1, (h / slab) | 0)) * slab + R(-0.6, 0.6);
        for (let j = 0; j < 3; j++) { const a = R(0, TAU), l = R(1, 3.2); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); }
      }
      g.stroke(); g.restore();
    }
  }
  function asphalt(g, x0, y0, w, h, base) {
    g.fillStyle = base; g.fillRect(x0, y0, w, h);
    const A = w * h;
    blots(g, (A / 4500) | 0, sh(base, -0.4), x0, y0, w, h, 20, 80, 0.06, 0.16);
    blots(g, (A / 7000) | 0, sh(base, 0.28), x0, y0, w, h, 15, 60, 0.04, 0.09);
    for (let i = 0; i < A / 60000; i++) {
      const pw = R(26, 100), ph = R(18, 60), px = x0 + R(0, Math.max(1, w - pw)), py = y0 + R(0, Math.max(1, h - ph));
      g.fillStyle = sh(base, R(-0.24, -0.08)); g.globalAlpha = 0.85; g.fillRect(px, py, pw, ph);
      g.globalAlpha = 0.4; g.strokeStyle = '#000'; g.lineWidth = 0.7; g.strokeRect(px, py, pw, ph); g.globalAlpha = 1;
    }
    grain(g, x0, y0, w, h, 0.6, 1); grain(g, x0, y0, w, h, 0.25, 2);
    pebbles(g, (A / 800) | 0, x0, y0, w, h, [sh(base, 0.32), sh(base, 0.16), sh(base, -0.25)]);
    cracks(g, (A / 9000) | 0, x0, y0, w, h, 0.55, 0.85);
  }
  function dirt(g, x0, y0, w, h, base) {
    g.fillStyle = base; g.fillRect(x0, y0, w, h);
    const A = w * h;
    blots(g, (A / 3500) | 0, sh(base, -0.35), x0, y0, w, h, 15, 70, 0.08, 0.2);
    blots(g, (A / 5000) | 0, sh(base, 0.22), x0, y0, w, h, 10, 50, 0.05, 0.12);
    grain(g, x0, y0, w, h, 0.5, 1); grain(g, x0, y0, w, h, 0.3, 3);
    pebbles(g, (A / 600) | 0, x0, y0, w, h, [sh(base, 0.35), sh(base, 0.15), '#6a6458', '#4a463e']);
  }
  function lawn(g, x0, y0, w, h, base, cols, density) {
    g.fillStyle = base; g.fillRect(x0, y0, w, h);
    const A = w * h;
    blots(g, (A / 4000) | 0, sh(base, -0.4), x0, y0, w, h, 20, 90, 0.1, 0.25);
    blots(g, (A / 6000) | 0, sh(base, 0.2), x0, y0, w, h, 15, 60, 0.06, 0.14);
    grain(g, x0, y0, w, h, 0.35, 1);
    grass(g, (A / (density || 90)) | 0, x0, y0, w, h, cols, 4.5, 0.55);
  }
  function paint(g, x, y, w, h, col, wear) {
    g.fillStyle = col; g.globalAlpha = R(0.58, 0.85); g.fillRect(x, y, w, h); g.globalAlpha = 1;
    const n = Math.ceil(w * h / 5 * (wear == null ? 0.5 : wear)); g.fillStyle = 'rgba(30,30,28,0.55)';
    for (let i = 0; i < n; i++) g.fillRect(x + R(0, w), y + R(0, h), Math.min(R(0.4, 1.6), w), Math.min(R(0.4, 1.2), h));
  }
  function dashesH(g, x0, x1, y, dash, gap, th, col) { for (let x = x0; x < x1; x += dash + gap) paint(g, x, y - th / 2, Math.min(dash, x1 - x), th, col, 0.35); }
  function dashesV(g, y0, y1, x, dash, gap, th, col) { for (let y = y0; y < y1; y += dash + gap) paint(g, x - th / 2, y, th, Math.min(dash, y1 - y), col, 0.35); }
  // draw art into a temp canvas, erode it like worn paint, then stamp it on the ground
  function stencil(g, x, y, w, h, ang, alpha, draw) {
    const t = cv(w * RES, h * RES); t.x.setTransform(RES, 0, 0, RES, w * RES / 2, h * RES / 2); draw(t.x);
    t.x.setTransform(1, 0, 0, 1, 0, 0); t.x.globalCompositeOperation = 'destination-out';
    t.x.globalAlpha = 0.8; t.x.fillStyle = t.x.createPattern(FX.noiseTile(256, 255), 'repeat'); t.x.fillRect(0, 0, t.c.width, t.c.height);
    t.x.globalAlpha = 1; for (let i = 0; i < w * h / 90; i++) FX.drawPuff(t.x, R(0, t.c.width), R(0, t.c.height), R(4, 16), 'rgba(0,0,0,0.55)');
    g.save(); g.translate(x, y); g.rotate(ang || 0); g.globalAlpha = alpha; g.drawImage(t.c, -w / 2, -h / 2, w, h); g.restore(); g.globalAlpha = 1;
  }
  function paintText(g, text, x, y, size, ang, col, alpha) {
    const w = text.length * size * 0.85 + 10, h = size * 1.5;
    stencil(g, x, y, w, h, ang, alpha || 0.55, t => { t.font = size + 'px "Black Ops One", Impact, "Arial Black", sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = col; t.fillText(text, 0, 0); });
  }
  function biohazard(x, r, col) {
    x.strokeStyle = col; x.fillStyle = col;
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3; x.lineWidth = r * 0.17; x.beginPath(); x.arc(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.48, 0, TAU); x.stroke(); }
    x.lineWidth = r * 0.1; x.beginPath(); x.arc(0, 0, r * 0.6, 0, TAU); x.stroke();
    x.beginPath(); x.arc(0, 0, r * 0.15, 0, TAU); x.fill();
  }
  function hazardStripes(x, w, h) {
    x.save(); x.beginPath(); x.rect(-w / 2, -h / 2, w, h); x.clip();
    x.fillStyle = '#d8b23a'; x.fillRect(-w / 2, -h / 2, w, h); x.fillStyle = '#141414';
    for (let i = -w / 2 - h; i < w / 2 + h; i += 8) { x.beginPath(); x.moveTo(i, -h / 2); x.lineTo(i + 4, -h / 2); x.lineTo(i + 4 + h, h / 2); x.lineTo(i + h, h / 2); x.closePath(); x.fill(); }
    x.restore();
  }
  function manhole(g, x, y) {
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.arc(x + 0.6, y + 0.8, 7.4, 0, TAU); g.fill();
    const grd = g.createRadialGradient(x - 2, y - 2, 1, x, y, 7.5); grd.addColorStop(0, '#4c4c48'); grd.addColorStop(1, '#262624');
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
    g.strokeStyle = '#151513'; g.lineWidth = 0.8; g.stroke();
    g.save(); g.beginPath(); g.arc(x, y, 5.6, 0, TAU); g.clip(); g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 0.5; g.beginPath();
    for (let i = -6; i <= 6; i += 2) { g.moveTo(x + i, y - 6); g.lineTo(x + i, y + 6); g.moveTo(x - 6, y + i); g.lineTo(x + 6, y + i); }
    g.stroke(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 0.6; g.beginPath(); g.arc(x, y, 6.6, Math.PI * 1.05, Math.PI * 1.7); g.stroke();
  }
  function drain(g, x, y, ang) {
    g.save(); g.translate(x, y); g.rotate(ang || 0);
    g.fillStyle = '#121210'; g.fillRect(-7, -3, 14, 6); g.fillStyle = '#3c3c38';
    for (let i = -6; i < 6; i += 2) g.fillRect(i, -2.4, 1, 4.8);
    g.strokeStyle = '#4c4c46'; g.lineWidth = 0.6; g.strokeRect(-7, -3, 14, 6); g.restore();
  }
  function pothole(g, x, y, r) {
    g.fillStyle = 'rgba(255,255,255,0.05)'; blobPath(g, x + 0.6, y + 0.6, r * 1.14, 0.3, 9); g.fill();
    g.fillStyle = 'rgba(8,8,8,0.78)'; blobPath(g, x, y, r, 0.35, 9); g.fill();
    g.fillStyle = 'rgba(64,60,54,0.65)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x + R(-r, r) * 0.6, y + R(-r, r) * 0.6, R(0.4, 1.2), 0, TAU); g.fill(); }
    if (CH(0.45)) { g.fillStyle = 'rgba(36,50,64,0.55)'; blobPath(g, x, y, r * 0.68, 0.3, 8); g.fill(); g.fillStyle = 'rgba(190,210,240,0.13)'; g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.2, r * 0.32, r * 0.12, -0.6, 0, TAU); g.fill(); }
  }
  function oil(g, x, y, r) { FX.drawPuff(g, x, y, r, 'rgba(0,0,0,0.5)'); FX.drawPuff(g, x + R(-2, 2), y + R(-2, 2), r * 0.6, 'rgba(70,40,120,0.12)'); g.globalAlpha = 1; }
  function skid(g, x, y, len, ang) {
    g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = 'rgba(0,0,0,0.26)'; g.lineWidth = 2.4; g.lineCap = 'round';
    const bend = R(-30, 30);
    for (const off of [-5, 5]) { g.beginPath(); g.moveTo(0, off); g.quadraticCurveTo(len / 2, off + bend, len, off + bend * 0.4); g.stroke(); }
    g.restore();
  }
  function puddle(g, x, y, r) {
    g.save(); g.fillStyle = 'rgba(12,18,26,0.58)'; blobPath(g, x, y, r, 0.3, 10); g.fill(); g.clip();
    const grd = g.createLinearGradient(x - r, y - r, x + r, y + r);
    grd.addColorStop(0, 'rgba(165,185,220,0.18)'); grd.addColorStop(0.5, 'rgba(165,185,220,0.02)'); grd.addColorStop(1, 'rgba(165,185,220,0.11)');
    g.fillStyle = grd; g.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
    g.strokeStyle = 'rgba(210,225,245,0.16)'; g.lineWidth = 0.5; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.15, r * 0.45, r * 0.12, -0.3, 0, TAU); g.stroke();
    g.restore();
  }
  function debris(g, n, x0, y0, w, h, kinds) {
    for (let i = 0; i < n; i++) {
      const k = PK(kinds);
      g.save(); g.translate(x0 + R(0, w), y0 + R(0, h)); g.rotate(R(0, TAU));
      if (k === 'paper') { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-1.6, -2, 3.6, 4.4); g.fillStyle = PK(['#cfcab8', '#b8b39e', '#e0dccc', '#a8a28a']); g.fillRect(-2, -2.4, 3.6, 4.4); g.fillStyle = 'rgba(60,60,60,0.35)'; g.fillRect(-1.4, -1.6, 2.4, 0.4); g.fillRect(-1.4, -0.6, 2, 0.4); g.fillRect(-1.4, 0.4, 2.2, 0.4); }
      else if (k === 'can') { g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-1.2, -0.6, 3.4, 2.2); g.fillStyle = PK(['#b33', '#3a6ab0', '#ccc', '#2a8a3a', '#d8a020']); g.fillRect(-1.5, -1, 3.2, 2); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(-1.5, -1, 3.2, 0.5); }
      else if (k === 'brick') { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-2.2, -0.8, 5, 2.4); g.fillStyle = PK(['#7a3a26', '#8a4a30', '#6a3020']); g.fillRect(-2.6, -1.2, 5, 2.2); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(-2.6, -1.2, 5, 0.5); }
      else if (k === 'bone') { g.strokeStyle = '#d8d0bc'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-2.5, 0); g.lineTo(2.5, 0); g.stroke(); g.fillStyle = '#e4dcc8'; for (const o of [-2.6, 2.6]) { g.beginPath(); g.arc(o, -0.6, 0.7, 0, TAU); g.arc(o, 0.6, 0.7, 0, TAU); g.fill(); } }
      else if (k === 'skull') { g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(0.5, 0.6, 2.4, 0, TAU); g.fill(); g.fillStyle = '#ddd4bc'; g.beginPath(); g.arc(0, 0, 2.3, 0, TAU); g.fill(); g.fillRect(-1.2, 1.4, 2.4, 1.3); g.fillStyle = '#1a1612'; g.beginPath(); g.arc(-0.8, -0.1, 0.65, 0, TAU); g.arc(0.8, -0.1, 0.65, 0, TAU); g.fill(); }
      else if (k === 'glass') { g.fillStyle = 'rgba(190,215,235,0.5)'; for (let j = 0; j < 3; j++) { g.beginPath(); const ox = R(-2, 2), oy = R(-2, 2); g.moveTo(ox, oy); g.lineTo(ox + R(0.5, 1.6), oy + R(-0.5, 0.5)); g.lineTo(ox + R(-0.5, 0.5), oy + R(0.5, 1.6)); g.fill(); } }
      else if (k === 'casing') { g.fillStyle = '#c09a3a'; g.fillRect(-0.9, -0.4, 1.8, 0.8); g.fillStyle = '#ffe7a0'; g.fillRect(-0.9, -0.4, 1.8, 0.25); }
      else if (k === 'cloth') { g.fillStyle = PK(['#3a3a4a', '#4a2a2a', '#2a3a2a', '#5a4a3a']); blobPath(g, 0, 0, 2.6, 0.45, 6); g.fill(); }
      else if (k === 'tire') { g.strokeStyle = '#111'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 2.6, 0, TAU); g.stroke(); }
      else if (k === 'leaf') { g.fillStyle = PK(['#8a5a22', '#a0702a', '#6a4a1a', '#b5832e', '#7a3a1a']); g.beginPath(); g.ellipse(0, 0, 2, 0.9, 0, 0, TAU); g.fill(); }
      else if (k === 'rock') { g.fillStyle = 'rgba(0,0,0,0.4)'; blobPath(g, 0.6, 0.7, 2.4, 0.3, 6); g.fill(); g.fillStyle = PK(['#6a6658', '#5a584e', '#7a7464']); blobPath(g, 0, 0, 2.3, 0.3, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,0.15)'; g.beginPath(); g.arc(-0.6, -0.7, 0.9, 0, TAU); g.fill(); }
      else if (k === 'ember') { g.globalCompositeOperation = 'lighter'; FX.drawLight(g, 0, 0, 4, 'rgb(255,110,30)', 0.35); g.globalAlpha = 1; g.fillStyle = '#ff9a3a'; g.fillRect(-0.4, -0.4, 0.8, 0.8); }
      g.restore();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function oldBlood(g, n, x0, y0, w, h) { for (let i = 0; i < n; i++) FX.splat(g, x0 + R(0, w), y0 + R(0, h), R(2, 7), CH(0.5) ? R(0, TAU) : null, 'rgba(62,14,10,0.42)'); }
  function sidewalk(g, x0, y0, w, h, edge) {
    concrete(g, x0, y0, w, h, '#5c5c55', 22);
    g.fillStyle = '#85857c';
    if (edge === 's') g.fillRect(x0, y0 + h - 2.6, w, 2.6); else if (edge === 'n') g.fillRect(x0, y0, w, 2.6);
    else if (edge === 'e') g.fillRect(x0 + w - 2.6, y0, 2.6, h); else g.fillRect(x0, y0, 2.6, h);
  }
  function curbShadow(g, x, y, w, h) { g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(x, y, w, h); }

  // ---------------------------------------------------------------- battleground layouts
  function city(g, W, H, burnt) {
    const cy = H * 0.5, cx = W * 0.5, RH = Math.min(150, H * 0.28), RV = Math.min(130, W * 0.22), SW = 30;
    const road = burnt ? '#201e1c' : '#26282a';
    concrete(g, 0, 0, W, H, burnt ? '#34312d' : '#3e3f3a', 52, { weeds: !burnt });
    blots(g, (W * H / 40000) | 0, burnt ? '#141210' : '#3a3428', 0, 0, W, H, 40, 120, 0.15, 0.35);
    sidewalk(g, 0, cy - RH - SW, W, SW, 's'); sidewalk(g, 0, cy + RH, W, SW, 'n');
    sidewalk(g, cx - RV - SW, 0, SW, H, 'e'); sidewalk(g, cx + RV, 0, SW, H, 'w');
    asphalt(g, 0, cy - RH, W, RH * 2, road); asphalt(g, cx - RV, 0, RV * 2, H, road);
    // curb shadows (outside the junction)
    for (const [a, b] of [[0, cx - RV], [cx + RV, W]]) { curbShadow(g, a, cy - RH, b - a, 2); curbShadow(g, a, cy + RH - 2, b - a, 2); }
    for (const [a, b] of [[0, cy - RH], [cy + RH, H]]) { curbShadow(g, cx - RV, a, 2, b - a); curbShadow(g, cx + RV - 2, a, 2, b - a); }
    const Y = '#d8b23a', Wt = '#dcdacf';
    for (const [a, b] of [[0, cx - RV - 26], [cx + RV + 26, W]]) {
      if (b - a < 4) continue;
      paint(g, a, cy - 3.2, b - a, 1.6, Y, 0.4); paint(g, a, cy + 1.6, b - a, 1.6, Y, 0.4);
      dashesH(g, a, b, cy - RH / 2, 18, 16, 1.6, Wt); dashesH(g, a, b, cy + RH / 2, 18, 16, 1.6, Wt);
      paint(g, a, cy - RH + 6, b - a, 1.2, Wt, 0.6); paint(g, a, cy + RH - 7.2, b - a, 1.2, Wt, 0.6);
    }
    for (const [a, b] of [[0, cy - RH - 26], [cy + RH + 26, H]]) {
      if (b - a < 4) continue;
      paint(g, cx - 3.2, a, 1.6, b - a, Y, 0.4); paint(g, cx + 1.6, a, 1.6, b - a, Y, 0.4);
      dashesV(g, a, b, cx - RV / 2, 18, 16, 1.6, Wt); dashesV(g, a, b, cx + RV / 2, 18, 16, 1.6, Wt);
    }
    // crosswalks + stop lines on all four approaches
    for (const sx of [cx - RV - 22, cx + RV + 6]) for (let i = 0; i < Math.floor(RH * 2 / 10); i++) paint(g, sx, cy - RH + 4 + i * 10, 16, 5.5, Wt, 0.55);
    for (const sy of [cy - RH - 22, cy + RH + 6]) for (let i = 0; i < Math.floor(RV * 2 / 10); i++) paint(g, cx - RV + 4 + i * 10, sy, 5.5, 16, Wt, 0.55);
    paint(g, cx - RV - 28, cy - RH + 2, 3, RH - 4, Wt, 0.5); paint(g, cx + RV + 25, cy + 2, 3, RH - 4, Wt, 0.5);
    paint(g, cx + 2, cy - RH - 28, RV - 4, 3, Wt, 0.5); paint(g, cx - RV + 2, cy + RH + 25, RV - 4, 3, Wt, 0.5);
    const roadPt = () => CH(0.5) ? [R(10, W - 10), cy + R(-RH + 8, RH - 8)] : [cx + R(-RV + 8, RV - 8), R(10, H - 10)];
    for (let i = 0; i < 6; i++) { const p = roadPt(); manhole(g, p[0], p[1]); }
    for (let x = 60; x < W; x += 140) { if (Math.abs(x - cx) > RV + 20) { drain(g, x, cy - RH + 4, 0); drain(g, x + 50, cy + RH - 4, 0); } }
    for (let i = 0; i < 12; i++) { const p = roadPt(); pothole(g, p[0], p[1], R(4, 11)); }
    for (let i = 0; i < 26; i++) { const p = roadPt(); oil(g, p[0], p[1], R(5, 16)); }
    for (let i = 0; i < 7; i++) { const p = roadPt(); skid(g, p[0], p[1], R(40, 110), R(0, TAU)); }
    for (let i = 0; i < (burnt ? 2 : 6); i++) { const p = roadPt(); puddle(g, p[0], p[1], R(8, 20)); }
    debris(g, (W * H / 6000) | 0, 0, 0, W, H, burnt ? ['brick', 'brick', 'rock', 'cloth', 'glass', 'tire', 'ember', 'ember', 'paper', 'bone'] : ['paper', 'paper', 'can', 'brick', 'glass', 'cloth', 'rock', 'casing', 'bone', 'tire']);
    oldBlood(g, (W * H / 70000) | 0, 0, 0, W, H);
    if (burnt) {
      for (let i = 0; i < 22; i++) FX.scorch(g, R(0, W), R(0, H), R(14, 46));
      blots(g, (W * H / 12000) | 0, '#0a0806', 0, 0, W, H, 20, 70, 0.1, 0.3);
      grain(g, 0, 0, W, H, 0.25, 2);
    }
  }
  function suburb(g, W, H) {
    const cy = H * 0.55, RH = Math.min(95, H * 0.2), SW = 24;
    lawn(g, 0, 0, W, H, '#3a3a24', ['#5a5a2e', '#6a6434', '#4a4a26', '#7a6a3a'], 110);
    blots(g, (W * H / 25000) | 0, '#4a3a26', 0, 0, W, H, 30, 90, 0.2, 0.45);
    for (let x = R(40, 120); x < W - 40; x += R(170, 260)) {
      const top = CH(0.5);
      concrete(g, x, top ? 0 : cy + RH + SW, 38, top ? cy - RH - SW : H - (cy + RH + SW), '#5a5a52', 30);
    }
    sidewalk(g, 0, cy - RH - SW, W, SW, 's'); sidewalk(g, 0, cy + RH, W, SW, 'n');
    asphalt(g, 0, cy - RH, W, RH * 2, '#2b2c2c');
    curbShadow(g, 0, cy - RH, W, 2); curbShadow(g, 0, cy + RH - 2, W, 2);
    dashesH(g, 0, W, cy, 22, 18, 1.8, '#d8b23a');
    for (let i = 0; i < 5; i++) pothole(g, R(10, W - 10), cy + R(-RH + 8, RH - 8), R(4, 9));
    for (let i = 0; i < 10; i++) oil(g, R(10, W - 10), cy + R(-RH + 8, RH - 8), R(5, 12));
    for (let i = 0; i < 4; i++) puddle(g, R(0, W), R(0, H), R(8, 18));
    debris(g, (W * H / 3500) | 0, 0, 0, W, H, ['leaf', 'leaf', 'leaf', 'leaf', 'paper', 'can', 'cloth', 'bone', 'rock']);
    oldBlood(g, (W * H / 80000) | 0, 0, 0, W, H);
  }
  function highway(g, W, H) {
    const top = H * 0.2, bot = H * 0.8, mid = H * 0.5;
    dirt(g, 0, 0, W, H, '#3a3428');
    grass(g, (W * H / 160) | 0, 0, 0, W, top - 18, ['#5a5a2e', '#4a4a26', '#6a6434'], 4, 0.55);
    grass(g, (W * H / 160) | 0, 0, bot + 18, W, H - bot - 18, ['#5a5a2e', '#4a4a26', '#6a6434'], 4, 0.55);
    dirt(g, 0, top - 18, W, 18, '#4a463c'); dirt(g, 0, bot, W, 18, '#4a463c');
    asphalt(g, 0, top, W, bot - top, '#26282b');
    // median barrier strip
    g.fillStyle = '#1a1a18'; g.fillRect(0, mid - 9, W, 18);
    const mg = g.createLinearGradient(0, mid - 8, 0, mid + 8); mg.addColorStop(0, '#6a6a62'); mg.addColorStop(0.5, '#a8a89e'); mg.addColorStop(1, '#5a5a52');
    g.fillStyle = mg; g.fillRect(0, mid - 8, W, 16); g.fillStyle = 'rgba(0,0,0,0.4)'; for (let x = 0; x < W; x += 30) g.fillRect(x, mid - 8, 0.8, 16);
    curbShadow(g, 0, mid + 8, W, 3);
    const Wt = '#dcdacf', Y = '#d8b23a', lane1 = (mid - 9 - top) / 3, lane2 = (bot - mid - 9) / 3;
    paint(g, 0, top + 4, W, 1.6, Wt, 0.4); paint(g, 0, bot - 5.6, W, 1.6, Wt, 0.4);
    paint(g, 0, mid - 14, W, 1.6, Y, 0.4); paint(g, 0, mid + 12.4, W, 1.6, Y, 0.4);
    for (let i = 1; i < 3; i++) { dashesH(g, 0, W, top + lane1 * i, 24, 22, 1.6, Wt); dashesH(g, 0, W, mid + 9 + lane2 * i, 24, 22, 1.6, Wt); }
    for (let i = 0; i < 14; i++) skid(g, R(0, W), R(top + 10, bot - 10), R(60, 160), R(-0.4, 0.4) + (CH(0.5) ? Math.PI : 0));
    for (let i = 0; i < 10; i++) pothole(g, R(0, W), R(top + 8, bot - 8), R(4, 10));
    for (let i = 0; i < 24; i++) oil(g, R(0, W), R(top + 8, bot - 8), R(5, 14));
    debris(g, (W * H / 5000) | 0, 0, 0, W, H, ['glass', 'glass', 'tire', 'can', 'paper', 'cloth', 'rock', 'bone', 'casing']);
    oldBlood(g, (W * H / 70000) | 0, 0, top, W, bot - top);
  }
  function field(g, W, H) {
    lawn(g, 0, 0, W, H, '#2d3622', ['#4a5a2a', '#3e4e24', '#5a6a32', '#36421e', '#6a7a3a'], 60);
    const pathAt = x => H * 0.5 + Math.sin(x * 0.004) * H * 0.18 + Math.sin(x * 0.011) * 36;
    const dp = FX.puff(78, 64, 44);
    for (let x = -40; x < W + 40; x += 6) { const y = pathAt(x); g.globalAlpha = 0.5; g.drawImage(dp, x - 34, y - 34, 68, 68); }
    g.globalAlpha = 1;
    g.save(); g.strokeStyle = 'rgba(30,22,14,0.45)'; g.lineWidth = 2.6; g.lineCap = 'round';
    for (const off of [-9, 9]) { g.beginPath(); for (let x = -10; x <= W + 10; x += 8) { const y = pathAt(x) + off; x === -10 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    g.restore();
    const vx = W * R(0.3, 0.7);
    for (let y = -40; y < H + 40; y += 6) { const x = vx + Math.sin(y * 0.01) * 50; g.globalAlpha = 0.42; g.drawImage(dp, x - 26, y - 26, 52, 52); }
    g.globalAlpha = 1;
    debris(g, 60, 0, 0, W, H, ['rock']);
    g.fillStyle = '#e8e4d0'; for (let i = 0; i < 300; i++) { g.fillStyle = PK(['#e8e4d0', '#e8c84a', '#a878c8', '#d86a6a']); g.fillRect(R(0, W), R(0, H), 0.9, 0.9); }
    for (let i = 0; i < 8; i++) { const x = R(0, W); puddle(g, x, pathAt(x) + R(-10, 10), R(8, 16)); }
    debris(g, (W * H / 9000) | 0, 0, 0, W, H, ['bone', 'cloth', 'skull', 'can', 'paper']);
    oldBlood(g, (W * H / 90000) | 0, 0, 0, W, H);
  }
  function checkpoint(g, W, H) {
    dirt(g, 0, 0, W, H, '#3c3628');
    const px0 = W * 0.12, px1 = W * 0.88, py0 = H * 0.16, py1 = H * 0.84, rx = W * 0.5, RW = 110;
    concrete(g, px0, py0, px1 - px0, py1 - py0, '#4a4b45', 48);
    asphalt(g, rx - RW, 0, RW * 2, H, '#28292b');
    curbShadow(g, rx - RW, 0, 2, H); curbShadow(g, rx + RW - 2, 0, 2, H);
    dashesV(g, 0, H, rx, 22, 18, 1.8, '#d8b23a');
    paint(g, rx - RW + 6, H * 0.36, RW - 10, 4, '#dcdacf', 0.5); paint(g, rx + 4, H * 0.62, RW - 10, 4, '#dcdacf', 0.5);
    paintText(g, 'CHECKPOINT', rx, H * 0.44, 22, Math.PI / 2, '#dcdacf', 0.5);
    paintText(g, 'HALT', rx, H * 0.27, 26, Math.PI / 2, '#d8b23a', 0.55);
    for (const [x, y, w, h] of [[px0, py0, px1 - px0, 7], [px0, py1 - 7, px1 - px0, 7], [px0, py0, 7, py1 - py0], [px1 - 7, py0, 7, py1 - py0]])
      stencil(g, x + w / 2, y + h / 2, w, h, 0, 0.6, t => hazardStripes(t, w, h));
    for (let i = 0; i < 10; i++) skid(g, R(0, W), R(0, H), R(50, 120), R(0, TAU));
    for (let i = 0; i < 14; i++) oil(g, R(px0, px1), R(py0, py1), R(5, 14));
    debris(g, (W * H / 5500) | 0, 0, 0, W, H, ['casing', 'casing', 'casing', 'paper', 'can', 'cloth', 'brick', 'rock', 'bone']);
    oldBlood(g, (W * H / 60000) | 0, 0, 0, W, H);
  }
  function quarantine(g, W, H) {
    concrete(g, 0, 0, W, H, '#30372f', 64, { weeds: true, weedCol: '#3a4a2a' });
    for (let i = 0; i < 6; i++) {
      const w = R(120, 260), h = R(80, 180), x = R(20, W - w - 20), y = R(20, H - h - 20);
      stencil(g, x + w / 2, y + h / 2, w + 6, h + 6, 0, 0.55, t => { t.strokeStyle = '#d8b23a'; t.lineWidth = 3; t.strokeRect(-w / 2, -h / 2, w, h); });
    }
    for (let i = 0; i < 4; i++) stencil(g, R(80, W - 80), R(80, H - 80), 70, 70, R(-0.4, 0.4), 0.45, t => biohazard(t, 28, '#d8b23a'));
    paintText(g, 'QUARANTINE', W * R(0.25, 0.4), H * R(0.2, 0.35), 28, R(-0.1, 0.1), '#d8b23a', 0.5);
    paintText(g, 'NO ENTRY', W * R(0.6, 0.75), H * R(0.65, 0.8), 24, R(-0.1, 0.1), '#c83a2a', 0.5);
    for (let i = 0; i < 3; i++) { const w = R(160, 320); stencil(g, R(w / 2, W - w / 2), R(40, H - 40), w, 10, CH(0.5) ? 0 : Math.PI / 2, 0.5, t => hazardStripes(t, w, 10)); }
    for (let i = 0; i < 12; i++) drain(g, R(0, W), R(0, H), CH(0.5) ? 0 : Math.PI / 2);
    for (let i = 0; i < 20; i++) puddle(g, R(0, W), R(0, H), R(8, 24));
    debris(g, (W * H / 5000) | 0, 0, 0, W, H, ['paper', 'cloth', 'glass', 'casing', 'bone', 'skull', 'can']);
    oldBlood(g, (W * H / 50000) | 0, 0, 0, W, H);
  }
  function perimeter(g, W, H) {
    const B = 8, F = 46;
    const edge = (x0, y0, x1, y1, rx, ry, rw, rh) => { const grd = g.createLinearGradient(x0, y0, x1, y1); grd.addColorStop(0, 'rgba(0,0,0,0.62)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grd; g.fillRect(rx, ry, rw, rh); };
    edge(0, B, 0, B + F, 0, B, W, F); edge(0, H - B, 0, H - B - F, 0, H - B - F, W, F);
    edge(B, 0, B + F, 0, B, 0, F, H); edge(W - B, 0, W - B - F, 0, W - B - F, 0, F, H);
    const wg = '#4e4f49';
    g.fillStyle = wg; g.fillRect(0, 0, W, B); g.fillRect(0, H - B, W, B); g.fillRect(0, 0, B, H); g.fillRect(W - B, 0, B, H);
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(B, B - 1, W - 2 * B, 1); g.fillRect(B - 1, B, 1, H - 2 * B);
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(B, H - B, W - 2 * B, 1); g.fillRect(W - B, B, 1, H - 2 * B);
    for (let x = 0; x < W; x += 40) { g.fillRect(x, 0, 0.8, B); g.fillRect(x, H - B, 0.8, B); }
    for (let y = 0; y < H; y += 40) { g.fillRect(0, y, B, 0.8); g.fillRect(W - B, y, B, 0.8); }
    grain(g, 0, 0, W, B, 0.5, 1); grain(g, 0, H - B, W, B, 0.5, 1); grain(g, 0, 0, B, H, 0.5, 1); grain(g, W - B, 0, B, H, 0.5, 1);
  }
  function hull(pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop(); return lo.concat(up);
  }
  const HGT = { bus: 16, car: 11, barrier: 6, sandbag: 6, fence: 9, rubble: 3, fire: 7, tent: 13, barricade: 6 };
  function propShadows(g, props, sun, alpha) {
    g.save(); if (FX.canFilter) g.filter = 'blur(2.5px)';
    g.fillStyle = 'rgba(0,0,0,' + alpha + ')';
    for (const pr of props) {
      const L = HGT[pr.kind] || 5;
      if (pr.kind === 'fire') { g.beginPath(); g.ellipse(pr.x + sun[0] * L * 0.6, pr.y + sun[1] * L * 0.6, 7 + L * 0.3, 7, Math.atan2(sun[1], sun[0]), 0, TAU); g.fill(); continue; }
      const c = Math.cos(pr.rot || 0), s = Math.sin(pr.rot || 0), hw = pr.w / 2, hh = pr.h / 2, pts = [];
      for (const q of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) { const x = pr.x + q[0] * c - q[1] * s, y = pr.y + q[0] * s + q[1] * c; pts.push([x, y], [x + sun[0] * L, y + sun[1] * L]); }
      const hl = hull(pts); g.beginPath(); hl.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
    }
    g.restore();
    for (const pr of props) FX.drawPuff(g, pr.x, pr.y, Math.max(pr.w, pr.h) * 0.72, 'rgba(0,0,0,0.32)');
    g.globalAlpha = 1;
  }

  // bake the full arena floor at 2x. Returns {c, x} with x scaled to world units (decals stamp into it).
  FX.bakeGround = function (env, W, H, props, light) {
    const { c, x } = cv(W * RES, H * RES);
    x.setTransform(RES, 0, 0, RES, 0, 0); x.imageSmoothingEnabled = true;
    const mat = env.mat || 'city';
    try {
      if (mat === 'suburb') suburb(x, W, H);
      else if (mat === 'highway') highway(x, W, H);
      else if (mat === 'field') field(x, W, H);
      else if (mat === 'burnt') city(x, W, H, true);
      else if (mat === 'checkpoint') checkpoint(x, W, H);
      else if (mat === 'quarantine') quarantine(x, W, H);
      else city(x, W, H, false);
      if (props && props.length) propShadows(x, props, (light && light.sun) || [0.5, 0.6], (light && light.shadowA) || 0.4);
      if (W > 700) perimeter(x, W, H);
    } catch (e) { console.warn('ground bake', e); }
    x.setTransform(RES, 0, 0, RES, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
    x.shadowColor = 'rgba(0,0,0,0)'; x.shadowOffsetX = 0; x.shadowOffsetY = 0;
    return { c, x };
  };

  // ---------------------------------------------------------------- PROPS (pre-rendered, 2x)
  function grime(x, w, h, n, col) {
    x.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < n; i++) FX.drawPuff(x, R(-w / 2, w / 2), R(-h / 2, h / 2), R(2.5, 8), col || 'rgba(40,30,20,0.28)');
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  }
  const ART = {
    bus(x, pr) { // Crazy Dave's survivor bus (front = +x)
      const w = pr.w, h = pr.h, hw = w / 2, hh = h / 2, Y = '#d9a521';
      x.fillStyle = '#0b0b0b';
      for (const tx of [-hw * 0.62, -hw * 0.4, hw * 0.58]) { rr(x, tx - 4, -hh - 1.3, 8, 3.2, 1.2); rr(x, tx - 4, hh - 1.9, 8, 3.2, 1.2); }
      x.fillStyle = '#070707'; rr(x, -hw - 0.8, -hh - 0.8, w + 1.6, h + 1.6, 4.6);
      let g = x.createLinearGradient(0, -hh, 0, hh); g.addColorStop(0, sh(Y, 0.3)); g.addColorStop(0.5, Y); g.addColorStop(1, sh(Y, -0.45));
      x.fillStyle = g; rr(x, -hw, -hh, w, h, 4.2);
      // hood + grille
      x.fillStyle = sh(Y, -0.14); rr(x, hw - 9.5, -hh + 1.4, 9.0, h - 2.8, 2.6);
      x.fillStyle = 'rgba(255,255,255,0.12)'; rr(x, hw - 8.6, -hh + 2.6, 6.4, 2.2, 1);
      x.fillStyle = '#1a1a1a'; for (let i = -3; i <= 3; i++) x.fillRect(hw - 1.6, i * 1.4 - 0.3, 1.2, 0.6);
      // windshield
      const gl = x.createLinearGradient(0, -hh, 0, hh); gl.addColorStop(0, '#2e4458'); gl.addColorStop(0.5, '#1a2836'); gl.addColorStop(1, '#0e161e');
      x.fillStyle = gl; x.beginPath(); x.moveTo(hw - 9.8, -hh + 1.6); x.lineTo(hw - 12.8, -hh + 2.6); x.lineTo(hw - 12.8, hh - 2.6); x.lineTo(hw - 9.8, hh - 1.6); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(220,235,255,0.4)'; x.lineWidth = 0.5; x.beginPath(); x.moveTo(hw - 10.4, -hh + 3); x.lineTo(hw - 12, -hh + 6.5); x.stroke();
      x.strokeStyle = '#141414'; x.lineWidth = 0.5; x.beginPath(); x.moveTo(hw - 11.3, -hh + 2.2); x.lineTo(hw - 11.3, hh - 2.2); x.stroke();
      // side windows (some boarded, some plated) + black body stripes
      for (let px = -hw + 3.5, i = 0; px < hw - 15; px += 5.4, i++) for (const sd of [-1, 1]) {
        const wy = sd < 0 ? -hh + 0.5 : hh - 2.2, kind = (i * 3 + (sd + 1)) % 7;
        if (kind === 2) { x.fillStyle = '#7a5a36'; x.fillRect(px, wy, 4.2, 1.7); x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(px, wy + 0.8, 4.2, 0.2); }
        else if (kind === 5) { x.fillStyle = '#6a6e74'; x.fillRect(px - 0.2, wy - 0.1, 4.6, 1.9); x.fillStyle = '#2a2a2a'; x.fillRect(px + 0.4, wy + 0.7, 0.4, 0.4); x.fillRect(px + 3.4, wy + 0.7, 0.4, 0.4); }
        else { x.fillStyle = gl; x.fillRect(px, wy, 4.2, 1.7); x.fillStyle = 'rgba(200,220,240,0.25)'; x.fillRect(px + 0.3, wy + 0.2, 1.4, 0.4); }
      }
      x.fillStyle = '#121212'; x.fillRect(-hw + 2, -hh + 2.5, w - 14, 0.5); x.fillRect(-hw + 2, hh - 3.0, w - 14, 0.5);
      // roof panel with ribs
      g = x.createLinearGradient(0, -hh + 3, 0, hh - 3); g.addColorStop(0, sh(Y, 0.22)); g.addColorStop(1, sh(Y, -0.2));
      x.fillStyle = g; rr(x, -hw + 2.2, -hh + 3.4, w - 15.5, h - 6.8, 2);
      x.strokeStyle = 'rgba(0,0,0,0.22)'; x.lineWidth = 0.35; x.beginPath(); for (let px = -hw + 6; px < hw - 14; px += 5.4) { x.moveTo(px, -hh + 3.6); x.lineTo(px, hh - 3.6); } x.stroke();
      // painted roof sign
      x.save(); x.font = 'bold 6px "Black Ops One", Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = 'rgba(150,24,18,0.85)'; x.fillText("DAVE'S", -4, 0.4); x.restore();
      // roof hatch + rack with supplies
      x.fillStyle = sh(Y, -0.35); rr(x, 6, -3.2, 6, 6.4, 0.8); x.fillStyle = 'rgba(255,255,255,0.15)'; x.fillRect(6.4, -2.8, 5.2, 0.8);
      x.strokeStyle = '#3a3a3a'; x.lineWidth = 0.6; x.strokeRect(-hw + 4, -hh + 4.6, 16, h - 9.2);
      x.fillStyle = '#7a5a36'; rr(x, -hw + 5, -hh + 5.2, 6, 5, 0.5); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(-hw + 5, -hh + 7.4, 6, 0.4);
      x.fillStyle = '#111'; x.beginPath(); x.arc(-hw + 15, -hh + 7.8, 2.6, 0, Math.PI * 2); x.fill(); x.fillStyle = '#3a3a3a'; x.beginPath(); x.arc(-hw + 15, -hh + 7.8, 1.1, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#b02a1e'; rr(x, -hw + 5.4, hh - 9.6, 3, 4.4, 0.5); rr(x, -hw + 9, hh - 9.6, 3, 4.4, 0.5);
      x.fillStyle = '#7a7a6a'; rr(x, -hw + 13, hh - 10, 6.4, 4.8, 1); x.fillStyle = 'rgba(160,40,40,0.5)'; for (let i = 0; i < 4; i++) x.fillRect(-hw + 13.6 + i * 1.5, hh - 10, 0.5, 4.8);
      // welded armor plates
      x.fillStyle = '#5c6066'; for (const px of [hw - 20, -hw + 22]) { x.fillRect(px, -hh - 0.4, 6, 1.4); x.fillRect(px, hh - 1, 6, 1.4); }
      // spiked bull-bar
      x.fillStyle = '#3c4046'; rr(x, hw + 0.2, -hh + 1, 2.2, h - 2, 0.8);
      x.fillStyle = '#9aa0a8'; for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(hw + 2.2, i * 2.6 - 0.8); x.lineTo(hw + 5, i * 2.6); x.lineTo(hw + 2.2, i * 2.6 + 0.8); x.closePath(); x.fill(); }
      // lights
      x.fillStyle = '#fff4c8'; rr(x, hw - 1.4, -hh + 1.2, 1.4, 3, 0.5); rr(x, hw - 1.4, hh - 4.2, 1.4, 3, 0.5);
      x.fillStyle = '#d02018'; rr(x, -hw + 0.2, -hh + 1.2, 1.2, 2.6, 0.5); rr(x, -hw + 0.2, hh - 3.8, 1.2, 2.6, 0.5);
      x.fillStyle = '#ffa020'; for (const px of [-hw + 3, hw - 14]) { x.fillRect(px, -hh + 0.2, 1, 0.7); x.fillRect(px, hh - 0.9, 1, 0.7); }
      // grime, rust, blood on the ram
      grime(x, w, h, 14, 'rgba(60,40,20,0.28)'); grime(x, w, h, 6, 'rgba(140,60,20,0.3)');
      x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 5; i++) FX.drawPuff(x, hw + R(0, 4), R(-hh, hh), R(1.5, 3.5), 'rgba(110,10,10,0.6)'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    },
    car(x, pr) {
      const w = pr.w, h = pr.h, hw = w / 2, hh = h / 2, burnt = !!pr.burnt;
      const col = pr._c || (pr._c = burnt ? PK(['#2a2420', '#3a2a22', '#262220']) : PK(['#7a2a26', '#2a4a6a', '#4a4a3e', '#5c5e60', '#cfcbbf', '#3a5a3a', '#8a6a2a', '#1e2a3a']));
      x.fillStyle = '#0b0b0b';
      for (const [tx, ty] of [[-hw * 0.62, -hh - 0.9], [hw * 0.55, -hh - 0.9], [-hw * 0.62, hh - 2.1], [hw * 0.55, hh - 2.1]]) rr(x, tx - 3.6, ty, 7.2, 3, 1);
      x.fillStyle = '#070707'; rr(x, -hw - 0.7, -hh - 0.7, w + 1.4, h + 1.4, 4.4);
      let g = x.createLinearGradient(0, -hh, 0, hh); g.addColorStop(0, sh(col, 0.3)); g.addColorStop(0.45, col); g.addColorStop(1, sh(col, -0.45));
      x.fillStyle = g; rr(x, -hw, -hh, w, h, 4);
      x.fillStyle = 'rgba(255,255,255,0.08)'; rr(x, hw * 0.38, -hh + 2, hw * 0.52, h - 4, 2.5);
      x.strokeStyle = 'rgba(0,0,0,0.38)'; x.lineWidth = 0.45; x.beginPath();
      x.moveTo(hw * 0.36, -hh + 1.5); x.lineTo(hw * 0.36, hh - 1.5); x.moveTo(-hw * 0.7, -hh + 1.5); x.lineTo(-hw * 0.7, hh - 1.5);
      x.moveTo(-hw * 0.05, -hh + 0.3); x.lineTo(-hw * 0.05, -hh + 2); x.moveTo(-hw * 0.05, hh - 0.3); x.lineTo(-hw * 0.05, hh - 2); x.stroke();
      const gl = x.createLinearGradient(-hw, -hh, hw, hh);
      gl.addColorStop(0, burnt ? '#0e0c0a' : '#1c2836'); gl.addColorStop(0.5, burnt ? '#16120f' : '#2e4056'); gl.addColorStop(1, burnt ? '#0a0908' : '#121a24');
      x.fillStyle = gl;
      x.beginPath(); x.moveTo(hw * 0.34, -hh + 2.2); x.lineTo(hw * 0.12, -hh + 2.8); x.lineTo(hw * 0.12, hh - 2.8); x.lineTo(hw * 0.34, hh - 2.2); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(-hw * 0.68, -hh + 2.4); x.lineTo(-hw * 0.5, -hh + 2.9); x.lineTo(-hw * 0.5, hh - 2.9); x.lineTo(-hw * 0.68, hh - 2.4); x.closePath(); x.fill();
      g = x.createLinearGradient(0, -hh + 3, 0, hh - 3); g.addColorStop(0, sh(col, 0.2)); g.addColorStop(1, sh(col, -0.28));
      x.fillStyle = g; rr(x, -hw * 0.5, -hh + 2.6, hw * 0.62, h - 5.2, 1.6);
      x.fillStyle = gl; x.fillRect(-hw * 0.48, -hh + 1.5, hw * 0.58, 1); x.fillRect(-hw * 0.48, hh - 2.5, hw * 0.58, 1);
      if (!burnt) { x.strokeStyle = 'rgba(220,235,255,0.38)'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(hw * 0.3, -hh + 3); x.lineTo(hw * 0.16, -hh + 6); x.moveTo(hw * 0.28, -hh + 5.5); x.lineTo(hw * 0.2, -hh + 7.5); x.stroke(); }
      x.fillStyle = burnt ? '#3a3020' : '#f4e8b0'; rr(x, hw - 1.6, -hh + 1, 1.4, 2.6, 0.5); rr(x, hw - 1.6, hh - 3.6, 1.4, 2.6, 0.5);
      x.fillStyle = burnt ? '#2a1010' : '#c02020'; rr(x, -hw + 0.2, -hh + 1, 1.3, 2.4, 0.5); rr(x, -hw + 0.2, hh - 3.4, 1.3, 2.4, 0.5);
      x.fillStyle = sh(col, -0.3); x.fillRect(hw * 0.14, -hh - 1.6, 1.6, 1.6); x.fillRect(hw * 0.14, hh, 1.6, 1.6);
      if (CH(0.65)) { x.strokeStyle = 'rgba(230,240,255,0.5)'; x.lineWidth = 0.35; const cx = hw * 0.24, cy = R(-hh + 4, hh - 4); x.beginPath(); for (let i = 0; i < 6; i++) { const a = R(0, TAU), l = R(1.5, 3.5); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); } x.stroke(); }
      for (let i = 0; i < RI(3, 8); i++) { x.fillStyle = PK(['rgba(120,60,20,0.45)', 'rgba(90,40,10,0.4)', 'rgba(0,0,0,0.3)']); x.beginPath(); x.ellipse(R(-hw + 2, hw - 2), R(-hh + 1, hh - 1), R(0.6, 2.2), R(0.4, 1.4), R(0, TAU), 0, TAU); x.fill(); }
      x.strokeStyle = 'rgba(255,255,255,0.2)'; x.lineWidth = 0.3;
      for (let i = 0; i < 4; i++) { const sx = R(-hw + 2, hw - 6), sy = PK([-hh + 0.8, hh - 0.8]); x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + R(2, 6), sy + R(-0.4, 0.4)); x.stroke(); }
      if (burnt) { grime(x, w, h, 10, 'rgba(0,0,0,0.6)'); grime(x, w, h, 6, 'rgba(140,60,20,0.35)'); }
      else grime(x, w, h, 5);
    },
    barrier(x, pr) {
      const w = pr.w, h = pr.h, hw = w / 2, hh = h / 2;
      x.fillStyle = '#161614'; rr(x, -hw - 0.6, -hh - 0.6, w + 1.2, h + 1.2, 1.6);
      const g = x.createLinearGradient(0, -hh, 0, hh);
      g.addColorStop(0, '#86867e'); g.addColorStop(0.35, '#b6b6ac'); g.addColorStop(0.5, '#cacac0'); g.addColorStop(0.65, '#a2a298'); g.addColorStop(1, '#66665e');
      x.fillStyle = g; rr(x, -hw, -hh, w, h, 1.4);
      x.fillStyle = 'rgba(255,255,255,0.28)'; x.fillRect(-hw + 1, -0.5, w - 2, 1);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(-0.3, -hh, 0.6, h);
      if (CH(0.6)) { x.save(); x.beginPath(); x.rect(-hw, -hh, w, h); x.clip(); for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#e0d8c8' : '#c84a1a'; const sx = -hw + i * 2.6; x.beginPath(); x.moveTo(sx, -hh); x.lineTo(sx + 2.6, -hh); x.lineTo(sx + 5.6, hh); x.lineTo(sx + 3, hh); x.closePath(); x.fill(); } x.restore(); }
      x.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 7; i++) { x.fillStyle = 'rgba(60,60,55,0.55)'; blobPath(x, R(-hw, hw), PK([-hh, hh]) * R(0.7, 1), R(0.6, 1.6), 0.4, 6); x.fill(); }
      if (CH(0.55)) { x.strokeStyle = PK(['rgba(200,40,40,0.75)', 'rgba(60,120,220,0.75)', 'rgba(240,220,60,0.7)', 'rgba(40,200,120,0.65)', 'rgba(220,80,200,0.65)']); x.lineWidth = 0.9; x.lineCap = 'round'; x.beginPath(); let gx = R(-hw * 0.6, -hw * 0.2); x.moveTo(gx, R(-hh * 0.5, hh * 0.5)); for (let i = 0; i < 5; i++) { gx += R(1.5, 3.5); x.lineTo(gx, R(-hh * 0.6, hh * 0.6)); } x.stroke(); }
      x.globalCompositeOperation = 'source-over';
      grime(x, w, h, 4);
    },
    sandbag(x, pr) {
      const w = pr.w, h = pr.h, hw = w / 2, hh = h / 2;
      const bag = (bx, by, bw, bh) => {
        x.fillStyle = 'rgba(0,0,0,0.5)'; rr(x, bx - 0.4, by - 0.2, bw + 0.8, bh + 0.9, bh * 0.45);
        const base = PK(['#8a7a56', '#7e6e4c', '#958562', '#86764f']);
        const g = x.createLinearGradient(bx, by, bx, by + bh); g.addColorStop(0, sh(base, 0.28)); g.addColorStop(0.5, base); g.addColorStop(1, sh(base, -0.38));
        x.fillStyle = g; rr(x, bx, by, bw, bh, bh * 0.45);
        x.strokeStyle = 'rgba(0,0,0,0.32)'; x.lineWidth = 0.35; x.beginPath(); x.moveTo(bx + bw * 0.82, by + 0.6); x.lineTo(bx + bw * 0.82, by + bh - 0.6); x.stroke();
        x.fillStyle = 'rgba(0,0,0,0.13)'; for (let i = 0; i < 12; i++) x.fillRect(bx + R(0.5, bw - 1), by + R(0.5, bh - 1), 0.4, 0.4);
      };
      const bh = h / 2 - 0.3, bw = w / 3 - 0.5;
      for (let c = 0; c < 3; c++) bag(-hw + c * (w / 3), -hh, bw, bh);
      bag(-hw, 0.3, bw / 2, bh); bag(-hw + w / 6, 0.3, bw, bh); bag(-hw + w / 6 + w / 3, 0.3, bw, bh); bag(hw - bw / 2, 0.3, bw / 2, bh);
    },
    fence(x, pr) {
      const w = pr.w, h = pr.h, hw = w / 2, hh = h / 2;
      x.save(); x.beginPath(); x.rect(-hw, -hh, w, h); x.clip();
      x.strokeStyle = 'rgba(160,165,160,0.55)'; x.lineWidth = 0.3; x.beginPath();
      for (let i = -hw - h; i < hw + h; i += 1.6) { x.moveTo(i, -hh); x.lineTo(i + h, hh); x.moveTo(i + h, -hh); x.lineTo(i, hh); }
      x.stroke(); x.restore();
      x.fillStyle = '#62665f'; x.fillRect(-hw, -0.55, w, 1.1); x.fillStyle = 'rgba(255,255,255,0.32)'; x.fillRect(-hw, -0.55, w, 0.35);
      for (const px of [-hw, -hw / 3, hw / 3, hw]) { x.fillStyle = '#141414'; x.beginPath(); x.arc(px, 0, 1.7, 0, TAU); x.fill(); x.fillStyle = '#80847e'; x.beginPath(); x.arc(px - 0.3, -0.3, 1.1, 0, TAU); x.fill(); }
      if (CH(0.5)) { x.strokeStyle = 'rgba(130,130,125,0.85)'; x.lineWidth = 0.28; x.beginPath(); for (let i = -hw; i < hw; i += 1.3) { x.moveTo(i + 1.3, -hh - 0.4); x.ellipse(i + 0.65, -hh - 0.4, 0.65, 1, 0, 0, TAU); } x.stroke(); }
    },
    rubble(x, pr) {
      const w = pr.w, h = pr.h, hw = w / 2, hh = h / 2;
      FX.drawPuff(x, 0, 0, Math.max(w, h) * 0.62, 'rgba(96,90,80,0.55)'); x.globalAlpha = 1;
      for (let i = 0; i < 13; i++) {
        const cx = R(-hw * 0.85, hw * 0.85), cy = R(-hh * 0.85, hh * 0.85), r = R(1.4, 4);
        x.fillStyle = 'rgba(0,0,0,0.45)'; blobPath(x, cx + 0.6, cy + 0.7, r, 0.35, 6); x.fill();
        x.fillStyle = PK(['#6a6458', '#5a5650', '#7a766a', '#4e4a44', '#84806f']); blobPath(x, cx, cy, r, 0.35, 6); x.fill();
        x.fillStyle = 'rgba(255,255,255,0.15)'; blobPath(x, cx - r * 0.25, cy - r * 0.3, r * 0.5, 0.3, 5); x.fill();
      }
      for (let i = 0; i < 8; i++) {
        x.save(); x.translate(R(-hw, hw) * 0.8, R(-hh, hh) * 0.8); x.rotate(R(0, TAU));
        x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(-2.2, -0.9, 4.8, 2.2); x.fillStyle = PK(['#8a3e28', '#7a3424', '#9a4a30']); x.fillRect(-2.5, -1.1, 4.6, 2);
        x.fillStyle = 'rgba(255,255,255,0.13)'; x.fillRect(-2.5, -1.1, 4.6, 0.5); x.restore();
      }
      x.strokeStyle = '#6a3e22'; x.lineWidth = 0.5; x.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const a = R(0, TAU), l = R(4, 9), sx = R(-hw * 0.5, hw * 0.5), sy = R(-hh * 0.5, hh * 0.5); x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(sx + Math.cos(a) * l * 0.5 + R(-2, 2), sy + Math.sin(a) * l * 0.5 + R(-2, 2), sx + Math.cos(a) * l, sy + Math.sin(a) * l); x.stroke(); }
    },
    fire(x) {
      const r = 6.2;
      x.fillStyle = '#080808'; x.beginPath(); x.arc(0, 0, r + 0.7, 0, TAU); x.fill();
      const g = x.createRadialGradient(-2, -2, 1, 0, 0, r + 0.5); g.addColorStop(0, '#6e5442'); g.addColorStop(0.7, '#4a3426'); g.addColorStop(1, '#2a1c14');
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 0.5; x.beginPath(); x.arc(0, 0, r * 0.84, 0, TAU); x.stroke();
      x.strokeStyle = 'rgba(190,110,50,0.55)'; x.lineWidth = 0.5; x.beginPath(); x.arc(0, 0, r - 0.4, Math.PI * 1.1, Math.PI * 1.7); x.stroke();
      const c = x.createRadialGradient(0, 0, 0, 0, 0, r * 0.75);
      c.addColorStop(0, '#ffe08a'); c.addColorStop(0.35, '#f07a1a'); c.addColorStop(0.75, '#7a1a08'); c.addColorStop(1, '#1a0a04');
      x.fillStyle = c; x.beginPath(); x.arc(0, 0, r * 0.72, 0, TAU); x.fill();
      x.fillStyle = 'rgba(30,10,4,0.75)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(R(-3, 3), R(-3, 3), R(0.4, 1), 0, TAU); x.fill(); }
    },
    tent(x, pr) {
      const w = pr.w, h = pr.h, hw = w / 2, hh = h / 2;
      const col = pr._c || (pr._c = PK(['#4a5a3a', '#5a5a42', '#3e4e3a']));
      const stakes = [[-hw - 5, -hh - 4], [hw + 5, -hh - 4], [-hw - 5, hh + 4], [hw + 5, hh + 4], [0, -hh - 6], [0, hh + 6]];
      const anchors = [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh], [0, -hh], [0, hh]];
      x.strokeStyle = 'rgba(210,200,170,0.6)'; x.lineWidth = 0.35; x.beginPath();
      stakes.forEach((s, i) => { x.moveTo(anchors[i][0], anchors[i][1]); x.lineTo(s[0], s[1]); }); x.stroke();
      x.fillStyle = '#2a2a24'; stakes.forEach(s => x.fillRect(s[0] - 0.6, s[1] - 0.6, 1.2, 1.2));
      x.fillStyle = '#12140e'; rr(x, -hw - 0.6, -hh - 0.6, w + 1.2, h + 1.2, 1.5);
      let g = x.createLinearGradient(0, -hh, 0, 0); g.addColorStop(0, sh(col, -0.05)); g.addColorStop(1, sh(col, 0.25));
      x.fillStyle = g; x.fillRect(-hw, -hh, w, hh);
      g = x.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, sh(col, -0.22)); g.addColorStop(1, sh(col, -0.5));
      x.fillStyle = g; x.fillRect(-hw, 0, w, hh);
      x.fillStyle = sh(col, 0.4); x.fillRect(-hw, -0.5, w, 1);
      x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 0.35; x.beginPath(); for (let i = -hw + 6; i < hw; i += 6) { x.moveTo(i, -hh); x.lineTo(i, hh); } x.stroke();
      x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 0.6; x.beginPath(); for (let i = -hw + 3; i < hw; i += 6) { x.moveTo(i, -hh + 1); x.quadraticCurveTo(i + 1.5, -hh * 0.5, i, -1); } x.stroke();
      x.fillStyle = '#ebe7dc'; x.beginPath(); x.arc(0, -hh * 0.5, 3.4, 0, TAU); x.fill();
      x.fillStyle = '#c0281e'; x.fillRect(-0.8, -hh * 0.5 - 2.4, 1.6, 4.8); x.fillRect(-2.4, -hh * 0.5 - 0.8, 4.8, 1.6);
      x.fillStyle = 'rgba(0,0,0,0.6)'; x.beginPath(); x.moveTo(hw, -3); x.lineTo(hw - 3, 0); x.lineTo(hw, 3); x.closePath(); x.fill();
      grime(x, w, h, 5);
    },
    barricade(x, pr) {
      const w = pr.w, h = pr.h, hw = w / 2, hh = h / 2;
      const plank = (px, py, pw, ph, ang) => {
        x.save(); x.translate(px, py); x.rotate(ang || 0);
        x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(-pw / 2 + 0.4, -ph / 2 + 0.5, pw, ph);
        const base = PK(['#6a5032', '#7a5a38', '#5e462c', '#86663e']);
        const g = x.createLinearGradient(0, -ph / 2, 0, ph / 2); g.addColorStop(0, sh(base, 0.24)); g.addColorStop(1, sh(base, -0.32));
        x.fillStyle = g; x.fillRect(-pw / 2, -ph / 2, pw, ph);
        x.strokeStyle = 'rgba(40,25,10,0.45)'; x.lineWidth = 0.3; x.beginPath();
        for (let i = 0; i < 3; i++) { const yy = R(-ph / 2 + 0.4, ph / 2 - 0.4); x.moveTo(-pw / 2, yy); x.bezierCurveTo(-pw / 6, yy + R(-0.4, 0.4), pw / 6, yy + R(-0.4, 0.4), pw / 2, yy); }
        x.stroke(); x.fillStyle = '#3a3a3a'; x.fillRect(-pw / 2 + 1, -0.4, 0.7, 0.7); x.fillRect(pw / 2 - 1.7, -0.4, 0.7, 0.7);
        x.restore();
      };
      const ph = h / 3;
      for (let i = 0; i < 3; i++) plank(R(-0.8, 0.8), -hh + ph * (i + 0.5), w * R(0.9, 1), ph - 0.4, R(-0.04, 0.04));
      plank(0, 0, w * 1.02, ph * 0.9, Math.atan2(h, w) * 0.9);
      if (CH(0.5)) { x.strokeStyle = 'rgba(150,150,140,0.85)'; x.lineWidth = 0.28; x.beginPath(); for (let i = -hw; i < hw; i += 1.3) { x.moveTo(i + 1.3, -hh - 0.6); x.ellipse(i + 0.65, -hh - 0.6, 0.65, 1.1, 0, 0, TAU); } x.stroke(); }
    },
  };
  FX.propSprite = function (pr) {
    if (pr._spr) return pr._spr;
    const pad = 12, w = pr.w + pad * 2, h = pr.h + pad * 2;
    const { c, x } = cv(w * RES, h * RES); x.setTransform(RES, 0, 0, RES, w * RES / 2, h * RES / 2);
    try { (ART[pr.kind] || ART.rubble)(x, pr); } catch (e) { console.warn('prop art', e); }
    pr._spr = { c, w, h }; return pr._spr;
  };
  // animated flames for burning barrels (additive)
  FX.flames = function (x, px, py, t, s) {
    s = s || 1; x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const ph = t * 7 + i * 1.7, fx = px + Math.sin(ph) * 1.6 * s, fy = py - (2 + i * 1.7 + Math.sin(ph * 1.3)) * s;
      FX.drawLight(x, fx, fy, (7 - i) * s * (0.85 + 0.15 * Math.sin(ph * 2)), i < 2 ? 'rgb(255,200,90)' : 'rgb(255,110,30)', 0.55);
    }
    FX.drawLight(x, px, py - 1, 4 * s, 'rgb(255,250,210)', 0.8);
    x.restore(); x.globalAlpha = 1;
  };

  // ---------------------------------------------------------------- MENU DIORAMA
  // a rain-soaked intersection at night, the horde shambling through, burning barrels,
  // flickering street lamps and a wrecked police car strobing red/blue.
  class MenuScene {
    constructor(vw, vh, bw, bh) {
      this.vw = vw; this.vh = vh; this.bw = bw; this.bh = bh; this.t = 0;
      this.W = vw + 90; this.H = vh + 70;
      const P = (kind, x, y, w, h, rot, extra) => Object.assign({ kind, x, y, w, h, solid: true, rot: rot || 0 }, extra || {});
      this.props = [
        P('car', this.W * 0.27, this.H * 0.62, 34, 18, 0.42, { burnt: false, _c: '#1e2a3a', police: true }),
        P('car', this.W * 0.78, this.H * 0.3, 34, 18, -0.25, { burnt: true }),
        P('bus', this.W * 0.56, this.H * 0.8, 74, 26, -0.06),
        P('sandbag', this.W * 0.14, this.H * 0.3, 26, 13, 0.3),
        P('fire', this.W * 0.42, this.H * 0.4, 16, 16, 0, { solid: false }),
        P('fire', this.W * 0.86, this.H * 0.72, 16, 16, 0, { solid: false }),
        P('rubble', this.W * 0.62, this.H * 0.2, 22, 16, 0.5, { solid: false }),
      ];
      this.ground = FX.bakeGround({ mat: 'city' }, this.W, this.H, this.props, { sun: [0.25, 0.4], shadowA: 0.3 });
      for (let i = 0; i < 9; i++) { const z = { def: T.ZOMBIES.z_walker, x: R(30, this.W - 30), y: R(30, this.H - 30), angle: R(0, TAU) }; FX.corpse(this.ground.x, z, false); }
      this.light = new FX.Lighting(vw, vh);
      this.weather = new FX.Weather(bw, bh); this.weather.set(['rain', 'fog']);
      this.lamps = [{ x: this.W * 0.2, y: this.H * 0.22 }, { x: this.W * 0.7, y: this.H * 0.55 }, { x: this.W * 0.95, y: this.H * 0.15 }];
      const kinds = ['z_walker', 'z_walker', 'z_walker', 'z_runner', 'z_crawler', 'z_spider', 'z_flesh', 'z_brute', 'z_stalker', 'z_bloater', 'z_armored', 'z_abom'];
      this.zs = [];
      for (let i = 0; i < 20; i++) this.zs.push(this.spawnZ(PK(kinds), true));
    }
    spawnZ(id, anywhere) {
      const def = T.ZOMBIES[id] || T.ZOMBIES.z_walker;
      const z = { def, defId: id, angle: 0, animPhase: R(0, 6), hurtFlash: 0, parrying: 0, spd: Math.min(38, def.spd * 0.35) + R(-4, 6) };
      if (anywhere) { z.x = R(10, this.W - 10); z.y = R(10, this.H - 10); }
      else { const e = RI(0, 3); z.x = e === 0 ? -20 : e === 1 ? this.W + 20 : R(0, this.W); z.y = e === 2 ? -20 : e === 3 ? this.H + 20 : R(0, this.H); }
      z.tx = this.W * 0.5 + R(-60, 60); z.ty = this.H * 0.55 + R(-40, 40);
      return z;
    }
    update(dt) {
      this.t += dt;
      for (let i = 0; i < this.zs.length; i++) {
        const z = this.zs[i], a = Math.atan2(z.ty - z.y, z.tx - z.x);
        z.angle = a + Math.sin(this.t * 0.7 + i) * 0.25; z.animPhase += dt * (4 + z.spd * 0.05);
        z.x += Math.cos(z.angle) * z.spd * dt; z.y += Math.sin(z.angle) * z.spd * dt;
        if (Math.hypot(z.tx - z.x, z.ty - z.y) < 14) this.zs[i] = this.spawnZ(z.defId, false);
      }
      const cx = (this.W - this.vw) / 2 + Math.sin(this.t * 0.12) * 30, cy = (this.H - this.vh) / 2 + Math.sin(this.t * 0.09) * 20;
      this.cam = { x: cx, y: cy };
      this.weather.update(dt, cx, cy);
    }
    render(x) {
      if (!this.cam) this.update(0);
      const cam = this.cam, t = this.t;
      x.setTransform(RES, 0, 0, RES, Math.round(-cam.x * RES), Math.round(-cam.y * RES));
      x.imageSmoothingEnabled = false; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      x.drawImage(this.ground.c, cam.x * RES, cam.y * RES, (this.vw + 2) * RES, (this.vh + 2) * RES, cam.x, cam.y, this.vw + 2, this.vh + 2);
      const list = [];
      for (const p of this.props) list.push({ y: p.y, p });
      for (const z of this.zs) list.push({ y: z.y, z });
      list.sort((a, b) => a.y - b.y);
      x.imageSmoothingEnabled = true;
      for (const it of list) {
        if (it.p) { const s = FX.propSprite(it.p); x.save(); x.translate(it.p.x, it.p.y); x.rotate(it.p.rot); x.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); x.restore(); }
        else { const z = it.z; FX.drawShadow(x, z.x, z.y + z.def.r * 0.45, z.def.r * 1.05, z.def.r * 0.55, 0.9); x.save(); x.translate(z.x, z.y); x.rotate(z.angle); T.Sprites.drawZombie(x, z); x.restore(); }
      }
      // light map
      const L = this.light, bolt = this.weather.bolt();
      const amb = 'rgb(' + ((40 + bolt * 150) | 0) + ',' + ((48 + bolt * 150) | 0) + ',' + ((84 + bolt * 150) | 0) + ')';
      L.begin(amb, cam.x, cam.y);
      for (let i = 0; i < this.lamps.length; i++) {
        const lp = this.lamps[i], fl = (i === 1 && Math.sin(t * 23) > 0.6 && Math.sin(t * 3.1) > 0.2) ? 0.15 : 1;
        L.light(lp.x, lp.y, 120, 'rgb(255,214,150)', 0.85 * fl);
      }
      for (const p of this.props) if (p.kind === 'fire') L.light(p.x, p.y, 105 + Math.sin(t * 13 + p.x) * 8, 'rgb(255,130,50)', 0.95);
      const bus = this.props.find(p => p.kind === 'bus');
      if (bus) { const c = Math.cos(bus.rot), sn = Math.sin(bus.rot); for (const sd of [-1, 1]) { const hx = bus.x + c * 38 - sn * sd * 9, hy = bus.y + sn * 38 + c * sd * 9; L.light(hx + c * 34, hy + sn * 34, 70, 'rgb(255,236,190)', 0.85); L.light(hx, hy, 16, 'rgb(255,250,220)', 1); } L.light(bus.x, bus.y, 50, 'rgb(255,200,120)', 0.4); }
      const cop = this.props[0], blink = Math.sin(t * 10) > 0;
      L.light(cop.x, cop.y, 90, blink ? 'rgb(255,40,40)' : 'rgb(40,80,255)', 0.85);
      for (const z of this.zs) L.light(z.x + Math.cos(z.angle) * z.def.r * 0.6, z.y + Math.sin(z.angle) * z.def.r * 0.6, 7, 'rgb(255,70,40)', 0.7);
      L.apply(x, this.bw, this.bh);
      // emissive pass
      x.setTransform(RES, 0, 0, RES, Math.round(-cam.x * RES), Math.round(-cam.y * RES));
      x.globalCompositeOperation = 'lighter';
      for (const p of this.props) if (p.kind === 'fire') { FX.flames(x, p.x, p.y, t + p.x, 1.1); x.globalCompositeOperation = 'lighter'; FX.drawLight(x, p.x, p.y, 46, 'rgb(255,120,40)', 0.28); }
      for (const lp of this.lamps) FX.drawLight(x, lp.x, lp.y, 30, 'rgb(255,220,160)', 0.35);
      if (bus) { const c = Math.cos(bus.rot), sn = Math.sin(bus.rot); for (const sd of [-1, 1]) { FX.drawLight(x, bus.x + c * 38 - sn * sd * 9, bus.y + sn * 38 + c * sd * 9, 8, 'rgb(255,245,210)', 0.95); FX.drawLight(x, bus.x - c * 37 - sn * sd * 10, bus.y - sn * 37 + c * sd * 10, 4, 'rgb(255,40,30)', 0.8); } }
      FX.drawLight(x, cop.x - 3, cop.y - 2, 18, blink ? 'rgb(255,50,50)' : 'rgb(60,90,255)', 0.8);
      for (const z of this.zs) { const ex = z.x + Math.cos(z.angle) * z.def.r * 0.7, ey = z.y + Math.sin(z.angle) * z.def.r * 0.7; FX.drawLight(x, ex, ey, 3.5, 'rgb(255,80,40)', 0.9); }
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      this.weather.draw(x, cam.x, cam.y);
      x.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  FX.MenuScene = MenuScene;
})(window.TAC);
