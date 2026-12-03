// THEY ARE COMING — Portraits 2.0
// Hand-built vector illustrations (bezier paths, soft volume shading, ink outlines) for every person
// in the game: Crazy Dave, the survivor's full-body loadout figure (every armour set), and the
// Medic / Soldier / Engineer partners (bust portraits + full-body squad figures).
// Loaded after guns.js; replaces the old pixel portraits on window.TAC.Sprites.
(function (T) {
  'use strict';
  const S = T.Sprites, TAU = Math.PI * 2;
  const OL = '#1e120e', LW = 0.5;

  // ---------------------------------------------------------------- colour
  const RGB = {};
  function rgbOf(c) {
    let r = RGB[c]; if (r) return r;
    if (c[0] === '#') { let h = c.slice(1); if (h.length === 3) h = h.replace(/./g, m => m + m); r = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
    else { const m = c.match(/[\d.]+/g) || [128, 128, 128]; r = [+m[0], +m[1], +m[2]]; }
    return (RGB[c] = r);
  }
  function mix(a, b, t) { const p = rgbOf(a), q = rgbOf(b); return 'rgb(' + Math.round(p[0] + (q[0] - p[0]) * t) + ',' + Math.round(p[1] + (q[1] - p[1]) * t) + ',' + Math.round(p[2] + (q[2] - p[2]) * t) + ')'; }
  const dk = (c, t) => mix(c, '#1d1020', t);   // hue-shifted shadow
  const lt = (c, t) => mix(c, '#fff7ea', t);   // warm highlight
  const al = (c, a) => { const p = rgbOf(c); return 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + a + ')'; };

  // ---------------------------------------------------------------- drawing kit
  const PC = new Map();
  const pth = d => { let p = PC.get(d); if (!p) { p = new Path2D(d); PC.set(d, p); } return p; };
  const asP = d => (typeof d === 'string' ? pth(d) : d);
  function F(x, d, fill, ol, lw) { const p = asP(d); if (fill) { x.fillStyle = fill; x.fill(p); } if (ol) { x.strokeStyle = ol; x.lineWidth = lw || LW; x.stroke(p); } return p; }
  function Ln(x, d, col, lw) { x.strokeStyle = col; x.lineWidth = lw; x.stroke(asP(d)); }
  function lin(x, x0, y0, x1, y1, st) { const g = x.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < st.length; i += 2) g.addColorStop(st[i], st[i + 1]); return g; }
  function rad(x, cx, cy, r, st, fx, fy) { const g = x.createRadialGradient(fx == null ? cx : fx, fy == null ? cy : fy, 0, cx, cy, r); for (let i = 0; i < st.length; i += 2) g.addColorStop(st[i], st[i + 1]); return g; }
  function clip(x, d, fn) { x.save(); x.clip(asP(d)); fn(); x.restore(); }
  function wash(x, d, style) { clip(x, d, () => { x.fillStyle = style; x.fillRect(-80, -80, 160, 160); }); }
  function E(x, cx, cy, rx, ry, fill, ol, lw, rot) { x.beginPath(); x.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (ol) { x.strokeStyle = ol; x.lineWidth = lw || LW; x.stroke(); } }
  function both(x, fn) { fn(1); x.save(); x.scale(-1, 1); fn(-1); x.restore(); }
  const r2 = n => Math.round(n * 100) / 100;
  // closed polygon whose edges bow gently (spiky hair, feathers, tufts)
  function curvy(pts, bend) {
    let d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], k = b[2] != null ? b[2] : bend;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
      d += ' Q' + r2(mx + dy * k) + ' ' + r2(my - dx * k) + ' ' + b[0] + ' ' + b[1];
    }
    return d + 'Z';
  }
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function speckle(x, d, n, col, r, seed, box) {
    const R = rng(seed);
    clip(x, d, () => { x.fillStyle = col; for (let i = 0; i < n; i++) { const px = box[0] + R() * (box[2] - box[0]), py = box[1] + R() * (box[3] - box[1]); x.beginPath(); x.arc(px, py, r * (0.55 + R() * 0.7), 0, TAU); x.fill(); } });
  }
  // a shape with soft volume: base, key light upper-left, core shadow lower-right, ink outline
  function vol(x, d, base, o) {
    o = o || {};
    const p = F(x, d, base), b = o.box || [-10, -10, 10, 10];
    clip(x, p, () => {
      x.fillStyle = lin(x, b[0], b[1], b[2], b[3], [0, al(lt(base, o.hi == null ? 0.32 : o.hi), 0.95), 0.42, al(base, 0), 0.6, al(base, 0), 1, al(dk(base, o.lo == null ? 0.45 : o.lo), 0.9)]);
      x.fillRect(b[0] - 2, b[1] - 2, b[2] - b[0] + 4, b[3] - b[1] + 4);
      if (o.gloss) { x.fillStyle = lin(x, b[0], 0, b[2], 0, [0, 'rgba(255,255,255,0)', 0.28, 'rgba(255,255,255,0)', 0.34, 'rgba(255,255,255,' + o.gloss + ')', 0.42, 'rgba(255,255,255,0)', 1, 'rgba(255,255,255,0)']); x.fillRect(b[0] - 2, b[1] - 2, b[2] - b[0] + 4, b[3] - b[1] + 4); }
    });
    if (o.ol !== false) F(x, p, null, o.ol || OL, o.lw || LW);
    return p;
  }
  function metal(x, x0, x1, base) { // brushed metal horizontal gradient
    return lin(x, x0, 0, x1, 0, [0, dk(base, 0.5), 0.16, lt(base, 0.7), 0.3, base, 0.58, dk(base, 0.3), 0.8, lt(base, 0.45), 1, dk(base, 0.55)]);
  }
  function cross(x, cx, cy, s, col) { const a = s * 0.32; x.fillStyle = col; x.fillRect(cx - a, cy - s, a * 2, s * 2); x.fillRect(cx - s, cy - a, s * 2, a * 2); }

  // ---------------------------------------------------------------- face kit (head space)
  // head space: eye line y≈0, hairline ≈ -9, crown ≈ -14, chin ≈ +11, cheek half-width ≈ 9.4
  const EAR = 'M8.9 -2.2 C10.6 -3.4 12 -2.4 11.8 -0.2 C11.6 2.2 10.6 4 9 4.4 C8.8 2 8.8 0 8.9 -2.2Z';
  const EAR_IN = 'M9.7 -0.9 C10.7 -1.5 11.1 0 10.5 1.5';
  function ears(x, skin) { both(x, () => { const p = F(x, EAR, skin); wash(x, p, lin(x, 9, 0, 12, 0, [0, al(dk(skin, 0.35), 0.6), 1, al(skin, 0)])); F(x, p, null, OL, LW); Ln(x, EAR_IN, al(dk(skin, 0.45), 0.85), 0.36); }); }
  function paintFace(x, d, skin, o) {
    o = o || {};
    const p = F(x, d, skin);
    clip(x, p, () => {
      x.fillStyle = rad(x, -2.6, -4.2, 13.5, [0, al(lt(skin, 0.3), 1), 0.5, al(lt(skin, 0.1), 0.45), 1, al(skin, 0)]); x.fillRect(-15, -17, 30, 32);
      x.fillStyle = lin(x, -10, 0, 10.5, 0, [0, al(dk(skin, 0.3), 0), 0.58, al(dk(skin, 0.3), 0), 1, al(dk(skin, 0.36), 0.85)]); x.fillRect(-15, -17, 30, 32);
      x.fillStyle = lin(x, 0, 3, 0, 12, [0, al(dk(skin, 0.3), 0), 1, al(dk(skin, 0.4), 0.5)]); x.fillRect(-15, -17, 30, 32);
      if (o.blush) both(x, () => { x.fillStyle = rad(x, 5.7, 3.9, 3.5, [0, al(o.blush, o.blushA || 0.5), 1, al(o.blush, 0)]); x.fillRect(1, -1, 10, 10); });
      if (o.extra) o.extra(p);
    });
    F(x, p, null, o.ol || OL, o.lw || LW);
    return p;
  }
  // one eye (eye centre o.x,o.y). side = +1 / -1 when mirrored by both() so pupils look the same way
  function eye(x, o, side) {
    side = side || 1;
    const w = o.w, h = o.h, ol = o.ol || OL;
    x.save(); x.translate(o.x, o.y); if (o.tilt) x.rotate(o.tilt);
    if (o.closed) {
      const up = o.closed === 'happy';
      Ln(x, 'M' + r2(-w / 2) + ' ' + r2(0.1 * h) + ' Q0 ' + r2(up ? -0.55 * h : 0.5 * h) + ' ' + r2(w / 2) + ' ' + r2(-0.04 * h), ol, o.lidW || 0.75);
      if (o.lash) Ln(x, 'M' + r2(w / 2) + ' ' + r2(-0.04 * h) + ' L' + r2(w / 2 + 0.9) + ' ' + r2(-0.5 * h), ol, 0.45);
      x.restore(); return;
    }
    const ot = o.outerUp == null ? 0.1 : o.outerUp, dr = (o.droop || 0) * h;
    const sc = 'M' + r2(-w / 2) + ' ' + r2(0.12 * h) + ' C' + r2(-w * 0.22) + ' ' + r2(-0.62 * h) + ' ' + r2(w * 0.26) + ' ' + r2(-0.66 * h) + ' ' + r2(w / 2) + ' ' + r2(-ot * h) +
      ' C' + r2(w * 0.3) + ' ' + r2(0.58 * h) + ' ' + r2(-w * 0.22) + ' ' + r2(0.6 * h) + ' ' + r2(-w / 2) + ' ' + r2(0.12 * h) + 'Z';
    const lidC = ' C' + r2(-w * 0.22) + ' ' + r2(-0.62 * h + dr) + ' ' + r2(w * 0.26) + ' ' + r2(-0.66 * h + dr) + ' ' + r2(w / 2 + 0.2) + ' ' + r2(-ot * h);
    const p = F(x, sc, o.sclera || '#fbf8f4');
    clip(x, p, () => {
      const R = o.ir, ix = (o.look || 0) * side * w * (o.lookAmt || 0.17), iy = (o.lookY || 0) * h * 0.14 + 0.05 * h, sq = o.irisSq || 1.06;
      if (o.veins) { x.strokeStyle = 'rgba(200,60,60,0.45)'; x.lineWidth = 0.14; x.beginPath(); x.moveTo(-w / 2, 0.1 * h); x.lineTo(-w * 0.25, 0); x.lineTo(-w * 0.18, 0.18 * h); x.moveTo(w / 2, 0); x.lineTo(w * 0.3, 0.12 * h); x.stroke(); }
      E(x, ix, iy, R, R * sq, lin(x, 0, iy - R, 0, iy + R, [0, dk(o.iris, 0.55), 0.45, o.iris, 1, lt(o.iris, 0.5)]));
      if (R > 1.2) { x.strokeStyle = al(lt(o.iris, 0.5), 0.35); x.lineWidth = 0.12; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.beginPath(); x.moveTo(ix + Math.cos(a) * R * 0.5, iy + Math.sin(a) * R * 0.5 * sq); x.lineTo(ix + Math.cos(a) * R * 0.92, iy + Math.sin(a) * R * 0.92 * sq); x.stroke(); } }
      E(x, ix, iy, R, R * sq, null, dk(o.iris, 0.65), 0.26);
      const pr = R * (o.pup || 0.46); E(x, ix, iy + R * 0.04, pr, pr * 1.08, o.pupil || '#0d0a14');
      x.fillStyle = lin(x, 0, -h * 0.62, 0, h * 0.12, [0, 'rgba(60,26,44,0.55)', 1, 'rgba(60,26,44,0)']); x.fillRect(-w, -h, w * 2, h * 1.2);
      if (dr) F(x, 'M' + r2(-w / 2 - 0.2) + ' ' + r2(0.14 * h) + lidC + ' L' + r2(w) + ' ' + r2(-h * 1.6) + ' L' + r2(-w) + ' ' + r2(-h * 1.6) + 'Z', o.skin || '#e8b890');
      E(x, ix - R * 0.36, iy - R * 0.42, R * 0.3, R * 0.3, 'rgba(255,255,255,0.95)');
      E(x, ix + R * 0.38, iy + R * 0.36, R * 0.13, R * 0.13, 'rgba(255,255,255,0.8)');
    });
    if (o.crease) Ln(x, 'M' + r2(-w * 0.32) + ' ' + r2(-0.8 * h + dr * 0.6) + ' Q' + r2(w * 0.12) + ' ' + r2(-1.02 * h + dr * 0.6) + ' ' + r2(w * 0.5) + ' ' + r2(-0.5 * h), al(dk(o.skin || '#e8b890', 0.45), 0.6), 0.26);
    Ln(x, 'M' + r2(-w / 2 - 0.15) + ' ' + r2(0.14 * h) + lidC, ol, o.lidW || 0.78);
    if (o.lash) {
      Ln(x, 'M' + r2(w / 2 - 0.2) + ' ' + r2(-ot * h) + ' Q' + r2(w / 2 + 0.7) + ' ' + r2(-ot * h - 0.2) + ' ' + r2(w / 2 + 1.15) + ' ' + r2(-ot * h - 0.95), ol, 0.5);
      Ln(x, 'M' + r2(w * 0.3) + ' ' + r2(-0.58 * h) + ' Q' + r2(w * 0.42) + ' ' + r2(-0.82 * h) + ' ' + r2(w * 0.5) + ' ' + r2(-0.98 * h), ol, 0.36);
    }
    Ln(x, 'M' + r2(-w * 0.12) + ' ' + r2(0.54 * h) + ' Q' + r2(w * 0.3) + ' ' + r2(0.52 * h) + ' ' + r2(w / 2 - 0.1) + ' ' + r2(0.04 * h), al(ol, 0.5), 0.28);
    if (o.bags) Ln(x, 'M' + r2(-w * 0.42) + ' ' + r2(0.82 * h) + ' Q' + r2(w * 0.02) + ' ' + r2(1.08 * h) + ' ' + r2(w * 0.46) + ' ' + r2(0.66 * h), al(dk(o.skin || '#c89870', 0.45), 0.7), 0.3);
    x.restore();
  }
  function paintHair(x, d, base, o) {
    o = o || {};
    const p = F(x, d, lin(x, 0, o.y0 == null ? -16 : o.y0, 0, o.y1 == null ? 10 : o.y1, [0, lt(base, 0.14), 0.5, base, 1, dk(base, 0.45)]));
    clip(x, p, () => {
      x.fillStyle = lin(x, -12, 0, 13, 0, [0, al(lt(base, 0.22), 0.35), 0.5, al(base, 0), 1, al(dk(base, 0.5), 0.62)]); x.fillRect(-30, -40, 60, 80);
      if (o.shine !== false) {
        x.strokeStyle = al(lt(base, 0.62), 0.7); x.lineWidth = o.shineW || 1.25;
        x.beginPath(); x.ellipse(o.sx == null ? -1 : o.sx, o.sy == null ? -5 : o.sy, o.srx || 8.4, o.sry || 7.2, 0, o.a0 || Math.PI * 1.08, o.a1 || Math.PI * 1.72); x.stroke();
        x.strokeStyle = al('#ffffff', 0.35); x.lineWidth = (o.shineW || 1.25) * 0.35; x.stroke();
      }
      if (o.strands) { x.strokeStyle = al(dk(base, 0.55), 0.6); x.lineWidth = 0.24; x.stroke(pth(o.strands)); x.save(); x.translate(0.35, 0.1); x.strokeStyle = al(lt(base, 0.45), 0.45); x.lineWidth = 0.16; x.stroke(pth(o.strands)); x.restore(); }
    });
    if (o.ol !== false) F(x, p, null, o.ol || OL, o.lw || LW);
    return p;
  }
  function neckBust(x, skin, hw) {
    const d = 'M' + -hw + ' 0.5 L' + r2(-hw - 0.4) + ' 11 Q0 13.4 ' + r2(hw + 0.4) + ' 11 L' + hw + ' 0.5Z';
    const p = F(x, d, skin);
    wash(x, p, lin(x, 0, 0.5, 0, 8, [0, al(dk(skin, 0.42), 0.95), 0.55, al(dk(skin, 0.2), 0.35), 1, al(skin, 0)]));
    wash(x, p, lin(x, -hw, 0, hw, 0, [0, al(skin, 0), 0.6, al(skin, 0), 1, al(dk(skin, 0.35), 0.6)]));
    Ln(x, 'M' + -hw + ' 0.5 L' + r2(-hw - 0.4) + ' 11 M' + hw + ' 0.5 L' + r2(hw + 0.4) + ' 11', OL, LW);
  }
  const BUST_SHOULDERS = 'M-19 27 L-19 19.6 C-18.6 15 -15.4 12.3 -10.6 11.3 L-4 9.8 C-2.6 10.7 -1.3 11.1 0 11.1 C1.3 11.1 2.6 10.7 4 9.8 L10.6 11.3 C15.4 12.3 18.6 15 19 19.6 L19 27Z';

  // ================================================================ MEDIC (field nurse)
  const MED = { hair: '#7e4529', skin: '#f8d6b8', iris: '#3b8de6', lip: '#e0707c', green: '#2fae4e' };
  const MED_BACK = 'M0 -14.6 C8.4 -14.6 12.4 -9 12.2 -2.4 C12 3.6 12.8 7.6 13.8 11.4 C14.6 14.6 13 17.4 10.6 17.2 C11.2 15.4 10.2 13.8 9.2 12.6 L6.4 14 L-6.4 14 L-9.2 12.6 C-10.2 13.8 -11.2 15.4 -10.6 17.2 C-13 17.4 -14.6 14.6 -13.8 11.4 C-12.8 7.6 -12 3.6 -12.2 -2.4 C-12.4 -9 -8.4 -14.6 0 -14.6Z';
  const FACE_F = 'M0 -12.2 C6.2 -12.2 9.3 -8.4 9.3 -3 C9.3 1.8 8.3 5.2 6.1 7.7 C4.4 9.6 2.2 10.7 0 10.7 C-2.2 10.7 -4.4 9.6 -6.1 7.7 C-8.3 5.2 -9.3 1.8 -9.3 -3 C-9.3 -8.4 -6.2 -12.2 0 -12.2Z';
  const MED_BANGS = 'M-9.9 -1.5 C-10.9 -8.6 -7.2 -14.5 0.4 -14.5 C7.6 -14.5 11 -9.2 10.2 -1.8 C9.6 -4.6 8.6 -6.4 6.9 -7.4 C7 -5.6 6.5 -4.2 5.5 -3.2 C4.9 -5.6 3.7 -7.4 1.8 -8.4 C1.6 -6.4 0.7 -4.8 -0.6 -3.8 C-1.5 -6.2 -2.9 -7.9 -4.7 -8.6 C-4.7 -6.6 -5.4 -4.9 -6.7 -4.1 C-7.1 -5.7 -7.9 -6.9 -8.7 -7.4 C-9.1 -5.5 -9.6 -3.6 -9.9 -1.5Z';
  const MED_LOCK = 'M9.2 -7.4 C11.7 -2.2 11.6 4 10.5 10.6 C9.9 8.2 8.9 5.4 8.6 2.2 C8.5 -1 8.7 -4.2 9.2 -7.4Z';
  function medicBack(x) {
    paintHair(x, MED_BACK, MED.hair, { y0: -15, y1: 17, shine: false, strands: 'M-11 0 C-11.4 6 -12 10 -12.6 14 M11 0 C11.4 6 12 10 12.6 14 M-9.6 -6 C-10.6 0 -10.8 5 -11.6 9.4 M9.8 -5 C10.8 1 11 5 11.8 9' });
  }
  function medicFront(x, o) {
    o = o || {};
    ears(x, MED.skin);
    paintFace(x, FACE_F, MED.skin, { blush: '#f2808e', blushA: 0.42, extra: () => { x.save(); x.translate(0.3, 1.2); x.fillStyle = al(dk(MED.hair, 0.3), 0.3); x.fill(pth(MED_BANGS)); x.restore(); } });
    const ey = { x: 4.15, y: 0.7, w: 5.3, h: 4.7, ir: 1.92, iris: MED.iris, lash: true, outerUp: 0.14, skin: MED.skin, look: o.look || 0, crease: true };
    if (o.blink) ey.closed = 'happy';
    both(x, s => eye(x, ey, s));
    both(x, () => Ln(x, 'M1.9 -3.5 Q4.3 -5.1 6.9 -4.0', dk(MED.hair, 0.25), 0.62));
    Ln(x, 'M0.5 3.3 Q1.05 4.2 0.2 4.6', al(dk(MED.skin, 0.5), 0.75), 0.36);
    E(x, -0.3, 2.9, 0.32, 0.5, 'rgba(255,255,255,0.5)');
    const M = 'M-2.3 6.5 Q0 7.3 2.3 6.5 Q1.5 8.9 0 9 Q-1.5 8.9 -2.3 6.5Z';
    F(x, M, '#8c2f3c');
    clip(x, M, () => { x.fillStyle = '#fbf6f2'; x.fillRect(-3, 6, 6, 1.35); E(x, 0, 9.1, 1.4, 0.85, '#e46e7a'); });
    F(x, M, null, '#6a2430', 0.36);
    Ln(x, 'M-1.1 9.55 Q0 9.95 1.1 9.55', 'rgba(255,255,255,0.45)', 0.28);
    paintHair(x, MED_BANGS, MED.hair, { y0: -15, y1: -2, sx: -1, sy: -4, srx: 8.6, sry: 8.2, strands: 'M-3 -13.2 C-4 -11 -4.4 -9.6 -4.7 -8.6 M2 -13.6 C2.6 -11 2.2 -9.4 1.8 -8.4 M6.2 -12 C7 -10 7.2 -8.6 6.9 -7.4 M-7.4 -11 C-8 -9.6 -8.4 -8.4 -8.7 -7.4' });
    both(x, () => paintHair(x, MED_LOCK, MED.hair, { y0: -7, y1: 10, shine: false, strands: 'M9.6 -4 C10.6 0 10.4 5 10 8.6' }));
    // nurse cap
    x.save(); x.translate(0, 0.3); x.rotate(-0.06);
    const CAP = 'M-6.8 -12.6 L-6.1 -18.9 Q0 -20.5 6.1 -18.9 L6.8 -12.6 Q0 -14.2 -6.8 -12.6Z';
    vol(x, CAP, '#ffffff', { box: [-7, -20.5, 7, -12.5], hi: 0.1, lo: 0.28 });
    F(x, 'M-6.8 -12.6 Q0 -14.2 6.8 -12.6 L6.55 -14.6 Q0 -16.2 -6.55 -14.6Z', '#e2eaf3', OL, 0.34);
    cross(x, 0, -17.3, 1.75, MED.green); x.strokeStyle = dk(MED.green, 0.5); x.lineWidth = 0.18; x.strokeRect(-0.56, -19.05, 1.12, 3.5);
    x.restore();
  }
  function medicBust(x) {
    const sk = MED.skin;
    neckBust(x, sk, 3.2);
    F(x, 'M-4.2 9.4 C-2.6 11.8 -1.4 13.6 0 15.4 C1.4 13.6 2.6 11.8 4.2 9.4Z', dk(sk, 0.14));
    const U = 'M-19 27 L-19 19.6 C-18.6 15 -15.4 12.3 -10.6 11.3 L-4.2 9.4 C-2.6 11.8 -1.4 13.6 0 15.4 C1.4 13.6 2.6 11.8 4.2 9.4 L10.6 11.3 C15.4 12.3 18.6 15 19 19.6 L19 27Z';
    vol(x, U, '#f2f6fb', { box: [-19, 9, 19, 27], hi: 0.3, lo: 0.32 });
    Ln(x, 'M-12 14 Q-11 19 -12.6 26.5 M12.4 14.4 Q11.2 20 12.8 26.5 M-5 19.5 Q-4 23 -5.4 26.5 M5.6 20 Q6.4 23.4 5.2 26.5', al('#8aa0b8', 0.5), 0.34);
    both(x, () => { const LP = 'M4.2 9.4 L7.3 10.4 L2.8 18.5 L0 15.4 C1.4 13.6 2.6 11.8 4.2 9.4Z'; vol(x, LP, '#ffffff', { box: [0, 9, 7, 18], hi: 0.2, lo: 0.22, lw: 0.4 }); Ln(x, 'M7.05 10.65 L2.95 18.05', MED.green, 0.55); });
    F(x, 'M8.6 17.8 L13.6 17.4 L13.8 22.4 L8.9 22.8Z', '#e6edf5', al('#6a7e94', 0.8), 0.32);
    F(x, 'M10 15.6 L10.9 15.6 L10.9 18.6 L10 18.6Z', '#2a62c8', OL, 0.2); F(x, 'M11.6 15.9 L12.4 15.9 L12.4 18.6 L11.6 18.6Z', '#d8342a', OL, 0.2);
    E(x, -11, 18.8, 2.2, 2.2, '#ffffff', al('#6a7e94', 0.9), 0.32); cross(x, -11, 18.8, 1.45, MED.green);
    const tube = 'M-5.6 10.3 C-7.6 14 -7.4 19.4 -3.6 21.6 M5.6 10.3 C7.2 14.2 6 19.6 1.2 21.8';
    Ln(x, tube, '#151a26', 1.1); Ln(x, tube, '#3c4a64', 0.5);
    Ln(x, 'M-3.6 21.6 Q-1.6 22.4 -1.1 23.1 M1.2 21.8 Q-0.4 22.4 -1.1 23.1', '#151a26', 0.85);
    E(x, -1.1, 24.4, 1.75, 1.75, rad(x, -1.1, 24.4, 1.9, [0, '#ffffff', 0.45, '#b8c2cc', 1, '#566270'], -1.7, 23.8), OL, 0.34);
    E(x, -1.1, 24.4, 0.95, 0.95, null, al('#3a4450', 0.8), 0.28);
  }

  // ================================================================ SOLDIER (mercenary)
  const SOL = { skin: '#cf9a6c', hair: '#2b2119', iris: '#5c7d4a', helm: '#5b6541', cloth: '#69724f' };
  const FACE_R = 'M0 -12.2 C6.6 -12.2 9.8 -8.2 9.8 -3 C9.8 1.4 9.6 4.6 8.4 7.2 C7 9.9 4 11.4 0 11.4 C-4 11.4 -7 9.9 -8.4 7.2 C-9.6 4.6 -9.8 1.4 -9.8 -3 C-9.8 -8.2 -6.6 -12.2 0 -12.2Z';
  const SOL_HELM = 'M-10.7 -1.6 C-11.7 -10.6 -6.6 -16.9 0 -16.9 C6.6 -16.9 11.7 -10.6 10.7 -1.6 L9.4 -1.4 C9.2 -4 8.4 -5.8 6.8 -6.4 C4.4 -7.4 2.2 -7.8 0 -7.8 C-2.2 -7.8 -4.4 -7.4 -6.8 -6.4 C-8.4 -5.8 -9.2 -4 -9.4 -1.4Z';
  const STUBBLE_R = 'M-9.8 0.6 C-9.4 6.2 -6 11.8 0 11.8 C6 11.8 9.4 6.2 9.8 0.6 C8.6 3.8 6.8 5.1 4.6 5.4 C3 5.6 1.6 5.4 0 5.7 C-1.6 5.4 -3 5.6 -4.6 5.4 C-6.8 5.1 -8.6 3.8 -9.8 0.6Z';
  function soldierFront(x, o) {
    o = o || {};
    const sk = SOL.skin;
    F(x, 'M-9.4 -6 L-9.8 1.4 L-8.6 0.2 L-8.4 -5.6Z', SOL.hair); F(x, 'M9.4 -6 L9.8 1.4 L8.6 0.2 L8.4 -5.6Z', SOL.hair);
    paintFace(x, FACE_R, sk, {
      extra: () => {
        x.fillStyle = lin(x, 0, -8, 0, -3.6, [0, 'rgba(30,20,16,0.6)', 1, 'rgba(30,20,16,0)']); x.fillRect(-12, -10, 24, 7);
        F(x, STUBBLE_R, 'rgba(46,32,24,0.26)'); speckle(x, STUBBLE_R, 160, 'rgba(36,24,18,0.5)', 0.12, 7, [-10, 0, 10, 12]);
        F(x, 'M-3.6 6 C-2 5.2 2 5.2 3.6 6 L3 6.6 C1.6 6.1 -1.6 6.1 -3 6.6Z', 'rgba(46,32,24,0.32)');
      }
    });
    const ey = { x: 4.2, y: 0.6, w: 4.8, h: 3.3, ir: 1.28, iris: SOL.iris, outerUp: 0.02, droop: 0.24, lidW: 0.85, skin: sk, look: o.look || 0 };
    if (o.blink) ey.closed = 'down';
    both(x, s => eye(x, ey, s));
    both(x, () => F(x, 'M1.4 -2.4 Q4 -4.4 7.5 -3.4 L7.3 -2.3 Q4.3 -3.1 1.7 -1.4Z', dk(SOL.hair, 0.1), OL, 0.2));
    Ln(x, 'M5.6 -5.6 L6.5 -2.2 M6.8 2 L7.7 5', '#ecb6a2', 0.55); Ln(x, 'M5.9 -5.6 L6.8 -2.2 M7.1 2 L8 5', al(dk(sk, 0.4), 0.6), 0.2);
    Ln(x, 'M0.1 -0.6 C0.4 1.4 1.7 3.2 1.5 4.3 C0.9 4.95 -0.6 4.95 -1.3 4.4', al(dk(sk, 0.5), 0.85), 0.42);
    E(x, -0.7, 4.3, 0.42, 0.24, al(dk(sk, 0.6), 0.7)); E(x, 0.9, 4.3, 0.42, 0.24, al(dk(sk, 0.6), 0.7));
    Ln(x, 'M-2.8 7.5 Q0 8 2.7 6.9', '#4a2620', 0.55); Ln(x, 'M2.7 6.9 Q3.2 6.5 3.3 7.2', '#4a2620', 0.36);
    Ln(x, 'M-1.2 8.7 Q0 9 1.4 8.5', al(lt(sk, 0.4), 0.7), 0.3);
    // headset cups + mic
    both(x, () => { E(x, 10.1, 1.3, 2.3, 3.1, lin(x, 8, -2, 12, 4, [0, '#4a5240', 1, '#1a1e16']), OL, LW); E(x, 10.3, 1.3, 1.2, 1.8, null, al('#8a9474', 0.5), 0.25); });
    Ln(x, 'M-10 3.4 Q-8.4 8.8 -3.7 8.6', '#15180f', 0.65); E(x, -3.4, 8.6, 0.8, 0.65, '#1c2016', OL, 0.25);
    both(x, () => Ln(x, 'M9.3 -1.2 C9.3 4 6.4 10.4 0.6 12.2', '#1a1d14', 0.75));
    // helmet
    const hp = vol(x, SOL_HELM, SOL.helm, { box: [-11, -17, 11, -2], hi: 0.28, lo: 0.5 });
    speckle(x, hp, 26, 'rgba(40,44,26,0.45)', 1.1, 3, [-11, -17, 11, -2]); speckle(x, hp, 20, 'rgba(140,128,90,0.35)', 0.9, 11, [-11, -17, 11, -2]);
    Ln(x, 'M-9.2 -2.2 C-9 -4.6 -8.2 -6.2 -6.6 -6.9 C-4.4 -7.9 -2.2 -8.3 0 -8.3 C2.2 -8.3 4.4 -7.9 6.6 -6.9 C8.2 -6.2 9 -4.6 9.2 -2.2', al(lt(SOL.helm, 0.4), 0.55), 0.4);
    both(x, () => { F(x, 'M8.6 -9.6 L10.6 -8.6 L10.4 -4.4 L8.6 -5.2Z', '#252a1c', OL, 0.3); });
    F(x, 'M-2.6 -15.6 L2.6 -15.6 L3 -12.4 L-3 -12.4Z', '#22261c', OL, 0.35); F(x, 'M-1.4 -12.4 L1.4 -12.4 L1 -10.6 L-1 -10.6Z', '#2e3424', OL, 0.3);
    F(x, 'M-1.8 -16.2 L1.8 -16.2 L1.6 -15.2 L-1.6 -15.2Z', '#6a7458');
  }
  function soldierBust(x) {
    const sk = SOL.skin;
    neckBust(x, sk, 4.1);
    const U = 'M-19.5 27 L-19.5 19 C-19 14.4 -15.8 11.6 -11 10.8 L-4.4 9.4 C-3 10.4 -1.4 10.8 0 10.8 C1.4 10.8 3 10.4 4.4 9.4 L11 10.8 C15.8 11.6 19 14.4 19.5 19 L19.5 27Z';
    const up = vol(x, U, SOL.cloth, { box: [-19, 9, 19, 27], hi: 0.22, lo: 0.45 });
    speckle(x, up, 40, 'rgba(48,54,30,0.5)', 1.4, 5, [-20, 9, 20, 27]); speckle(x, up, 30, 'rgba(150,140,100,0.35)', 1.1, 9, [-20, 9, 20, 27]);
    Ln(x, 'M17.2 10.4 L20.6 -4', '#15180f', 0.55); E(x, 20.6, -4.2, 0.45, 0.45, '#15180f');
    const SC = 'M-6.6 8.4 C-3 11.6 3 11.6 6.6 8.4 L8 11.4 C4.8 15.6 -4.8 15.6 -8 11.4Z';
    const sp = vol(x, SC, '#c4ae84', { box: [-8, 8, 8, 15], hi: 0.25, lo: 0.4 });
    clip(x, sp, () => { x.strokeStyle = 'rgba(80,60,36,0.35)'; x.lineWidth = 0.22; for (let i = -9; i < 9; i += 1.1) { x.beginPath(); x.moveTo(i, 8); x.lineTo(i + 2, 16); x.stroke(); x.beginPath(); x.moveTo(-9, 8 + (i + 9) * 0.5); x.lineTo(9, 8.8 + (i + 9) * 0.5); x.stroke(); } });
    Ln(x, 'M-4.6 12.2 Q0 13.8 4.6 12.2', al('#5a4426', 0.6), 0.3);
    const CARR = 'M-11.4 27 L-11.8 16 C-11.4 14.2 -10 13.6 -8.2 13.7 L-5.4 14.2 C-3 15.6 3 15.6 5.4 14.2 L8.2 13.7 C10 13.6 11.4 14.2 11.8 16 L11.4 27Z';
    vol(x, CARR, '#4a5337', { box: [-12, 13, 12, 27], hi: 0.2, lo: 0.5 });
    both(x, () => { vol(x, 'M5.4 14.2 L8.2 13.7 L11.2 10.4 L14.6 11.4 L11.8 16 C11.4 14.2 10 13.6 8.2 13.7Z', '#3f472e', { box: [5, 10, 15, 16], lw: 0.35 }); });
    for (const px of [-7, 0, 7]) {
      vol(x, 'M' + (px - 2.8) + ' 20.4 L' + (px + 2.8) + ' 20.4 L' + (px + 2.9) + ' 27.5 L' + (px - 2.9) + ' 27.5Z', '#434c31', { box: [px - 3, 20, px + 3, 27], lw: 0.35 });
      vol(x, 'M' + (px - 3) + ' 19.8 L' + (px + 3) + ' 19.8 L' + (px + 3) + ' 22.2 Q' + px + ' 22.8 ' + (px - 3) + ' 22.2Z', '#525c3c', { box: [px - 3, 19.8, px + 3, 22.6], lw: 0.32 });
      F(x, 'M' + (px - 1.2) + ' 20.4 L' + (px + 1.2) + ' 20.4 L' + (px + 1.2) + ' 21.4 L' + (px - 1.2) + ' 21.4Z', '#2b311f');
    }
    x.strokeStyle = 'rgba(20,24,12,0.45)'; x.lineWidth = 0.25; for (let y = 16.2; y < 19.5; y += 1.1) { x.beginPath(); x.moveTo(-9.6, y); x.lineTo(9.6, y); x.stroke(); }
    vol(x, 'M-8.6 15.8 L-3.4 15.8 L-3.4 18.8 L-8.6 18.8Z', '#2b2f24', { box: [-9, 15.8, -3, 19], lw: 0.3 });
    E(x, -6, 17.2, 0.9, 0.95, '#d8d0bc'); E(x, -6.35, 17.1, 0.22, 0.26, '#2b2f24'); E(x, -5.65, 17.1, 0.22, 0.26, '#2b2f24'); x.fillStyle = '#d8d0bc'; x.fillRect(-6.5, 17.8, 1, 0.6);
    vol(x, 'M3.2 16 L9 16 L9 18.4 L3.2 18.4Z', '#2f3424', { box: [3, 16, 9, 18.4], lw: 0.3 }); x.fillStyle = '#9aa286'; for (let i = 0; i < 5; i++) x.fillRect(3.8 + i * 1.0, 16.9, 0.6, 0.5);
  }

  // ================================================================ ENGINEER
  const ENG = { skin: '#e8b88e', hair: '#5a3a24', beard: '#6e4527', iris: '#6b4423', hat: '#f4c23c', vest: '#ff7a1c', shirt: '#4f78a6' };
  const FACE_O = 'M0 -12.2 C6.6 -12.2 10 -8.2 10 -2.6 C10 2.4 9 5.8 6.8 8.2 C5 10.2 2.6 11.2 0 11.2 C-2.6 11.2 -5 10.2 -6.8 8.2 C-9 5.8 -10 2.4 -10 -2.6 C-10 -8.2 -6.6 -12.2 0 -12.2Z';
  const ENG_BEARD = 'M-9.8 0 C-9.4 6.4 -5.6 12.6 0 12.6 C5.6 12.6 9.4 6.4 9.8 0 C9.2 3 8.2 4.4 6.6 5 C5 9 2.8 9.9 0 9.9 C-2.8 9.9 -5 9 -6.6 5 C-8.2 4.4 -9.2 3 -9.8 0Z';
  const ENG_HAT = 'M-11.9 -4.2 Q-12.3 -5.7 -10.3 -6.3 C-10.2 -13.4 -6 -17.9 0 -17.9 C6 -17.9 10.2 -13.4 10.3 -6.3 Q12.3 -5.7 11.9 -4.2 Q0 -6.3 -11.9 -4.2Z';
  function engineerFront(x, o) {
    o = o || {};
    const sk = ENG.skin;
    ears(x, sk);
    paintFace(x, FACE_O, sk, { blush: '#e88a70', blushA: 0.3, extra: () => { x.fillStyle = lin(x, 0, -6, 0, -2.6, [0, 'rgba(60,30,10,0.5)', 1, 'rgba(60,30,10,0)']); x.fillRect(-12, -8, 24, 6); } });
    both(x, () => F(x, 'M9.7 -5.4 L10 1 L8.9 0 L8.6 -5Z', ENG.hair));
    const bp = F(x, ENG_BEARD, ENG.beard);
    wash(x, bp, lin(x, 0, 0, 0, 12.6, [0, al(lt(ENG.beard, 0.2), 0.6), 1, al(dk(ENG.beard, 0.45), 0.8)]));
    clip(x, bp, () => { x.strokeStyle = al(dk(ENG.beard, 0.5), 0.55); x.lineWidth = 0.2; const R = rng(4); for (let i = 0; i < 60; i++) { const a = R() * Math.PI, rr = 6 + R() * 6, px = Math.cos(a) * rr * 0.95, py = 2 + Math.sin(a) * rr * 0.8; x.beginPath(); x.moveTo(px, py); x.lineTo(px * 1.06, py + 0.9); x.stroke(); } });
    F(x, bp, null, OL, 0.42);
    const ey = { x: 4.0, y: 0.4, w: 4.7, h: 3.7, ir: 1.45, iris: ENG.iris, outerUp: 0.06, droop: 0.06, skin: sk, look: o.look || 0, crease: true };
    if (o.blink) ey.closed = 'happy';
    both(x, s => eye(x, ey, s));
    both(x, () => F(x, 'M1.6 -3.2 Q4.2 -4.9 6.8 -3.8 L6.6 -3 Q4.2 -4 1.7 -2.5Z', ENG.hair, OL, 0.18));
    Ln(x, 'M3.0 2.6 Q4 3.0 5 2.6', al(dk(sk, 0.4), 0.5), 0.25); Ln(x, 'M-3.0 2.6 Q-4 3.0 -5 2.6', al(dk(sk, 0.4), 0.5), 0.25);
    F(x, 'M-0.4 0.4 C-0.6 2 -1.9 3 -1.7 4 C-1.3 4.9 1.5 4.9 1.9 4 C2.1 3 0.8 2 0.6 0.4Z', dk(sk, 0.04)); Ln(x, 'M-1.7 4 C-1.3 4.9 1.5 4.9 1.9 4', al(dk(sk, 0.5), 0.8), 0.36); E(x, -0.5, 3.0, 0.4, 0.5, 'rgba(255,255,255,0.45)');
    const M = 'M-3.1 6.7 Q0 7.1 3.1 6.7 Q2.3 9.4 0 9.5 Q-2.3 9.4 -3.1 6.7Z';
    F(x, M, '#6e1e22'); clip(x, M, () => { x.fillStyle = '#fbf6ee'; x.fillRect(-3.4, 6.4, 6.8, 1.5); E(x, 0, 9.4, 1.6, 0.8, '#d8606a'); }); F(x, M, null, '#3a1410', 0.36);
    F(x, 'M-4 6.4 C-2.8 4.8 -0.6 4.8 0 5.6 C0.6 4.8 2.8 4.8 4 6.4 C2.8 6.1 1 6.3 0 6.8 C-1 6.3 -2.8 6.1 -4 6.4Z', dk(ENG.beard, 0.1), OL, 0.3);
    E(x, 6, 2.6, 1.3, 0.62, 'rgba(30,30,30,0.32)', null, 0, -0.35); E(x, -6.6, -1, 0.5, 0.3, 'rgba(30,30,30,0.25)');
    // pencil behind (viewer-left) ear
    Ln(x, 'M-13 -4.8 L-8.8 -1.6', '#2a1a10', 1.15); Ln(x, 'M-13 -4.8 L-8.8 -1.6', '#f2c230', 0.85); Ln(x, 'M-13 -4.8 L-12.2 -4.2', '#e88a9a', 0.85); Ln(x, 'M-8.9 -1.7 L-8.4 -1.3', '#3a2a1a', 0.5);
    // hard hat + goggles + lamp
    const hp = vol(x, ENG_HAT, ENG.hat, { box: [-12, -18, 12, -4], hi: 0.35, lo: 0.45, gloss: 0.35 });
    clip(x, hp, () => { x.fillStyle = al(lt(ENG.hat, 0.45), 0.7); x.fillRect(-1.3, -18, 2.6, 12); x.fillStyle = al(dk(ENG.hat, 0.3), 0.5); x.fillRect(1.3, -18, 0.5, 12); });
    Ln(x, 'M-11.9 -4.2 Q0 -6.3 11.9 -4.2', al(dk(ENG.hat, 0.4), 0.9), 0.5);
    F(x, 'M-10.3 -9.8 Q0 -11.6 10.3 -9.8 L10.35 -8.2 Q0 -10 -10.35 -8.2Z', '#2a2622', OL, 0.25);
    both(x, () => { E(x, 3.7, -9.7, 2.6, 2.05, '#4a4a50', OL, 0.4); E(x, 3.7, -9.7, 2.0, 1.55, lin(x, 0, -11.2, 0, -8.2, [0, '#ffe08a', 0.5, '#e09030', 1, '#8a4a14'])); E(x, 3.1, -10.3, 0.6, 0.4, 'rgba(255,255,255,0.75)'); });
    F(x, 'M-1.2 -10.2 L1.2 -10.2 L1 -9.2 L-1 -9.2Z', '#3a3a40');
    vol(x, 'M-1.8 -16.6 L1.8 -16.6 L2 -13.4 L-2 -13.4Z', '#3a3a40', { box: [-2, -16.6, 2, -13.4], lw: 0.3 });
    E(x, 0, -15, 1.1, 1.1, rad(x, 0, -15, 1.1, [0, '#ffffff', 0.5, '#fff2b0', 1, '#c8a040']), OL, 0.22);
    x.save(); x.globalCompositeOperation = 'lighter'; E(x, 0, -15, 2.6, 2.6, rad(x, 0, -15, 2.6, [0, 'rgba(255,240,170,0.5)', 1, 'rgba(255,240,170,0)'])); x.restore();
  }
  function engineerBust(x) {
    const sk = ENG.skin;
    neckBust(x, sk, 3.7);
    const up = vol(x, BUST_SHOULDERS, ENG.shirt, { box: [-19, 9, 19, 27], hi: 0.25, lo: 0.45 });
    clip(x, up, () => { x.strokeStyle = 'rgba(255,255,255,0.06)'; x.lineWidth = 0.2; for (let i = -22; i < 22; i += 0.7) { x.beginPath(); x.moveTo(i, 9); x.lineTo(i + 6, 27); x.stroke(); } });
    both(x, () => vol(x, 'M3.6 9.3 L8.4 10.6 L5.6 14.8 L1.4 12.2Z', lt(ENG.shirt, 0.08), { box: [1, 9, 8, 15], lw: 0.36 }));
    E(x, 0, 14.6, 0.5, 0.5, '#d8d8d0', OL, 0.2); E(x, 0, 18.4, 0.5, 0.5, '#d8d8d0', OL, 0.2);
    both(x, () => {
      const V = 'M4.4 27 L6.6 13 C7.6 11.8 9 11.3 10.6 11.3 C14.6 12.2 17.4 14.4 17.8 18.6 L18 27Z';
      const vp = vol(x, V, ENG.vest, { box: [4, 11, 18, 27], hi: 0.3, lo: 0.4 });
      clip(x, vp, () => { for (const sy of [17.6, 22.4]) { x.fillStyle = lin(x, 0, sy, 0, sy + 1.6, [0, '#f4f6f8', 0.5, '#aab2bc', 1, '#7a828c']); x.fillRect(3, sy, 16, 1.6); } x.fillStyle = lin(x, 8.6, 0, 10.4, 0, [0, '#f4f6f8', 0.5, '#aab2bc', 1, '#7a828c']); x.fillRect(8.6, 10, 1.8, 7.6); });
      Ln(x, 'M6.6 13 L4.4 27', al(dk(ENG.vest, 0.5), 0.8), 0.3);
    });
    vol(x, 'M10.6 19.8 L15 19.6 L15.2 24.4 L10.8 24.6Z', dk(ENG.vest, 0.08), { box: [10.6, 19.6, 15, 24.6], lw: 0.3 });
    Ln(x, 'M11.6 20 L11.6 16.4', '#2a2a2a', 0.7); Ln(x, 'M11.6 20 L11.6 16.4', '#d8342a', 0.45); F(x, 'M12.8 19.8 L13.6 19.8 L13.6 17 L12.8 17Z', '#2a62c8', OL, 0.18);
    vol(x, 'M-14.6 17.6 L-11.4 17.6 L-11.4 23 L-14.6 23Z', '#26282c', { box: [-14.6, 17.6, -11.4, 23], lw: 0.3 }); Ln(x, 'M-12 17.6 L-11.6 14.2', '#16181a', 0.45); E(x, -13, 19.2, 0.5, 0.5, '#4ae070');
  }

  // ================================================================ CRAZY DAVE
  const DAVE = { skin: '#d9a47c', hair: '#8a7660', beard: '#6e5c4a', iris: '#6a8a3a', coat: '#6a5236', pan: '#9aa0aa' };
  const FACE_D = 'M0 -12.6 C6.4 -12.6 9.6 -8.6 9.8 -3 C10 2 9.6 6 8 9 C6.4 11.8 3.4 13 0 13 C-3.4 13 -6.4 11.8 -8 9 C-9.6 6 -10 2 -9.8 -3 C-9.6 -8.6 -6.4 -12.6 0 -12.6Z';
  const DAVE_BEARD = 'M-9.9 1.2 C-9.7 7.4 -7 13.2 0 14 C7 13.2 9.7 7.4 9.9 1.2 C9.2 4.4 7.6 5.6 6.6 5.6 C6.3 9.4 3.6 12 0 12 C-3.6 12 -6.3 9.4 -6.6 5.6 C-7.6 5.6 -9.2 4.4 -9.9 1.2Z';
  const DAVE_TUFT = curvy([[9, -8], [13.6, -9.6], [11.6, -7], [15.6, -6.2], [11.8, -4.6], [14.6, -2.2], [10.6, -2.4], [12, 0.6], [9.4, -1]], 0.08);
  function daveBack(x) {
    both(x, () => paintHair(x, DAVE_TUFT, DAVE.hair, { y0: -10, y1: 1, shine: false, strands: 'M10 -6.6 L13.4 -8.6 M10.4 -4 L14 -3 M10 -2 L11.4 0' }));
  }
  function daveFront(x, o) {
    o = o || {};
    const sk = DAVE.skin, eyeDir = o.eyeDir || 0;
    x.save(); x.translate(0.1, 0); both(x, () => { x.save(); x.translate(9.4, 0.6); x.scale(1.18, 1.18); x.translate(-9.4, -0.6); const p = F(x, EAR, sk); wash(x, p, lin(x, 9, 0, 12, 0, [0, al(dk(sk, 0.35), 0.6), 1, al(sk, 0)])); F(x, p, null, OL, LW); Ln(x, EAR_IN, al(dk(sk, 0.45), 0.85), 0.36); x.restore(); }); x.restore();
    paintFace(x, FACE_D, sk, {
      blush: '#e0705a', blushA: 0.35,
      extra: () => {
        x.fillStyle = lin(x, 0, -8.4, 0, -4.4, [0, 'rgba(30,18,10,0.6)', 1, 'rgba(30,18,10,0)']); x.fillRect(-12, -10, 24, 6);
        Ln(x, 'M-5 -6.4 Q-1 -7.2 3 -6.4 M-4 -5.4 Q0 -6 4.4 -5.4', al(dk(sk, 0.45), 0.5), 0.25);
      }
    });
    const bp = F(x, DAVE_BEARD, al(DAVE.beard, 0.55));
    speckle(x, bp, 220, al(dk(DAVE.beard, 0.4), 0.7), 0.13, 21, [-10, 1, 10, 14]);
    x.strokeStyle = al(dk(DAVE.beard, 0.2), 0.9); x.lineWidth = 0.28; const R = rng(9);
    for (let i = 0; i < 26; i++) { const a = 0.15 * Math.PI + R() * 0.7 * Math.PI, px = Math.cos(a) * 9.4, py = 3.6 + Math.sin(a) * 9.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 0.9 + (R() - 0.5) * 0.5, py + Math.sin(a) * 0.9); x.stroke(); }
    // eyes — mismatched and wild
    const base = { y: -0.6, iris: DAVE.iris, ir: 1.05, pup: 0.62, outerUp: 0, skin: sk, look: eyeDir, lookAmt: 0.24, veins: true, bags: true, lidW: 0.8 };
    if (o.blink) { eye(x, Object.assign({}, base, { x: 4.4, w: 5.0, h: 4.4, closed: 'down' }), 1); x.save(); x.scale(-1, 1); eye(x, Object.assign({}, base, { x: 4.4, w: 5.8, h: 5.4, closed: 'down' }), -1); x.restore(); }
    else { eye(x, Object.assign({}, base, { x: 4.4, w: 5.0, h: 4.5 }), 1); x.save(); x.scale(-1, 1); eye(x, Object.assign({}, base, { x: 4.5, y: -0.9, w: 5.9, h: 5.6, ir: 1.15 }), -1); x.restore(); }
    // brows: one cocked high
    F(x, 'M-7.8 -5.2 Q-5 -8.6 -1.2 -6.2 L-1.6 -5.1 Q-4.8 -7 -7.3 -4.2Z', dk(DAVE.hair, 0.2), OL, 0.25);
    F(x, 'M1.3 -4.6 Q4.4 -6.1 7.8 -4.1 L7.6 -3.1 Q4.4 -4.8 1.5 -3.6Z', dk(DAVE.hair, 0.2), OL, 0.25);
    Ln(x, 'M-7.6 -5 L-8.6 -5.8 M-6.4 -6.6 L-6.9 -7.8 M-4.4 -7.2 L-4.5 -8.4 M7.6 -4.2 L8.6 -4.6 M6 -5 L6.4 -6', dk(DAVE.hair, 0.2), 0.3);
    // big nose
    const N = 'M-0.7 -1.6 C-0.5 1.4 -3 3.2 -2.6 5.0 C-2 6.4 2 6.4 2.8 5.0 C3.2 3.4 0.9 1.4 0.9 -1.6Z';
    const np = F(x, N, mix(sk, '#d86a50', 0.18)); wash(x, np, lin(x, -3, 0, 3, 0, [0, al(lt(sk, 0.3), 0.8), 0.5, al(sk, 0), 1, al(dk(sk, 0.35), 0.7)]));
    Ln(x, 'M-2.6 5.0 C-2 6.4 2 6.4 2.8 5.0 M0.9 -1.6 C0.9 1.4 3.2 3.4 2.8 5.0', OL, 0.42);
    E(x, -1.1, 5.4, 0.55, 0.32, al(dk(sk, 0.6), 0.8)); E(x, 1.4, 5.4, 0.55, 0.32, al(dk(sk, 0.6), 0.8)); E(x, -0.7, 3.4, 0.55, 0.75, 'rgba(255,255,255,0.4)');
    Ln(x, 'M-3.2 4.4 Q-6.4 5.2 -7 6.8 M3.4 4.4 Q6.6 5.2 7.1 6.6', al(dk(sk, 0.5), 0.7), 0.32);
    // the grin
    const M = 'M-6.4 6.2 Q0 7.8 6.4 6.0 Q5.4 11.6 0 11.8 Q-5.4 11.6 -6.4 6.2Z';
    F(x, M, '#3a1218');
    clip(x, M, () => {
      x.fillStyle = '#f2ead8'; x.fillRect(-7, 5.5, 14, 2.6);
      x.fillStyle = '#c8bca4'; for (let i = -5; i <= 5; i += 1.6) x.fillRect(i, 6.2, 0.18, 2);
      x.fillStyle = '#3a1218'; x.fillRect(-3.0, 6.6, 1.3, 1.8);
      x.fillStyle = lin(x, 2.2, 0, 3.8, 0, [0, '#ffe9a0', 0.5, '#e0aa30', 1, '#8a6010']); x.fillRect(2.2, 6.4, 1.5, 1.8);
      x.fillStyle = '#e8e0cc'; x.fillRect(-5, 10.4, 10, 1.6);
      E(x, 0, 11.4, 3, 1.4, '#c85060');
    });
    F(x, M, null, OL, 0.45);
    // front fringe tufts over the temples
    both(x, () => paintHair(x, curvy([[7.4, -7.6], [10.2, -6.8], [9.6, -4.4], [8.6, -5.6], [7.8, -3.8]], 0.1), DAVE.hair, { shine: false, lw: 0.35 }));
    // ---- saucepan helmet ----
    const POT = 'M-11.8 -6.8 L-10.4 -18.6 Q0 -20.4 10.4 -18.6 L11.8 -6.8 Q0 -8.8 -11.8 -6.8Z';
    // handle first (sticks out the right side)
    x.save(); x.translate(10.6, -13.2); x.rotate(-0.28);
    vol(x, 'M-0.6 -1.6 L3 -1.8 L3.2 1.4 L-0.4 1.6Z', '#80868f', { box: [-0.6, -1.8, 3.2, 1.6], lw: 0.35 });
    const H = vol(x, 'M2.6 -1.5 L13.2 -1.7 Q15 -1.7 15 0 Q15 1.7 13.2 1.7 L2.6 1.5Z', '#2b2624', { box: [2.6, -1.7, 15, 1.7], hi: 0.35, lo: 0.5 });
    clip(x, H, () => { x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(2.6, -1.4, 12.4, 0.6); });
    E(x, 13, 0, 0.7, 0.7, '#0a0a0c'); E(x, 0.6, -0.8, 0.4, 0.4, lt(DAVE.pan, 0.5), OL, 0.15); E(x, 0.7, 0.8, 0.4, 0.4, lt(DAVE.pan, 0.5), OL, 0.15);
    x.restore();
    const pp = F(x, POT, metal(x, -12, 12, DAVE.pan));
    clip(x, pp, () => {
      x.fillStyle = lin(x, 0, -20, 0, -7, [0, 'rgba(255,255,255,0.18)', 0.5, 'rgba(255,255,255,0)', 1, 'rgba(0,0,0,0.35)']); x.fillRect(-13, -21, 26, 15);
      x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(-7.2, -19, 0.9, 12); x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(-5.6, -19, 0.4, 12);
      E(x, 4.6, -12.6, 2.2, 1.4, 'rgba(0,0,0,0.22)', null, 0, -0.3); E(x, 4.0, -13.2, 1.6, 0.7, 'rgba(255,255,255,0.32)', null, 0, -0.3);
      x.strokeStyle = 'rgba(40,40,46,0.5)'; x.lineWidth = 0.18; x.beginPath(); x.moveTo(-9, -15); x.lineTo(-6.6, -14.6); x.moveTo(6, -17.6); x.lineTo(8.4, -16.8); x.stroke();
    });
    F(x, pp, null, OL, LW);
    E(x, 0, -18.95, 10.35, 1.45, metal(x, -10, 10, lt(DAVE.pan, 0.12)), OL, 0.4);
    E(x, 0, -18.95, 6, 0.7, null, al(dk(DAVE.pan, 0.4), 0.5), 0.2);
    vol(x, 'M-12.9 -6.0 Q0 -8.5 12.9 -6.0 L12.7 -7.7 Q0 -10.1 -12.7 -7.7Z', lt(DAVE.pan, 0.1), { box: [-13, -10, 13, -6], hi: 0.5, lo: 0.4, lw: 0.4 });
    E(x, 0, -20.6, 1.0, 0.55, lin(x, 0, -21.2, 0, -20, [0, '#ffe9a0', 1, '#a07418']), OL, 0.22);
  }
  function daveBust(x) {
    const sk = DAVE.skin;
    neckBust(x, sk, 4.2);
    Ln(x, 'M-0.6 5.2 Q0.4 6.6 -0.2 8', al(dk(sk, 0.45), 0.7), 0.35);
    F(x, 'M-6.4 9.6 C-3 13.4 3 13.4 6.4 9.6 L6.4 27 L-6.4 27Z', '#b0a690', OL, 0.35);
    Ln(x, 'M-3 13.8 Q-2 18 -3.4 22 M2.4 14.6 Q3.4 19 2 24', 'rgba(90,80,60,0.45)', 0.3);
    E(x, 1.6, 17.2, 1.2, 0.8, 'rgba(120,96,50,0.35)');
    const C = 'M-19.5 27 L-19.5 19.4 C-19 14.6 -15.8 12 -11 11.2 L-5.2 9.8 L-4.4 27Z';
    both(x, () => {
      const cp = vol(x, C, DAVE.coat, { box: [-20, 9, -4, 27], hi: 0.25, lo: 0.45 });
      speckle(x, cp, 30, 'rgba(30,20,10,0.25)', 0.6, 13, [-20, 9, -4, 27]);
      vol(x, 'M-5.2 9.8 L-11.2 10.6 L-9.4 16.4 L-6.2 27 L-3.8 27 L-4.6 16.6Z', lt(DAVE.coat, 0.08), { box: [-11, 9.8, -4, 27], lw: 0.4 });
    });
    // bandolier
    x.save(); x.translate(-1.4, 19.2); x.rotate(0.62);
    vol(x, 'M-16 -1.5 L16 -1.5 L16 1.5 L-16 1.5Z', '#4a3420', { box: [-16, -1.5, 16, 1.5], lw: 0.4 });
    for (let i = -13; i <= 13; i += 2.2) {
      vol(x, 'M' + (i - 0.75) + ' -2.4 L' + (i + 0.75) + ' -2.4 L' + (i + 0.75) + ' 1.2 L' + (i - 0.75) + ' 1.2Z', '#c8342a', { box: [i - 0.75, -2.4, i + 0.75, 1.2], lw: 0.22, hi: 0.4 });
      F(x, 'M' + (i - 0.75) + ' 0.6 L' + (i + 0.75) + ' 0.6 L' + (i + 0.75) + ' 1.6 L' + (i - 0.75) + ' 1.6Z', lin(x, i - 0.75, 0, i + 0.75, 0, [0, '#8a6010', 0.4, '#ffe08a', 1, '#a07418']), OL, 0.2);
    }
    x.restore();
  }

  // ================================================================ SURVIVOR (player) head
  const PL = { iris: '#3d84d6' };
  const FACE_M = 'M0 -12.4 C6.4 -12.4 9.5 -8.4 9.5 -3 C9.5 1.8 8.8 5 7 7.6 C5.2 9.8 2.6 11 0 11 C-2.6 11 -5.2 9.8 -7 7.6 C-8.8 5 -9.5 1.8 -9.5 -3 C-9.5 -8.4 -6.4 -12.4 0 -12.4Z';
  const PL_HAIR = curvy([[-9.8, -0.6], [-10.6, -5.4], [-13.2, -8.2], [-10.6, -9.8], [-12.2, -13.8], [-8.2, -13.6], [-8.2, -18.8], [-4, -15.4], [-1.8, -20.6], [1.4, -15.8], [5, -20], [6.2, -14.6], [10.6, -16.6], [9.8, -11.8], [13.4, -11], [10.8, -7.8], [12, -4.2], [9.8, -1.6], [9.3, -5.2], [7.6, -8.6], [6.9, -4.6], [4.7, -8.4], [2.7, -4.2], [1, -8.6], [-1.5, -4.8], [-3, -8.8], [-5.2, -5.2], [-6.4, -8.6], [-8.5, -4.4], [-9.1, -6.6]], 0.07);
  const PL_HAIR_BACK = curvy([[-9.6, 2], [-12.6, -2.4], [-11.8, -6], [-14.4, -10.4], [-10.6, -12.6], [-10.8, -17.2], [-6, -16.6], [-3.6, -21.4], [0.4, -17.4], [3.8, -21.8], [6.4, -17], [11.4, -18.4], [10.8, -13.2], [14.8, -12.2], [12, -7.4], [13.2, -3], [9.6, 2]], 0.05);
  function playerBack(x, g) {
    if (g.hatClip) { x.save(); x.beginPath(); x.rect(-30, g.hatClip, 60, 60); x.clip(); }
    paintHair(x, PL_HAIR_BACK, dk(g.hair, 0.25), { y0: -22, y1: 2, shine: false });
    if (g.hatClip) x.restore();
  }
  function playerFront(x, g, o) {
    o = o || {};
    const sk = g.skin;
    ears(x, sk);
    paintFace(x, FACE_M, sk, { blush: '#f08a80', blushA: 0.28, extra: () => { x.save(); x.translate(0.4, 1.4); x.fillStyle = al(dk(g.hair, 0.4), 0.32); x.fill(pth(PL_HAIR)); x.restore(); } });
    x.fillStyle = al('#b8643a', 0.42); for (const [fx, fy] of [[-4.6, 3.3], [-3.7, 3.9], [-5.5, 3.9], [-4.4, 4.5], [4.4, 3.3], [5.3, 3.9], [3.7, 3.9], [4.6, 4.5], [-1.6, 2.6], [1.8, 2.6]]) { x.beginPath(); x.arc(fx, fy, 0.22, 0, TAU); x.fill(); }
    const ey = { x: 4.0, y: 0.6, w: 4.9, h: 4.0, ir: 1.62, iris: PL.iris, outerUp: 0.05, droop: 0.12, lidW: 0.82, skin: sk, look: o.look || 0, crease: true };
    if (o.blink) ey.closed = 'down';
    both(x, s => eye(x, ey, s));
    F(x, 'M1.6 -2.9 Q4.2 -4.6 7.2 -3.9 L7.1 -3.1 Q4.3 -3.7 1.7 -2.1Z', dk(g.hair, 0.3), OL, 0.18);
    F(x, 'M-1.6 -3.3 Q-4.2 -5.6 -7.2 -4.8 L-7.1 -4 Q-4.3 -4.7 -1.7 -2.5Z', dk(g.hair, 0.3), OL, 0.18);
    Ln(x, 'M0.4 2.4 Q1.4 3.9 0.3 4.6', al(dk(sk, 0.5), 0.8), 0.38); E(x, -0.25, 2.4, 0.3, 0.55, 'rgba(255,255,255,0.45)');
    Ln(x, 'M-2.4 7.0 Q0.2 7.7 2.7 6.4', '#5e2620', 0.52); Ln(x, 'M2.7 6.4 Q3.2 6.0 3.4 6.6', '#5e2620', 0.36);
    Ln(x, 'M-1.1 8.3 Q0.2 8.6 1.4 8.1', al(lt(sk, 0.5), 0.8), 0.3);
    if (g.hatClip) { x.save(); x.beginPath(); x.rect(-30, g.hatClip, 60, 60); x.clip(); }
    paintHair(x, PL_HAIR, g.hair, { y0: -21, y1: -2, sx: -0.6, sy: -6.4, srx: 8.6, sry: 7.4, strands: 'M-3 -15 L-3.6 -9 M1 -16 L1.4 -9.4 M5.2 -15.6 L4.8 -9 M-7.4 -13 L-6.6 -9 M8.6 -12 L7.8 -8.8 M-10.6 -9 L-9 -6' });
    if (g.hatClip) x.restore();
  }

  // ---------------------------------------------------------------- headgear (head space, after face)
  const HEADGEAR = {
    helm_beanie(x, c) {
      const B = 'M-10.8 -5.6 C-11.6 -13.6 -6.2 -18.6 0 -18.6 C6.2 -18.6 11.6 -13.6 10.8 -5.6 Q0 -8.4 -10.8 -5.6Z';
      const p = vol(x, B, c, { box: [-11, -18.6, 11, -5.6], hi: 0.25, lo: 0.45 });
      clip(x, p, () => { x.strokeStyle = al(dk(c, 0.4), 0.5); x.lineWidth = 0.3; for (let i = -10; i <= 10; i += 1.5) { x.beginPath(); x.moveTo(i * 0.5, -18.6); x.quadraticCurveTo(i * 0.9, -12, i, -5); x.stroke(); } });
      const f = vol(x, 'M-11.3 -4.2 Q0 -7.4 11.3 -4.2 L11 -7.6 Q0 -10.4 -11 -7.6Z', dk(c, 0.12), { box: [-11, -10.4, 11, -4.2], hi: 0.2, lo: 0.35, lw: 0.4 });
      clip(x, f, () => { x.strokeStyle = al(dk(c, 0.5), 0.6); x.lineWidth = 0.32; for (let i = -11; i <= 11; i += 0.9) { x.beginPath(); x.moveTo(i, -10.6); x.lineTo(i, -4); x.stroke(); } });
      vol(x, 'M5.6 -8.6 L8.2 -8.2 L8 -6.2 L5.4 -6.6Z', '#d8c8a0', { box: [5.4, -8.6, 8.2, -6.2], lw: 0.25 });
    },
    helm_riot(x, c) {
      vol(x, 'M-11.2 -1 C-12 -11.6 -6.8 -18.6 0 -18.6 C6.8 -18.6 12 -11.6 11.2 -1 L9.6 -0.6 C9.4 -4.6 8.4 -6.4 6.6 -7 Q0 -8.8 -6.6 -7 C-8.4 -6.4 -9.4 -4.6 -9.6 -0.6Z', c, { box: [-12, -18.6, 12, -1], hi: 0.35, lo: 0.5, gloss: 0.3 });
      const V = 'M-10.8 -6.8 Q0 -10.4 10.8 -6.8 L10.2 -12.6 Q0 -16.2 -10.2 -12.6Z';
      F(x, V, lin(x, 0, -16, 0, -7, [0, 'rgba(160,210,255,0.55)', 0.5, 'rgba(90,140,200,0.35)', 1, 'rgba(40,70,120,0.55)']), OL, 0.4);
      clip(x, V, () => { x.fillStyle = 'rgba(255,255,255,0.6)'; x.fillRect(-6, -16, 1.2, 10); x.fillRect(-4.2, -16, 0.5, 10); });
      both(x, () => { E(x, 10.4, -6.6, 1.2, 1.2, '#1a1e24', OL, 0.3); E(x, 10.4, -6.6, 0.45, 0.45, '#8a929c'); });
    },
    helm_mil(x, c) {
      const p = vol(x, SOL_HELM, c, { box: [-11, -17, 11, -2], hi: 0.28, lo: 0.5 });
      speckle(x, p, 22, 'rgba(30,36,18,0.45)', 1.1, 5, [-11, -17, 11, -2]);
      F(x, 'M-10.4 -10.4 Q0 -12.6 10.4 -10.4 L10.6 -8.6 Q0 -10.8 -10.6 -8.6Z', '#2a2a22', OL, 0.25);
      both(x, () => { E(x, 3.8, -10.4, 2.8, 2.1, '#3a3a34', OL, 0.4); E(x, 3.8, -10.4, 2.2, 1.6, lin(x, 0, -12, 0, -8.8, [0, '#ffd27a', 0.5, '#e07a20', 1, '#7a3a10'])); E(x, 3.1, -11, 0.7, 0.45, 'rgba(255,255,255,0.75)'); });
      both(x, () => Ln(x, 'M9.3 -1.2 C9.3 4 6.4 10.4 0.6 12.2', '#1a1d14', 0.7));
    },
    helm_jug(x, c) {
      const J = 'M-11.6 7.4 L-11.8 -6 C-12 -14.4 -6.8 -19.4 0 -19.4 C6.8 -19.4 12 -14.4 11.8 -6 L11.6 7.4 L8.9 8.4 L8.7 -3.6 Q0 -6.6 -8.7 -3.6 L-8.9 8.4Z';
      const p = F(x, J, metal(x, -12, 12, c));
      clip(x, p, () => { x.fillStyle = lin(x, 0, -19, 0, 8, [0, 'rgba(255,255,255,0.18)', 0.5, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,0.4)']); x.fillRect(-13, -20, 26, 29); });
      F(x, p, null, OL, LW);
      F(x, 'M-1 -19.2 L1 -19.2 L1.2 -5.4 L-1.2 -5.4Z', lt(c, 0.3), OL, 0.3);
      F(x, 'M-9.6 -6.2 Q0 -9.4 9.6 -6.2 L9.4 -8.6 Q0 -11.8 -9.4 -8.6Z', '#141414', OL, 0.3);
      x.fillStyle = 'rgba(255,90,40,0.7)'; x.fillRect(-6, -8.6, 12, 0.5);
      for (const [rx, ry] of [[-10.4, -2], [-10.4, 2.4], [-10.4, 6], [10.4, -2], [10.4, 2.4], [10.4, 6], [-6, -13], [6, -13], [-3, -16.4], [3, -16.4]]) E(x, rx, ry, 0.5, 0.5, rad(x, rx - 0.15, ry - 0.15, 0.6, [0, '#ffffff', 1, '#5a5a5a']), OL, 0.15);
    },
    helm_samurai(x, c) {
      both(x, () => vol(x, 'M8.6 -8.6 C11.6 -9.4 14.4 -8 15.4 -5.6 C13.4 -6.2 11.6 -5.8 10.4 -4.6Z', c, { box: [8.6, -9.4, 15.4, -4.6], lw: 0.4 }));
      const K = 'M-10.6 -7 C-11.2 -14.6 -6 -18.8 0 -18.8 C6 -18.8 11.2 -14.6 10.6 -7Z';
      const p = vol(x, K, '#26181a', { box: [-11, -18.8, 11, -7], hi: 0.3, lo: 0.5, gloss: 0.25 });
      clip(x, p, () => { x.strokeStyle = 'rgba(255,220,150,0.35)'; x.lineWidth = 0.25; for (let i = -9; i <= 9; i += 1.8) { x.beginPath(); x.moveTo(i * 0.15, -18.8); x.quadraticCurveTo(i * 0.8, -13, i * 1.1, -7); x.stroke(); } });
      vol(x, 'M-11.4 -5.6 Q0 -9.4 11.4 -5.6 L10.6 -7.6 Q0 -10.6 -10.6 -7.6Z', c, { box: [-11, -10.6, 11, -5.6], lw: 0.4 });
      x.save(); x.translate(0, -10.2);
      both(x, () => vol(x, 'M0.4 0 C2.4 -2.6 4.6 -8 6.6 -16.4 C7.2 -10 5.6 -4 1.6 0.6Z', '#f2c14e', { box: [0, -16.4, 7, 0.6], hi: 0.55, lo: 0.4, lw: 0.4 }));
      E(x, 0, -0.6, 2.2, 2.2, rad(x, -0.5, -1.1, 2.4, [0, '#fff3b8', 0.5, '#f2c14e', 1, '#8a6010']), OL, 0.4);
      E(x, 0, -0.6, 1, 1, c);
      x.restore();
    },
    helm_aztec(x, c) {
      vol(x, 'M-10.6 -6.4 Q0 -10 10.6 -6.4 L10.4 -9.4 Q0 -13 -10.4 -9.4Z', '#e8b030', { box: [-11, -13, 11, -6.4], hi: 0.5, lw: 0.4 });
      for (let i = -8; i <= 8; i += 2.6) E(x, i, -8.3 - (1 - Math.abs(i) / 10) * 1.2, 0.55, 0.55, '#c8342a', OL, 0.15);
      E(x, 0, -10.4, 2.2, 2.2, rad(x, -0.6, -11, 2.4, [0, '#8af0c0', 0.5, '#1f8a5a', 1, '#0a3a24']), OL, 0.4);
    },
    helm_king(x) {
      F(x, 'M-8.6 -12 C-8 -18.4 8 -18.4 8.6 -12Z', '#9a1a24', OL, 0.4);
      const CR = 'M-9.6 -9.6 L-10.4 -18.4 L-7.2 -14.4 L-4.6 -20.4 L-2 -15 L0 -22 L2 -15 L4.6 -20.4 L7.2 -14.4 L10.4 -18.4 L9.6 -9.6 Q0 -11.6 -9.6 -9.6Z';
      vol(x, CR, '#f2c14e', { box: [-10.4, -22, 10.4, -9.6], hi: 0.6, lo: 0.45, gloss: 0.35 });
      vol(x, 'M-9.8 -9.4 Q0 -11.4 9.8 -9.4 L9.7 -11.8 Q0 -13.8 -9.7 -11.8Z', '#e0a830', { box: [-10, -13.8, 10, -9.4], hi: 0.5, lw: 0.4 });
      for (const [jx, jy, jc] of [[-5.6, -10.9, '#d8203a'], [0, -11.5, '#2a7ae0'], [5.6, -10.9, '#d8203a'], [-2.8, -11.3, '#2fae4e'], [2.8, -11.3, '#2fae4e']]) E(x, jx, jy, 0.75, 0.75, rad(x, jx - 0.25, jy - 0.25, 0.9, [0, '#ffffff', 0.4, jc, 1, dk(jc, 0.5)]), OL, 0.15);
      for (const [px, py] of [[-10.4, -18.4], [-4.6, -20.4], [0, -22], [4.6, -20.4], [10.4, -18.4]]) E(x, px, py, 0.7, 0.7, rad(x, px - 0.2, py - 0.2, 0.8, [0, '#ffffff', 1, '#d8c8a0']), OL, 0.15);
    },
    helm_aegis(x) {
      x.save(); x.globalCompositeOperation = 'lighter';
      E(x, 0, -21.6, 11, 4.4, rad(x, 0, -21.6, 11, [0, 'rgba(255,240,180,0.5)', 1, 'rgba(255,240,180,0)']));
      x.restore();
      E(x, 0, -21.6, 8.4, 2.4, null, '#a07418', 1.7); E(x, 0, -21.6, 8.4, 2.4, null, '#ffe9a0', 1.1); E(x, 0, -21.9, 8.4, 2.3, null, 'rgba(255,255,255,0.8)', 0.35);
    },
  };
  const HAT_CLIP = { helm_beanie: -9, helm_riot: -9, helm_mil: -9, helm_jug: -9, helm_samurai: -9, helm_aztec: -40, helm_king: -13, helm_aegis: -40 };
  // things that sit BEHIND the head (feather fan, kabuto neck guard)
  const HEADGEAR_BACK = {
    helm_aztec(x) {
      const cols = ['#1f8a5a', '#2fae6a', '#1a6a8a', '#2fae6a', '#1f8a5a'];
      for (let i = -6; i <= 6; i++) {
        const a = i * 0.21, col = cols[(i + 6) % cols.length];
        x.save(); x.translate(0, -10); x.rotate(a);
        const fp = vol(x, 'M0 0 C-2.4 -6 -2.4 -16 0 -23 C2.4 -16 2.4 -6 0 0Z', col, { box: [-2.4, -23, 2.4, 0], lw: 0.35 });
        clip(x, fp, () => { x.fillStyle = '#f2c14e'; x.fillRect(-3, -23.5, 6, 3.6); x.fillStyle = '#c8342a'; x.fillRect(-3, -20, 6, 1.1); });
        Ln(x, 'M0 -1 L0 -21', al(lt(col, 0.6), 0.7), 0.25);
        x.restore();
      }
    },
    helm_samurai(x) {
      both(x, () => { for (let k = 0; k < 3; k++) vol(x, 'M8 ' + (-6 + k * 2.6) + ' L' + (13.6 + k * 1.2) + ' ' + (-4.6 + k * 2.8) + ' L' + (13.2 + k * 1.2) + ' ' + (-2.4 + k * 2.8) + ' L8 ' + (-3.6 + k * 2.6) + 'Z', '#7a1f1f', { box: [8, -6, 15, 4], lw: 0.35 }); });
    },
  };

  // ================================================================ full-body figure (front view)
  // body space: feet on y = 25, crown ≈ -37; head is head-space drawn at (0, HEAD_Y) scaled HEAD_K
  const HEAD_Y = -22.7, HEAD_K = 0.65, BLW = 0.42;
  const SH_R = [-8.3, -10.6], SH_L = [8.3, -10.6]; // character's right shoulder is on the viewer's left
  function ik(sx, sy, hx, hy, a, b, out) {
    let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const mx = a + b - 0.05;
    if (d > mx) { hx = sx + dx / d * mx; hy = sy + dy / d * mx; dx = hx - sx; dy = hy - sy; d = mx; }
    const ang = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), base = Math.atan2(dy, dx);
    const e1 = [sx + Math.cos(base + ang) * a, sy + Math.sin(base + ang) * a], e2 = [sx + Math.cos(base - ang) * a, sy + Math.sin(base - ang) * a];
    return { el: (e1[0] * out > e2[0] * out ? e1 : e2), hd: [hx, hy] };
  }
  function limb(pts, ws) {
    const n = pts.length, Lp = [], Rp = [], dirs = [];
    for (let i = 0; i < n - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dy) || 1; dirs.push([dx / l, dy / l]); }
    for (let i = 0; i < n; i++) {
      const a = dirs[Math.max(0, i - 1)], b = dirs[Math.min(n - 2, i)];
      let nx = -(a[1] + b[1]), ny = a[0] + b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const hw = ws[i] / 2; Lp.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]); Rp.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
    }
    const p = new Path2D();
    const run = arr => { for (let i = 1; i < n; i++) { if (i < n - 1) { const a = arr[i - 1], c = arr[i], e = arr[i + 1]; p.lineTo(c[0] + (a[0] - c[0]) * 0.32, c[1] + (a[1] - c[1]) * 0.32); p.quadraticCurveTo(c[0], c[1], c[0] + (e[0] - c[0]) * 0.32, c[1] + (e[1] - c[1]) * 0.32); } else p.lineTo(arr[i][0], arr[i][1]); } };
    const dn = dirs[n - 2], d0 = dirs[0], e = pts[n - 1], s = pts[0];
    p.moveTo(Lp[0][0], Lp[0][1]); run(Lp);
    p.quadraticCurveTo(e[0] + dn[0] * ws[n - 1] * 0.62, e[1] + dn[1] * ws[n - 1] * 0.62, Rp[n - 1][0], Rp[n - 1][1]);
    const Rr = Rp.slice().reverse(); run(Rr);
    p.quadraticCurveTo(s[0] - d0[0] * ws[0] * 0.62, s[1] - d0[1] * ws[0] * 0.62, Lp[0][0], Lp[0][1]);
    p.closePath(); return p;
  }
  function bbox(pts, pad) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a - pad, b - pad, c + pad, d + pad]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

  function armPose(c) {
    const A = 7.3, B = 6.9;
    let rh, lh, gun = null, ang = 0;
    if (c.gun && S.gun && T.WEAPONS[c.gun]) {
      const g = S.gun(c.gun), Lg = g.len, small = Lg <= 12, sc = c.gunScale || 1.08;
      ang = small ? -0.2 : -0.27;
      const gl = small ? [1 + Lg * 0.22, 1.9] : [1 + Lg * 0.3, 2.0], fl = small ? [1 + Lg * 0.34, 1.6] : [1 + Lg * 0.62, 1.0];
      const target = small ? [-1.6, 1.6] : [-3.8, 2.6], ca = Math.cos(ang), sa = Math.sin(ang);
      const rot = (u, v) => [(u * ca - v * sa) * sc, (u * sa + v * ca) * sc];
      const g0 = rot(gl[0], gl[1]), ox = target[0] - g0[0], oy = target[1] - g0[1], f0 = rot(fl[0], fl[1]);
      rh = target; lh = [ox + f0[0], oy + f0[1]];
      gun = { id: c.gun, ox, oy, ang, sc };
    } else { rh = c.rHand || [-10.2, 3.4]; lh = c.lHand || [10.2, 3.4]; }
    const r = ik(SH_R[0], SH_R[1], rh[0], rh[1], A, B, -1), l = ik(SH_L[0], SH_L[1], lh[0], lh[1], A, B, 1);
    const handAng = (s, h, e) => gun ? ang : Math.atan2(h[1] - e[1], h[0] - e[0]) - Math.PI / 2;
    return { r: { sh: SH_R, el: r.el, hd: r.hd, ang: handAng(SH_R, r.hd, r.el), side: -1 }, l: { sh: SH_L, el: l.el, hd: l.hd, ang: handAng(SH_L, l.hd, l.el), side: 1 }, gun };
  }
  function drawArm(x, a, c) {
    const wr = lerp(a.el, a.hd, 0.86), pts = [a.sh, a.el, wr], bx = bbox(pts, 3);
    const skinArm = limb(pts, [3.9, 3.1, 2.5]);
    if (c.sleeve === 'short' || c.sleeve === 'bare') {
      vol(x, skinArm, c.skin, { box: bx, hi: 0.25, lo: 0.4, lw: BLW });
      if (c.sleeve === 'short') { const mid = lerp(a.sh, a.el, 0.62); vol(x, limb([a.sh, mid], [4.5, 4.0]), c.sleeveCol, { box: bbox([a.sh, mid], 3), hi: 0.25, lo: 0.45, lw: BLW }); }
      if (c.armBands) { const b1 = lerp(a.sh, a.el, 0.55), b2 = lerp(a.el, wr, 0.75); for (const [bp, nb] of [[b1, lerp(a.sh, a.el, 0.7)], [b2, wr]]) vol(x, limb([bp, nb], [3.9, 3.0]), '#f2c14e', { box: bbox([bp, nb], 3), hi: 0.6, lw: 0.3 }); }
    } else {
      const sp = vol(x, limb(pts, [4.5, 3.8, 3.1]), c.sleeveCol, { box: bx, hi: c.sleeveGloss ? 0.4 : 0.25, lo: 0.48, lw: BLW, gloss: c.sleeveGloss });
      clip(x, sp, () => { const m = lerp(a.sh, a.el, 1); x.strokeStyle = al(dk(c.sleeveCol, 0.5), 0.55); x.lineWidth = 0.28; x.beginPath(); x.moveTo(m[0] - 1.6, m[1] - 0.4); x.quadraticCurveTo(m[0], m[1] + 0.8, m[0] + 1.6, m[1] - 0.4); x.stroke(); });
      if (c.cuff) { const cf = lerp(a.el, wr, 0.82); vol(x, limb([cf, wr], [3.4, 3.2]), c.cuff, { box: bbox([cf, wr], 3), lw: 0.32 }); }
      if (c.armPlates) { const p1 = lerp(a.el, wr, 0.2), p2 = lerp(a.el, wr, 0.78); vol(x, limb([p1, p2], [3.9, 3.4]), c.armPlates, { box: bbox([p1, p2], 3), hi: 0.55, lo: 0.5, lw: 0.35 }); }
    }
  }
  function drawHand(x, a, c, grip) {
    const col = c.gloves || c.skin;
    x.save(); x.translate(a.hd[0], a.hd[1]); x.rotate(a.ang);
    const P = 'M-1.6 -1.3 C-0.5 -1.8 1.2 -1.7 1.8 -1 C2.15 -0.3 2.15 0.6 1.75 1.25 C0.9 1.8 -0.6 1.8 -1.45 1.25 C-2 0.6 -2 -0.8 -1.6 -1.3Z';
    const p = vol(x, P, col, { box: [-2, -1.8, 2, 1.8], hi: 0.3, lo: 0.4, lw: 0.36 });
    if (c.fingerless && c.gloves) clip(x, p, () => { x.fillStyle = c.skin; x.fillRect(0.6, -2, 2, 4); });
    x.strokeStyle = al(dk(col, 0.55), 0.8); x.lineWidth = 0.2;
    for (const fy of [-0.55, 0.15, 0.85]) { x.beginPath(); x.moveTo(0.4, fy); x.lineTo(1.9, fy); x.stroke(); }
    if (grip) { const tp = vol(x, 'M-1.4 -1.6 C-0.4 -2.3 1.2 -2.1 1.4 -1.4 C1.2 -0.9 -0.4 -0.8 -1.3 -1Z', c.fingerless && c.gloves ? c.skin : col, { box: [-1.4, -2.3, 1.4, -0.8], lw: 0.28 }); void tp; }
    x.restore();
  }
  function drawLegs(x, c) {
    const ws = [6.3, 4.9, 3.9];
    for (const sd of [-1, 1]) {
      const hip = [sd * 3.6, 5.4], knee = [sd * 3.9, 13.4], ank = [sd * 3.7, 21.2], pts = [hip, knee, ank], bx = bbox(pts, 3);
      const lp = vol(x, limb(pts, ws), c.pants, { box: bx, hi: 0.25, lo: 0.5, lw: BLW });
      clip(x, lp, () => {
        x.strokeStyle = al(dk(c.pants, 0.5), 0.5); x.lineWidth = 0.25; x.beginPath(); x.moveTo(knee[0] - 1.8, knee[1] - 0.6); x.quadraticCurveTo(knee[0], knee[1] + 0.4, knee[0] + 1.6, knee[1] - 0.8); x.stroke();
        if (c.pantsKind === 'jeans') { x.strokeStyle = 'rgba(230,190,120,0.45)'; x.lineWidth = 0.16; x.setLineDash([0.35, 0.3]); x.beginPath(); x.moveTo(hip[0] + sd * 2.3, 5); x.lineTo(ank[0] + sd * 1.6, 21); x.stroke(); x.setLineDash([]); }
      });
      if (c.pantsKind === 'cargo') { vol(x, 'M' + (sd * 3.9 - 1.8) + ' 9 L' + (sd * 3.9 + 1.8) + ' 9 L' + (sd * 4.0 + 1.7) + ' 13 L' + (sd * 4.0 - 1.7) + ' 13Z', dk(c.pants, 0.08), { box: [sd * 4 - 2, 9, sd * 4 + 2, 13], lw: 0.3 }); }
      if (c.pantsKind === 'tactical' || c.kneePads) vol(x, 'M' + (sd * 3.9 - 2.1) + ' 12 Q' + sd * 3.9 + ' 11 ' + (sd * 3.9 + 2.1) + ' 12 L' + (sd * 3.9 + 1.9) + ' 15.2 Q' + sd * 3.9 + ' 15.8 ' + (sd * 3.9 - 1.9) + ' 15.2Z', '#26282a', { box: [sd * 4 - 2, 11, sd * 4 + 2, 15.8], hi: 0.35, lw: 0.32 });
      if (c.pantsKind === 'greaves' || c.pantsKind === 'samurai') {
        const col = c.pantsKind === 'samurai' ? '#26181a' : '#8a8e96';
        const gp = vol(x, 'M' + (sd * 3.85 - 2.2) + ' 13.2 L' + (sd * 3.85 + 2.2) + ' 13.2 L' + (sd * 3.75 + 1.9) + ' 20.6 L' + (sd * 3.75 - 1.9) + ' 20.6Z', col, { box: [sd * 4 - 2.2, 13, sd * 4 + 2.2, 20.6], hi: 0.55, lo: 0.5, lw: 0.35, gloss: 0.3 });
        clip(x, gp, () => { x.strokeStyle = c.pantsKind === 'samurai' ? 'rgba(240,190,90,0.7)' : 'rgba(40,40,40,0.5)'; x.lineWidth = 0.25; for (let y = 15; y < 20.6; y += 1.8) { x.beginPath(); x.moveTo(sd * 3.8 - 2.2, y); x.lineTo(sd * 3.8 + 2.2, y); x.stroke(); } });
        vol(x, 'M' + (sd * 3.9 - 2.3) + ' 11.6 Q' + sd * 3.9 + ' 10.6 ' + (sd * 3.9 + 2.3) + ' 11.6 L' + (sd * 3.9 + 2) + ' 14.4 Q' + sd * 3.9 + ' 15 ' + (sd * 3.9 - 2) + ' 14.4Z', c.pantsKind === 'samurai' ? '#f2c14e' : '#a8acb4', { box: [sd * 4 - 2.3, 10.6, sd * 4 + 2.3, 15], hi: 0.6, lw: 0.3 });
      }
    }
    vol(x, 'M-7.2 3.2 L7.2 3.2 L7.1 6.4 C5 7.4 2 7.6 0.4 8 L-0.4 8 C-2 7.6 -5 7.4 -7.1 6.4Z', c.pants, { box: [-7, 3, 7, 8], hi: 0.2, lo: 0.4, lw: BLW });
    if (c.pantsKind === 'scrubs') Ln(x, 'M-1.4 4 L-0.6 7.6 M1.4 4 L0.6 7.6', al(dk(c.pants, 0.5), 0.5), 0.25);
    // shoes
    for (const sd of [-1, 1]) {
      x.save(); x.translate(sd * 3.9, 0); if (sd < 0) x.scale(-1, 1);
      if (c.shoeKind === 'boot') {
        vol(x, 'M-2 17.6 L2 17.6 L2.3 22 C3.6 22.3 5 22.9 5.1 24 L5 24.6 L-2.4 24.6 C-2.7 22.6 -2.4 20 -2 17.6Z', c.shoes, { box: [-2.6, 17.6, 5, 24.6], hi: 0.3, lo: 0.5, lw: BLW });
        Ln(x, 'M-1.4 18.6 L1.6 19.2 M-1.5 19.8 L1.7 20.4 M-1.5 21 L1.8 21.6', al(lt(c.shoes, 0.4), 0.6), 0.25);
        F(x, 'M-2.5 23.8 L5.1 23.8 L5 25 L-2.5 25Z', dk(c.shoes, 0.4), OL, 0.3);
      } else {
        vol(x, 'M-2 20.4 L2 20.4 C2.6 21.4 4.4 22 5 23.2 L4.9 24.2 L-2.4 24.2 C-2.6 23 -2.5 21.4 -2 20.4Z', c.shoes, { box: [-2.6, 20.4, 5, 24.2], hi: 0.45, lo: 0.4, lw: BLW });
        F(x, 'M-2.6 23.6 L5.1 23.6 Q5.3 24.4 5 25 L-2.6 25 Q-2.8 24.3 -2.6 23.6Z', c.sole || '#f4f4f0', OL, 0.32);
        Ln(x, 'M-0.6 21 L1.4 21.4 M-0.4 21.9 L2 22.3', al(dk(c.shoes, 0.5), 0.7), 0.24);
        Ln(x, 'M2.6 22.8 Q3.6 22.6 4.4 23.2', c.shoeAccent || al(dk(c.shoes, 0.4), 0.6), 0.3);
      }
      x.restore();
    }
  }
  const TORSO = 'M-8.8 -11.6 C-9.6 -6 -8 -1 -7.1 5 L7.1 5 C8 -1 9.6 -6 8.8 -11.6 C6.2 -13.2 3.2 -13.6 0 -13.6 C-3.2 -13.6 -6.2 -13.2 -8.8 -11.6Z';
  const TBOX = [-9.6, -13.6, 9.6, 5];
  function neckFig(x, skin) {
    const p = F(x, 'M-2.6 -17.2 L-2.9 -12.4 Q0 -10.6 2.9 -12.4 L2.6 -17.2Z', skin);
    wash(x, p, lin(x, 0, -17.2, 0, -13.6, [0, al(dk(skin, 0.45), 0.95), 1, al(skin, 0)]));
    Ln(x, 'M-2.6 -17.2 L-2.9 -12.6 M2.6 -17.2 L2.9 -12.6', OL, BLW);
  }
  // ---- torso outfits ----
  const OUTFIT = {
    tee(x, c) { vol(x, TORSO, c.top, { box: TBOX, hi: 0.25, lo: 0.45, lw: BLW }); Ln(x, 'M-2.8 -13.2 Q0 -10.6 2.8 -13.2', al(dk(c.top, 0.5), 0.8), 0.35); },
    jacket(x, c) { // open zip jacket over a white tee, hood behind the neck
      vol(x, TORSO, '#eef1f4', { box: TBOX, hi: 0.2, lo: 0.3, lw: BLW });
      Ln(x, 'M-2.6 -13.2 Q0 -10.8 2.6 -13.2', al('#8a96a4', 0.8), 0.32);
      both(x, () => {
        const P = 'M9.2 -11.8 C10 -6 8.4 -0.6 7.6 5.6 L2.4 5.6 C2.6 0 2.8 -6 3.6 -12.6 C5.4 -12.9 7.6 -12.6 9.2 -11.8Z';
        vol(x, P, c.top, { box: [2, -13, 10, 5.6], hi: 0.3, lo: 0.5, lw: BLW });
        vol(x, 'M3.6 -12.6 L5.8 -14.8 L7.6 -12.4 L4.4 -7.8Z', lt(c.top, 0.08), { box: [3.6, -14.8, 7.6, -7.8], lw: 0.35 });
        Ln(x, 'M3.2 -9 C3 -4 2.8 0 2.6 5.4', al(dk(c.top, 0.55), 0.8), 0.25);
        Ln(x, 'M4.4 1.4 L7.4 1.4', al(dk(c.top, 0.5), 0.8), 0.3);
        F(x, 'M7.6 4.2 L2.4 4.2 L2.4 5.6 L7.6 5.6Z', dk(c.top, 0.25));
      });
      for (const sx of [-2.2, 2.2]) { Ln(x, 'M' + sx + ' -11.6 L' + (sx * 1.05) + ' -6.2', '#e8e4dc', 0.3); E(x, sx * 1.05, -5.9, 0.28, 0.45, '#9aa0a8'); }
    },
    leather(x, c) {
      vol(x, TORSO, c.top, { box: TBOX, hi: 0.4, lo: 0.55, lw: BLW, gloss: 0.22 });
      both(x, () => vol(x, 'M3.6 -12.8 L8.4 -11.8 L6 -4.8 L2.2 -8.6Z', lt(c.top, 0.1), { box: [2, -13, 8.4, -4.8], hi: 0.45, lw: 0.38 }));
      F(x, 'M-2.6 -11.4 C-1.2 -10.2 1.2 -10.2 2.6 -11.4 L1.4 -8 Q0 -7.4 -1.4 -8Z', '#2a2a2a');
      Ln(x, 'M-1.2 -8.2 C0.4 -4 2.4 -0.6 3.4 4.8', '#c8ccd2', 0.4); Ln(x, 'M-1.2 -8.2 C0.4 -4 2.4 -0.6 3.4 4.8', al('#3a3a3a', 0.8), 0.14);
      vol(x, 'M-7.3 2.4 L7.3 2.4 L7.2 4.6 L-7.2 4.6Z', dk(c.top, 0.15), { box: [-7.3, 2.4, 7.3, 4.6], lw: 0.32 });
      E(x, -5.6, -4.6, 0.36, 0.36, '#d8dce2'); E(x, 5.6, -4.6, 0.36, 0.36, '#d8dce2');
    },
    vest(x, c) {
      vol(x, TORSO, c.under, { box: TBOX, hi: 0.2, lo: 0.4, lw: BLW });
      const V = 'M-7.9 -11 C-8.5 -6 -7.7 -1 -7.1 4.8 L7.1 4.8 C7.7 -1 8.5 -6 7.9 -11 L4.5 -12.3 C3.7 -9.8 1.8 -8.6 0 -8.6 C-1.8 -8.6 -3.7 -9.8 -4.5 -12.3Z';
      const vp = vol(x, V, c.top, { box: [-8, -12.3, 8, 4.8], hi: 0.2, lo: 0.5, lw: BLW });
      clip(x, vp, () => { x.strokeStyle = al(lt(c.top, 0.3), 0.35); x.lineWidth = 0.2; x.setLineDash([0.4, 0.3]); x.stroke(pth('M-6.9 -10 C-7.4 -6 -6.8 -1 -6.3 4 M6.9 -10 C7.4 -6 6.8 -1 6.3 4')); x.setLineDash([]); });
      vol(x, 'M-3 -5.6 L3 -5.6 L3 -2.6 L-3 -2.6Z', dk(c.top, 0.2), { box: [-3, -5.6, 3, -2.6], lw: 0.28 });
      x.fillStyle = al(lt(c.top, 0.5), 0.6); x.fillRect(-2.2, -4.5, 4.4, 0.35); x.fillRect(-2.2, -3.8, 3.2, 0.35);
    },
    carrier(x, c) {
      vol(x, TORSO, c.under, { box: TBOX, hi: 0.2, lo: 0.4, lw: BLW });
      both(x, () => vol(x, 'M3.6 -9.6 L7.6 -9.4 L8.2 -12.2 L5 -13.2Z', dk(c.top, 0.1), { box: [3.6, -13.2, 8.2, -9.4], lw: 0.32 }));
      vol(x, 'M-7.6 -10 L7.6 -10 L7.9 4.4 L-7.9 4.4Z', c.top, { box: [-8, -10, 8, 4.4], hi: 0.22, lo: 0.5, lw: BLW });
      x.strokeStyle = 'rgba(20,20,12,0.45)'; x.lineWidth = 0.22; for (let y = -8.4; y < -3; y += 1.1) { x.beginPath(); x.moveTo(-6.6, y); x.lineTo(6.6, y); x.stroke(); }
      for (const px of [-4.8, 0, 4.8]) { vol(x, 'M' + (px - 2.1) + ' -2.4 L' + (px + 2.1) + ' -2.4 L' + (px + 2.1) + ' 4.2 L' + (px - 2.1) + ' 4.2Z', dk(c.top, 0.08), { box: [px - 2.1, -2.4, px + 2.1, 4.2], lw: 0.3 }); vol(x, 'M' + (px - 2.25) + ' -2.8 L' + (px + 2.25) + ' -2.8 L' + (px + 2.25) + ' -0.6 Q' + px + ' -0.2 ' + (px - 2.25) + ' -0.6Z', lt(c.top, 0.06), { box: [px - 2.3, -2.8, px + 2.3, -0.2], lw: 0.28 }); }
      vol(x, 'M-6.4 -9.2 L-2.4 -9.2 L-2.4 -6.6 L-6.4 -6.6Z', '#2b2f24', { box: [-6.4, -9.2, -2.4, -6.6], lw: 0.25 }); E(x, -4.4, -7.9, 0.7, 0.75, '#d8d0bc');
    },
    jug(x, c) {
      vol(x, TORSO, c.under, { box: TBOX, hi: 0.2, lo: 0.4, lw: BLW });
      const P = 'M-8.6 -11.4 C-9.2 -6 -8 -1 -7.4 4.8 L7.4 4.8 C8 -1 9.2 -6 8.6 -11.4 C5 -13 -5 -13 -8.6 -11.4Z';
      const p = F(x, P, metal(x, -9, 9, c.top)); wash(x, p, lin(x, 0, -13, 0, 5, [0, 'rgba(255,255,255,0.15)', 1, 'rgba(0,0,0,0.4)'])); F(x, p, null, OL, BLW);
      for (const y of [-6, -1.4, 3]) Ln(x, 'M-8 ' + y + ' Q0 ' + (y + 1.4) + ' 8 ' + y, 'rgba(20,20,20,0.6)', 0.35);
      F(x, 'M-0.9 -12.2 L0.9 -12.2 L0.9 4.6 L-0.9 4.6Z', lt(c.top, 0.25), OL, 0.25);
      for (const [rx, ry] of [[-6.6, -8.6], [6.6, -8.6], [-6.4, -3.6], [6.4, -3.6], [-6.2, 1.2], [6.2, 1.2]]) E(x, rx, ry, 0.42, 0.42, rad(x, rx - 0.1, ry - 0.1, 0.5, [0, '#ffffff', 1, '#4a4a4a']), OL, 0.12);
    },
    samurai(x, c) {
      vol(x, TORSO, c.under, { box: TBOX, hi: 0.2, lo: 0.4, lw: BLW });
      const P = 'M-8.4 -10.4 C-9 -6 -8 -1 -7.4 4.6 L7.4 4.6 C8 -1 9 -6 8.4 -10.4 C5 -11.8 -5 -11.8 -8.4 -10.4Z';
      const p = vol(x, P, c.top, { box: [-9, -12, 9, 4.6], hi: 0.35, lo: 0.55, lw: BLW, gloss: 0.25 });
      clip(x, p, () => { for (let y = -8; y < 5; y += 2.2) { x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(-10, y, 20, 0.4); x.fillStyle = 'rgba(255,200,170,0.25)'; x.fillRect(-10, y + 0.4, 20, 0.3); x.fillStyle = '#f2c14e'; for (let i = -7; i <= 7; i += 1.75) x.fillRect(i - 0.18, y - 0.9, 0.36, 0.9); } });
      vol(x, 'M-4.4 -11.6 L4.4 -11.6 L3.4 -8.6 L-3.4 -8.6Z', '#1a1214', { box: [-4.4, -11.6, 4.4, -8.6], lw: 0.3 });
      for (let i = -3; i <= 3; i++) vol(x, 'M' + (i * 2.3 - 1.05) + ' 4.4 L' + (i * 2.3 + 1.05) + ' 4.4 L' + (i * 2.5 + 1.1) + ' 10.6 L' + (i * 2.5 - 1.1) + ' 10.6Z', c.top, { box: [i * 2.4 - 1.1, 4.4, i * 2.4 + 1.1, 10.6], hi: 0.3, lo: 0.55, lw: 0.3 });
    },
    aztec(x, c) {
      vol(x, TORSO, c.top, { box: TBOX, hi: 0.3, lo: 0.5, lw: BLW });
      const p = vol(x, 'M-8.4 -11.6 C-6 -6 6 -6 8.4 -11.6 C6 -13.4 -6 -13.4 -8.4 -11.6Z', '#e8b030', { box: [-8.4, -13.4, 8.4, -6], hi: 0.6, lo: 0.45, lw: 0.4, gloss: 0.3 });
      clip(x, p, () => { for (let i = -7; i <= 7; i += 1.4) { x.fillStyle = (Math.round(i / 1.4) % 2) ? '#1f8a5a' : '#c8342a'; x.beginPath(); x.arc(i, -9.6 + Math.abs(i) * 0.14, 0.42, 0, TAU); x.fill(); } });
      E(x, 0, -6.2, 1.8, 1.8, rad(x, -0.5, -6.7, 2, [0, '#8af0c0', 0.5, '#1f8a5a', 1, '#0a3a24']), OL, 0.35);
      vol(x, 'M-7.3 2.2 L7.3 2.2 L7.2 4.8 L-7.2 4.8Z', '#e8b030', { box: [-7.3, 2.2, 7.3, 4.8], hi: 0.55, lw: 0.32 });
      for (let i = -2; i <= 2; i++) vol(x, 'M' + (i * 2.6 - 1.1) + ' 4.6 L' + (i * 2.6 + 1.1) + ' 4.6 L' + (i * 2.7) + ' 10Z', i % 2 ? '#c8342a' : '#1f8a5a', { box: [i * 2.6 - 1.1, 4.6, i * 2.6 + 1.1, 10], lw: 0.28 });
    },
    seraph(x, c) {
      vol(x, TORSO, '#d8d2c0', { box: TBOX, hi: 0.2, lo: 0.4, lw: BLW });
      const P = 'M-8.6 -11.4 C-9.2 -6 -8 -1 -7.4 4.8 L7.4 4.8 C8 -1 9.2 -6 8.6 -11.4 C5 -13 -5 -13 -8.6 -11.4Z';
      const p = vol(x, P, '#f6f2e6', { box: [-9, -13, 9, 4.8], hi: 0.4, lo: 0.4, lw: BLW, gloss: 0.3 });
      clip(x, p, () => { x.strokeStyle = '#e0b040'; x.lineWidth = 0.55; x.stroke(pth('M-7.4 -10 Q0 -3 7.4 -10 M-6.6 1.4 Q0 -1.4 6.6 1.4')); });
      Ln(x, P, '#c89a30', 0.3);
      x.save(); x.globalCompositeOperation = 'lighter'; E(x, 0, -5.4, 4, 4, rad(x, 0, -5.4, 4, [0, 'rgba(160,230,255,0.85)', 1, 'rgba(160,230,255,0)'])); x.restore();
      x.save(); x.translate(0, -5.4); x.rotate(Math.PI / 4); vol(x, 'M-1.4 -1.4 L1.4 -1.4 L1.4 1.4 L-1.4 1.4Z', '#7ad8ff', { box: [-1.4, -1.4, 1.4, 1.4], hi: 0.7, lw: 0.3 }); x.restore();
    },
    scrubs(x, c) {
      vol(x, TORSO, c.top, { box: TBOX, hi: 0.3, lo: 0.32, lw: BLW });
      F(x, 'M-2.8 -13.2 L0 -8.6 L2.8 -13.2 Q0 -12.4 -2.8 -13.2Z', dk(c.skin, 0.1), OL, 0.3);
      Ln(x, 'M-3.4 -13 L0 -8 L3.4 -13', MED.green, 0.45);
      E(x, -5, -6.4, 1.3, 1.3, '#ffffff', al('#6a7e94', 0.9), 0.22); cross(x, -5, -6.4, 0.9, MED.green);
      vol(x, 'M3.2 -5.6 L6.6 -5.8 L6.7 -2.6 L3.3 -2.4Z', lt(c.top, 0.2), { box: [3.2, -5.8, 6.7, -2.4], lw: 0.25 });
      Ln(x, 'M4.2 -5.6 L4.2 -7.2', '#2a62c8', 0.45);
      const tube = 'M-2.9 -12.8 C-4.4 -10 -4 -6.4 -1.6 -5.2 M2.9 -12.8 C4 -10 3.4 -6.4 0.6 -5.0';
      Ln(x, tube, '#151a26', 0.7); Ln(x, tube, '#3c4a64', 0.3);
      E(x, -0.5, -4.4, 1.0, 1.0, rad(x, -0.5, -4.4, 1.1, [0, '#ffffff', 0.5, '#b8c2cc', 1, '#566270'], -0.9, -4.8), OL, 0.25);
    },
    hivis(x, c) {
      vol(x, TORSO, c.under, { box: TBOX, hi: 0.25, lo: 0.45, lw: BLW });
      both(x, () => vol(x, 'M2.2 -13.2 L5 -12.4 L3.6 -9.6 L1.2 -11.4Z', lt(c.under, 0.08), { box: [1.2, -13.2, 5, -9.6], lw: 0.3 }));
      both(x, () => {
        const V = 'M1.4 5 L3.2 -10.6 C4.4 -12.2 6.6 -12.4 8.8 -11.6 C9.6 -6 8 -1 7.1 5Z';
        const vp = vol(x, V, c.top, { box: [1.4, -12.4, 9.6, 5], hi: 0.3, lo: 0.42, lw: BLW });
        clip(x, vp, () => { for (const sy of [-3.6, 0.6]) { x.fillStyle = lin(x, 0, sy, 0, sy + 1.2, [0, '#f4f6f8', 0.5, '#aab2bc', 1, '#7a828c']); x.fillRect(0, sy, 12, 1.2); } x.fillStyle = lin(x, 5.2, 0, 6.6, 0, [0, '#f4f6f8', 0.5, '#aab2bc', 1, '#7a828c']); x.fillRect(5.2, -13, 1.4, 9.4); });
      });
      vol(x, 'M-7.2 2.8 L7.2 2.8 L7.1 5 L-7.1 5Z', '#5a3a1e', { box: [-7.2, 2.8, 7.2, 5], lw: 0.3 }); vol(x, 'M-1 2.7 L1 2.7 L1 5.1 L-1 5.1Z', '#c8ccd2', { box: [-1, 2.7, 1, 5.1], hi: 0.6, lw: 0.25 });
      vol(x, 'M-7.2 3 L-4.4 3 L-4.4 7 L-7.2 7Z', '#6a4a2a', { box: [-7.2, 3, -4.4, 7], lw: 0.28 }); Ln(x, 'M-6.2 3 L-6.4 0.6 M-5.2 3 L-5 1', '#9aa2ac', 0.4);
    },
    tactical(x, c) { OUTFIT.carrier(x, c); },
  };
  // things worn over the upper arms (pauldrons, sode) — drawn after arms
  const OVERARM = {
    jug(x, c) { both(x, () => { const p = F(x, 'M5.4 -12.4 C8 -14.6 12.4 -13.6 12.8 -9.4 C12.8 -7.6 12 -6.6 11 -6.2 C9.4 -8.6 7.6 -9.8 5.6 -10Z', metal(x, 5, 13, c.top)); F(x, p, null, OL, BLW); E(x, 10.6, -10.2, 0.45, 0.45, '#e0e0e0', OL, 0.12); }); },
    samurai(x, c) { both(x, () => { const p = vol(x, 'M7 -12 L12.6 -11.2 L13.2 -3.6 L8.2 -4.8Z', c.top, { box: [7, -12, 13.2, -3.6], hi: 0.35, lo: 0.55, lw: 0.38, gloss: 0.2 }); clip(x, p, () => { for (let y = -10; y < -3; y += 1.6) { x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(6, y, 8, 0.32); x.fillStyle = '#f2c14e'; for (let i = 7.6; i < 13; i += 1.3) x.fillRect(i, y - 0.6, 0.3, 0.6); } }); }); },
    seraph(x) { both(x, () => { vol(x, 'M5.4 -12.6 C8 -14.8 12.6 -14 13 -9.6 C13 -7.8 12.2 -6.8 11.2 -6.4 C9.6 -8.8 7.8 -10 5.6 -10.2Z', '#f6f2e6', { box: [5.4, -14.8, 13, -6.4], hi: 0.5, lo: 0.35, lw: BLW, gloss: 0.3 }); Ln(x, 'M6 -11.6 C8.4 -13.4 11.8 -12.8 12.2 -9.4', '#e0b040', 0.45); }); },
    aztec(x) { both(x, () => { for (let i = 0; i < 4; i++) vol(x, 'M' + (8 + i * 1.1) + ' -12 L' + (9.2 + i * 1.1) + ' -12 L' + (9.4 + i * 1.3) + ' -6Z', i % 2 ? '#2fae6a' : '#1f8a5a', { box: [8, -12, 14, -6], lw: 0.25 }); vol(x, 'M7.2 -12.6 L12.8 -12 L12.4 -10.6 L7.4 -11.2Z', '#e8b030', { box: [7.2, -12.6, 12.8, -10.6], hi: 0.6, lw: 0.3 }); }); },
  };
  function backpack(x, col) {
    both(x, () => { vol(x, 'M6.4 -12.6 C8.6 -13.6 10.6 -12.6 10.8 -10 L10.6 -2 L8 -2Z', dk(col, 0.1), { box: [6.4, -13.6, 10.8, -2], lw: BLW }); });
    vol(x, 'M-2.6 -14.8 Q0 -16.6 2.6 -14.8 L2.2 -13.6 Q0 -14.8 -2.2 -13.6Z', dk(col, 0.25), { box: [-2.6, -16.6, 2.6, -13.6], lw: 0.3 });
  }
  function packStraps(x, col) {
    both(x, () => {
      vol(x, 'M4 -13 L6.6 -12.6 L6.2 -2.6 L4.6 -2.6 C4.6 -6 4.4 -9.6 4 -13Z', dk(col, 0.15), { box: [4, -13, 6.6, -2.6], lw: 0.32 });
      vol(x, 'M4.3 -6.4 L6.4 -6.4 L6.3 -5 L4.4 -5Z', '#9aa0a8', { box: [4.3, -6.4, 6.4, -5], hi: 0.6, lw: 0.2 });
    });
    vol(x, 'M-4.8 -8.6 L4.8 -8.6 L4.8 -7.6 L-4.8 -7.6Z', dk(col, 0.2), { box: [-4.8, -8.6, 4.8, -7.6], lw: 0.25 });
  }
  function wings(x) {
    both(x, () => {
      for (let k = 0; k < 3; k++) {
        const sc = 1 - k * 0.2;
        x.save(); x.translate(5, -9); x.scale(sc, sc); x.rotate(-0.25 + k * 0.32);
        const W = 'M0 0 C6 -10 16 -14 25 -12 C21 -8 22 -4 18 -1 C20 1 18 4 13 5 C14 7 10 9 6 8 C4 6 1 4 0 0Z';
        const p = vol(x, W, k === 0 ? '#fffdf4' : '#f2ecda', { box: [0, -14, 25, 9], hi: 0.3, lo: 0.3, lw: 0.4 });
        clip(x, p, () => { x.strokeStyle = 'rgba(190,170,120,0.45)'; x.lineWidth = 0.28; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(2 + i * 1.5, 1); x.quadraticCurveTo(8 + i * 3, -4 - i, 13 + i * 2.2, -9 + i * 1.5); x.stroke(); } });
        x.restore();
      }
    });
  }
  function cape(x) {
    const C = 'M-8.4 -12 C-12.6 -4 -14.6 8 -14.4 18.4 Q0 21.4 14.4 18.4 C14.6 8 12.6 -4 8.4 -12Z';
    const p = vol(x, C, '#9a1a24', { box: [-14.6, -12, 14.6, 21], hi: 0.25, lo: 0.55, lw: BLW });
    clip(x, p, () => { x.strokeStyle = 'rgba(40,0,10,0.4)'; x.lineWidth = 0.35; for (const fx of [-10, -6, 6, 10]) { x.beginPath(); x.moveTo(fx * 0.7, -6); x.quadraticCurveTo(fx * 1.1, 8, fx * 1.2, 20); x.stroke(); } });
    F(x, 'M-14.4 18.4 Q0 21.4 14.4 18.4 L14.4 19.8 Q0 22.8 -14.4 19.8Z', '#f4f0e6', OL, 0.3);
  }
  function ermine(x) {
    const p = vol(x, 'M-9.6 -12.6 C-6 -9.4 6 -9.4 9.6 -12.6 L9.8 -10.6 C6 -7.6 -6 -7.6 -9.8 -10.6Z', '#f6f2ea', { box: [-10, -12.6, 10, -7.6], hi: 0.2, lo: 0.25, lw: 0.38 });
    clip(x, p, () => { x.fillStyle = '#1a1a1a'; for (let i = -8; i <= 8; i += 2.2) { x.beginPath(); x.ellipse(i, -10.4 + Math.abs(i) * 0.08, 0.28, 0.5, 0, 0, TAU); x.fill(); } });
    x.save(); x.translate(0, -2.6); x.rotate(-0.55); vol(x, 'M-11 -1.1 L11 -1.1 L11 1.1 L-11 1.1Z', '#b51d2a', { box: [-11, -1.1, 11, 1.1], hi: 0.35, lw: 0.32 }); Ln(x, 'M-11 0.65 L11 0.65', '#f2c14e', 0.25); x.restore();
  }
  function glow(x, col) {
    x.save(); x.globalCompositeOperation = 'lighter';
    E(x, 0, -6, 24, 34, rad(x, 0, -6, 30, [0, al(col, 0.42), 0.6, al(col, 0.12), 1, al(col, 0)]));
    x.restore();
  }

  function figure(x, c) {
    x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
    E(x, 0, 25, 12.5, 2.6, rad(x, 0, 25, 12.5, [0, 'rgba(0,0,0,0.55)', 1, 'rgba(0,0,0,0)']));
    if (c.glow) glow(x, c.glow);
    if (c.wings) wings(x);
    if (c.cape) cape(x);
    const pose = armPose(c);
    // head (back layer)
    x.save(); x.translate(0, HEAD_Y); x.scale(HEAD_K, HEAD_K); x.lineWidth = LW;
    if (c.headgearBack) c.headgearBack(x);
    if (c.headBack) c.headBack(x);
    x.restore();
    if (c.pack) backpack(x, c.pack);
    drawLegs(x, c);
    (OUTFIT[c.outfit] || OUTFIT.tee)(x, c);
    if (c.ermine) ermine(x);
    if (c.pack && c.outfit !== 'jug') packStraps(x, c.pack);
    drawArm(x, pose.r, c); drawArm(x, pose.l, c);
    if (OVERARM[c.outfit]) OVERARM[c.outfit](x, c);
    neckFig(x, c.skin);
    if (c.collar) c.collar(x);
    x.save(); x.translate(0, HEAD_Y); x.scale(HEAD_K, HEAD_K);
    c.headFront(x, c.headOpts || {});
    if (c.headgear) c.headgear(x);
    x.restore();
    if (pose.gun) { x.save(); x.translate(pose.gun.ox, pose.gun.oy); x.rotate(pose.gun.ang); S.drawGunAt(x, pose.gun.id, 0, 0, pose.gun.sc, false); x.restore(); }
    if (c.tool) c.tool(x, pose);
    drawHand(x, pose.r, c, !!pose.gun); drawHand(x, pose.l, c, false);
    x.restore();
    return pose;
  }

  // ---- player config from gear ----
  function playerCfg(gear, gunId) {
    gear = gear || {};
    const hid = gear.helmetId || (gear.helmetEquipped ? (gear.theme === 'king' ? 'helm_king' : gear.theme === 'heaven' ? 'helm_aegis' : gear.theme === 'samurai' ? 'helm_samurai' : gear.theme === 'aztec' ? 'helm_aztec' : 'helm_beanie') : null);
    const cid = gear.chestId || null, lid = gear.legsId || 'legs_jeans', bid = gear.bootsId || 'boots_sneak';
    const g = { skin: gear.skin || '#f3cda2', hair: gear.hair || '#c2632e', hatClip: hid ? HAT_CLIP[hid] : null };
    if (g.hatClip === -40) g.hatClip = null;
    const chest = gear.chest || '#b03a2e';
    const outfitOf = { chest_hoodie: 'jacket', chest_leather: 'leather', chest_kevlar: 'vest', chest_plate: 'carrier', chest_jug: 'jug', chest_samurai: 'samurai', chest_aztec: 'aztec', chest_seraph: 'seraph' };
    const outfit = cid ? (outfitOf[cid] || 'tee') : 'tee';
    const sleeveOf = { jacket: chest, leather: chest, vest: '#3b4136', carrier: '#4a5040', jug: '#3a3a3e', samurai: '#2a2024', aztec: null, seraph: '#e8e2d0', tee: chest };
    const c = {
      skin: g.skin, outfit, top: chest, under: { vest: '#3b4136', carrier: '#4a5040', jug: '#2e2e32', samurai: '#2a2024' }[outfit] || '#eef1f4',
      sleeve: outfit === 'tee' ? 'short' : outfit === 'aztec' ? 'bare' : 'long', sleeveCol: sleeveOf[outfit] || chest, sleeveGloss: outfit === 'leather' ? 0.2 : 0,
      cuff: outfit === 'jacket' ? dk(chest, 0.2) : null, armBands: outfit === 'aztec', armPlates: outfit === 'jug' ? '#6a6a70' : outfit === 'seraph' ? '#f6f2e6' : outfit === 'samurai' ? '#3a2a2c' : null,
      pants: gear.legs || '#3a5a8a', pantsKind: { legs_jeans: 'jeans', legs_cargo: 'cargo', legs_tactical: 'tactical', legs_greaves: 'greaves', legs_samurai: 'samurai' }[lid] || 'jeans',
      shoes: gear.boots || '#cccccc', shoeKind: (bid === 'boots_combat' || bid === 'boots_steel') ? 'boot' : 'sneaker', sole: bid === 'boots_sprint' ? '#fff3c0' : '#f4f4f0', shoeAccent: bid === 'boots_sprint' ? '#fff' : (bid === 'boots_sneak' ? '#c8342a' : null),
      gloves: gear.gloves || null, fingerless: !gear.glovesId || gear.glovesId === 'gloves_finger',
      pack: gear.pack || null, gun: gunId,
      headBack: x => playerBack(x, g), headFront: (x, o) => playerFront(x, g, o),
    };
    if (hid && HEADGEAR[hid]) c.headgear = x => HEADGEAR[hid](x, gear.helmet || T.ARMOR[hid] && T.ARMOR[hid].color || '#5a4a3a');
    if (hid && HEADGEAR_BACK[hid]) c.headgearBack = x => HEADGEAR_BACK[hid](x);
    if (gear.theme === 'heaven') { c.wings = true; c.glow = '#ffe9a0'; }
    if (gear.theme === 'king') { c.cape = true; c.ermine = true; c.glow = '#f2c14e'; }
    return c;
  }
  // ---- companion full-body configs ----
  const COMP_CFG = {
    comp_medic: () => ({ skin: MED.skin, outfit: 'scrubs', top: '#eef4fa', sleeve: 'short', sleeveCol: '#eef4fa', pants: '#d8e4f0', pantsKind: 'scrubs', shoes: '#f4f6f8', shoeKind: 'sneaker', shoeAccent: MED.green, rHand: [-9.6, 2.6], lHand: [9.4, 3.4], headBack: medicBack, headFront: medicFront, tool: (x, p) => medkit(x, p.r.hd[0], p.r.hd[1] + 2.6) }),
    comp_soldier: () => ({ skin: SOL.skin, outfit: 'carrier', top: '#4a5337', under: SOL.cloth, sleeve: 'long', sleeveCol: SOL.cloth, pants: '#5a6244', pantsKind: 'cargo', kneePads: true, shoes: '#2a2a22', shoeKind: 'boot', gloves: '#2a2c22', gun: 'rifle_ak', headFront: soldierFront }),
    comp_engineer: () => ({ skin: ENG.skin, outfit: 'hivis', top: ENG.vest, under: ENG.shirt, sleeve: 'long', sleeveCol: ENG.shirt, cuff: dk(ENG.shirt, 0.15), pants: '#3e3428', pantsKind: 'cargo', shoes: '#6a4a2a', shoeKind: 'boot', gloves: '#e8c040', rHand: [-9.8, 2.8], lHand: [10, 3.6], headFront: engineerFront, tool: (x, p) => wrench(x, p.l.hd[0], p.l.hd[1]) }),
  };
  function medkit(x, hx, hy) {
    x.save(); x.translate(hx, hy);
    Ln(x, 'M-1.2 -2.2 Q0 -3.4 1.2 -2.2', '#2a2a2a', 0.5);
    vol(x, 'M-3 -2 L3 -2 L3.2 2.8 L-3.2 2.8Z', '#e8ecf0', { box: [-3.2, -2, 3.2, 2.8], hi: 0.3, lo: 0.35, lw: 0.38 });
    cross(x, 0, 0.4, 1.4, '#d8342a');
    x.restore();
  }
  function wrench(x, hx, hy) {
    x.save(); x.translate(hx, hy); x.rotate(0.15);
    const p = F(x, 'M-0.7 -1 L0.7 -1 L0.8 8.4 L-0.8 8.4Z', metal(x, -0.8, 0.8, '#9aa2ac')); F(x, p, null, OL, 0.3);
    const h = F(x, 'M-1.9 8 C-2.4 9.6 -1.6 11.2 -0.6 11.4 L-0.5 10.2 L0.5 10.2 L0.6 11.4 C1.6 11.2 2.4 9.6 1.9 8 Q0 7.4 -1.9 8Z', metal(x, -2.4, 2.4, '#b0b8c2')); F(x, h, null, OL, 0.3);
    x.restore();
  }

  // ================================================================ public API (same coordinate spaces as before)
  function bust(ctx, back, body, front, opts, hy, hk) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.imageSmoothingEnabled = true;
    ctx.save(); ctx.translate(0, hy); ctx.scale(hk, hk); if (back) back(ctx, opts); ctx.restore();
    body(ctx);
    ctx.save(); ctx.translate(0, hy); ctx.scale(hk, hk); front(ctx, opts); ctx.restore();
    ctx.restore();
  }
  S.drawMedicPortrait = (ctx, o) => bust(ctx, medicBack, medicBust, medicFront, o, -1.2, 0.95);
  S.drawSoldierPortrait = (ctx, o) => bust(ctx, null, soldierBust, soldierFront, o, -1.0, 0.95);
  S.drawEngineerPortrait = (ctx, o) => bust(ctx, null, engineerBust, engineerFront, o, -0.6, 0.93);
  // Dave bust: head centred near (0,-1); pan crown ≈ -21, shoulders 10..27
  S.drawDavePortrait = function (ctx, look, eyeDir, blink) { bust(ctx, daveBack, daveBust, daveFront, { eyeDir: eyeDir || 0, blink: !!blink }, -1, 1); };
  S.drawPlayerPortrait = function (ctx, gear, gunId, o) { const c = playerCfg(gear, gunId); c.headOpts = o || {}; figure(ctx, c); };
  S.drawCompanionFigure = function (ctx, id, o) { const f = COMP_CFG[id]; if (!f) return; const c = f(); c.headOpts = o || {}; figure(ctx, c); };
  S.drawCompanionBust = function (ctx, id, o) { ({ comp_medic: S.drawMedicPortrait, comp_soldier: S.drawSoldierPortrait, comp_engineer: S.drawEngineerPortrait }[id] || (() => {}))(ctx, o); };

  // hi-dpi companion icons (squad list, shop cards, equip slots)
  const CI = {};
  function compMaster(id, size, transparent) {
    const key = id + '@' + size + (transparent ? 't' : ''); if (CI[key]) return CI[key];
    const k = 2, c = document.createElement('canvas'); c.width = c.height = size * k; const x = c.getContext('2d');
    const d = T.COMPANIONS[id] || {}, rc = (T.RARITY && T.RARITY[d.rarity] || { color: '#9aa' }).color;
    x.scale(k, k);
    if (!transparent) {
      x.fillStyle = lin(x, 0, 0, 0, size, [0, '#26302a', 1, '#0a0d0b']); x.fillRect(0, 0, size, size);
      x.fillStyle = rad(x, size / 2, size * 0.42, size * 0.62, [0, al(rc, 0.38), 1, al(rc, 0)]); x.fillRect(0, 0, size, size);
    }
    x.translate(size / 2, size / 2); const s = size / 46; x.scale(s, s); x.translate(0, -1);
    S.drawCompanionBust(x, id);
    if (!transparent) { x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(0, 0, size, size * 0.4); x.strokeStyle = al(rc, 0.55); x.lineWidth = 1; x.strokeRect(0.5, 0.5, size - 1, size - 1); }
    return (CI[key] = c);
  }
  const prevIcon = S.icon;
  S.icon = function (id, size) {
    size = size || 40;
    if (T.kindOf(id) !== 'companion') return prevIcon(id, size);
    const m = compMaster(id, size), c = document.createElement('canvas'); c.width = m.width; c.height = m.height;
    c.getContext('2d').drawImage(m, 0, 0); c.style.width = size + 'px'; c.style.height = size + 'px'; return c;
  };
  const prevArt = S.iconArt;
  S.iconArt = function (id, size) {
    if (T.kindOf(id) === 'companion') {
      size = size || 40; const m = compMaster(id, size, true), c = document.createElement('canvas'); c.width = c.height = size;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(m, 0, 0, size, size); return c;
    }
    return prevArt ? prevArt(id, size) : null;
  };
  S._portraitKit = { figure, playerCfg, COMP_CFG };
})(window.TAC);
