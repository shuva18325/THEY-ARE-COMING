/* ===== THEY ARE COMING — GRAPHICS ENGINE (FX)
   2x hi-res pipeline helpers: cached light / smoke / shading sprites, a real light-map
   with a player flashlight + dynamic prop shadows, bloom / colour-grade / vignette / film
   grain post-processing, weather (rain, fog, embers, ash, leaves, dust), and persistent
   gore decals (splats, scorch marks, corpses) stamped straight into the ground. ===== */
(function (T) {
  'use strict';
  const FX = {}; T.FX = FX;
  const RES = 2; FX.RES = RES;
  const TAU = Math.PI * 2;
  const R = (a, b) => a + Math.random() * (b - a);
  const RI = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  const CH = p => Math.random() < p;
  const PK = a => a[(Math.random() * a.length) | 0];
  FX.R = R; FX.RI = RI; FX.CH = CH; FX.PK = PK;

  function cv(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h));
    return { c, x: c.getContext('2d') };
  }
  FX.cv = cv;
  FX.canFilter = (function () { try { return 'filter' in CanvasRenderingContext2D.prototype; } catch (e) { return false; } })();

  // ---------- colour helpers ----------
  const MEMO = new Map();
  function parseCol(s) {
    let v = MEMO.get(s); if (v) return v;
    if (MEMO.size > 800) MEMO.clear();
    let r = 255, g = 255, b = 255, a = 1;
    if (s && s[0] === '#') {
      let h = s.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      const n = parseInt(h.slice(0, 6), 16); r = (n >> 16) & 255; g = (n >> 8) & 255; b = n & 255;
    } else if (s) {
      const m = s.match(/[\d.]+/g); if (m) { r = +m[0]; g = +m[1]; b = +m[2]; if (m[3] != null) a = +m[3]; }
    }
    v = [r | 0, g | 0, b | 0, a]; MEMO.set(s, v); return v;
  }
  FX.parseCol = parseCol;
  // lighten (amt>0) / darken (amt<0) any colour string -> rgb()
  function sh(col, amt) {
    const p = parseCol(col); let r = p[0], g = p[1], b = p[2];
    if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    else { r *= (1 + amt); g *= (1 + amt); b *= (1 + amt); }
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }
  FX.sh = sh;
  FX.rgba = (col, a) => { const p = parseCol(col); return 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + a + ')'; };
  function rr(x, px, py, w, h, r) { // filled rounded rect
    r = Math.min(r, w / 2, h / 2);
    x.beginPath(); x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); x.fill();
  }
  FX.rr = rr;
  // smooth irregular blob path (for splats, puddles, potholes)
  function blobPath(x, cx, cy, r, jag, n) {
    n = n || 10; const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, q = r * (1 + R(-jag, jag)); pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
    x.beginPath();
    const m0x = (pts[n - 1][0] + pts[0][0]) / 2, m0y = (pts[n - 1][1] + pts[0][1]) / 2; x.moveTo(m0x, m0y);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    x.closePath();
  }
  FX.blobPath = blobPath;

  // ---------- cached sprites ----------
  const SPR = {};
  // soft additive glow / light blob (alpha via globalAlpha)
  FX.glow = function (r, g, b) {
    const k = 'g' + r + ',' + g + ',' + b; if (SPR[k]) return SPR[k];
    const { c, x } = cv(64, 64), grd = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, `rgba(${r},${g},${b},1)`); grd.addColorStop(0.22, `rgba(${r},${g},${b},0.62)`);
    grd.addColorStop(0.55, `rgba(${r},${g},${b},0.2)`); grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = grd; x.fillRect(0, 0, 64, 64); return (SPR[k] = c);
  };
  FX.drawLight = function (ctx, x, y, r, col, mul) {
    const p = parseCol(col), a = p[3] * (mul == null ? 1 : mul); if (a <= 0.004 || !(r > 0)) return;
    ctx.globalAlpha = a > 1 ? 1 : a; ctx.drawImage(FX.glow(p[0], p[1], p[2]), x - r, y - r, r * 2, r * 2);
  };
  // soft billowy smoke / stain sprite
  FX.puff = function (r, g, b) {
    const k = 'p' + r + ',' + g + ',' + b; if (SPR[k]) return SPR[k];
    const { c, x } = cv(64, 64);
    const blob = (cx, cy, rad, a) => { const grd = x.createRadialGradient(cx, cy, 0, cx, cy, rad); grd.addColorStop(0, `rgba(${r},${g},${b},${a})`); grd.addColorStop(0.55, `rgba(${r},${g},${b},${a * 0.5})`); grd.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = grd; x.beginPath(); x.arc(cx, cy, rad, 0, TAU); x.fill(); };
    blob(32, 32, 30, 0.7); blob(23, 27, 16, 0.38); blob(41, 36, 15, 0.38); blob(35, 21, 12, 0.3); blob(26, 40, 11, 0.28);
    return (SPR[k] = c);
  };
  FX.drawPuff = function (ctx, x, y, r, col, mul) {
    const p = parseCol(col), a = p[3] * (mul == null ? 1 : mul); if (a <= 0.004 || !(r > 0)) return;
    ctx.globalAlpha = a > 1 ? 1 : a; ctx.drawImage(FX.puff(p[0], p[1], p[2]), x - r, y - r, r * 2, r * 2);
  };
  // spherical shading overlay (top-left key light, dark lower-right) — makes round bodies read as 3D
  FX.sphere = function () {
    if (SPR.sphere) return SPR.sphere;
    const { c, x } = cv(64, 64);
    x.beginPath(); x.arc(32, 32, 31.5, 0, TAU); x.clip();
    const g = x.createRadialGradient(21, 19, 1, 30, 30, 42);
    g.addColorStop(0, 'rgba(255,250,235,0.34)'); g.addColorStop(0.3, 'rgba(255,250,235,0.07)');
    g.addColorStop(0.58, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    x.strokeStyle = 'rgba(255,245,225,0.16)'; x.lineWidth = 2.5; x.beginPath(); x.arc(32, 32, 29.5, -2.75, -1.25); x.stroke();
    return (SPR.sphere = c);
  };
  // soft contact shadow (ellipse via drawImage scaling)
  FX.shadowSpr = function () {
    if (SPR.shadow) return SPR.shadow;
    const { c, x } = cv(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(0,0,0,0.62)'); g.addColorStop(0.5, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (SPR.shadow = c);
  };
  FX.sun = [0.5, 0.6];       // current light direction for drop shadows (set per environment)
  FX.drawShadow = function (ctx, x, y, w, h, a) {
    ctx.globalAlpha = a == null ? 1 : a;
    ctx.drawImage(FX.shadowSpr(), x - w + FX.sun[0] * 2, y - h + FX.sun[1] * 2, w * 2, h * 2);
    ctx.globalAlpha = 1;
  };
  // muzzle flash star (points along +x), drawn additively
  FX.muzzleSpr = function () {
    if (SPR.muzzle) return SPR.muzzle;
    const { c, x } = cv(64, 32);
    x.globalCompositeOperation = 'lighter';
    const g = x.createRadialGradient(6, 16, 0, 6, 16, 58);
    g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(0.18, 'rgba(255,230,140,0.95)'); g.addColorStop(0.5, 'rgba(255,150,40,0.55)'); g.addColorStop(1, 'rgba(255,90,20,0)');
    x.fillStyle = g;
    x.beginPath(); x.moveTo(2, 16); x.lineTo(20, 7); x.lineTo(28, 12); x.lineTo(62, 16); x.lineTo(28, 20); x.lineTo(20, 25); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(6, 16); x.lineTo(18, 1); x.lineTo(14, 16); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(6, 16); x.lineTo(18, 31); x.lineTo(14, 16); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.95)'; x.beginPath(); x.ellipse(9, 16, 7, 3.2, 0, 0, TAU); x.fill();
    return (SPR.muzzle = c);
  };
  // fine grain tile (black/white specks with alpha)
  FX.noiseTile = function (size, maxA) {
    const k = 'n' + size + ':' + maxA; if (SPR[k]) return SPR[k];
    const { c, x } = cv(size, size), id = x.createImageData(size, size), d = id.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() < 0.5 ? 0 : 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = (Math.random() * maxA) | 0; }
    x.putImageData(id, 0, 0); return (SPR[k] = c);
  };
  // big tileable soft cloud texture for fog
  FX.fogTexture = function () {
    if (SPR.fog) return SPR.fog;
    const S = 512, { c, x } = cv(S, S), spr = FX.puff(255, 255, 255);
    for (let i = 0; i < 46; i++) {
      const px = R(0, S), py = R(0, S), r = R(50, 150); x.globalAlpha = R(0.05, 0.16);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) x.drawImage(spr, px - r + dx * S, py - r + dy * S, r * 2, r * 2);
    }
    return (SPR.fog = c);
  };
  // radial vignette for a w x h screen
  FX.vignette = function (w, h, rgb, strength, inner) {
    const k = 'v' + w + 'x' + h + rgb + strength + ':' + inner; if (SPR[k]) return SPR[k];
    const { c, x } = cv(w, h), g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * (inner || 0.32), w / 2, h / 2, Math.hypot(w, h) * 0.56);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.55, `rgba(${rgb},${strength * 0.45})`); g.addColorStop(1, `rgba(${rgb},${strength})`);
    x.fillStyle = g; x.fillRect(0, 0, w, h); return (SPR[k] = c);
  };

  // UI icon with its dark card background knocked out (for placing traps in the world)
  const CUT = {};
  FX.cutIcon = function (id, size) {
    const k = id + '@' + size; if (CUT[k]) return CUT[k];
    const art = T.Sprites.iconArt && T.Sprites.iconArt(id, size); if (art) return (CUT[k] = art);
    const src = T.Sprites.icon(id, size), { c, x } = cv(size, size); x.drawImage(src, 0, 0);
    try {
      const im = x.getImageData(0, 0, size, size), d = im.data;
      for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 13) < 5 && Math.abs(d[i + 1] - 16) < 5 && Math.abs(d[i + 2] - 11) < 5) d[i + 3] = 0;
      x.putImageData(im, 0, 0);
    } catch (e) { /* tainted canvas — keep as is */ }
    return (CUT[k] = c);
  };

  // ======================================================================
  //  LIGHTING — a low-res light map (ambient + additive lights) multiplied over
  //  the scene. The player carries an aura + flashlight whose light is blocked by
  //  solid props (true 2D shadow casting).
  // ======================================================================
  class Lighting {
    constructor(vw, vh) {
      this.LS = 0.5; this.w = Math.ceil(vw * this.LS); this.h = Math.ceil(vh * this.LS);
      const a = cv(this.w, this.h); this.c = a.c; this.x = a.x;
      const b = cv(this.w, this.h); this.pc = b.c; this.px = b.x;
      this.ox = 0; this.oy = 0;
    }
    begin(amb, ox, oy) {
      this.ox = ox; this.oy = oy; const x = this.x;
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = amb; x.fillRect(0, 0, this.w, this.h);
      x.globalCompositeOperation = 'lighter';
    }
    // darken the ambient (cloud shadows) — call right after begin()
    shadeBlob(wx, wy, r, a) {
      const x = this.x, L = this.LS; x.globalCompositeOperation = 'source-over';
      FX.drawPuff(x, (wx - this.ox) * L, (wy - this.oy) * L, r * L, 'rgb(0,0,0)', a);
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1;
    }
    light(wx, wy, r, col, mul) {
      const L = this.LS, lx = (wx - this.ox) * L, ly = (wy - this.oy) * L, rr2 = r * L;
      if (lx < -rr2 || ly < -rr2 || lx > this.w + rr2 || ly > this.h + rr2) return;
      FX.drawLight(this.x, lx, ly, rr2, col, mul);
    }
    // aura + flashlight cone, with solid props casting real shadows
    player(px, py, ang, o, props) {
      const x = this.px, L = this.LS, lx = (px - this.ox) * L, ly = (py - this.oy) * L;
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, this.w, this.h);
      x.globalCompositeOperation = 'lighter';
      FX.drawLight(x, lx, ly, o.aura * L, o.auraCol, o.auraA);
      if (o.cone) {
        const len = o.coneLen * L;
        const wedge = (half, a0, col) => {
          x.save(); x.globalAlpha = 1;
          x.beginPath(); x.moveTo(lx, ly); x.arc(lx, ly, len, ang - half, ang + half); x.closePath(); x.clip();
          const g = x.createRadialGradient(lx, ly, 0, lx, ly, len);
          g.addColorStop(0, `rgba(${col},${a0})`); g.addColorStop(0.45, `rgba(${col},${a0 * 0.6})`); g.addColorStop(1, `rgba(${col},0)`);
          x.fillStyle = g; x.fillRect(lx - len, ly - len, len * 2, len * 2); x.restore();
        };
        wedge(0.52, o.coneA * 0.45, '255,236,200');
        wedge(0.3, o.coneA * 0.7, '255,246,222');
      }
      // carve shadows out of the player's light
      x.globalCompositeOperation = 'destination-out'; x.globalAlpha = 1; x.fillStyle = '#000';
      const reach = (o.cone ? o.coneLen : o.aura) + 40;
      for (const pr of props) {
        if (!pr.solid && pr.kind !== 'tent') continue;
        const dx = pr.x - px, dy = pr.y - py; if (dx * dx + dy * dy > reach * reach) continue;
        this.castShadow(x, pr, px, py);
      }
      x.globalCompositeOperation = 'source-over';
      this.x.globalCompositeOperation = 'lighter'; this.x.globalAlpha = 1; this.x.drawImage(this.pc, 0, 0);
    }
    castShadow(x, pr, lxw, lyw) {
      const c = Math.cos(pr.rot || 0), s = Math.sin(pr.rot || 0), hw = pr.w / 2, hh = pr.h / 2;
      const P = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(q => [pr.x + q[0] * c - q[1] * s, pr.y + q[0] * s + q[1] * c]);
      const L = this.LS, ox = this.ox, oy = this.oy, EXT = 900;
      for (let i = 0; i < 4; i++) {
        const p1 = P[i], p2 = P[(i + 1) % 4], mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
        let nx = p2[1] - p1[1], ny = -(p2[0] - p1[0]);
        if (nx * (mx - pr.x) + ny * (my - pr.y) < 0) { nx = -nx; ny = -ny; }
        if (nx * (mx - lxw) + ny * (my - lyw) <= 0) continue; // edge faces the light
        const d1x = p1[0] - lxw, d1y = p1[1] - lyw, l1 = Math.hypot(d1x, d1y) || 1;
        const d2x = p2[0] - lxw, d2y = p2[1] - lyw, l2 = Math.hypot(d2x, d2y) || 1;
        x.beginPath();
        x.moveTo((p1[0] - ox) * L, (p1[1] - oy) * L); x.lineTo((p2[0] - ox) * L, (p2[1] - oy) * L);
        x.lineTo((p2[0] + d2x / l2 * EXT - ox) * L, (p2[1] + d2y / l2 * EXT - oy) * L);
        x.lineTo((p1[0] + d1x / l1 * EXT - ox) * L, (p1[1] + d1y / l1 * EXT - oy) * L);
        x.closePath(); x.fill();
      }
    }
    apply(ctx, bw, bh) {
      const x = this.x; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.c, 0, 0, this.w, this.h, 0, 0, bw, bh);
      ctx.restore();
    }
  }
  FX.Lighting = Lighting;

  // ======================================================================
  //  POST — bloom, colour grade, vignette, hurt vignette, film grain
  // ======================================================================
  class Post {
    constructor(w, h) {
      this.w = w; this.h = h;
      this.b1 = cv(w / 4, h / 4); this.b2 = cv(w / 8, h / 8);
      this.vig = FX.vignette(w, h, '0,0,0', 0.7, 0.3);
      this.vigRed = FX.vignette(w, h, '170,0,0', 0.9, 0.22);
      this.vigGold = FX.vignette(w, h, '200,230,255', 0.8, 0.25);
      this.noise = FX.noiseTile(128, 255); this.pat = null; this.patCtx = null;
    }
    apply(ctx, src, o) {
      const w = this.w, h = this.h;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
      // --- bloom (bright-pass via brightness/contrast, then blur, then screen) ---
      if (o.bloom > 0 && FX.canFilter) {
        const b = this.b1, b2 = this.b2;
        b.x.clearRect(0, 0, b.c.width, b.c.height);
        b.x.filter = 'brightness(0.72) contrast(3.6) blur(1.6px)';
        b.x.drawImage(src, 0, 0, w, h, 0, 0, b.c.width, b.c.height); b.x.filter = 'none';
        b2.x.clearRect(0, 0, b2.c.width, b2.c.height);
        b2.x.filter = 'blur(2.5px)'; b2.x.drawImage(b.c, 0, 0, b2.c.width, b2.c.height); b2.x.filter = 'none';
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = o.bloom * 0.85; ctx.drawImage(b.c, 0, 0, w, h);
        ctx.globalAlpha = o.bloom; ctx.drawImage(b2.c, 0, 0, w, h);
      }
      // --- colour grade (overlay tint adds contrast + mood) ---
      if (o.grade) { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 1; ctx.fillStyle = o.grade; ctx.fillRect(0, 0, w, h); }
      ctx.globalCompositeOperation = 'source-over';
      // --- vignettes ---
      ctx.globalAlpha = o.vig == null ? 1 : o.vig; ctx.drawImage(this.vig, 0, 0);
      if (o.hurt > 0) { ctx.globalAlpha = Math.min(1, o.hurt); ctx.drawImage(this.vigRed, 0, 0); }
      if (o.holy > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, o.holy); ctx.drawImage(this.vigGold, 0, 0); ctx.globalCompositeOperation = 'source-over'; }
      // --- film grain ---
      if (o.grain > 0) {
        if (!this.pat || this.patCtx !== ctx) { this.pat = ctx.createPattern(this.noise, 'repeat'); this.patCtx = ctx; }
        ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = o.grain;
        ctx.translate(-RI(0, 127), -RI(0, 127)); ctx.fillStyle = this.pat; ctx.fillRect(0, 0, w + 128, h + 128);
      }
      ctx.restore();
    }
  }
  FX.Post = Post;

  // ======================================================================
  //  WEATHER — screen-space but world-anchored (shifts with the camera)
  // ======================================================================
  class Weather {
    constructor(bw, bh) {
      this.bw = bw; this.bh = bh; this.kinds = []; this.parts = []; this.splash = [];
      this.t = 0; this.flash = 0; this.nextBolt = R(6, 12); this.lcx = null; this.lcy = null; this.fogA = 0.2;
      this.pat = null; this.patCtx = null;
    }
    set(kinds) {
      this.kinds = kinds || []; this.parts.length = 0; this.splash.length = 0; this.lcx = null;
      this.fogA = this.kinds.includes('rain') ? 0.13 : 0.22;
      for (const k of this.kinds) { const n = { rain: 280, dust: 60, embers: 70, ash: 80, leaves: 22 }[k] || 0; for (let i = 0; i < n; i++) this.parts.push(this.spawn(k, true)); }
    }
    has(k) { return this.kinds.indexOf(k) >= 0; }
    spawn(k, anywhere) {
      const bw = this.bw, bh = this.bh;
      const p = { k, x: R(-40, bw + 40), y: anywhere ? R(-40, bh + 40) : R(-60, -10), z: R(0.45, 1) };
      if (k === 'rain') { p.vx = -150 * p.z; p.vy = 980 * p.z; p.len = 16 * p.z + 6; }
      else if (k === 'dust') { p.vx = R(-10, 10); p.vy = R(-6, 6); p.r = R(0.6, 1.7); p.a = R(0.1, 0.28); p.ph = R(0, TAU); }
      else if (k === 'embers') { p.y = anywhere ? R(0, bh) : bh + R(5, 30); p.vx = R(-24, 24); p.vy = -R(30, 95); p.r = R(0.8, 2.3); p.ph = R(0, TAU); p.life = R(2, 7); }
      else if (k === 'ash') { p.vx = R(-16, 4); p.vy = R(12, 34); p.r = R(0.8, 2.1); p.ph = R(0, TAU); }
      else if (k === 'leaves') { p.vx = R(20, 55); p.vy = R(8, 38); p.rot = R(0, TAU); p.vr = R(-3, 3); p.col = PK(['#8a5a22', '#a0702a', '#6a4a1a', '#b5832e', '#7a3a1a', '#5a6a2a']); p.s = R(2.2, 4.2); }
      return p;
    }
    update(dt, camX, camY) {
      this.t += dt;
      let dx = 0, dy = 0;
      if (this.lcx != null) { dx = (camX - this.lcx) * RES; dy = (camY - this.lcy) * RES; }
      this.lcx = camX; this.lcy = camY;
      if (Math.abs(dx) > 150 || Math.abs(dy) > 150) dx = dy = 0;
      const bw = this.bw, bh = this.bh;
      for (const p of this.parts) {
        const par = p.k === 'rain' ? 1 : (0.6 + p.z * 0.4);
        p.x += p.vx * dt - dx * par; p.y += p.vy * dt - dy * par;
        if (p.k !== 'rain' && p.k !== 'leaves') { p.ph += dt; p.x += Math.sin(p.ph * 1.4) * 8 * dt; }
        if (p.k === 'leaves') p.rot += p.vr * dt;
        if (p.k === 'embers') { p.life -= dt; if (p.life <= 0 || p.y < -30) { Object.assign(p, this.spawn('embers', false)); continue; } }
        if (p.k === 'rain') {
          if (p.y > bh + 20) { p.y = R(-80, -10); p.x = R(-40, bw + 120); }
          if (p.x < -80) p.x += bw + 160; else if (p.x > bw + 80) p.x -= bw + 160;
          continue;
        }
        if (p.x < -50) p.x += bw + 100; else if (p.x > bw + 50) p.x -= bw + 100;
        if (p.y < -50) p.y += bh + 100; else if (p.y > bh + 50) p.y -= bh + 100;
      }
      if (this.has('rain')) {
        let n = 70 * dt; while (n > 0) { if (n >= 1 || CH(n)) this.splash.push({ x: R(0, bw), y: R(0, bh), t: 0 }); n--; }
        this.nextBolt -= dt;
        if (this.nextBolt <= 0) { this.flash = 1; this.nextBolt = R(7, 17); if (T.Audio && T.Audio.thunder) T.Audio.thunder(); }
      }
      for (let i = this.splash.length - 1; i >= 0; i--) { const s = this.splash[i]; s.t += dt; s.x -= dx; s.y -= dy; if (s.t > 0.28) this.splash.splice(i, 1); }
      if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 3);
    }
    // ambient boost during lightning
    bolt() { return this.flash > 0.5 ? this.flash : this.flash * 0.4; }
    draw(ctx, camX, camY) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
      if (this.has('fog')) this.drawFog(ctx, camX, camY);
      const ps = this.parts;
      if (this.has('rain')) {
        ctx.globalAlpha = 1; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(175,195,235,0.30)'; ctx.beginPath();
        for (const p of ps) if (p.k === 'rain') { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx / p.vy * p.len, p.y - p.len); }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(190,210,245,0.32)'; ctx.beginPath();
        for (const s of this.splash) { const rr2 = 1.5 + s.t * 18; ctx.moveTo(s.x + rr2, s.y); ctx.ellipse(s.x, s.y, rr2, rr2 * 0.42, 0, 0, TAU); }
        ctx.stroke();
      }
      for (const p of ps) {
        if (p.k === 'dust') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(p.ph * 2)); ctx.fillStyle = '#fff0cf'; ctx.fillRect(p.x, p.y, p.r, p.r); }
        else if (p.k === 'embers') {
          ctx.globalCompositeOperation = 'lighter'; const fl = 0.55 + 0.45 * Math.sin(p.ph * 9);
          FX.drawLight(ctx, p.x, p.y, p.r * 4, 'rgb(255,120,30)', 0.5 * fl);
          ctx.globalAlpha = fl; ctx.fillStyle = '#ffd27a'; ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r);
        } else if (p.k === 'ash') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.45; ctx.fillStyle = '#9a9890'; ctx.fillRect(p.x, p.y, p.r, p.r * 0.7); }
        else if (p.k === 'leaves') {
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.85; ctx.fillStyle = p.col;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.45, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-p.s, 0); ctx.lineTo(p.s, 0); ctx.stroke(); ctx.restore();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      if (this.flash > 0) { ctx.globalAlpha = this.flash * 0.32; ctx.fillStyle = '#d8e2ff'; ctx.fillRect(0, 0, this.bw, this.bh); }
      ctx.restore();
    }
    drawFog(ctx, camX, camY) {
      const S = 512; if (!this.pat || this.patCtx !== ctx) { this.pat = ctx.createPattern(FX.fogTexture(), 'repeat'); this.patCtx = ctx; }
      ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = this.pat;
      ctx.save(); ctx.globalAlpha = this.fogA;
      ctx.translate(-((camX * RES + this.t * 16) % S), -((camY * RES + this.t * 6) % S));
      ctx.fillRect(0, 0, this.bw + S, this.bh + S); ctx.restore();
      ctx.save(); ctx.globalAlpha = this.fogA * 0.75; ctx.scale(1.8, 1.8);
      ctx.translate(-((camX * RES * 0.55 / 1.8 + this.t * 9) % S), -((camY * RES * 0.55 / 1.8 + this.t * 3) % S));
      ctx.fillRect(0, 0, this.bw / 1.8 + S, this.bh / 1.8 + S); ctx.restore();
    }
  }
  FX.Weather = Weather;

  // ======================================================================
  //  GORE DECALS — stamped permanently into the ground canvas (world units)
  // ======================================================================
  FX.splat = function (g, x, y, r, dir, col) {
    const p = parseCol(col), a = p[3];
    const c0 = `rgba(${p[0]},${p[1]},${p[2]},${a})`, cd = `rgba(${(p[0] * 0.55) | 0},${(p[1] * 0.5) | 0},${(p[2] * 0.5) | 0},${a * 0.7})`;
    g.globalAlpha = 1; g.fillStyle = c0; blobPath(g, x, y, r, 0.38, 9); g.fill();
    if (r > 1.6) { g.fillStyle = cd; blobPath(g, x + R(-r, r) * 0.2, y + R(-r, r) * 0.2, r * 0.55, 0.3, 7); g.fill(); }
    g.fillStyle = c0;
    const n = r > 1.4 ? RI(3, 8) : RI(0, 2);
    for (let i = 0; i < n; i++) {
      const aa = dir != null ? dir + R(-0.75, 0.75) : R(0, TAU), d = r * R(1.15, 2.7), sr = Math.max(0.35, r * R(0.1, 0.3));
      g.beginPath(); g.arc(x + Math.cos(aa) * d, y + Math.sin(aa) * d, sr, 0, TAU); g.fill();
    }
    if (dir != null && r > 1.5) { g.save(); g.translate(x, y); g.rotate(dir); g.beginPath(); g.ellipse(r * 1.35, 0, r * 1.2, r * 0.24, 0, 0, TAU); g.fill(); g.restore(); }
    if (r > 2.5) { g.fillStyle = 'rgba(255,190,190,0.07)'; g.beginPath(); g.arc(x - r * 0.25, y - r * 0.3, r * 0.3, 0, TAU); g.fill(); }
  };
  FX.scorch = function (g, x, y, r) {
    FX.drawPuff(g, x, y, r * 1.35, 'rgba(8,6,5,0.72)');
    FX.drawPuff(g, x, y, r * 0.75, 'rgba(0,0,0,0.6)');
    g.globalAlpha = 1; g.strokeStyle = 'rgba(10,8,6,0.32)'; g.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const a = R(0, TAU), l0 = r * R(0.4, 0.7), l1 = r * R(1.1, 1.9); g.lineWidth = R(0.6, 1.8); g.beginPath(); g.moveTo(x + Math.cos(a) * l0, y + Math.sin(a) * l0); g.lineTo(x + Math.cos(a) * l1, y + Math.sin(a) * l1); g.stroke(); }
    FX.drawPuff(g, x, y, r * 0.35, 'rgba(110,104,96,0.3)');
    g.globalAlpha = 1;
  };
  let CORPSE = null;
  FX.corpse = function (g, z, gold) {
    const S = 132, P = S * RES;
    if (!CORPSE) CORPSE = cv(P, P);
    const t = CORPSE.x;
    t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.clearRect(0, 0, P, P);
    t.setTransform(RES, 0, 0, RES, P / 2, P / 2); t.rotate((z.angle || 0) + R(-0.6, 0.6));
    const hf = z.hurtFlash, ph = z.animPhase; z.hurtFlash = 0; z.animPhase = R(0, 6); z._corpse = true;
    try { t.save(); t.scale(1, R(0.82, 1)); T.Sprites.drawZombie(t, z); t.restore(); } catch (e) { /* never break gameplay */ }
    z.hurtFlash = hf; z.animPhase = ph; z._corpse = false;
    t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-atop';
    if (gold) {
      t.fillStyle = 'rgba(232,176,46,0.82)'; t.fillRect(0, 0, P, P);
      const gg = t.createLinearGradient(0, 0, P, P); gg.addColorStop(0, 'rgba(255,250,210,0.45)'); gg.addColorStop(0.5, 'rgba(255,250,210,0)'); gg.addColorStop(1, 'rgba(90,50,0,0.4)');
      t.fillStyle = gg; t.fillRect(0, 0, P, P);
    } else { t.fillStyle = 'rgba(28,8,6,0.48)'; t.fillRect(0, 0, P, P); }
    t.globalCompositeOperation = 'source-over';
    const r = z.def.r;
    if (!gold) FX.splat(g, z.x, z.y, r * R(0.85, 1.25), null, 'rgba(78,8,8,0.6)');
    else FX.drawPuff(g, z.x, z.y, r * 1.6, 'rgba(255,200,80,0.25)');
    g.globalAlpha = gold ? 0.97 : 0.86; g.drawImage(CORPSE.c, z.x - S / 2, z.y - S / 2, S, S); g.globalAlpha = 1;
  };
})(window.TAC);
