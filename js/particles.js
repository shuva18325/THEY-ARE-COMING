/* ===== THEY ARE COMING — PARTICLES 2.0
   pseudo-3D gore (blood, gibs, casings) that arcs through the air, lands and stains the
   ground for good; additive sparks / fire / embers / muzzle stars / shock rings that glow
   in the dark; billowing smoke; punchy damage numbers. ===== */
(function (T) {
  'use strict';
  const TAU = Math.PI * 2;
  const BLOOD = ['#a01818', '#7a1010', '#b52020', '#8a1414'];

  class ParticleSystem {
    constructor() {
      this.parts = [];
      this.lights = [];     // {x,y,r,col,life,max} -> fed into the light map
      this.floaters = [];   // damage / cash text
      this.shake = 0;
      this.decal = null;    // ground canvas ctx (world units) that stains are stamped into
      this.maxParts = 1600;
    }
    clear() { this.parts.length = 0; this.lights.length = 0; this.floaters.length = 0; this.shake = 0; }
    setDecalLayer(ctx) { this.decal = ctx; }
    add(p) { if (this.parts.length < this.maxParts) this.parts.push(p); return p; }

    // ---------------- spawners ----------------
    spark(x, y, dir, n, col) {
      for (let i = 0; i < n; i++) {
        const a = dir + T.rand(-0.9, 0.9), s = T.rand(60, 240), l = T.rand(0.12, 0.34);
        this.add({ t: 'spark', add: true, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: l, max: l, r: T.rand(0.5, 1.2), col: col || '#ffd24a', drag: 0.9 });
      }
    }
    blood(x, y, dir, n) {
      n = n || 7;
      for (let i = 0; i < n; i++) {
        const a = dir + T.rand(-1.1, 1.1), s = T.rand(30, 170);
        this.add({ t: 'blood', x, y, z: T.rand(2, 9), vz: T.rand(15, 95), g: 330, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 2, max: 2, r: T.rand(0.6, 1.8), col: T.pick(BLOOD), stamp: 'rgba(105,10,10,0.72)', drag: 0.985 });
      }
      // wet mist puff + an instant splash on the ground behind the hit
      this.add({ t: 'smoke', x, y, vx: Math.cos(dir) * 22, vy: Math.sin(dir) * 22, life: 0.22, max: 0.22, r: T.rand(1.2, 2.2), grow: 9, col: 'rgba(115,10,10,0.36)', fade: true });
      if (this.decal && T.chance(0.55)) T.FX.splat(this.decal, x + Math.cos(dir) * 3, y + Math.sin(dir) * 3, T.rand(1.4, 3.6), dir, 'rgba(98,10,10,0.55)');
    }
    gib(x, y, n) {
      n = n || 6;
      for (let i = 0; i < n; i++) {
        const a = T.rand(0, TAU), s = T.rand(40, 175);
        this.add({ t: 'gib', x, y, z: T.rand(4, 12), vz: T.rand(50, 140), g: 340, bounce: 1, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 3, max: 3, r: T.rand(1.1, 2.6), col: T.pick(['#7a1414', '#5a6e3a', '#9a1818', '#6a2020', '#c8a890']), rot: T.rand(0, TAU), vr: T.rand(-12, 12), drag: 0.99 });
      }
      this.blood(x, y, T.rand(0, TAU), 8);
      if (this.decal) T.FX.splat(this.decal, x, y, T.rand(5, 9), null, 'rgba(84,10,10,0.6)');
    }
    casing(x, y, dir, shell) {
      const a = dir + Math.PI / 2 * (T.chance(0.85) ? 1 : -1) + T.rand(-0.4, 0.4), s = T.rand(40, 85);
      this.add({ t: 'casing', x, y, z: 6, vz: T.rand(30, 70), g: 320, bounce: 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 3, max: 3, r: 1, col: shell ? '#b02a1e' : '#d8b04a', rot: T.rand(0, TAU), vr: T.rand(-25, 25), drag: 0.985 });
    }
    debris(x, y, dir, col) {
      for (let i = 0; i < 6; i++) {
        const a = dir + T.rand(-1, 1), s = T.rand(30, 130);
        this.add({ t: 'debris', x, y, z: T.rand(1, 5), vz: T.rand(20, 75), g: 300, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 2, max: 2, r: T.rand(0.6, 1.6), col: col || '#7a7560', drag: 0.985 });
      }
      this.add({ t: 'smoke', x, y, vx: Math.cos(dir) * 12, vy: Math.sin(dir) * 12, life: 0.5, max: 0.5, r: 2.5, grow: 12, col: 'rgba(150,145,130,0.45)', fade: true });
    }
    smoke(x, y, n, col) {
      for (let i = 0; i < (n || 3); i++) {
        const l = T.rand(0.8, 1.8);
        this.add({ t: 'smoke', x: x + T.rand(-3, 3), y: y + T.rand(-3, 3), vx: T.rand(-9, 9), vy: T.rand(-24, -6), life: l, max: l, r: T.rand(2.5, 5.5), grow: 9, col: col || 'rgba(60,60,60,0.5)', fade: true });
      }
    }
    dust(x, y, n) {
      for (let i = 0; i < (n || 4); i++) {
        const a = T.rand(0, TAU), s = T.rand(8, 40), l = T.rand(0.4, 0.9);
        this.add({ t: 'smoke', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: l, max: l, r: T.rand(2, 4), grow: 10, col: 'rgba(120,108,88,0.42)', fade: true, drag: 0.94 });
      }
    }
    fire(x, y, n) {
      for (let i = 0; i < (n || 2); i++) {
        const l = T.rand(0.3, 0.7);
        this.add({ t: 'fire', add: true, x: x + T.rand(-4, 4), y: y + T.rand(-4, 4), vx: T.rand(-10, 10), vy: T.rand(-46, -18), life: l, max: l, r: T.rand(2.4, 4.8), grow: -2.5 });
      }
      if (T.chance(0.25)) this.ember(x, y, 1);
      this.light(x, y, 26, 'rgba(240,120,40,0.5)', 0.12);
    }
    ember(x, y, n) {
      for (let i = 0; i < (n || 2); i++) {
        const l = T.rand(0.6, 1.5);
        this.add({ t: 'ember', add: true, x: x + T.rand(-3, 3), y, vx: T.rand(-18, 18), vy: T.rand(-55, -20), life: l, max: l, r: T.rand(0.6, 1.4), drag: 0.98 });
      }
    }
    muzzle(x, y, dir, scale, style) {
      scale = scale || 1; style = style || 'rifle';
      const flash = (r, rot, life) => this.add({ t: 'flash', add: true, x, y, vx: 0, vy: 0, life: life || 0.055, max: life || 0.055, r, rot });
      const sparks = (n, spread, smin, smax, col) => { for (let i = 0; i < n; i++) { const a = dir + T.rand(-spread, spread), sp = T.rand(smin, smax); this.add({ t: 'spark', add: true, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.1, max: 0.1, r: 0.7, col: col || '#ffe07a', drag: 0.9 }); } };
      const puff = (n, r, col) => { for (let i = 0; i < n; i++) this.add({ t: 'smoke', x: x + Math.cos(dir) * 3, y: y + Math.sin(dir) * 3, vx: Math.cos(dir + T.rand(-0.5, 0.5)) * T.rand(14, 34), vy: Math.sin(dir + T.rand(-0.5, 0.5)) * T.rand(14, 34) - 6, life: 0.7, max: 0.7, r: r * scale, grow: 10, col: col || 'rgba(150,140,120,0.32)', fade: true, drag: 0.93 }); };
      if (style === 'fire') { this.light(x, y, 30, 'rgba(255,150,60,0.7)', 0.05); return; }
      if (style === 'silent') { puff(1, 1.4, 'rgba(160,160,150,0.28)'); this.light(x, y, 12, 'rgba(255,220,150,0.4)', 0.04); return; }
      if (style === 'energy') {
        this.add({ t: 'glow', add: true, x, y, vx: 0, vy: 0, life: 0.09, max: 0.09, r: 13 * scale, col: 'rgb(150,225,255)' });
        sparks(6, 0.8, 60, 200, '#bfeaff'); this.ring(x, y, 9 * scale, 'rgba(170,230,255,0.85)', 0.18);
        this.light(x, y, 46 * scale, 'rgba(150,220,255,0.95)', 0.08); return;
      }
      let r = 15 * scale;
      if (style === 'pistol') r = 11 * scale; else if (style === 'smg') r = 12 * scale * T.rand(0.8, 1.2);
      else if (style === 'sniper') r = 24 * scale; else if (style === 'lmg') r = 17 * scale * T.rand(0.75, 1.25);
      else if (style === 'shotgun') r = 19 * scale; else if (style === 'rocket') r = 21 * scale;
      flash(r * T.rand(0.88, 1.12), dir + T.rand(-0.07, 0.07));
      this.add({ t: 'glow', add: true, x, y, vx: 0, vy: 0, life: 0.07, max: 0.07, r: r * 0.75, col: style === 'rocket' ? 'rgb(255,170,80)' : 'rgb(255,214,120)' });
      if (style === 'shotgun') { flash(r * 0.62, dir - 0.38); flash(r * 0.62, dir + 0.38); sparks(9, 0.55, 90, 230); puff(3, 2.4); }
      else if (style === 'sniper') { flash(r * 0.42, dir + Math.PI / 2, 0.07); flash(r * 0.42, dir - Math.PI / 2, 0.07); this.ring(x, y, 11 * scale, 'rgba(255,232,190,0.7)', 0.22); sparks(4, 0.2, 160, 300); puff(2, 2.2); }
      else if (style === 'rocket') { sparks(8, 0.5, 70, 180, '#ffb24a'); puff(4, 3, 'rgba(130,125,115,0.45)'); }
      else { sparks(style === 'pistol' ? 2 : 3, 0.35, 90, 200); puff(1, 1.8); }
      this.light(x, y, (style === 'sniper' || style === 'rocket' ? 56 : 40) * scale, 'rgba(255,214,130,0.9)', 0.06);
    }
    // spent magazine / box / energy cell that clatters to the ground (and stays)
    mag(x, y, dir, kind) {
      const a = dir + Math.PI / 2 * (T.chance(0.5) ? 1 : -1) * 0.6 + Math.PI * 0.15, s = T.rand(20, 45);
      const col = kind === 'box' ? '#4e5638' : kind === 'cell' ? '#5fe0ff' : '#202226';
      this.add({ t: 'mag', kind: kind || 'mag', x, y, z: 5, vz: T.rand(10, 30), g: 300, bounce: 1, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 3, max: 3, r: 1, col, rot: T.rand(0, Math.PI * 2), vr: T.rand(-10, 10), drag: 0.97 });
    }
    backblast(x, y, dir) {
      for (let i = 0; i < 6; i++) { const a = dir + T.rand(-0.45, 0.45), sp = T.rand(40, 120), l = T.rand(0.5, 1.1); this.add({ t: 'smoke', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: l, max: l, r: T.rand(2.5, 4.5), grow: 14, col: 'rgba(170,160,145,0.42)', fade: true, drag: 0.9 }); }
      this.add({ t: 'glow', add: true, x, y, vx: 0, vy: 0, life: 0.08, max: 0.08, r: 14, col: 'rgb(255,170,80)' });
      for (let i = 0; i < 5; i++) { const a = dir + T.rand(-0.5, 0.5), sp = T.rand(80, 200); this.add({ t: 'spark', add: true, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.15, max: 0.15, r: 0.8, col: '#ffb24a', drag: 0.9 }); }
      this.light(x, y, 40, 'rgba(255,170,80,0.8)', 0.08);
    }
    impact(x, y, dir, crit, deflected) {
      this.add({ t: 'glow', add: true, x, y, vx: 0, vy: 0, life: crit ? 0.09 : 0.06, max: crit ? 0.09 : 0.06, r: crit ? 9 : 5, col: deflected ? 'rgb(220,235,255)' : 'rgb(255,226,180)' });
      if (crit) { this.ring(x, y, 9, 'rgba(255,220,120,0.9)', 0.2); this.spark(x, y, dir, 3, '#ffd24a'); }
    }
    explosion(x, y, r, fire) {
      this.add({ t: 'glow', add: true, x, y, vx: 0, vy: 0, life: 0.12, max: 0.12, r: r * 1.1, col: 'rgb(255,236,190)' });
      for (let i = 0; i < 16; i++) {
        const a = T.rand(0, TAU), s = T.rand(10, r * 1.5), l = T.rand(0.35, 0.75);
        this.add({ t: 'fireball', add: true, x: x + Math.cos(a) * 3, y: y + Math.sin(a) * 3, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: l, max: l, r: T.rand(r * 0.07, r * 0.15), grow: r * 0.14, drag: 0.9 });
      }
      for (let i = 0; i < 12; i++) {
        const a = T.rand(0, TAU), s = T.rand(10, r * 0.9), l = T.rand(1.2, 2.6);
        this.add({ t: 'smoke', x: x + Math.cos(a) * 4, y: y + Math.sin(a) * 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, life: l, max: l, r: T.rand(r * 0.15, r * 0.3), grow: r * 0.22, col: fire ? 'rgba(40,30,24,0.62)' : 'rgba(60,58,54,0.6)', fade: true, drag: 0.93 });
      }
      for (let i = 0; i < 26; i++) {
        const a = T.rand(0, TAU), s = T.rand(80, 320), l = T.rand(0.2, 0.55);
        this.add({ t: 'spark', add: true, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: l, max: l, r: T.rand(0.7, 1.5), col: fire ? T.pick(['#ffd27a', '#ff9a3a', '#ff6a2a']) : T.pick(['#fff0b0', '#ffd24a', '#ffffff']), drag: 0.92 });
      }
      for (let i = 0; i < 10; i++) {
        const a = T.rand(0, TAU), s = T.rand(50, 180);
        this.add({ t: 'debris', x, y, z: T.rand(2, 8), vz: T.rand(60, 160), g: 320, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 3, max: 3, r: T.rand(0.8, 1.9), col: T.pick(['#3a3530', '#5a544a', '#2a2622']), drag: 0.99 });
      }
      this.ember(x, y, 8);
      this.add({ t: 'ring', add: true, x, y, vx: 0, vy: 0, life: 0.38, max: 0.38, r0: r * 0.15, r1: r * 1.2, col: fire ? 'rgba(255,170,90,0.9)' : 'rgba(255,240,210,0.9)' });
      this.light(x, y, r * 2.2, fire ? 'rgba(255,150,50,1)' : 'rgba(255,225,150,1)', 0.32);
      if (this.decal) T.FX.scorch(this.decal, x, y, r * 0.5);
      this.shakeBy(fire ? 6 : 8);
    }
    acid(x, y, n) {
      for (let i = 0; i < (n || 6); i++) {
        const a = T.rand(0, TAU), s = T.rand(20, 90);
        this.add({ t: 'acid', x, y, z: T.rand(1, 5), vz: T.rand(20, 60), g: 260, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 2, max: 2, r: T.rand(0.8, 2), col: '#9ad83a', drag: 0.985 });
      }
      this.add({ t: 'smoke', x, y, vx: 0, vy: -8, life: 0.6, max: 0.6, r: 3, grow: 12, col: 'rgba(130,190,50,0.42)', fade: true });
      if (this.decal) T.FX.splat(this.decal, x, y, T.rand(3, 6), null, 'rgba(100,150,30,0.42)');
    }
    ring(x, y, r, col, life) { life = life || 0.35; this.add({ t: 'ring', add: true, x, y, vx: 0, vy: 0, life, max: life, r0: r * 0.2, r1: r, col: col || 'rgba(255,255,255,0.8)' }); }
    goldBurst(x, y, n) {
      for (let i = 0; i < (n || 14); i++) { const a = T.rand(0, TAU), s = T.rand(30, 150), l = T.rand(0.4, 0.9); this.add({ t: 'gold', add: true, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, life: l, max: l, r: T.rand(0.8, 1.8), col: T.pick(['#ffe08a', '#f2c14e', '#fff3c0']), drag: 0.94 }); }
    }

    light(x, y, r, col, life) { this.lights.push({ x, y, r, col, life: life || 0.1, max: life || 0.1 }); if (this.lights.length > 160) this.lights.shift(); }
    addDecal(x, y, r, col) { if (this.decal) T.FX.splat(this.decal, x, y, r, null, col); }
    floatText(x, y, text, col, big) {
      this.floaters.push({ x: x + T.rand(-3, 3), y, text, col: col || '#fff', life: 0.85, max: 0.85, vy: -34, vx: T.rand(-6, 6), big: !!big });
      if (this.floaters.length > 90) this.floaters.shift();
    }
    shakeBy(n) { this.shake = Math.min(14, this.shake + n); }

    // ---------------- update ----------------
    land(p) {
      const g = this.decal; if (!g) return;
      const FX = T.FX;
      if (p.t === 'blood') FX.splat(g, p.x, p.y, p.r * T.rand(0.8, 1.5), Math.atan2(p.vy, p.vx), p.stamp);
      else if (p.t === 'gib') {
        FX.splat(g, p.x, p.y, p.r * 1.6, Math.atan2(p.vy, p.vx), 'rgba(90,10,10,0.68)');
        g.globalAlpha = 0.92; g.fillStyle = '#1a0606'; g.beginPath(); g.arc(p.x, p.y, p.r * 0.75, 0, TAU); g.fill();
        g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r * 0.6, 0, TAU); g.fill(); g.globalAlpha = 1;
      } else if (p.t === 'casing') {
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.col; g.fillRect(-1, -0.45, 2, 0.9);
        g.fillStyle = 'rgba(255,240,200,0.55)'; g.fillRect(-1, -0.45, 2, 0.25); g.restore();
      } else if (p.t === 'acid') FX.splat(g, p.x, p.y, p.r * 1.3, null, 'rgba(110,170,40,0.45)');
      else if (p.t === 'mag') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); const w = p.kind === 'box' ? 3.2 : 2.6, h = p.kind === 'box' ? 2.2 : 1.1; g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-w / 2 + 0.3, -h / 2 + 0.4, w, h); g.fillStyle = p.col; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(-w / 2, -h / 2, w, h * 0.3); if (p.kind === 'mag') { g.fillStyle = '#c9a23f'; g.fillRect(w / 2 - 0.5, -h / 2 + 0.2, 0.4, h - 0.4); } g.restore(); }
      else if (p.t === 'debris') { g.globalAlpha = 0.85; g.fillStyle = p.col; g.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); g.globalAlpha = 1; }
    }
    update(dt) {
      const k = Math.min(3, dt * 60), P = this.parts;
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        p.life -= dt;
        let dead = p.life <= 0;
        if (!dead) {
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.drag) { const f = Math.pow(p.drag, k); p.vx *= f; p.vy *= f; }
          if (p.grow) p.r = Math.max(0.15, p.r + p.grow * dt);
          if (p.vr) p.rot += p.vr * dt;
          if (p.g) {
            p.vz -= p.g * dt; p.z += p.vz * dt;
            if (p.z <= 0) {
              p.z = 0;
              if (p.bounce > 0 && p.vz < -30) { p.vz = -p.vz * 0.36; p.vx *= 0.5; p.vy *= 0.5; p.vr = (p.vr || 0) * 0.5; p.bounce--; }
              else { this.land(p); dead = true; }
            }
          }
        } else if (p.g) this.land(p);
        if (dead) { P[i] = P[P.length - 1]; P.pop(); }
      }
      for (let i = this.lights.length - 1; i >= 0; i--) { this.lights[i].life -= dt; if (this.lights[i].life <= 0) this.lights.splice(i, 1); }
      for (let i = this.floaters.length - 1; i >= 0; i--) { const f = this.floaters[i]; f.life -= dt; f.y += f.vy * dt; f.x += f.vx * dt; f.vy *= 0.9; f.vx *= 0.9; if (f.life <= 0) this.floaters.splice(i, 1); }
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
    }

    // ---------------- draw (world space, camera already applied) ----------------
    drawDecals() { /* decals are stamped permanently into the ground canvas */ }
    // normal-blend matter (lit by the light map)
    drawParts(ctx) {
      const FX = T.FX;
      for (const p of this.parts) {
        if (p.add) continue;
        if (p.t === 'smoke') { const a = Math.max(0, Math.min(1, p.life / p.max)); FX.drawPuff(ctx, p.x, p.y, p.r, p.col, a); continue; }
        const y = p.y - (p.z || 0);
        if (p.g && p.z > 0.5) { ctx.globalAlpha = 0.28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.8, 0, TAU); ctx.fill(); }
        ctx.globalAlpha = 1;
        if (p.t === 'gib') {
          ctx.fillStyle = '#1a0606'; ctx.beginPath(); ctx.arc(p.x, y, p.r + 0.5, 0, TAU); ctx.fill();
          ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, y, p.r, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,210,200,0.28)'; ctx.beginPath(); ctx.arc(p.x - p.r * 0.3, y - p.r * 0.3, p.r * 0.4, 0, TAU); ctx.fill();
        } else if (p.t === 'mag') {
          ctx.save(); ctx.translate(p.x, y); ctx.rotate(p.rot); const w = p.kind === 'box' ? 3.2 : 2.6, h = p.kind === 'box' ? 2.2 : 1.1;
          ctx.fillStyle = '#0a0a0a'; ctx.fillRect(-w / 2 - 0.3, -h / 2 - 0.3, w + 0.6, h + 0.6); ctx.fillStyle = p.col; ctx.fillRect(-w / 2, -h / 2, w, h);
          ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.3); ctx.restore();
        } else if (p.t === 'casing') {
          ctx.save(); ctx.translate(p.x, y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-1, -0.45, 2, 0.9);
          ctx.fillStyle = 'rgba(255,245,210,0.7)'; ctx.fillRect(-1, -0.45, 2, 0.28); ctx.restore();
        } else {
          ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, y, p.r, 0, TAU); ctx.fill();
          if (p.t === 'blood' && p.r > 1) { ctx.fillStyle = 'rgba(255,170,170,0.25)'; ctx.beginPath(); ctx.arc(p.x - p.r * 0.3, y - p.r * 0.3, p.r * 0.35, 0, TAU); ctx.fill(); }
        }
      }
      ctx.globalAlpha = 1;
    }
    // emissive (drawn after the light map so it glows at night)
    drawAdditive(ctx) {
      const FX = T.FX;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const p of this.parts) {
        if (!p.add) continue;
        const lr = Math.max(0, Math.min(1, p.life / p.max));
        if (p.t === 'spark') {
          ctx.globalAlpha = lr; ctx.strokeStyle = p.col; ctx.lineWidth = p.r;
          ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.lineTo(p.x, p.y); ctx.stroke();
        } else if (p.t === 'fire' || p.t === 'fireball') {
          const age = 1 - lr, col = age < 0.22 ? 'rgb(255,240,190)' : age < 0.5 ? 'rgb(255,160,50)' : 'rgb(215,64,20)';
          FX.drawLight(ctx, p.x, p.y, p.r * (p.t === 'fireball' ? 1.9 : 2.3), col, lr * (p.t === 'fireball' ? 0.62 : 0.8));
        } else if (p.t === 'ember') {
          const fl = 0.6 + 0.4 * Math.sin(p.life * 31);
          FX.drawLight(ctx, p.x, p.y, p.r * 3.4, 'rgb(255,130,40)', lr * fl * 0.75);
          ctx.globalAlpha = lr; ctx.fillStyle = '#ffe2a8'; ctx.fillRect(p.x - p.r * 0.4, p.y - p.r * 0.4, p.r * 0.8, p.r * 0.8);
        } else if (p.t === 'flash') {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, lr * 1.4);
          ctx.drawImage(FX.muzzleSpr(), -p.r * 0.12, -p.r * 0.25, p.r, p.r * 0.5); ctx.restore();
        } else if (p.t === 'glow') FX.drawLight(ctx, p.x, p.y, p.r, p.col, lr);
        else if (p.t === 'ring') {
          const e = 1 - lr, rad = p.r0 + (p.r1 - p.r0) * (1 - Math.pow(1 - e, 3));
          ctx.globalAlpha = lr; ctx.strokeStyle = p.col; ctx.lineWidth = 0.8 + lr * 3.2; ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, TAU); ctx.stroke();
        } else if (p.t === 'gold') {
          FX.drawLight(ctx, p.x, p.y, p.r * 2.6, p.col, lr * 0.55);
          ctx.globalAlpha = lr; ctx.fillStyle = '#fffbe0'; ctx.fillRect(p.x - p.r * 0.4, p.y - p.r * 0.4, p.r * 0.8, p.r * 0.8);
        }
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    drawFloaters(ctx) {
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      for (const f of this.floaters) {
        const age = f.max - f.life, a = Math.min(1, f.life / (f.max * 0.45));
        const pop = age < 0.09 ? 1.75 - age / 0.09 * 0.75 : 1;
        const size = (f.big ? 10 : 6.6) * pop;
        ctx.font = size.toFixed(1) + 'px "Black Ops One", Impact, "Arial Black", sans-serif';
        ctx.globalAlpha = a; ctx.lineWidth = f.big ? 2.6 : 2; ctx.strokeStyle = 'rgba(8,4,4,0.92)';
        ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y);
        if (f.big) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.4; ctx.fillText(f.text, f.x, f.y); ctx.globalCompositeOperation = 'source-over'; }
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    drawLights() { /* lights are rendered by the game's light map + glow pass */ }
  }

  T.ParticleSystem = ParticleSystem;
})(window.TAC);
