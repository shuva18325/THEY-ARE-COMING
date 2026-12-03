/* ===== THEY ARE COMING — ARSENAL 2.0
   Every weapon redrawn as hi-res side-profile art (6 px per world unit): shaded metal,
   wood grain, scopes with lens glints, glowing energy parts. Plus held-weapon animation:
   recoil kick + muzzle climb, reload tilt, weapon-swap drop, visible melee swings with
   motion smears, barrel heat glow and minigun barrel spin. ===== */
(function (T) {
  'use strict';
  const S = T.Sprites, TAU = Math.PI * 2, GS = 6, H = 12, AX = 6;
  const C = { BLK: '#2b2d31', BLK2: '#1f2124', GM: '#3c4046', STEEL: '#7c838c', CHROME: '#c9ced6', TAN: '#b39b6e', OD: '#56603f', WOOD: '#7a4e2c', WOODL: '#9c6a3c', GOLD: '#e3b23c', BRASS: '#c9a23f', COPPER: '#c0703a' };
  const sh = (c, a) => T.FX.sh(c, a);
  function cv(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return { c, x: c.getContext('2d') }; }

  // ---------------------------------------------------------------- drawing primitives (world units)
  function rrPath(x, px, py, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2)); x.beginPath(); x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
  }
  function vgrad(x, y0, y1, col, k) {
    k = k || 1; const g = x.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, sh(col, 0.36 * k)); g.addColorStop(0.42, col); g.addColorStop(1, sh(col, -0.52 * k)); return g;
  }
  function outline(x, lw) { x.lineWidth = lw || 0.2; x.strokeStyle = 'rgba(5,5,7,0.92)'; x.stroke(); }
  function block(x, px, py, w, h, col, r, hi) {
    rrPath(x, px, py, w, h, r == null ? 0.35 : r); x.fillStyle = vgrad(x, py, py + h, col); x.fill(); outline(x);
    if (hi !== 0) { x.fillStyle = 'rgba(255,255,255,' + (hi || 0.17) + ')'; x.fillRect(px + 0.25, py + 0.13, Math.max(0, w - 0.5), Math.min(0.3, h * 0.2)); }
  }
  function tube(x, px, py, w, h, col) {
    rrPath(x, px, py, w, h, Math.min(0.2, h / 2)); const g = x.createLinearGradient(0, py, 0, py + h);
    g.addColorStop(0, sh(col, -0.25)); g.addColorStop(0.28, sh(col, 0.55)); g.addColorStop(0.5, col); g.addColorStop(1, sh(col, -0.6));
    x.fillStyle = g; x.fill(); outline(x, 0.18);
  }
  function path(x, pts) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); }
  function bbox(pts) { let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (const p of pts) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return [a, b, c, d]; }
  function poly(x, pts, col, k) { const bb = bbox(pts); path(x, pts); x.fillStyle = vgrad(x, bb[2], bb[3], col, k); x.fill(); outline(x); }
  function woodPoly(x, pts, col) {
    poly(x, pts, col || C.WOOD, 0.8); const bb = bbox(pts);
    x.save(); path(x, pts); x.clip(); x.strokeStyle = 'rgba(45,22,8,0.45)'; x.lineWidth = 0.12;
    for (let yy = bb[2] + 0.3; yy < bb[3]; yy += 0.42) { x.beginPath(); x.moveTo(bb[0], yy); x.bezierCurveTo(bb[0] + (bb[1] - bb[0]) * 0.3, yy + 0.3, bb[0] + (bb[1] - bb[0]) * 0.65, yy - 0.3, bb[1], yy + 0.15); x.stroke(); }
    x.restore();
  }
  function woodBlock(x, px, py, w, h, col) { woodPoly(x, [[px, py], [px + w, py], [px + w, py + h], [px, py + h]], col); }
  function screw(x, cx, cy, r) { x.fillStyle = '#111'; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,0.45)'; x.beginPath(); x.arc(cx - r * 0.3, cy - r * 0.3, r * 0.35, 0, TAU); x.fill(); }
  function glow(x, cx, cy, r, rgb, a) {
    x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore();
  }
  function vents(x, px, py, w, h, n) {
    const st = w / n; x.fillStyle = 'rgba(0,0,0,0.62)';
    for (let i = 0; i < n; i++) { rrPath(x, px + i * st + st * 0.2, py, st * 0.6, h, 0.12); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,0.09)'; for (let i = 0; i < n; i++) x.fillRect(px + i * st + st * 0.2, py + h, st * 0.6, 0.1);
  }
  function rail(x, px, py, w) { block(x, px, py, w, 0.55, C.BLK2, 0.08, 0.1); x.fillStyle = 'rgba(0,0,0,0.6)'; for (let i = px + 0.3; i < px + w - 0.2; i += 0.6) x.fillRect(i, py - 0.12, 0.3, 0.32); }
  function brake(x, px, py, w, h, col) { block(x, px, py, w, h, col || C.BLK2, 0.15); x.fillStyle = 'rgba(0,0,0,0.72)'; const s = (w - 0.4) / 3; for (let i = 0; i < 3; i++) x.fillRect(px + 0.2 + i * s, py + h * 0.25, s * 0.55, h * 0.5); }
  function trigger(x, cx, cy) {
    x.save(); x.lineCap = 'round'; x.strokeStyle = '#141518'; x.lineWidth = 0.38;
    x.beginPath(); x.moveTo(cx - 1.1, cy); x.quadraticCurveTo(cx - 1.2, cy + 1.7, cx + 0.2, cy + 1.7); x.lineTo(cx + 1.1, cy + 1.5); x.lineTo(cx + 1.2, cy); x.stroke();
    x.strokeStyle = '#4a4c52'; x.lineWidth = 0.26; x.beginPath(); x.moveTo(cx - 0.1, cy + 0.1); x.quadraticCurveTo(cx - 0.45, cy + 0.8, cx - 0.1, cy + 1.2); x.stroke();
    x.restore();
  }
  function pgrip(x, px, py, col, len, slant, w) {
    len = len || 3.6; slant = slant == null ? 0.9 : slant; w = w || 1.8;
    poly(x, [[px, py], [px + w, py], [px + w - slant, py + len], [px - slant, py + len]], col);
    x.fillStyle = 'rgba(0,0,0,0.32)'; for (let i = 0; i < 4; i++) { const t = (i + 0.6) / 4.5; x.fillRect(px + 0.25 - slant * t, py + len * t, w - 0.5, 0.16); }
  }
  function banana(x, px, py, w, len, curve, col) {
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + w, py);
    x.quadraticCurveTo(px + w + curve * 0.6, py + len * 0.55, px + w + curve, py + len); x.lineTo(px + curve, py + len + 0.1);
    x.quadraticCurveTo(px + curve * 0.4, py + len * 0.5, px, py); x.closePath();
    x.fillStyle = vgrad(x, py, py + len, col); x.fill(); outline(x);
    x.save(); x.clip(); x.strokeStyle = 'rgba(0,0,0,0.32)'; x.lineWidth = 0.14;
    for (let i = 1; i < 4; i++) { const t = i / 4; x.beginPath(); x.moveTo(px + curve * t * t - 0.2, py + len * t); x.lineTo(px + w + curve * t * t + 0.4, py + len * t - 0.1); x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,0.1)'; x.fillRect(px, py, 0.3, len); x.restore();
  }
  function scope(x, px, py, len, d, col) {
    col = col || C.BLK2;
    block(x, px + len * 0.22, py + d * 0.35, 0.8, 1.3, C.GM, 0.15); block(x, px + len * 0.66, py + d * 0.35, 0.8, 1.3, C.GM, 0.15);
    tube(x, px, py - d * 0.5, len, d, col);
    poly(x, [[px + len - 0.2, py - d * 0.5], [px + len + 1.6, py - d * 0.8], [px + len + 1.6, py + d * 0.8], [px + len - 0.2, py + d * 0.5]], col);
    poly(x, [[px + 0.2, py - d * 0.5], [px - 1.1, py - d * 0.68], [px - 1.1, py + d * 0.68], [px + 0.2, py + d * 0.5]], col);
    block(x, px + len * 0.45, py - d * 0.5 - 0.75, 0.9, 0.85, C.GM, 0.15);
    const g = x.createLinearGradient(0, py - d * 0.75, 0, py + d * 0.75); g.addColorStop(0, '#a8e0ff'); g.addColorStop(0.5, '#2a5a8a'); g.addColorStop(1, '#0a1a2a');
    x.fillStyle = g; x.fillRect(px + len + 1.32, py - d * 0.7, 0.32, d * 1.4);
    x.fillStyle = 'rgba(255,255,255,0.95)'; x.fillRect(px + len + 1.36, py - d * 0.52, 0.22, 0.38);
  }
  function katana(x, blade, blaze) {
    block(x, 0, -1.65, 4.6, 1.2, '#1a1a1c', 0.5);
    x.fillStyle = '#e8e4d8'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(0.4 + i * 0.85, -1.05); x.lineTo(0.8 + i * 0.85, -1.6); x.lineTo(1.2 + i * 0.85, -1.05); x.lineTo(0.8 + i * 0.85, -0.5); x.closePath(); x.fill(); }
    block(x, 0, -1.7, 0.5, 1.3, C.GOLD, 0.2, 0.3);
    x.beginPath(); x.ellipse(4.9, -1.05, 0.45, 1.9, 0, 0, TAU); x.fillStyle = vgrad(x, -3, 1, C.GOLD); x.fill(); outline(x);
    block(x, 5.2, -1.45, 0.7, 0.8, C.GOLD, 0.1, 0.3);
    if (blaze) glow(x, 13, -1.4, 6, '255,140,40', 0.6);
    x.beginPath(); x.moveTo(5.8, -1.5); x.quadraticCurveTo(13, -1.9, 19.0, -2.4); x.lineTo(20, -2.2); x.quadraticCurveTo(13, -0.9, 5.8, -0.6); x.closePath();
    x.fillStyle = vgrad(x, -2.4, -0.6, blade); x.fill(); outline(x, 0.14);
    x.strokeStyle = blaze ? 'rgba(255,245,190,0.95)' : 'rgba(255,255,255,0.78)'; x.lineWidth = 0.12; x.beginPath(); x.moveTo(6.0, -0.95);
    for (let i = 1; i < 14; i++) x.lineTo(6.0 + i * 1.0, -1.0 - i * 0.07 + (i % 2 ? -0.12 : 0.1)); x.stroke();
    if (blaze) for (let i = 0; i < 7; i++) { const fx = 7 + i * 1.8; poly(x, [[fx, -1.7], [fx + 0.6, -3.4 - (i % 2)], [fx + 1.2, -1.8]], i % 2 ? '#ff8a2a' : '#ffd24a'); }
  }

  // ---------------------------------------------------------------- THE ARSENAL
  const ART = {
    // ---------- pistols ----------
    pistol_glock: { L: 10, d(x) {
      tube(x, 8.4, -1.55, 1.6, 0.9, C.STEEL);
      block(x, 1.6, -0.6, 6.6, 1.4, '#232528', 0.3); rail(x, 5.4, 0.55, 2.6); trigger(x, 4.9, 0.8);
      pgrip(x, 1.3, 0.6, '#26282c', 4.2, 1.0, 2.5); block(x, 0.2, 4.6, 2.7, 0.6, '#18191c', 0.2);
      block(x, 0.8, -2.7, 8.2, 2.3, C.BLK, 0.35);
      x.fillStyle = 'rgba(0,0,0,0.5)'; for (let i = 0; i < 6; i++) x.fillRect(1.2 + i * 0.32, -2.5, 0.14, 1.8);
      block(x, 5.6, -2.55, 1.6, 0.75, '#141518', 0.15, 0); x.fillStyle = C.BRASS; x.fillRect(5.8, -2.3, 1.1, 0.35);
      block(x, 1.0, -3.15, 0.8, 0.5, C.BLK2, 0.1); block(x, 8.2, -3.1, 0.5, 0.45, C.BLK2, 0.1);
      x.fillStyle = '#9fff9f'; x.fillRect(8.3, -3.0, 0.2, 0.2); x.fillRect(1.15, -3.05, 0.18, 0.18); x.fillRect(1.5, -3.05, 0.18, 0.18);
    } },
    pistol_deagle: { L: 12, d(x) {
      block(x, 2.0, -0.4, 7.6, 1.4, '#2a2a2e', 0.3); trigger(x, 5.6, 0.95);
      pgrip(x, 1.6, 0.7, '#1c1c1e', 4.4, 1.1, 2.8);
      x.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 4; i++) x.fillRect(1.2 - i * 0.22, 1.6 + i * 0.85, 2.3, 0.3);
      block(x, 0.6, -3.1, 11.2, 2.8, C.CHROME, 0.4, 0.38);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(3.8, -1.2, 7.8, 0.25);
      x.fillStyle = 'rgba(0,0,0,0.45)'; for (let i = 0; i < 5; i++) x.fillRect(1.0 + i * 0.36, -2.9, 0.14, 2.0);
      block(x, 6.4, -2.95, 2.0, 0.8, '#1a1a1c', 0.15, 0); block(x, 0.1, -3.4, 0.9, 1.1, '#3a3a3e', 0.2);
      block(x, 11.0, -3.5, 0.5, 0.5, '#2a2a2e', 0.1); block(x, 1.2, -3.55, 0.9, 0.5, '#2a2a2e', 0.1); screw(x, 3.0, 0.2, 0.2);
    } },
    // ---------- SMGs ----------
    smg_uzi: { L: 13, d(x) {
      x.save(); x.strokeStyle = '#4a4d52'; x.lineWidth = 0.4; x.lineJoin = 'round'; x.beginPath(); x.moveTo(1.6, -1.8); x.lineTo(0.2, -1.6); x.lineTo(0.2, 1.4); x.lineTo(1.6, 0.6); x.stroke(); x.restore();
      tube(x, 10.4, -1.7, 2.6, 0.9, C.STEEL);
      block(x, 1.4, -2.6, 9.2, 3.0, C.GM, 0.3); x.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i < 5; i++) x.fillRect(2.6 + i * 1.3, -2.4, 0.5, 2.6);
      pgrip(x, 4.3, 0.4, C.BLK, 4.4, 0.3, 2.3); block(x, 3.9, 4.6, 2.3, 0.9, '#1a1b1e', 0.2); trigger(x, 7.4, 0.4);
      block(x, 5.2, -3.3, 1.1, 0.7, C.BLK2, 0.15); block(x, 9.6, -3.2, 0.5, 0.6, C.BLK2, 0.1); block(x, 1.8, -3.1, 0.6, 0.5, C.BLK2, 0.1);
    } },
    smg_mp5: { L: 14, d(x) {
      block(x, 0, -2.2, 0.9, 3.0, C.BLK2, 0.3); x.save(); x.strokeStyle = '#3a3d42'; x.lineWidth = 0.35; x.beginPath(); x.moveTo(0.9, -1.6); x.lineTo(2.4, -1.6); x.moveTo(0.9, 0.4); x.lineTo(2.4, 0.2); x.stroke(); x.restore();
      tube(x, 8.6, -3.2, 4.6, 0.8, '#2c2e32'); tube(x, 12.2, -1.7, 1.8, 0.8, C.STEEL); block(x, 13.5, -1.9, 0.6, 1.2, C.BLK2, 0.1);
      block(x, 2.2, -2.5, 6.8, 2.6, C.BLK, 0.4); block(x, 8.8, -2.3, 3.6, 2.3, '#25272b', 0.6);
      x.fillStyle = 'rgba(0,0,0,0.5)'; for (let i = 0; i < 6; i++) x.fillRect(9.2 + i * 0.55, -2.0, 0.22, 1.7);
      banana(x, 6.6, -0.1, 1.2, 4.4, 1.2, '#1e2023'); pgrip(x, 3.0, 0.1, '#202226', 3.8, 0.8, 1.9); trigger(x, 5.1, 0.1);
      block(x, 2.6, -3.2, 1.2, 0.8, C.BLK2, 0.2); block(x, 11.4, -3.6, 0.6, 0.9, C.BLK2, 0.1);
    } },
    smg_p90: { L: 14, d(x) {
      tube(x, 12.6, -1.5, 1.4, 0.8, C.STEEL);
      rrPath(x, 0.4, -2.6, 12.4, 3.6, 1.6); x.fillStyle = vgrad(x, -2.6, 1, '#34373c'); x.fill(); outline(x);
      x.fillStyle = 'rgba(0,0,0,0.72)'; x.beginPath(); x.ellipse(4.2, 0.0, 1.4, 0.75, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(9.8, 0.2, 1.0, 0.6, 0, 0, TAU); x.fill();
      rrPath(x, 1.6, -3.7, 9.6, 1.2, 0.4); x.fillStyle = 'rgba(190,170,110,0.6)'; x.fill(); outline(x, 0.16);
      x.fillStyle = C.BRASS; for (let i = 0; i < 14; i++) x.fillRect(1.9 + i * 0.66, -3.5, 0.4, 0.75);
      block(x, 8.0, -4.6, 2.6, 1.0, '#1c1e21', 0.2); glow(x, 10.3, -4.1, 0.7, '255,60,40', 0.9); block(x, 2.0, 0.8, 1.6, 0.6, '#2a2c30', 0.2);
    } },
    // ---------- rifles ----------
    rifle_m4: { L: 19, d(x) {
      tube(x, 2.2, -1.9, 3.8, 1.1, C.BLK2);
      poly(x, [[0, -2.4], [3.0, -2.4], [3.4, -1.0], [3.0, 1.4], [0.3, 2.2], [0, 1.6]], C.BLK);
      x.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < 4; i++) x.fillRect(0.5 + i * 0.6, -2.0, 0.22, 3.4);
      tube(x, 15.6, -1.85, 2.8, 0.8, '#2a2c30'); brake(x, 18.2, -2.0, 1.0, 1.1); block(x, 15.1, -3.6, 0.5, 1.6, C.BLK2, 0.1);
      block(x, 5.6, -1.6, 4.6, 1.9, '#26282c', 0.3); block(x, 5.6, -3.1, 5.6, 1.7, '#323438', 0.3);
      block(x, 11.0, -2.9, 5.0, 2.3, '#2a2c30', 0.5); vents(x, 11.4, -2.2, 4.2, 0.8, 5); rail(x, 5.8, -3.7, 10.0);
      banana(x, 8.0, 0.2, 1.5, 4.2, 0.8, '#1d1f22'); pgrip(x, 6.0, 0.25, C.BLK, 3.6, 0.9, 1.7); trigger(x, 7.6, 0.3);
      block(x, 9.6, -2.6, 1.3, 0.7, '#141518', 0.15, 0);
      block(x, 7.0, -5.3, 2.6, 1.6, '#1c1e21', 0.3); x.fillStyle = '#0e1a26'; x.fillRect(9.4, -5.0, 0.25, 1.0); glow(x, 8.3, -4.5, 0.8, '255,40,30', 0.85);
      screw(x, 6.2, -0.6, 0.18); screw(x, 9.2, -0.6, 0.18);
    } },
    rifle_ak: { L: 19, d(x) {
      woodPoly(x, [[0, -1.6], [4.4, -2.2], [4.8, 0.2], [0.2, 2.6], [0, 2.2]]);
      tube(x, 14.0, -1.8, 3.8, 0.75, '#33363a'); brake(x, 17.7, -2.0, 1.1, 1.1, '#2a2c30'); block(x, 16.9, -3.5, 0.5, 1.7, '#2a2c30', 0.1);
      tube(x, 10.4, -3.1, 5.4, 0.85, C.GM); woodBlock(x, 10.2, -2.3, 4.0, 1.7); woodBlock(x, 10.4, -3.2, 3.6, 0.9, C.WOODL);
      block(x, 4.4, -2.7, 6.2, 2.3, '#3c3f44', 0.3); x.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < 3; i++) x.fillRect(5.0 + i * 0.5, -2.5, 0.2, 0.7);
      block(x, 8.6, -2.5, 1.5, 0.6, '#16171a', 0.1, 0); x.fillStyle = '#6a6e74'; x.fillRect(9.8, -2.9, 0.9, 0.4);
      banana(x, 7.0, -0.4, 1.7, 5.0, 2.0, '#8a3e1e'); pgrip(x, 5.0, -0.3, '#3a2214', 3.9, 0.9, 1.6); trigger(x, 6.6, -0.2);
      block(x, 7.6, -3.4, 1.2, 0.7, '#2a2c30', 0.15);
    } },
    rifle_scar: { L: 20, d(x) {
      poly(x, [[0, -2.6], [3.4, -2.6], [3.6, 0.4], [0.6, 2.0], [0, 1.6]], C.TAN); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(1.0, -1.8, 1.6, 1.6);
      tube(x, 16.2, -1.9, 2.6, 0.8, '#2a2c30'); brake(x, 18.6, -2.1, 1.3, 1.2);
      block(x, 3.6, -1.6, 5.4, 1.9, '#1f2124', 0.3); block(x, 3.6, -3.3, 12.8, 2.0, C.TAN, 0.4); rail(x, 3.8, -3.9, 12.4); vents(x, 11.0, -2.8, 4.8, 0.8, 4);
      banana(x, 7.2, 0.2, 1.6, 4.4, 0.4, '#202226'); pgrip(x, 4.6, 0.2, '#1f2124', 3.7, 0.9, 1.7); trigger(x, 6.2, 0.3);
      block(x, 9.0, -2.9, 1.1, 0.8, '#1a1a1c', 0.2);
      block(x, 6.0, -5.6, 3.2, 1.8, '#26282c', 0.3); x.fillStyle = 'rgba(120,200,255,0.35)'; x.fillRect(6.4, -5.2, 2.4, 1.1); glow(x, 7.6, -4.65, 0.7, '255,60,40', 0.9);
      screw(x, 4.4, -2.6, 0.18); screw(x, 15.6, -2.6, 0.18);
    } },
    rifle_plasma: { L: 20, d(x) {
      poly(x, [[0, -2.2], [3.4, -2.6], [3.8, 1.0], [0.4, 2.2]], '#c9d0d8');
      block(x, 3.4, -3.2, 10.6, 3.6, '#d8dee4', 1.0, 0.3);
      poly(x, [[13.8, -2.6], [18.6, -1.9], [18.6, -0.6], [13.8, 0.2]], '#b8c0c8'); tube(x, 18.4, -1.6, 1.4, 0.7, '#6a7480');
      for (let i = 0; i < 4; i++) { block(x, 14.4 + i * 1.1, -2.3, 0.5, 2.3, '#3a4a5a', 0.15, 0); glow(x, 14.65 + i * 1.1, -1.15, 1.0, '80,220,255', 0.6); }
      rrPath(x, 4.4, -2.4, 6.8, 0.8, 0.3); x.fillStyle = '#5fe0ff'; x.fill(); glow(x, 7.8, -2.0, 3.4, '80,220,255', 0.5);
      block(x, 7.2, 0.4, 2.0, 3.4, '#4a5866', 0.4); rrPath(x, 7.6, 0.8, 1.2, 2.4, 0.3); x.fillStyle = '#7ff0ff'; x.fill(); glow(x, 8.2, 2.0, 1.7, '90,230,255', 0.7);
      pgrip(x, 4.6, 0.4, '#2a3038', 3.4, 0.8, 1.6); trigger(x, 6.2, 0.4);
      block(x, 6.0, -4.6, 3.6, 1.3, '#2a3038', 0.4); glow(x, 9.4, -3.95, 0.8, '80,220,255', 0.95);
    } },
    // ---------- shotguns ----------
    sg_pump: { L: 16, d(x) {
      woodPoly(x, [[0, -1.8], [4.6, -2.2], [4.9, -0.2], [3.4, 0.8], [2.6, 3.4], [1.2, 3.2], [1.8, 0.8], [0, 2.2]]);
      tube(x, 8.0, -2.5, 7.8, 0.95, '#2a2c30'); tube(x, 8.0, -1.5, 5.8, 0.9, '#383b40'); block(x, 15.0, -2.6, 0.5, 0.4, C.BRASS, 0.1, 0);
      block(x, 4.6, -2.6, 3.8, 2.4, C.GM, 0.3); block(x, 5.6, -2.4, 1.6, 0.7, '#141518', 0.15, 0);
      for (let i = 0; i < 4; i++) { block(x, 4.8 + i * 0.85, -0.8, 0.7, 0.5, '#b02a1e', 0.1); x.fillStyle = C.BRASS; x.fillRect(4.8 + i * 0.85, -0.35, 0.7, 0.2); }
      woodBlock(x, 9.2, -1.75, 3.8, 1.5, C.WOODL); x.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < 5; i++) x.fillRect(9.5 + i * 0.7, -1.6, 0.2, 1.2);
      trigger(x, 4.4, -0.2);
    } },
    sg_sawed: { L: 13, d(x) {
      woodPoly(x, [[0.4, -1.4], [3.6, -2.0], [4.0, 0.0], [2.4, 0.6], [1.4, 3.6], [0, 3.2], [0.8, 0.4]], '#6a3e1e');
      tube(x, 5.2, -2.8, 7.4, 1.0, '#34373c'); tube(x, 5.2, -1.75, 7.4, 1.0, '#2c2f33');
      x.fillStyle = '#0a0a0a'; x.fillRect(12.5, -2.7, 0.2, 0.8); x.fillRect(12.5, -1.65, 0.2, 0.8);
      block(x, 3.4, -3.0, 2.2, 2.6, '#8a8f96', 0.3, 0.3);
      x.strokeStyle = 'rgba(60,40,10,0.65)'; x.lineWidth = 0.1; x.beginPath(); x.arc(4.5, -1.7, 0.6, 0, TAU); x.moveTo(3.8, -2.5); x.quadraticCurveTo(4.5, -2.9, 5.2, -2.5); x.stroke();
      block(x, 3.0, -3.6, 0.6, 0.9, '#2a2c30', 0.2); block(x, 3.6, -3.7, 0.6, 0.9, '#2a2c30', 0.2);
      trigger(x, 3.6, -0.3); woodBlock(x, 6.2, -0.75, 3.0, 0.9, '#6a3e1e');
    } },
    sg_auto: { L: 16, d(x) {
      x.save(); x.strokeStyle = '#3a3d42'; x.lineWidth = 0.4; x.beginPath(); x.moveTo(3, -1.8); x.lineTo(0.2, -1.6); x.lineTo(0.2, 1.0); x.lineTo(3, 0.6); x.stroke(); x.restore();
      tube(x, 9.0, -2.4, 6.8, 1.0, '#2a2c30'); block(x, 9.0, -2.7, 5.6, 1.6, '#3a3d42', 0.3, 0.1); vents(x, 9.4, -2.5, 5.0, 0.5, 6);
      block(x, 3.0, -2.8, 6.2, 2.8, C.BLK, 0.4);
      x.beginPath(); x.arc(6.6, 2.4, 2.5, 0, TAU); x.fillStyle = vgrad(x, -0.1, 4.9, '#2e3034'); x.fill(); outline(x);
      x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 0.15; x.beginPath(); x.arc(6.6, 2.4, 1.7, 0, TAU); x.stroke();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; screw(x, 6.6 + Math.cos(a) * 1.7, 2.4 + Math.sin(a) * 1.7, 0.2); } screw(x, 6.6, 2.4, 0.4);
      pgrip(x, 3.6, 0.0, '#1f2124', 3.8, 0.9, 1.6); trigger(x, 5.0, 0.0); rail(x, 3.4, -3.4, 5.4);
    } },
    sg_dragon: { L: 17, d(x) {
      ART.sg_auto.d(x); tube(x, 15.6, -2.4, 1.3, 1.0, '#4a2a1a');
      x.beginPath(); x.moveTo(3.4, -1.0); x.quadraticCurveTo(5.2, -2.6, 6.6, -1.4); x.quadraticCurveTo(7.6, -2.6, 8.8, -1.6); x.quadraticCurveTo(7.4, -0.6, 6.0, -0.6); x.quadraticCurveTo(4.8, -0.2, 3.4, -1.0); x.closePath();
      const g = x.createLinearGradient(3.4, 0, 8.8, 0); g.addColorStop(0, '#ffd24a'); g.addColorStop(0.5, '#ff7a1a'); g.addColorStop(1, '#c81e1e'); x.fillStyle = g; x.fill();
      glow(x, 16.7, -1.9, 1.8, '255,120,30', 0.85); x.fillStyle = '#ffb24a'; x.fillRect(16.7, -2.3, 0.2, 0.8);
    } },
    // ---------- snipers ----------
    sniper_semi: { L: 24, d(x) {
      poly(x, [[0, -2.6], [4.4, -2.6], [5.0, -0.8], [4.6, 0.6], [0.4, 2.4], [0, 1.8]], '#2e3236'); block(x, 1.4, -3.4, 2.8, 0.9, '#25282c', 0.3);
      tube(x, 15.4, -1.8, 7.0, 0.75, '#2a2c30'); brake(x, 22.2, -2.0, 1.4, 1.15);
      block(x, 5.0, -2.9, 5.4, 2.6, '#3a3e44', 0.3); block(x, 10.2, -2.7, 5.6, 2.2, '#2e3236', 0.5); vents(x, 10.6, -2.0, 4.8, 0.7, 4);
      x.save(); x.strokeStyle = '#1a1b1e'; x.lineWidth = 0.3; x.beginPath(); x.moveTo(14.6, -0.5); x.lineTo(11.2, 0.0); x.moveTo(14.6, -0.4); x.lineTo(11.4, 0.4); x.stroke(); x.restore();
      block(x, 7.6, -0.4, 1.8, 3.2, '#1d1f22', 0.2); pgrip(x, 5.4, -0.2, '#1f2124', 3.6, 0.9, 1.6); trigger(x, 6.9, -0.2);
      scope(x, 6.0, -4.6, 7.4, 1.5, '#1d1f22');
    } },
    sniper_bolt: { L: 26, d(x) {
      woodPoly(x, [[0, -2.0], [5.6, -2.4], [11.6, -2.4], [11.6, -1.0], [6.4, -0.6], [5.0, 1.0], [3.6, 1.0], [0.6, 2.6], [0, 2.2]], '#5e3c22');
      block(x, 1.0, -3.0, 3.0, 0.9, '#4e3420', 0.3);
      tube(x, 11.0, -2.1, 12.4, 0.85, '#2a2c30'); brake(x, 23.2, -2.4, 2.2, 1.5, '#1d1f22');
      block(x, 5.6, -3.2, 5.6, 1.4, '#7a8088', 0.3, 0.3); tube(x, 6.4, -2.9, 1.6, 0.6, '#9aa0a8');
      x.save(); x.strokeStyle = '#8a9098'; x.lineWidth = 0.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(7.2, -2.4); x.lineTo(6.8, -0.8); x.stroke(); x.restore(); screw(x, 6.8, -0.7, 0.5);
      trigger(x, 7.4, -0.6);
      x.save(); x.strokeStyle = '#1a1b1e'; x.lineWidth = 0.35; x.lineCap = 'round'; x.beginPath(); x.moveTo(11.0, -1.2); x.lineTo(13.6, 2.8); x.moveTo(11.0, -1.2); x.lineTo(9.2, 2.8); x.stroke(); x.restore();
      scope(x, 5.8, -4.9, 8.6, 1.8, '#1a1c1f');
    } },
    // ---------- machine guns ----------
    lmg_saw: { L: 20, d(x) {
      poly(x, [[0, -2.0], [3.4, -2.0], [3.6, 0.6], [0.6, 2.2], [0, 1.8]], '#2a2c30'); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(0.8, -1.2, 1.8, 1.6);
      tube(x, 12.4, -1.8, 6.4, 0.9, '#2c2e32'); brake(x, 18.6, -2.0, 1.2, 1.2);
      block(x, 12.4, -2.4, 4.2, 1.5, '#3c3f44', 0.3, 0.1); vents(x, 12.8, -2.2, 3.6, 0.5, 6);
      x.save(); x.strokeStyle = '#1a1b1e'; x.lineWidth = 0.35; x.lineCap = 'round'; x.beginPath(); x.moveTo(16.8, -1.0); x.lineTo(18.4, 3.4); x.moveTo(16.8, -1.0); x.lineTo(15.4, 3.4); x.stroke(); x.restore();
      block(x, 3.4, -3.2, 9.4, 3.2, '#34373c', 0.3);
      x.save(); x.strokeStyle = '#2a2c30'; x.lineWidth = 0.5; x.beginPath(); x.moveTo(6.6, -3.2); x.quadraticCurveTo(8.4, -5.4, 10.2, -3.2); x.stroke(); x.restore();
      block(x, 7.0, 0.0, 3.6, 3.4, '#4e5638', 0.4);
      x.strokeStyle = 'rgba(0,0,0,0.42)'; x.lineWidth = 0.1; x.setLineDash([0.3, 0.2]); x.strokeRect(7.3, 0.3, 3.0, 2.8); x.setLineDash([]);
      x.fillStyle = C.BRASS; for (let i = 0; i < 5; i++) x.fillRect(10.6 + i * 0.25, -0.3 + i * 0.35, 0.5, 0.25);
      pgrip(x, 4.2, 0.0, '#1f2124', 3.6, 0.9, 1.7); trigger(x, 5.8, 0.0); block(x, 4.0, -3.8, 1.0, 0.6, '#1c1d20', 0.1);
    } },
    lmg_mini: { L: 21, d(x) {
      for (const y of [-2.7, -1.6, -0.5]) tube(x, 5.6, y, 14.2, 0.95, '#2c2f33');
      for (const cx of [9.6, 14.4, 19.2]) block(x, cx, -3.1, 0.9, 3.9, '#4a4e54', 0.2);
      block(x, 19.8, -3.0, 0.9, 3.7, '#1d1f22', 0.3);
      block(x, 0.4, -3.4, 5.6, 4.8, '#33363b', 0.6); vents(x, 1.0, -2.6, 4.4, 1.0, 5); vents(x, 1.0, -0.6, 4.4, 1.0, 5);
      x.save(); x.strokeStyle = '#26282c'; x.lineWidth = 0.55; x.beginPath(); x.moveTo(1.8, -3.4); x.quadraticCurveTo(3.4, -5.6, 5.4, -3.4); x.stroke(); x.restore();
      x.save(); x.lineCap = 'round'; x.strokeStyle = '#4a4e54'; x.lineWidth = 1.0; x.beginPath(); x.moveTo(3.0, 1.4); x.quadraticCurveTo(2.0, 3.6, 4.8, 4.8); x.stroke();
      x.strokeStyle = C.BRASS; x.lineWidth = 0.5; x.setLineDash([0.3, 0.25]); x.stroke(); x.setLineDash([]); x.restore();
      block(x, 0.0, 0.8, 1.2, 2.6, '#1f2124', 0.3);
    } },
    // ---------- specials ----------
    spec_crossbow: { L: 17, d(x) {
      woodPoly(x, [[0, -1.4], [5.0, -1.8], [12.6, -1.6], [12.6, -0.6], [5.4, -0.4], [4.2, 1.2], [3.0, 1.2], [0.6, 2.4], [0, 2.0]], '#3a2a1e');
      x.save(); x.lineCap = 'round'; x.strokeStyle = '#1d1f22'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(12.2, -1.2); x.quadraticCurveTo(13.4, -3.4, 12.0, -5.4); x.moveTo(12.2, -1.0); x.quadraticCurveTo(13.4, 1.4, 12.0, 3.4); x.stroke();
      x.strokeStyle = '#c84a1a'; x.lineWidth = 0.25; x.stroke();
      x.strokeStyle = 'rgba(230,230,220,0.9)'; x.lineWidth = 0.12; x.beginPath(); x.moveTo(12.0, -5.4); x.lineTo(7.6, -1.6); x.lineTo(12.0, 3.4); x.stroke(); x.restore();
      tube(x, 7.4, -2.05, 9.0, 0.4, '#8a7a5a'); poly(x, [[16.2, -2.35], [17.4, -1.85], [16.2, -1.35]], '#d8dee6');
      poly(x, [[7.4, -1.85], [8.6, -2.5], [9.2, -2.5], [8.4, -1.85]], '#c83a2a'); poly(x, [[7.4, -1.85], [8.6, -1.2], [9.2, -1.2], [8.4, -1.85]], '#c83a2a');
      scope(x, 4.4, -3.6, 4.0, 1.0, '#1d1f22'); trigger(x, 4.6, -0.4); block(x, 12.6, -2.0, 1.2, 1.6, '#1d1f22', 0.3);
    } },
    spec_flame: { L: 17, d(x) {
      tube(x, 2.2, 0.2, 8.8, 3.0, '#a8321e');
      x.fillStyle = '#e0c040'; x.fillRect(4.6, 0.25, 0.8, 2.9); x.fillStyle = '#141414'; for (let i = 0; i < 3; i++) x.fillRect(4.6, 0.5 + i * 0.95, 0.8, 0.35);
      block(x, 10.6, 0.6, 0.8, 2.2, '#3a3d42', 0.2);
      tube(x, 4.0, -2.6, 11.0, 1.2, '#3c4046'); tube(x, 14.4, -2.9, 2.4, 1.8, '#2a2c30'); vents(x, 14.6, -2.7, 2.0, 0.4, 3);
      x.save(); x.strokeStyle = '#1a1a1a'; x.lineWidth = 0.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(2.4, 1.0); x.quadraticCurveTo(0.6, -1.2, 4.2, -2.0); x.stroke(); x.restore();
      pgrip(x, 5.0, -1.4, '#1f2124', 3.0, 0.7, 1.5); block(x, 11.2, -1.4, 1.2, 2.0, '#1f2124', 0.3);
      glow(x, 16.9, -2.0, 1.3, '90,160,255', 0.9); x.fillStyle = '#bfe0ff'; x.fillRect(16.6, -2.2, 0.3, 0.4);
    } },
    spec_gl: { L: 15, d(x) {
      x.save(); x.strokeStyle = '#3a3d42'; x.lineWidth = 0.45; x.beginPath(); x.moveTo(3.4, -1.8); x.lineTo(0.2, -1.4); x.lineTo(0.2, 1.4); x.lineTo(3.4, 0.4); x.stroke(); x.restore();
      tube(x, 8.6, -3.2, 5.8, 2.4, '#2c2f33'); block(x, 14.0, -3.4, 0.9, 2.8, '#1d1f22', 0.3); block(x, 3.2, -2.6, 2.0, 2.4, C.GM, 0.3);
      rrPath(x, 4.8, -3.6, 4.2, 4.6, 1.0); x.fillStyle = vgrad(x, -3.6, 1.0, '#4a4e54'); x.fill(); outline(x);
      x.fillStyle = 'rgba(0,0,0,0.45)'; for (let i = 0; i < 4; i++) x.fillRect(5.2 + i * 0.95, -3.3, 0.45, 4.0);
      block(x, 10.0, -4.6, 2.2, 1.4, '#1d1f22', 0.3); x.fillStyle = '#6a8a4a'; x.fillRect(10.4, -4.3, 1.4, 0.4);
      pgrip(x, 3.6, -0.2, '#1f2124', 3.6, 0.9, 1.6); block(x, 10.0, -0.8, 1.2, 2.4, '#1f2124', 0.3); trigger(x, 5.2, -0.2);
    } },
    spec_rpg: { L: 20, d(x) {
      poly(x, [[0, -2.8], [1.6, -2.1], [1.6, -0.5], [0, 0.2]], '#3a4030');
      tube(x, 1.4, -2.2, 13.6, 1.7, '#4e5a3e'); woodBlock(x, 5.0, -2.45, 3.6, 2.2, '#8a5a2e');
      x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(1.8, -2.2, 0.3, 1.7); x.fillRect(13.6, -2.2, 0.3, 1.7);
      poly(x, [[14.8, -2.0], [15.6, -3.4], [17.6, -3.4], [19.8, -1.35], [17.6, 0.7], [15.6, 0.7], [14.8, -0.7]], '#5a6a3a');
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(15.6, -3.4, 0.25, 4.1);
      poly(x, [[19.0, -1.9], [20.0, -1.35], [19.0, -0.8]], '#a8321e');
      poly(x, [[14.2, -2.1], [13.4, -3.4], [14.8, -2.1]], '#3a4030'); poly(x, [[14.2, -0.6], [13.4, 0.7], [14.8, -0.6]], '#3a4030');
      block(x, 9.4, -4.0, 2.2, 1.6, '#1d1f22', 0.3); x.fillStyle = '#7ab8e0'; x.fillRect(11.4, -3.7, 0.2, 1.0);
      pgrip(x, 6.4, -0.5, '#1f2124', 3.2, 0.7, 1.4); block(x, 9.8, -0.5, 1.2, 2.6, '#1f2124', 0.3); trigger(x, 7.8, -0.5);
    } },
    spec_rail: { L: 18, d(x) {
      block(x, 0.2, -2.6, 4.6, 3.4, '#2e3238', 0.6); glow(x, 2.5, -0.9, 1.8, '90,200,255', 0.6); rrPath(x, 1.2, -1.6, 2.6, 1.2, 0.4); x.fillStyle = '#5fe0ff'; x.fill();
      block(x, 4.6, -3.2, 13.2, 0.9, '#7c838c', 0.2, 0.3); block(x, 4.6, -0.9, 13.2, 0.9, '#7c838c', 0.2, 0.3);
      for (let i = 0; i < 7; i++) block(x, 5.2 + i * 1.6, -2.4, 0.8, 1.6, C.COPPER, 0.2, 0.25);
      glow(x, 11, -1.6, 4.2, '90,200,255', 0.45);
      x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(170,235,255,0.9)'; x.lineWidth = 0.15; x.beginPath(); x.moveTo(5.0, -1.6);
      for (let i = 0; i < 16; i++) x.lineTo(5.0 + i * 0.8, -1.6 + (i % 2 ? -0.5 : 0.5)); x.stroke(); x.restore();
      pgrip(x, 2.6, 0.8, '#1f2124', 3.2, 0.8, 1.6); trigger(x, 4.2, 0.8);
    } },
    spec_evap: { L: 17, d(x) {
      poly(x, [[0, -2.2], [3.0, -2.6], [3.4, 0.8], [0.4, 2.0]], '#c8cfd6');
      block(x, 3.0, -3.0, 9.6, 3.4, '#dfe5ea', 1.0, 0.35);
      poly(x, [[12.4, -2.6], [15.6, -2.0], [15.6, -0.8], [12.4, -0.2]], '#9aa4ae');
      for (const y of [-2.6, -0.6]) poly(x, [[15.4, y], [17.0, y - 0.4], [17.0, y + 0.1], [15.4, y + 0.6]], '#6a747e');
      glow(x, 16.4, -1.4, 1.9, '120,220,255', 0.9); x.fillStyle = '#e8fbff'; x.beginPath(); x.arc(15.8, -1.4, 0.45, 0, TAU); x.fill();
      rrPath(x, 4.0, -2.2, 7.2, 0.7, 0.3); x.fillStyle = '#7fe8ff'; x.fill(); glow(x, 7.6, -1.85, 3.0, '120,220,255', 0.45);
      block(x, 6.4, 0.4, 2.4, 3.0, '#4a5866', 0.4); rrPath(x, 6.8, 0.8, 1.6, 2.2, 0.3); x.fillStyle = '#9ff4ff'; x.fill(); glow(x, 7.6, 1.9, 1.6, '120,230,255', 0.7);
      pgrip(x, 3.8, 0.4, '#2a3038', 3.2, 0.8, 1.6); trigger(x, 5.4, 0.4);
    } },
    heaven_gjallar: { L: 18, d(x) {
      x.beginPath(); x.moveTo(0.6, -2.0); x.quadraticCurveTo(9, -2.4, 14.2, -3.0); x.quadraticCurveTo(16.4, -4.6, 17.8, -5.0); x.lineTo(17.8, 2.2);
      x.quadraticCurveTo(16.4, 1.8, 14.2, 0.4); x.quadraticCurveTo(9, -0.2, 0.6, -0.4); x.closePath(); x.fillStyle = vgrad(x, -5, 2.2, C.GOLD); x.fill(); outline(x);
      x.fillStyle = '#3a2410'; x.beginPath(); x.ellipse(17.6, -1.4, 0.5, 3.2, 0, 0, TAU); x.fill(); glow(x, 17.6, -1.4, 2.6, '255,220,140', 0.65);
      for (const cx of [3.4, 7.4, 11.4]) block(x, cx, -2.5, 0.7, 2.4, '#fff1b8', 0.2, 0.4);
      for (let i = 0; i < 4; i++) poly(x, [[6.4 + i * 1.3, -2.4], [5.0 + i * 1.3, -5.2 + i * 0.3], [7.4 + i * 1.3, -2.6]], '#fff7d8');
      x.fillStyle = '#4ad0ff'; x.beginPath(); x.arc(9.6, -1.3, 0.55, 0, TAU); x.fill(); glow(x, 9.6, -1.3, 1.1, '120,220,255', 0.75);
      pgrip(x, 4.6, -0.4, '#6a4a1a', 3.2, 0.7, 1.5); trigger(x, 6.0, -0.4);
    } },
    // ---------- mythical / heavenly ----------
    myth_tengeshima: { L: 24, d(x) {
      woodPoly(x, [[0, -0.8], [6.4, -1.8], [21.6, -1.6], [21.6, -0.4], [6.8, 0.0], [3.6, 1.6], [0, 2.0]], '#6a3e1e');
      tube(x, 5.0, -2.7, 18.4, 1.15, '#2a2c30');
      for (const cx of [9.0, 14.0, 19.0]) block(x, cx, -2.85, 0.7, 2.6, C.BRASS, 0.1, 0.35);
      block(x, 5.4, -2.2, 3.4, 1.8, C.BRASS, 0.2, 0.3);
      x.save(); x.strokeStyle = '#8a6a20'; x.lineWidth = 0.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(6.2, -1.4); x.quadraticCurveTo(5.6, -3.6, 7.4, -3.8); x.stroke(); x.restore();
      glow(x, 7.4, -3.8, 1.1, '160,230,255', 0.95); trigger(x, 5.8, 0.0);
      x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(170,235,255,0.95)'; x.lineWidth = 0.18; x.beginPath(); x.moveTo(9.6, -2.1);
      for (let i = 1; i < 14; i++) x.lineTo(9.6 + i * 1.0, -2.1 + (i % 2 ? -0.45 : 0.35)); x.stroke(); x.restore();
      glow(x, 23.6, -2.1, 2.0, '160,230,255', 0.85);
    } },
    myth_aztec_staff: { L: 22, d(x) {
      tube(x, 0, -1.6, 16.6, 0.95, '#1a1418');
      for (const cx of [1.2, 5.4, 9.6, 13.8]) block(x, cx, -1.9, 0.8, 1.5, C.GOLD, 0.15, 0.35);
      for (let i = 0; i < 5; i++) { const a = -1.2 + i * 0.6; poly(x, [[17.2, -1.1], [14.8 + Math.cos(a), -1.1 + Math.sin(a) * 3.6], [15.6 + Math.cos(a), -1.1 + Math.sin(a) * 3.2]], i % 2 ? '#1f8a5a' : '#2fb070'); }
      glow(x, 19.2, -1.1, 3.6, '255,140,40', 0.6);
      x.save(); x.translate(19.2, -1.1);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.moveTo(Math.cos(a - 0.16) * 1.8, Math.sin(a - 0.16) * 1.8); x.lineTo(Math.cos(a) * 3.0, Math.sin(a) * 3.0); x.lineTo(Math.cos(a + 0.16) * 1.8, Math.sin(a + 0.16) * 1.8); x.closePath(); x.fillStyle = '#e3b23c'; x.fill(); outline(x, 0.1); }
      x.beginPath(); x.arc(0, 0, 2.0, 0, TAU); x.fillStyle = vgrad(x, -2, 2, C.GOLD); x.fill(); outline(x);
      x.beginPath(); x.arc(0, 0, 1.0, 0, TAU); x.fillStyle = '#c8281e'; x.fill(); outline(x, 0.14);
      x.fillStyle = 'rgba(255,255,255,0.65)'; x.beginPath(); x.arc(-0.35, -0.35, 0.3, 0, TAU); x.fill(); x.restore();
    } },
    myth_king_orb: { L: 19, d(x) {
      tube(x, 0, -1.55, 13.4, 0.9, C.GOLD);
      for (const cx of [0.0, 3.4, 7.0, 10.6]) { x.beginPath(); x.ellipse(cx + 0.5, -1.1, 0.6, 0.9, 0, 0, TAU); x.fillStyle = vgrad(x, -2, -0.2, '#f2c14e'); x.fill(); outline(x, 0.14); }
      block(x, 12.6, -2.2, 1.0, 2.2, '#c8941a', 0.3); glow(x, 16.0, -1.1, 4.2, '255,210,90', 0.5);
      x.beginPath(); x.arc(16.0, -1.1, 2.8, 0, TAU); const g = x.createRadialGradient(15.0, -2.1, 0.2, 16.0, -1.1, 2.8);
      g.addColorStop(0, '#fff6c8'); g.addColorStop(0.4, '#f2c14e'); g.addColorStop(1, '#8a5a10'); x.fillStyle = g; x.fill(); outline(x);
      x.fillStyle = '#c8281e'; x.fillRect(13.3, -1.45, 5.4, 0.7); for (const gx of [14.6, 16.0, 17.4]) { x.fillStyle = '#4ad0ff'; x.beginPath(); x.arc(gx, -1.1, 0.3, 0, TAU); x.fill(); }
      block(x, 15.75, -5.4, 0.5, 1.8, '#f2c14e', 0.1); block(x, 15.1, -4.9, 1.8, 0.5, '#f2c14e', 0.1);
    } },
    heaven_judgment: { L: 20, d(x) {
      tube(x, 0, -1.55, 13.8, 0.9, '#f4ead0');
      for (const cx of [1.0, 5.0, 9.0]) block(x, cx, -1.9, 0.7, 1.6, C.GOLD, 0.15, 0.35);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) poly(x, [[13.4, -1.1], [11.2 - i * 0.9, -1.1 + s * (2.2 + i * 0.7)], [12.6 - i * 0.6, -1.1 + s * (1.4 + i * 0.5)]], '#fff7e8');
      glow(x, 16.6, -1.1, 5.2, '200,235,255', 0.6);
      x.beginPath(); x.arc(16.6, -1.1, 2.6, 0, TAU); const g = x.createRadialGradient(16.0, -1.7, 0.1, 16.6, -1.1, 2.6);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#bfe8ff'); g.addColorStop(1, '#5a9ad8'); x.fillStyle = g; x.fill(); outline(x);
      x.strokeStyle = C.GOLD; x.lineWidth = 0.35; x.beginPath(); x.arc(16.6, -1.1, 2.6, 0, TAU); x.stroke();
      x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(255,250,220,0.85)'; x.lineWidth = 0.12; x.beginPath();
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.moveTo(16.6 + Math.cos(a) * 2.9, -1.1 + Math.sin(a) * 2.9); x.lineTo(16.6 + Math.cos(a) * 4.0, -1.1 + Math.sin(a) * 4.0); } x.stroke(); x.restore();
    } },
    relic_avatar: { L: 22, d(x) {
      tube(x, 5.2, -1.6, 11.4, 1.0, '#7a1f1f');
      x.strokeStyle = '#e0b030'; x.lineWidth = 0.18; x.beginPath(); for (let i = 5.6; i < 16.4; i += 0.7) { x.moveTo(i, -1.6); x.lineTo(i + 0.5, -0.6); } x.stroke();
      const cage = cx => {
        const blue = cx > 10; glow(x, cx, -1.1, 3.6, blue ? '140,220,255' : '255,230,170', 0.75);
        x.beginPath(); x.arc(cx, -1.1, 2.6, 0, TAU); x.fillStyle = blue ? 'rgba(160,220,255,0.55)' : 'rgba(255,246,200,0.55)'; x.fill();
        x.strokeStyle = '#7a5410'; x.lineWidth = 0.5; x.stroke(); x.strokeStyle = C.GOLD; x.lineWidth = 0.3; x.stroke();
        for (let k = -1; k <= 1; k++) { x.beginPath(); x.ellipse(cx, -1.1, Math.abs(k) * 1.6 + 0.5, 2.6, 0, 0, TAU); x.stroke(); }
        x.beginPath(); x.moveTo(cx - 2.6, -1.1); x.lineTo(cx + 2.6, -1.1); x.stroke();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(cx - 0.8, -1.9, 0.35, 0, TAU); x.fill();
      };
      cage(2.8); cage(19.0); poly(x, [[21.4, -1.6], [22.4, -1.1], [21.4, -0.6]], '#dfe8f0');
    } },
    // ---------- melee ----------
    melee_knife: { L: 10, d(x) {
      block(x, 0, -1.8, 3.6, 1.4, '#1c1d20', 0.6); x.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 4; i++) x.fillRect(0.4 + i * 0.8, -1.7, 0.35, 1.2);
      block(x, 3.4, -2.6, 0.6, 3.0, '#6a6e74', 0.2, 0.3);
      x.beginPath(); x.moveTo(4.0, -2.0); x.lineTo(8.6, -2.0); x.quadraticCurveTo(9.6, -1.6, 10, -1.0); x.lineTo(4.0, -0.4); x.closePath(); x.fillStyle = vgrad(x, -2, -0.4, '#c8ced6'); x.fill(); outline(x);
      x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 0.14; x.beginPath(); x.moveTo(4.2, -0.6); x.lineTo(9.8, -1.05); x.stroke();
      x.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < 6; i++) x.fillRect(4.6 + i * 0.5, -2.0, 0.22, 0.3);
    } },
    melee_bat: { L: 16, d(x) {
      x.beginPath(); x.moveTo(0.6, -1.5); x.lineTo(6.0, -1.55); x.quadraticCurveTo(11, -2.6, 15.4, -2.5); x.quadraticCurveTo(16.2, -1.2, 15.4, 0.2); x.quadraticCurveTo(11, 0.3, 6.0, -0.75); x.lineTo(0.6, -0.8); x.closePath();
      x.fillStyle = vgrad(x, -2.6, 0.3, '#b8bcc4'); x.fill(); outline(x);
      block(x, 0.6, -1.65, 5.2, 1.0, '#1a1a1c', 0.4); x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 0.12; x.beginPath(); for (let i = 0; i < 7; i++) { x.moveTo(0.9 + i * 0.7, -1.6); x.lineTo(1.3 + i * 0.7, -0.7); } x.stroke();
      block(x, 0, -1.9, 0.8, 1.6, '#2a2a2e', 0.3);
      x.fillStyle = 'rgba(120,10,10,0.75)'; x.beginPath(); x.arc(13.4, -1.4, 0.7, 0, TAU); x.arc(14.6, -0.6, 0.4, 0, TAU); x.arc(12.4, -2.0, 0.35, 0, TAU); x.fill();
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.ellipse(11.2, -1.2, 0.6, 0.3, 0, 0, TAU); x.fill();
    } },
    melee_axe: { L: 15, d(x) {
      woodBlock(x, 0, -1.6, 13.0, 1.0, '#8a5a2e');
      poly(x, [[11.0, -1.9], [13.6, -1.9], [14.4, -4.8], [15.0, -4.6], [15.0, 2.2], [14.4, 2.4], [13.6, -0.3], [11.0, -0.3]], '#b02a1e');
      poly(x, [[14.3, -4.8], [15.0, -4.6], [15.0, 2.2], [14.3, 2.4]], '#d0d6de'); poly(x, [[11.0, -1.9], [9.4, -1.1], [11.0, -0.3]], '#d0d6de'); screw(x, 12.4, -1.1, 0.3);
    } },
    melee_spear: { L: 24, d(x) {
      woodBlock(x, 0, -1.5, 18.6, 0.8, '#6a4a2a'); for (const cx of [3, 9]) block(x, cx, -1.7, 1.6, 1.2, '#3a2a1a', 0.2, 0.1);
      x.save(); x.strokeStyle = '#2a2018'; x.lineWidth = 0.15; x.beginPath(); for (let i = 0; i < 6; i++) { x.moveTo(17.6 + i * 0.3, -1.7); x.lineTo(17.9 + i * 0.3, -0.5); } x.stroke(); x.restore();
      x.beginPath(); x.moveTo(18.4, -1.1); x.quadraticCurveTo(20.4, -2.8, 24.0, -1.1); x.quadraticCurveTo(20.4, 0.6, 18.4, -1.1); x.closePath(); x.fillStyle = vgrad(x, -2.8, 0.6, '#c8ced6'); x.fill(); outline(x);
      x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 0.12; x.beginPath(); x.moveTo(18.8, -1.1); x.lineTo(23.6, -1.1); x.stroke();
    } },
    melee_machete: { L: 16, d(x) {
      woodBlock(x, 0, -1.8, 4.2, 1.4, '#4a2e1a'); screw(x, 1.2, -1.1, 0.22); screw(x, 3.0, -1.1, 0.22);
      x.beginPath(); x.moveTo(4.2, -2.0); x.lineTo(13.6, -2.4); x.quadraticCurveTo(16.2, -2.0, 15.6, -0.4); x.quadraticCurveTo(10, 0.2, 4.2, -0.2); x.closePath(); x.fillStyle = vgrad(x, -2.4, 0.2, '#aab0b8'); x.fill(); outline(x);
      x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 0.14; x.beginPath(); x.moveTo(4.4, -0.35); x.quadraticCurveTo(10, 0.0, 15.4, -0.5); x.stroke();
      x.fillStyle = 'rgba(110,10,10,0.7)'; x.beginPath(); x.ellipse(12.6, -0.9, 1.4, 0.5, -0.1, 0, TAU); x.fill();
    } },
    melee_sledge: { L: 17, d(x) {
      woodBlock(x, 0, -1.55, 13.6, 0.95, '#7a5232'); block(x, 0, -1.75, 3.2, 1.35, '#1c1c1e', 0.4);
      block(x, 13.0, -4.6, 3.8, 7.0, '#5c6168', 0.4, 0.25); x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(13.0, -1.6, 3.8, 1.0);
      block(x, 12.6, -4.8, 0.6, 7.4, '#3a3e44', 0.2); block(x, 16.6, -4.8, 0.6, 7.4, '#3a3e44', 0.2);
      x.fillStyle = 'rgba(110,10,10,0.6)'; x.beginPath(); x.arc(16.9, 0.8, 0.6, 0, TAU); x.fill();
    } },
    melee_katana: { L: 20, d(x) { katana(x, '#dfe6ee', false); } },
    melee_blaze: { L: 20, d(x) { katana(x, '#ffcf6a', true); } },
    melee_chainsaw: { L: 20, d(x) {
      block(x, 0.2, -3.6, 7.2, 4.6, '#d0581e', 0.8); block(x, 0.6, -3.0, 2.2, 1.6, '#1f2124', 0.3); vents(x, 3.2, -3.0, 3.6, 0.9, 4);
      x.save(); x.strokeStyle = '#1f2124'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(1.4, -3.6); x.quadraticCurveTo(3.6, -6.0, 6.2, -3.6); x.stroke(); x.restore();
      block(x, 7.0, -2.4, 12.6, 2.2, '#9aa0a8', 1.1, 0.3);
      x.fillStyle = '#2a2a2a'; for (let i = 7.4; i < 19.4; i += 0.55) { x.fillRect(i, -2.75, 0.32, 0.4); x.fillRect(i, -0.35, 0.32, 0.4); }
      x.fillStyle = 'rgba(110,10,10,0.7)'; x.beginPath(); x.arc(15, -1.3, 0.7, 0, TAU); x.arc(17.6, -2.2, 0.4, 0, TAU); x.fill();
      x.fillStyle = '#e8e4d8'; x.fillRect(1.0, 0.3, 1.4, 0.4);
    } },
    melee_mjolnir: { L: 18, d(x) {
      block(x, 0, -1.6, 11.6, 1.1, '#5a3e22', 0.3); x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 0.14; x.beginPath(); for (let i = 0; i < 12; i++) { x.moveTo(0.4 + i * 0.9, -1.6); x.lineTo(0.9 + i * 0.9, -0.5); } x.stroke();
      x.strokeStyle = '#3a2614'; x.lineWidth = 0.3; x.beginPath(); x.ellipse(0.6, 0.6, 0.7, 1.1, 0, 0, TAU); x.stroke();
      glow(x, 14.5, -1.1, 4.6, '100,190,255', 0.38);
      block(x, 11.2, -4.4, 6.6, 6.6, '#8a929c', 0.6, 0.3); block(x, 11.2, -2.2, 6.6, 2.2, '#6a7078', 0.2, 0.15);
      x.save(); x.globalCompositeOperation = 'lighter'; x.strokeStyle = 'rgba(120,210,255,0.95)'; x.lineWidth = 0.2; x.beginPath();
      x.moveTo(12.4, -3.4); x.lineTo(13.6, -2.6); x.lineTo(12.8, -1.8); x.lineTo(14.6, -0.6); x.moveTo(15.4, -3.6); x.lineTo(16.6, -2.4); x.lineTo(15.8, -1.4); x.stroke(); x.restore();
    } },
    myth_king_staff: { L: 23, d(x) {
      tube(x, 0, -1.5, 18.8, 0.85, C.GOLD);
      for (const cx of [2, 7, 12]) { x.beginPath(); x.ellipse(cx, -1.1, 0.5, 0.85, 0, 0, TAU); x.fillStyle = vgrad(x, -2, -0.2, '#f2c14e'); x.fill(); outline(x, 0.12); }
      glow(x, 20.8, -1.6, 3.8, '255,210,90', 0.5);
      poly(x, [[18.6, -2.6], [19.4, -4.6], [20.2, -2.9], [21.0, -5.0], [21.8, -2.9], [22.6, -4.6], [23.0, -2.6], [23.0, 0.4], [18.6, 0.4]], C.GOLD);
      x.fillStyle = '#c8281e'; x.beginPath(); x.arc(20.8, -1.1, 0.8, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.arc(20.5, -1.4, 0.25, 0, TAU); x.fill();
      for (const gx of [19.4, 22.2]) { x.fillStyle = '#4ad0ff'; x.beginPath(); x.arc(gx, -0.5, 0.3, 0, TAU); x.fill(); }
    } },
    heaven_excalibur: { L: 21, d(x) {
      block(x, 0.6, -1.55, 3.4, 1.0, '#3a2a5a', 0.4); x.beginPath(); x.arc(0.4, -1.05, 0.75, 0, TAU); x.fillStyle = '#4ad0ff'; x.fill(); outline(x, 0.14);
      poly(x, [[3.8, -1.3], [4.2, -4.0], [4.9, -4.2], [5.0, -1.3], [5.0, -0.8], [4.9, 2.1], [4.2, 1.9], [3.8, -0.8]], C.GOLD);
      x.fillStyle = '#c8281e'; x.beginPath(); x.arc(4.45, -1.05, 0.35, 0, TAU); x.fill();
      glow(x, 13, -1.05, 7.5, '220,240,255', 0.5);
      x.beginPath(); x.moveTo(5.0, -1.8); x.lineTo(19.4, -1.75); x.lineTo(21.0, -1.05); x.lineTo(19.4, -0.35); x.lineTo(5.0, -0.3); x.closePath();
      x.fillStyle = vgrad(x, -1.8, -0.3, '#eef6ff'); x.fill(); outline(x, 0.14);
      x.fillStyle = 'rgba(120,180,255,0.6)'; x.fillRect(5.6, -1.15, 12.0, 0.2);
      x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(150,220,255,0.9)'; for (let i = 0; i < 5; i++) x.fillRect(6.6 + i * 2.2, -1.6, 0.4, 0.25); x.restore();
    } },
  };
  const FALLBACK = { Pistol: 'pistol_glock', SMG: 'smg_mp5', Rifle: 'rifle_m4', Shotgun: 'sg_pump', Sniper: 'sniper_semi', LMG: 'lmg_saw', Special: 'rifle_plasma', Melee: 'melee_machete', Mythical: 'myth_king_orb' };

  // ---------------------------------------------------------------- build + cache
  const CACHE = {};
  function build(id) {
    if (CACHE[id]) return CACHE[id];
    const w = T.WEAPONS[id] || {}, art = ART[id] || ART[FALLBACK[w.fam]] || ART.rifle_m4;
    const L = art.L, W = L + 2;
    const raw = cv(W * GS, H * GS);
    raw.x.setTransform(GS, 0, 0, GS, GS, AX * GS); raw.x.lineJoin = 'round'; raw.x.lineCap = 'round';
    try { art.d(raw.x, L); } catch (e) { console.warn('gun art', id, e); }
    // crisp dark silhouette outline so weapons read on any ground
    const o = cv(W * GS, H * GS), d = 2;
    for (const [dx, dy] of [[-d, 0], [d, 0], [0, -d], [0, d], [-d, -d], [d, d], [-d, d], [d, -d]]) o.x.drawImage(raw.c, dx, dy);
    o.x.globalCompositeOperation = 'source-in'; o.x.fillStyle = 'rgba(4,4,6,0.85)'; o.x.fillRect(0, 0, o.c.width, o.c.height);
    o.x.globalCompositeOperation = 'source-over'; o.x.drawImage(raw.c, 0, 0);
    const out = { canvas: o.c, w: W, h: H, len: L, axis: AX, gs: GS, muzzle: { x: L + 1, y: AX } };
    CACHE[id] = out; return out;
  }
  S.gun = build;
  S.drawGunAt = function (ctx, id, gx, gy, scale, flip) {
    const g = build(id); scale = scale || 1;
    ctx.save(); ctx.translate(gx, gy); if (flip) ctx.scale(1, -1);
    ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch (e) { /* older browsers */ }
    ctx.drawImage(g.canvas, 0, -g.axis * scale, g.w * scale, g.h * scale); ctx.restore();
  };
  // draw a weapon centred & fitted into a w x h box (UI icons / HUD)
  S.drawGunFit = function (ctx, id, cx, cy, bw, bh) {
    const g = build(id), sc = Math.min(bw / g.w, bh / (g.h * 0.78));
    ctx.save(); ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch (e) { /* ok */ }
    ctx.drawImage(g.canvas, cx - g.w * sc / 2, cy - g.h * sc / 2 + sc * 0.6, g.w * sc, g.h * sc); ctx.restore();
  };

  // ---------------------------------------------------------------- in-action: held weapon
  const MSTYLE = { melee_knife: 'thrust', melee_spear: 'thrust', melee_bat: 'heavy', melee_axe: 'heavy', melee_sledge: 'heavy', melee_machete: 'slash', melee_katana: 'slash', melee_chainsaw: 'saw', melee_blaze: 'fire', melee_mjolnir: 'electric', myth_king_staff: 'gold', heaven_excalibur: 'holy' };
  S.meleeStyle = id => MSTYLE[id] || 'slash';
  S.muzzleStyle = function (w) {
    if (!w) return 'rifle';
    if (w._silent || w.bullet === 'bolt') return 'silent';
    if (w.bullet === 'rail' || w.bullet === 'lightning' || w.bullet === 'goldlight') return 'energy';
    if (w.bullet === 'rocket' || w.bullet === 'grenade' || w.bullet === 'fireball') return 'rocket';
    if (w.bullet === 'flame') return 'fire';
    return { Pistol: 'pistol', SMG: 'smg', Rifle: 'rifle', Shotgun: 'shotgun', Sniper: 'sniper', LMG: 'lmg' }[w.fam] || 'rifle';
  };
  const STAFF = { myth_aztec_staff: 1, myth_king_orb: 1, heaven_judgment: 1, relic_avatar: 1 };
  const ease = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  function meleePose(p, style, arc, t) {
    if (p.charging) { const c = p.exCharge || 0; return { a: -1.2 - c * 0.3 + Math.sin(performance.now() / 40) * c * 0.04, dx: 2 - c * 1.5 }; }
    if (style === 'thrust') return { a: 0.05, dx: -2 + Math.sin(Math.min(1, t) * Math.PI) * 8 };
    if (style === 'saw') return { a: Math.sin(t * 40) * 0.07, dx: 1 + Math.sin(t * 25) * 0.7 };
    return { a: -arc + ease(t) * arc * 2, dx: 0 };
  }
  // where the weapon sits this frame + where the two hands grip it (local player space)
  S.heldPose = function (p) {
    const mid = p.eq && p.eq.melee, mw = mid && T.WEAPONS[mid];
    if (mw && ((p.meleeAnim || 0) > 0 || p.charging)) {
      const style = S.meleeStyle(mid), arc = Math.min(1.5, mw.arc || 1.2), t = 1 - (p.meleeAnim || 0), q = meleePose(p, style, arc, t);
      const px = 4 + q.dx, c = Math.cos(q.a), s = Math.sin(q.a), tp = (u, v) => [px + u * c - v * s, u * s + v * c];
      return { melee: true, id: mid, w: mw, style, arc, t, q, hands: [tp(1.8, -1.1), tp(3.4, -1.1)] };
    }
    const id = p.heldGun; if (!id) return { id: null, hands: [[7, 2.6], [7, -2.6]] };
    const w = T.WEAPONS[id] || {}, g = build(id);
    let rot = -(p.recoilRot || 0), gx = 6 - (p.recoilKick || 0), gy = 1.4;
    if (p.reloading && p.reloadMax) { const k = 1 - p.reloadT / p.reloadMax, sn = Math.sin(Math.max(0, Math.min(1, k)) * Math.PI); rot += sn * 0.85; gx -= sn * 2.2; gy += sn * 1.4; }
    if (p.swapAnim > 0) { rot += p.swapAnim * 1.3; gx -= p.swapAnim * 3; }
    if (w.relic) rot += Math.sin(performance.now() / 45) * (p.fireCd > 0 ? 0.18 : 0.02);
    const c = Math.cos(rot), s = Math.sin(rot), tp = (u, v) => [gx + u * c - v * s, gy + u * s + v * c];
    const L = g.len, small = L <= 12, staff = !!STAFF[id];
    const grip = staff ? tp(1 + L * 0.28, -1.1) : tp(1 + L * (small ? 0.2 : 0.3), 1.6);
    const fore = staff ? tp(1 + L * 0.52, -1.1) : (small ? tp(1 + L * 0.28, 1.0) : tp(1 + L * 0.62, -0.4));
    return { id, w, g, gx, gy, rot, hands: [grip, fore] };
  };
  S.drawHeld = function (ctx, p, pose) {
    pose = pose || S.heldPose(p); if (!pose.id) return;
    const FX = T.FX;
    if (pose.melee) {
      const { id, style, arc, t } = pose;
      if (!p.charging && style !== 'saw') for (let k = 3; k >= 1; k--) { // motion smear
        const tt = t - k * 0.09; if (tt < 0) continue; const q = meleePose(p, style, arc, tt);
        ctx.save(); ctx.globalAlpha = 0.11 * (4 - k); ctx.translate(4 + q.dx, 0); ctx.rotate(q.a); S.drawGunAt(ctx, id, 0, 0, 1, false); ctx.restore();
      }
      const q = pose.q, g = build(id);
      ctx.save(); ctx.globalAlpha = 1; ctx.translate(4 + q.dx, 0); ctx.rotate(q.a); S.drawGunAt(ctx, id, 0, 0, 1, false);
      ctx.globalCompositeOperation = 'lighter';
      if (p.charging && (p.exCharge || 0) > 0) { for (let i = 0; i < 5; i++) FX.drawLight(ctx, 6 + i * 3.4, -0.1, 3 + p.exCharge * 3.5, 'rgb(255,230,160)', 0.2 + p.exCharge * 0.45); }
      else if (style === 'fire' || style === 'electric' || style === 'holy' || style === 'gold') {
        const col = style === 'fire' ? 'rgb(255,140,40)' : style === 'electric' ? 'rgb(110,200,255)' : 'rgb(255,226,150)';
        for (let i = 0; i < 4; i++) FX.drawLight(ctx, g.len * (0.45 + i * 0.15) + 1, -0.1, 4, col, 0.35);
      }
      ctx.restore(); return;
    }
    const { id, w, g } = pose;
    ctx.save(); ctx.translate(pose.gx, pose.gy); ctx.rotate(pose.rot);
    S.drawGunAt(ctx, id, 0, 0, 1, false);
    ctx.globalCompositeOperation = 'lighter';
    if ((p.heat || 0) > 0.25) { // barrel glowing hot from sustained fire
      const hk = Math.min(1, (p.heat - 0.25) / 0.75), y0 = id === 'lmg_mini' ? -1.1 : -1.5;
      for (let i = 0; i < 5; i++) FX.drawLight(ctx, 1 + g.len * (0.5 + i * 0.1), y0, 2.4 + hk * 1.4, 'rgb(255,' + (110 + (1 - hk) * 60 | 0) + ',30)', 0.25 + hk * 0.45);
    }
    if (id === 'lmg_mini' && (p.spinup || 0) > 0.05) { // spinning barrel cluster
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.18 + p.spinup * 0.3) + ')'; ctx.lineWidth = 0.35; ctx.beginPath();
      for (let i = 0; i < 3; i++) { const yy = -2.7 + (((p.spinPhase || 0) + i / 3) % 1) * 3.1; ctx.moveTo(6.6, yy); ctx.lineTo(20.8, yy); }
      ctx.stroke();
    }
    if (w.beam && p.charge != null) FX.drawLight(ctx, g.len, -1.4, 2 + (p.charge / (w.charge || 100)) * 2.5, 'rgb(120,220,255)', 0.6);
    ctx.restore();
  };

  // ======================================================================
  //  ICONS 2.0 — illustrated item art for shop / inventory / HUD (design space ±10)
  // ======================================================================
  const oldIcon = S.icon;
  const sk = '#e8c09a';
  function knit(x, y0, y1, x0, x1, col) { x.strokeStyle = 'rgba(0,0,0,0.3)'; x.lineWidth = 0.18; x.beginPath(); for (let i = x0; i < x1; i += 0.7) { x.moveTo(i, y0); x.lineTo(i, y1); } x.stroke(); }
  const ARMOR_ART = {
    helmet(x, a, id) {
      const col = a.color;
      if (id === 'helm_king') { poly(x, [[-7, 4], [-7, -2], [-5, -6.5], [-3.5, -1.5], [0, -8], [3.5, -1.5], [5, -6.5], [7, -2], [7, 4]], col); block(x, -7.4, 2.4, 14.8, 2.6, '#c8941a', 0.4); for (const gx of [-4, 0, 4]) { x.fillStyle = gx ? '#4ad0ff' : '#c8281e'; x.beginPath(); x.arc(gx, 3.7, 0.9, 0, TAU); x.fill(); } glow(x, 0, -1, 9, '255,210,90', 0.35); return; }
      if (id === 'helm_aegis') { glow(x, 0, 0, 10, '255,245,210', 0.7); x.strokeStyle = '#fff7d8'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, 0, 8, 3.2, 0, 0, TAU); x.stroke(); x.strokeStyle = '#ffd24a'; x.lineWidth = 0.5; x.stroke(); return; }
      if (id === 'helm_aztec') { for (let i = -4; i <= 4; i++) { const a2 = -Math.PI / 2 + i * 0.28; poly(x, [[0, 3], [Math.cos(a2 - 0.08) * 9.5, 3 + Math.sin(a2 - 0.08) * 11], [Math.cos(a2 + 0.08) * 9.5, 3 + Math.sin(a2 + 0.08) * 11]], ['#1f8a5a', '#2fb070', '#c8281e', '#e3b23c'][(i + 8) % 4]); } block(x, -7, 1.6, 14, 3.4, '#e3b23c', 0.6); x.fillStyle = '#1f8a5a'; for (const gx of [-4, 0, 4]) { x.beginPath(); x.arc(gx, 3.3, 0.9, 0, TAU); x.fill(); } return; }
      x.beginPath(); x.moveTo(-7.5, 3); x.bezierCurveTo(-7.5, -7.5, 7.5, -7.5, 7.5, 3); x.closePath(); x.fillStyle = vgrad(x, -6, 3, col); x.fill(); outline(x);
      x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.ellipse(-2.6, -2.6, 2.4, 1.2, -0.5, 0, TAU); x.fill();
      if (id === 'helm_beanie') { block(x, -8, 1.4, 16, 3.2, sh(col, -0.15), 1.2); knit(x, 1.6, 4.4, -7.6, 7.6); x.beginPath(); x.arc(0, -6.4, 1.9, 0, TAU); x.fillStyle = vgrad(x, -8.3, -4.5, sh(col, 0.2)); x.fill(); outline(x); }
      else if (id === 'helm_riot') { x.beginPath(); x.moveTo(-6.8, 0); x.quadraticCurveTo(0, -1.6, 6.8, 0); x.lineTo(6.4, 4.6); x.quadraticCurveTo(0, 6.2, -6.4, 4.6); x.closePath(); x.fillStyle = 'rgba(150,200,240,0.45)'; x.fill(); outline(x); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(-4.6, 0.6, 3, 0.5); }
      else if (id === 'helm_jug') { block(x, -5.6, -0.6, 11.2, 5.6, sh(col, -0.2), 1); x.fillStyle = '#0a0a0a'; x.fillRect(-4.4, 1.2, 8.8, 1.0); x.fillStyle = 'rgba(255,60,40,0.85)'; x.fillRect(-1.2, 1.4, 2.4, 0.6); for (const gx of [-4, 4]) screw(x, gx, 3.6, 0.5); }
      else if (id === 'helm_samurai') { for (let i = 0; i < 3; i++) block(x, -8 + i * 0.4, 2.6 + i * 1.5, 16 - i * 0.8, 1.6, sh(col, -0.1 * i), 0.4); for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * 1, -5); x.quadraticCurveTo(sd * 6, -8, sd * 8, -10); x.quadraticCurveTo(sd * 4, -6.5, sd * 1.5, -3.5); x.closePath(); x.fillStyle = vgrad(x, -10, -3, '#f2c14e'); x.fill(); outline(x); } }
      else { block(x, -8, 2.2, 16, 1.6, sh(col, -0.25), 0.6); x.strokeStyle = 'rgba(0,0,0,0.3)'; x.lineWidth = 0.2; x.beginPath(); for (let i = -6; i <= 6; i += 2) { x.moveTo(i, -5.5); x.lineTo(i * 1.2, 2.2); } x.stroke(); x.strokeStyle = '#2a2a24'; x.lineWidth = 0.5; x.beginPath(); x.moveTo(-6.4, 3.6); x.quadraticCurveTo(0, 8, 6.4, 3.6); x.stroke(); }
    },
    chest(x, a, id) {
      const col = a.color;
      const torso = [[-6, -7.5], [-2.2, -8.4], [2.2, -8.4], [6, -7.5], [8.6, -4.5], [7.6, -1.2], [6.2, -2.4], [6.2, 8], [-6.2, 8], [-6.2, -2.4], [-7.6, -1.2], [-8.6, -4.5]];
      if (id === 'chest_seraph') glow(x, 0, 0, 10, '255,245,210', 0.6);
      poly(x, torso, col);
      x.save(); path(x, torso); x.clip();
      if (id === 'chest_hoodie' || id === 'chest_leather') {
        x.fillStyle = id === 'chest_hoodie' ? '#eef0f2' : '#2a1a10'; x.beginPath(); x.moveTo(-2.2, -8.4); x.lineTo(0, -3.6); x.lineTo(2.2, -8.4); x.closePath(); x.fill();
        x.strokeStyle = '#c8c8c0'; x.lineWidth = 0.3; x.beginPath(); x.moveTo(0, -3.6); x.lineTo(0, 8); x.stroke();
        x.fillStyle = 'rgba(0,0,0,0.3)'; T.FX.rr(x, -5, 2.4, 3.2, 2.6, 0.5); T.FX.rr(x, 1.8, 2.4, 3.2, 2.6, 0.5);
        if (id === 'chest_leather') { x.fillStyle = sh(col, 0.15); x.beginPath(); x.moveTo(-2.2, -8.4); x.lineTo(-4.2, -2); x.lineTo(-0.6, -4.4); x.closePath(); x.fill(); x.beginPath(); x.moveTo(2.2, -8.4); x.lineTo(4.2, -2); x.lineTo(0.6, -4.4); x.closePath(); x.fill(); }
      } else if (id === 'chest_samurai') { for (let r = 0; r < 6; r++) { x.fillStyle = r % 2 ? sh(col, -0.15) : col; x.fillRect(-7, -6 + r * 2.4, 14, 2.2); x.fillStyle = '#e3b23c'; for (let c2 = -6; c2 < 7; c2 += 1.6) x.fillRect(c2, -5.2 + r * 2.4, 0.4, 0.8); } }
      else if (id === 'chest_aztec') { for (let r = 0; r < 4; r++) for (let c2 = -3; c2 < 3; c2++) block(x, c2 * 2.2 + 0.1, -5 + r * 3, 2.0, 2.8, r % 2 ? '#2fb070' : col, 0.4, 0.2); x.beginPath(); x.arc(0, -1, 2.4, 0, TAU); x.fillStyle = vgrad(x, -3.4, 1.4, '#e3b23c'); x.fill(); outline(x); }
      else if (id === 'chest_seraph') { x.strokeStyle = '#e3b23c'; x.lineWidth = 0.5; x.beginPath(); x.moveTo(0, -8); x.lineTo(0, 8); x.moveTo(-6, -1); x.quadraticCurveTo(0, 2, 6, -1); x.stroke(); }
      else { // tactical vests
        x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(-6, -2, 12, 0.5);
        for (const px of [-5, -1.6, 1.8]) { block(x, px, 1.0, 3.0, 3.6, sh(col, 0.08), 0.5, 0.15); x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(px + 0.4, 1.8, 2.2, 0.3); }
        block(x, -2.6, -6.2, 5.2, 2.8, sh(col, -0.15), 0.4, 0.1);
        if (id === 'chest_jug') { for (const py of [-6.5, -1, 4.2]) block(x, -6.5, py, 13, 0.9, '#6a6e74', 0.3, 0.3); }
      }
      x.restore();
    },
    legs(x, a, id) {
      const col = a.color, legs = [[-6, -8], [6, -8], [6.4, 8.5], [1.2, 8.5], [0, -1.5], [-1.2, 8.5], [-6.4, 8.5]];
      poly(x, legs, col);
      x.save(); path(x, legs); x.clip();
      block(x, -6.2, -8.2, 12.4, 1.8, sh(col, -0.3), 0.2, 0.1); x.fillStyle = '#c9a23f'; x.fillRect(-0.4, -7.8, 0.8, 1.0);
      x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 0.2; x.setLineDash([0.5, 0.4]); x.beginPath(); x.moveTo(-3.6, -6); x.lineTo(-3.8, 8.4); x.moveTo(3.6, -6); x.lineTo(3.8, 8.4); x.stroke(); x.setLineDash([]);
      if (id === 'legs_cargo') { block(x, -6.4, 0, 2.6, 3.2, sh(col, 0.1), 0.4); block(x, 3.8, 0, 2.6, 3.2, sh(col, 0.1), 0.4); }
      if (id === 'legs_tactical' || id === 'legs_greaves' || id === 'legs_samurai') { const kc = id === 'legs_greaves' ? '#8a9098' : id === 'legs_samurai' ? '#8a2424' : '#1a1c1a'; block(x, -5.8, 2.2, 4.2, 3.0, kc, 0.8, 0.3); block(x, 1.6, 2.2, 4.2, 3.0, kc, 0.8, 0.3); }
      x.restore();
    },
    boots(x, a, id) {
      const col = a.color;
      for (const ox of [-4.6, 4.6]) {
        x.save(); x.translate(ox, 0);
        poly(x, [[-3.4, -7], [0.6, -7], [0.8, 0.6], [4.4, 2.2], [4.6, 5], [-3.6, 5]], col);
        block(x, -3.8, 4.4, 8.6, 1.6, id === 'boots_sneak' ? '#e8e8e8' : '#141414', 0.5, 0.2);
        x.strokeStyle = id === 'boots_sneak' ? '#c8302a' : 'rgba(255,255,255,0.35)'; x.lineWidth = 0.35; x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(-1.6, -5 + i * 1.4); x.lineTo(0.4, -4.4 + i * 1.4); } x.stroke();
        if (id === 'boots_steel') block(x, 1.6, 1.4, 3.0, 2.8, '#8a9098', 0.8, 0.35);
        if (id === 'boots_sprint') { poly(x, [[-3.4, -4], [-7, -6.5], [-6.4, -3.6], [-7.4, -2.2], [-3.4, -1.6]], '#fff1b8'); }
        x.restore();
      }
    },
    gloves(x, a, id) {
      const col = a.color;
      poly(x, [[-5.4, 8], [-5.4, -1], [-7.6, -3.4], [-6.2, -4.6], [-3.6, -2.4], [-3.6, -7.6], [-1.8, -8.4], [-1.2, -3], [-0.6, -8.8], [1.2, -8.8], [1.2, -3], [2.0, -8.2], [3.8, -7.6], [3.4, -2.6], [4.6, -6.4], [6.2, -5.8], [5.6, 1], [4.8, 8]], col);
      if (id === 'gloves_finger') { x.fillStyle = sk; for (const [fx, fy] of [[-2.7, -7.6], [0.3, -8.4], [2.9, -7.6], [5.4, -5.8], [-6.9, -4.0]]) { x.beginPath(); x.arc(fx, fy, 0.9, 0, TAU); x.fill(); } }
      if (id === 'gloves_tac') { for (const fx of [-2.6, 0.3, 2.8]) block(x, fx - 1, -4.2, 2.0, 1.4, '#3a3d42', 0.4, 0.2); }
      if (id === 'gloves_reload') { x.fillStyle = '#c9a23f'; for (let i = 0; i < 4; i++) { x.fillRect(-4 + i * 2.2, 2.2, 1.2, 2.6); x.fillStyle = '#b02a1e'; x.fillRect(-4 + i * 2.2, 2.2, 1.2, 0.9); x.fillStyle = '#c9a23f'; } }
      block(x, -5.6, 5.4, 10.6, 2.6, sh(col, -0.25), 0.4, 0.1);
    },
    backpack(x, a, id) {
      const col = a.color;
      if (id === 'pack_heavy') { tube(x, -7, -9.4, 14, 3.0, '#5a4630'); }
      block(x, -6.4, -6.6, 12.8, 15.4, col, 2.4);
      block(x, -6.4, -6.6, 12.8, 5.0, sh(col, 0.12), 2.4, 0.2);
      block(x, -4, 1.6, 8, 5.2, sh(col, -0.2), 1.0, 0.1);
      x.fillStyle = '#d8b24a'; x.fillRect(-0.8, -2.2, 1.6, 1.2); x.fillRect(-0.8, 2.2, 1.6, 0.9);
      if (id === 'pack_tac') { x.fillStyle = 'rgba(0,0,0,0.35)'; for (let r = 0; r < 4; r++) x.fillRect(-6, -0.6 + r * 1.9, 12, 0.5); }
      x.strokeStyle = 'rgba(0,0,0,0.4)'; x.lineWidth = 0.22; x.setLineDash([0.5, 0.35]); x.strokeRect(-5.6, -5.8, 11.2, 13.8); x.setLineDash([]);
    },
  };
  const ITEM_ART = {
    item_bandage(x) { tube(x, -7, -4.4, 10, 8.8, '#ece6d6'); x.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = -6; i < 3; i += 1.2) x.fillRect(i, -4.4, 0.25, 8.8); x.beginPath(); x.ellipse(3, 0, 1.6, 4.4, 0, 0, TAU); x.fillStyle = '#d8d0bc'; x.fill(); outline(x); x.beginPath(); x.ellipse(3, 0, 0.6, 1.6, 0, 0, TAU); x.fillStyle = '#8a8070'; x.fill(); poly(x, [[3, 2], [8.6, 4.6], [8, 7], [3, 4.2]], '#ece6d6'); x.fillStyle = 'rgba(150,20,20,0.6)'; x.beginPath(); x.arc(-3, 1, 1.2, 0, TAU); x.fill(); },
    item_medkit(x) { block(x, -8, -5, 16, 11.6, '#e8eaec', 1.4, 0.3); block(x, -3, -7.6, 6, 2.8, '#8a8f96', 0.8); x.fillStyle = '#c0281e'; x.fillRect(-1.4, -3, 2.8, 7.6); x.fillRect(-4.2, -0.2, 8.4, 2.6); x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(-8, 3.6, 16, 3); },
    item_ammo(x) { block(x, -8.4, -2, 16.8, 9, '#4e5a3a', 0.8); x.fillStyle = '#e8d06a'; x.font = 'bold 2.6px sans-serif'; x.fillText('AMMO', -4.2, 3.6); for (let i = 0; i < 5; i++) { block(x, -6.4 + i * 2.8, -8, 1.8, 6.4, '#c9a23f', 0.4, 0.35); poly(x, [[-6.4 + i * 2.8, -8], [-5.5 + i * 2.8, -9.8], [-4.6 + i * 2.8, -8]], '#b87333'); } },
    item_adrenaline(x) { x.save(); x.rotate(-0.6); tube(x, -7, -1.6, 9, 3.2, '#d8e0e8'); x.fillStyle = 'rgba(255,60,60,0.75)'; x.fillRect(-6.4, -1.1, 6, 2.2); glow(x, -3.4, 0, 3, '255,80,80', 0.45); block(x, -9, -2.4, 2, 4.8, '#6a7480', 0.3); x.fillStyle = '#9aa2aa'; x.fillRect(-11.6, -0.3, 2.6, 0.6); block(x, 2, -2.2, 1.4, 4.4, '#6a7480', 0.3); x.strokeStyle = '#c8ced6'; x.lineWidth = 0.35; x.beginPath(); x.moveTo(3.4, 0); x.lineTo(9.4, 0); x.stroke(); x.restore(); },
    item_frag(x) { x.beginPath(); x.ellipse(0, 1.6, 6, 6.8, 0, 0, TAU); x.fillStyle = vgrad(x, -5, 8.4, '#4e5a36'); x.fill(); outline(x); x.strokeStyle = 'rgba(0,0,0,0.4)'; x.lineWidth = 0.3; x.beginPath(); for (let i = -4; i <= 4; i += 2) { x.moveTo(-6, i + 1.6); x.lineTo(6, i + 1.6); x.moveTo(i, -5); x.lineTo(i, 8.4); } x.stroke(); block(x, -2.4, -7.6, 4.8, 3.2, '#8a8f96', 0.5); x.strokeStyle = '#c9a23f'; x.lineWidth = 0.5; x.beginPath(); x.arc(4.6, -7, 1.8, 0, TAU); x.stroke(); poly(x, [[2.4, -6.4], [7.6, -2.6], [7, -1.6], [2.4, -4.6]], '#6a7078'); },
    item_molotov(x) { x.beginPath(); x.moveTo(-1.6, -4); x.lineTo(1.6, -4); x.lineTo(1.6, -1.6); x.quadraticCurveTo(5.6, 0, 5.6, 4); x.lineTo(5.6, 8.6); x.lineTo(-5.6, 8.6); x.lineTo(-5.6, 4); x.quadraticCurveTo(-5.6, 0, -1.6, -1.6); x.closePath(); x.fillStyle = 'rgba(80,140,60,0.75)'; x.fill(); outline(x); x.fillStyle = 'rgba(220,150,40,0.65)'; x.fillRect(-5.4, 3.6, 10.8, 4.8); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(-4.2, 0.8, 1, 6.4); poly(x, [[-1.4, -4], [1.4, -4], [2.4, -7.6], [-0.4, -6.2]], '#d8c8a8'); glow(x, 1.2, -8, 5, '255,140,40', 0.85); poly(x, [[-0.6, -6.6], [1.2, -10.4], [2.8, -6.6]], '#ffb43a'); },
    item_barricade(x) { for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 3 - (r === 0 ? 1 : 0); c2++) { const off = r === 0 ? 2.8 : 0; block(x, -8 + c2 * 5.4 + off, 4 - r * 4.6, 5.2, 4.2, ['#8a7a56', '#958562', '#7e6e4c'][(r + c2) % 3], 1.8); } },
  };
  const TRAP_ART = {
    trap_bear(x) { x.beginPath(); x.arc(0, 0, 8, 0, TAU); x.strokeStyle = '#1a1a1a'; x.lineWidth = 1.6; x.stroke(); x.strokeStyle = '#8a8f96'; x.lineWidth = 1.0; x.stroke(); x.fillStyle = '#c8ced6'; for (let i = 0; i < 14; i++) { const a2 = i / 14 * TAU; x.beginPath(); x.moveTo(Math.cos(a2 - 0.12) * 7.4, Math.sin(a2 - 0.12) * 7.4); x.lineTo(Math.cos(a2) * 4.6, Math.sin(a2) * 4.6); x.lineTo(Math.cos(a2 + 0.12) * 7.4, Math.sin(a2 + 0.12) * 7.4); x.fill(); } block(x, -2, -2, 4, 4, '#6a6e74', 0.6); screw(x, 0, 0, 0.8); x.strokeStyle = '#4a4a4a'; x.lineWidth = 0.5; x.beginPath(); x.moveTo(8, 0); x.lineTo(10, 3); x.stroke(); },
    trap_spike(x) { x.save(); x.rotate(-0.3); woodBlock(x, -9, -3, 18, 6, '#7a5a34'); for (let i = -7; i <= 7; i += 2.4) for (const yy of [-1.4, 1.4]) { x.fillStyle = '#c8ced6'; x.beginPath(); x.arc(i, yy, 0.7, 0, TAU); x.fill(); x.strokeStyle = '#c8ced6'; x.lineWidth = 0.35; x.beginPath(); x.moveTo(i, yy); x.lineTo(i + 0.8, yy - 2); x.stroke(); } x.restore(); },
    trap_barbed(x) { x.strokeStyle = '#8a8f96'; x.lineWidth = 0.45; x.beginPath(); for (let i = -9; i < 9; i += 1.2) { x.moveTo(i + 2.6, 0); x.ellipse(i + 1.3, 0, 1.3, 4.4, 0.3, 0, TAU); } x.stroke(); x.fillStyle = '#c8ced6'; for (let i = -8; i < 9; i += 2.4) { x.fillRect(i - 0.8, -0.2, 1.6, 0.4); x.fillRect(i - 0.2, -0.8, 0.4, 1.6); } },
    trap_fire(x) { tube(x, -4.6, -4, 9.2, 11, '#a8321e'); block(x, -3, -6, 6, 2.2, '#3a3d42', 0.4); glow(x, 0, -8, 5, '255,140,40', 0.8); poly(x, [[-2, -6.2], [0, -10.4], [2, -6.2]], '#ffb43a'); x.fillStyle = '#e0c040'; x.beginPath(); x.moveTo(0, -1); x.lineTo(2.4, 3.6); x.lineTo(-2.4, 3.6); x.closePath(); x.fill(); },
    trap_claymore(x) { x.beginPath(); x.moveTo(-8, -3); x.quadraticCurveTo(0, -6, 8, -3); x.lineTo(7.4, 4); x.quadraticCurveTo(0, 2, -7.4, 4); x.closePath(); x.fillStyle = vgrad(x, -6, 4, '#4e5a36'); x.fill(); outline(x); x.fillStyle = '#d8d0a0'; x.font = 'bold 1.6px sans-serif'; x.fillText('FRONT TOWARD', -6, -0.8); x.fillText('ENEMY', -2.6, 1.4); x.strokeStyle = '#2a2a24'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(-5, 4); x.lineTo(-6.4, 8); x.moveTo(5, 4); x.lineTo(6.4, 8); x.stroke(); block(x, -1, -6, 2, 1.6, '#1a1a1a', 0.3); },
    trap_electric(x) { block(x, -8.4, -6, 16.8, 12, '#2e3238', 1); x.strokeStyle = 'rgba(95,198,232,0.6)'; x.lineWidth = 0.3; x.beginPath(); for (let i = -7; i <= 7; i += 2.8) { x.moveTo(i, -5); x.lineTo(i, 5); x.moveTo(-7.6, i * 0.6); x.lineTo(7.6, i * 0.6); } x.stroke(); for (const [gx, gy] of [[-6, -4], [6, -4], [-6, 4], [6, 4]]) screw(x, gx, gy, 0.8); glow(x, 0, 0, 7, '90,200,255', 0.65); x.strokeStyle = '#dff6ff'; x.lineWidth = 0.4; x.beginPath(); x.moveTo(-5, -2); x.lineTo(-1, 0.6); x.lineTo(-2.4, 1.6); x.lineTo(5, 2.6); x.stroke(); },
    turret(x, t) { x.strokeStyle = '#141612'; x.lineWidth = 1.2; x.beginPath(); for (const a2 of [0.6, 2.6, 4.6]) { x.moveTo(0, 2); x.lineTo(Math.cos(a2) * 8, 2 + Math.sin(a2) * 5.5); } x.stroke(); block(x, -4.6, -2, 9.2, 6, '#3a3d42', 1.2); block(x, -3.6, -5.6, 7.6, 5, t.color, 1.0, 0.3); x.fillStyle = '#ff3a2a'; x.beginPath(); x.arc(-1.4, -3.2, 0.7, 0, TAU); x.fill(); if (t.mode === 'flame') { tube(x, 3.6, -4.4, 5.6, 2.4, '#2a2c30'); glow(x, 9.4, -3.2, 2.4, '255,140,40', 0.8); } else if (t.mode === 'slow') { tube(x, 3.6, -4.2, 5.2, 2, '#9fd8f0'); glow(x, 8.8, -3.2, 2.4, '150,220,255', 0.8); } else { tube(x, 3.6, -4.0, 6.4, 1.2, '#1a1a1a'); tube(x, 3.6, -2.6, 6.4, 1.2, '#1a1a1a'); } },
  };
  const ATT_ART = {
    att_extmag(x) { banana(x, -2.6, -8, 4.4, 15, 2.6, '#1d1f22'); },
    att_reddot(x) { block(x, -7, -3, 12, 6.4, '#1c1e21', 1.4); x.fillStyle = 'rgba(120,200,255,0.35)'; x.fillRect(4.6, -2.2, 0.8, 4.8); glow(x, 1, 0.2, 3, '255,40,30', 0.9); rail(x, -7, 3.6, 12); },
    att_grip(x) { block(x, -3, -6, 6, 1.6, '#1d1f22', 0.3); poly(x, [[-2.4, -4.4], [2.4, -4.4], [2, 8], [-2, 8]], '#26282c'); x.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < 5; i++) x.fillRect(-2, -2.4 + i * 2, 4, 0.5); },
    att_longbarrel(x) { tube(x, -9.6, -1.2, 19.2, 2.4, '#2a2c30'); brake(x, 7.6, -1.8, 2.4, 3.6); },
    att_suppressor(x) { tube(x, -9, -2.6, 17, 5.2, '#2a2c30'); x.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = -6; i < 7; i += 3) x.fillRect(i, -2.6, 0.4, 5.2); },
    att_hollow(x) { block(x, -2.4, -2, 4.8, 9, '#c9a23f', 0.5, 0.35); x.beginPath(); x.moveTo(-2.4, -2); x.quadraticCurveTo(0, -9, 2.4, -2); x.closePath(); x.fillStyle = vgrad(x, -8, -2, '#b87333'); x.fill(); outline(x); x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(0, -6, 0.9, 0, TAU); x.fill(); },
    att_ap(x) { block(x, -2.4, -2, 4.8, 9, '#c9a23f', 0.5, 0.35); x.beginPath(); x.moveTo(-2.4, -2); x.lineTo(0, -10); x.lineTo(2.4, -2); x.closePath(); x.fillStyle = vgrad(x, -10, -2, '#8a9098'); x.fill(); outline(x); },
    att_incendiary(x) { glow(x, 0, -4, 7, '255,120,30', 0.7); block(x, -2.4, -2, 4.8, 9, '#c9a23f', 0.5, 0.35); x.beginPath(); x.moveTo(-2.4, -2); x.quadraticCurveTo(0, -9, 2.4, -2); x.closePath(); x.fillStyle = vgrad(x, -8, -2, '#c8281e'); x.fill(); outline(x); poly(x, [[-1.6, -6.4], [0, -10.6], [1.6, -6.4]], '#ffb43a'); },
  };
  function outlined(c, px) { // dark silhouette outline (px) around an icon canvas
    const o = cv(c.width, c.height);
    for (const [dx, dy] of [[-px, 0], [px, 0], [0, -px], [0, px], [-px, -px], [px, px], [-px, px], [px, -px]]) o.x.drawImage(c, dx, dy);
    o.x.globalCompositeOperation = 'source-in'; o.x.fillStyle = 'rgba(4,4,6,0.9)'; o.x.fillRect(0, 0, o.c.width, o.c.height);
    o.x.globalCompositeOperation = 'source-over'; o.x.drawImage(c, 0, 0); return o.c;
  }
  const ART_CACHE = {};
  S.iconArt = function (id, size) {
    size = size || 40; const key = id + '@' + size; if (ART_CACHE[key]) return ART_CACHE[key];
    const kind = T.kindOf(id), d = T.lookup(id) || {};
    let { c, x } = cv(size, size); x.imageSmoothingEnabled = true;
    if (kind === 'weapon') { S.drawGunFit(x, id, size / 2, size / 2, size * 1.12, size * 1.05); return (ART_CACHE[key] = c); }
    x.setTransform(size / 22, 0, 0, size / 22, size / 2, size / 2); x.lineJoin = 'round'; x.lineCap = 'round';
    let drew = true;
    try {
      if (kind === 'armor') { const f = ARMOR_ART[d.slot]; if (f) f(x, d, id); else drew = false; }
      else if (kind === 'item') { const f = ITEM_ART[id]; if (f) f(x, d); else drew = false; }
      else if (kind === 'trap') { if (d.effect === 'turret') TRAP_ART.turret(x, d); else if (TRAP_ART[id]) TRAP_ART[id](x, d); else drew = false; }
      else if (kind === 'attach') { const f = ATT_ART[id]; if (f) f(x, d); else drew = false; }
      else if (kind === 'pet') { x.save(); x.rotate(-Math.PI / 2); x.scale(0.62, 0.62); S.drawPet(x, { def: d, animPhase: 1.2, bob: 0 }); x.restore(); }
      else drew = false;
    } catch (e) { console.warn('icon art', id, e); drew = false; }
    if (!drew) return null;
    c = outlined(c, Math.max(1, Math.round(size / 40)));
    return (ART_CACHE[key] = c);
  };
  const ICON2 = {};
  // every caller gets its own canvas (a DOM canvas can only live in one card at a time)
  S.icon = function (id, size) {
    size = size || 40; const m = iconMaster(id, size), out = cv(m.width, m.height); out.x.drawImage(m, 0, 0); return out.c;
  };
  function iconMaster(id, size) {
    const key = id + '@' + size; if (ICON2[key]) return ICON2[key];
    const kind = T.kindOf(id), d = T.lookup(id) || {};
    if (kind === 'companion') return (ICON2[key] = oldIcon(id, size));
    const art = S.iconArt(id, size); if (!art) return (ICON2[key] = oldIcon(id, size));
    const { c, x } = cv(size, size), rc = (T.RARITY[d.rarity] || T.RARITY.common).color;
    const bg = x.createLinearGradient(0, 0, 0, size); bg.addColorStop(0, '#1a2016'); bg.addColorStop(1, '#070906'); x.fillStyle = bg; x.fillRect(0, 0, size, size);
    const gl = x.createRadialGradient(size / 2, size * 0.62, 0, size / 2, size * 0.62, size * 0.62);
    gl.addColorStop(0, T.FX.rgba(rc, d.rarity === 'common' ? 0.12 : 0.34)); gl.addColorStop(1, T.FX.rgba(rc, 0)); x.fillStyle = gl; x.fillRect(0, 0, size, size);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.ellipse(size / 2, size * 0.84, size * 0.34, size * 0.07, 0, 0, TAU); x.fill();
    if (kind === 'weapon') { x.save(); x.shadowColor = 'rgba(255,240,215,0.55)'; x.shadowBlur = Math.max(2, size / 14); x.drawImage(art, 0, 0); x.restore(); }
    x.drawImage(art, 0, 0);
    x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect(0, 0, size, size * 0.42);
    return (ICON2[key] = c);
  }

  // big shop showcase: spotlight, rarity glow, reflective floor
  S.showcase = function (id, w, h) {
    const { c, x } = cv(w, h), d = T.lookup(id) || {}, kind = T.kindOf(id), rc = (T.RARITY[d.rarity] || T.RARITY.common).color;
    const bg = x.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#141a12'); bg.addColorStop(0.7, '#0a0d09'); bg.addColorStop(1, '#050605'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
    const sp = x.createRadialGradient(w / 2, h * 0.1, 0, w / 2, h * 0.45, h * 0.9); sp.addColorStop(0, 'rgba(255,250,235,0.16)'); sp.addColorStop(1, 'rgba(255,250,235,0)'); x.fillStyle = sp; x.fillRect(0, 0, w, h);
    const gl = x.createRadialGradient(w / 2, h * 0.72, 0, w / 2, h * 0.72, w * 0.5); gl.addColorStop(0, T.FX.rgba(rc, d.rarity === 'common' ? 0.16 : 0.42)); gl.addColorStop(1, T.FX.rgba(rc, 0)); x.fillStyle = gl; x.fillRect(0, 0, w, h);
    const floorY = h * 0.78;
    x.fillStyle = 'rgba(255,255,255,0.06)'; x.fillRect(0, floorY, w, 1);
    const art = cv(w, h); art.x.imageSmoothingEnabled = true;
    if (kind === 'weapon') S.drawGunFit(art.x, id, w / 2, floorY - h * 0.3, w - 24, h * 0.62);
    else { const ic = S.iconArt(id, Math.round(h * 0.7)) || iconMaster(id, Math.round(h * 0.7)); art.x.drawImage(ic, (w - ic.width) / 2, floorY - ic.height - 2); }
    // reflection
    const rf = cv(w, h); rf.x.translate(0, floorY * 2); rf.x.scale(1, -1); rf.x.drawImage(art.c, 0, 0); rf.x.setTransform(1, 0, 0, 1, 0, 0);
    rf.x.globalCompositeOperation = 'destination-in'; const fade = rf.x.createLinearGradient(0, floorY, 0, h); fade.addColorStop(0, 'rgba(0,0,0,0.32)'); fade.addColorStop(1, 'rgba(0,0,0,0)'); rf.x.fillStyle = fade; rf.x.fillRect(0, 0, w, h);
    x.drawImage(rf.c, 0, 0);
    x.fillStyle = 'rgba(0,0,0,0.45)'; x.beginPath(); x.ellipse(w / 2, floorY + 2, w * 0.3, 3.5, 0, 0, TAU); x.fill();
    x.drawImage(art.c, 0, 0);
    x.strokeStyle = T.FX.rgba(rc, 0.5); x.lineWidth = 1; x.strokeRect(0.5, 0.5, w - 1, h - 1);
    return c;
  };
})(window.TAC);
