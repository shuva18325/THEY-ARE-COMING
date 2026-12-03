/* ===== THEY ARE COMING — main game controller ===== */
(function (T) {
  'use strict';

  const VW = 480, VH = 300, SCALE = 2;          // world units visible on screen; canvas px per world unit
  const RES = T.FX.RES, BW = VW * RES, BH = VH * RES; // hi-res render buffer (2x detail)

  class Game {
    constructor() {
      this.canvas = document.getElementById('game');
      this.ctx = this.canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      // offscreen HI-RES render buffer + graphics engine
      const b = T.Sprites.cv(BW, BH); this.buf = b.c; this.bx = b.x;
      this.lightSys = new T.FX.Lighting(VW, VH);
      this.post = new T.FX.Post(BW, BH);
      this.weather = new T.FX.Weather(BW, BH);
      this.t = 0; this._dt = 0.016;
      this.fitToWindow();
      window.addEventListener('resize', () => this.fitToWindow());
      this.arena = { w: 1600, h: 1100 };
      this.cam = { x: 0, y: 0 };
      this.mouseWorld = { x: 0, y: 0 };
      this.particles = new T.ParticleSystem();
      this.state = null; this.mode = 'menu';
      this.wave = 1; this.score = 0; this.kills = 0;
      this.zombies = []; this.bullets = []; this.traps = []; this.turrets = [];
      this.throwables = []; this.hazards = []; this.props = []; this.pets = []; this.fxArcs = []; this.shockwaves = [];
      this.beam = null; this.trails = []; this.hitMark = null; this.hitStop = 0;
      this.damageFlash = 0; this.relicFlash = 0; this.meleeSlash = null;
      this.settings = { cheats: false, god: false, infAmmo: false, oneShot: false, startCash: 900 };
      this.ui = new T.UI(this);
      T.Input.init(this.canvas);
      this.last = performance.now();
      requestAnimationFrame(() => this.loop());
    }

    // scale the whole 960x600 stage up/down to fill the browser window
    fitToWindow() {
      const app = document.getElementById('app'); if (!app) return;
      const s = Math.max(0.4, Math.min(window.innerWidth / 960, window.innerHeight / 600));
      app.style.transform = 'scale(' + s.toFixed(4) + ')';
    }

    // ---------- state ----------
    freshState() { return JSON.parse(JSON.stringify(T.START)); }

    toHub() {
      if (!this.state) { this.state = this.freshState(); this.state.cash = this.settings.startCash || 900; this.wave = 1; this.score = 0; this.kills = 0; }
      const o = this.state.owned;
      o.attachUnlocked = o.attachUnlocked || []; o.pets = o.pets || []; o.companions = o.companions || [];
      this.state.equipped.companions = this.state.equipped.companions || [];
      this.state.romance = this.state.romance || {};
      this.state.love = this.state.love || { pts: 0, flirts: 0, kissed: false, intimate: false, married: false };
      this.mode = 'hub';
      this.ui.showScreen('hub');
      this.ui.renderHub();
      this.ui.daveGreet();
    }
    restart() { this.state = this.freshState(); this.state.cash = this.settings.startCash || 900; this.wave = 1; this.score = 0; this.kills = 0; this.ui.daveSeen = false; this.toHub(); }

    // ---------- cheats ----------
    cheat(action) {
      const o = this.state.owned, s = this.state;
      if (action === 'money') s.cash += 10000;
      else if (action === 'salvage') s.salvage += 50;
      else if (action === 'wave') this.wave += 1;
      else if (action === 'unlock') {
        Object.keys(T.WEAPONS).forEach(id => { if (!o.weapons.includes(id)) o.weapons.push(id); });
        Object.keys(T.ARMOR).forEach(id => { if (!o.armor.includes(id)) o.armor.push(id); });
        Object.keys(T.PETS).forEach(id => { if (!o.pets.includes(id)) o.pets.push(id); });
        if (T.COMPANIONS) Object.keys(T.COMPANIONS).forEach(id => { if (!o.companions.includes(id)) o.companions.push(id); });
        Object.keys(T.ATTACHMENTS).forEach(id => { o.attachUnlocked = o.attachUnlocked || []; if (!o.attachUnlocked.includes(id)) o.attachUnlocked.push(id); });
        Object.keys(T.TRAPS).forEach(id => { o.traps[id] = (o.traps[id] || 0) + 5; });
        Object.keys(T.ITEMS).forEach(id => { o.items[id] = (o.items[id] || 0) + 10; });
      }
      T.Audio.coin(); this.ui.renderHub();
    }
    addArc(x1, y1, x2, y2, color) { this.fxArcs.push({ x1, y1, x2, y2, color: color || '#bfeaff', life: 0.14, max: 0.14 }); }
    addShockwave(x, y, max, color) { this.shockwaves.push({ x, y, r: 12, max, life: 0.5, maxLife: 0.5, color: color || 'rgba(200,180,255,0.85)' }); }
    fireBeam(p, w, dt) {
      const range = w.range;
      const x1 = p.x + Math.cos(p.angle) * 12, y1 = p.y + Math.sin(p.angle) * 12;
      const x2 = p.x + Math.cos(p.angle) * range, y2 = p.y + Math.sin(p.angle) * range;
      this.beam = { x1, y1, x2, y2 };
      for (const z of this.zombies) {
        if (z.dead) continue;
        if (T.distToSeg(z.x, z.y, x1, y1, x2, y2) < z.def.r + 6) {
          z.takeDamage(w.dmg * dt, p.angle, this, { ap: true });
          if (T.chance(0.35)) this.particles.spark(z.x, z.y, T.rand(0, T.TAU), 2, '#bfeaff');
          if (z.dead) this.particles.light(z.x, z.y, 24, 'rgba(180,230,255,0.7)', 0.16);
        }
      }
      this.particles.muzzle(x1, y1, p.angle, 0.7);
    }

    // ---------- derived stats ----------
    computeStats() {
      const eq = this.state.equipped;
      const s = { maxHp: 100, armor: 0, speed: 175, stamina: 100, reloadMul: 1, crit: 0.03, trapSlots: 1, beltSlots: 2, ammoMul: 1, meleeMult: 1, shield: 0, dmgMult: 1, transformed: false };
      ['helmet', 'chest', 'legs', 'boots', 'gloves', 'backpack'].forEach(slot => {
        const id = eq[slot]; if (!id) return; const a = T.ARMOR[id]; if (!a) return;
        if (a.armor) s.armor += a.armor;
        if (a.melee) s.meleeMult += a.melee;
        if (a.shield) s.shield = (s.shield || 0) + a.shield;
        if (a.hp) s.maxHp += a.hp;
        if (a.spd) s.speed *= (1 + a.spd);
        if (a.reload) s.reloadMul *= (1 - a.reload);
        if (a.crit) s.crit += a.crit;
        if (a.stamina) s.stamina += a.stamina;
        if (a.ammo) s.ammoMul += a.ammo;
        if (slot === 'backpack') { s.trapSlots = a.trapSlots || 1; s.beltSlots = a.beltSlots || 2; }
        if (a.beltSlots && slot !== 'backpack') s.beltSlots += a.beltSlots; // cargo pants bonus
      });
      // relic transformation: holding a transform weapon awakens the four-armed god form
      const pw = T.WEAPONS[eq.primary], sw = T.WEAPONS[eq.secondary];
      if ((pw && pw.transform) || (sw && sw.transform)) {
        s.transformed = true;
        s.maxHp += 250;            // godlike vigor
        s.speed *= 1.28;           // swift
        s.dmgMult *= 1.7;          // empowered strikes
        s.crit += 0.25;            // divine precision
        s.meleeMult += 1.0;
        s.shield = (s.shield || 0) + 200;
      }
      s.speed = Math.round(s.speed);
      return s;
    }

    gearColors() {
      const eq = this.state.equipped;
      const col = (slot, def) => { const id = eq[slot]; return id && T.ARMOR[id] ? T.ARMOR[id].color : def; };
      const h = eq.helmet, c = eq.chest;
      let theme = null;
      if (h === 'helm_aegis') theme = 'heaven';
      else if (h === 'helm_king') theme = 'king';
      else if (h === 'helm_samurai' || c === 'chest_samurai') theme = 'samurai';
      else if (h === 'helm_aztec' || c === 'chest_aztec') theme = 'aztec';
      return {
        skin: '#f3cda2', theme, hair: '#c2632e', helmetEquipped: !!eq.helmet,
        helmetId: eq.helmet || null, chestId: eq.chest || null, legsId: eq.legs || null, bootsId: eq.boots || null, glovesId: eq.gloves || null,
        helmet: col('helmet', '#3a2a20'),
        chest: col('chest', '#3a4a3a'),
        legs: col('legs', '#2a3a55'),
        boots: col('boots', '#222'),
        gloves: col('gloves', '#2a2a2a'),
        pack: col('backpack', '#3a4a6a'),
      };
    }

    applyAttachments(weaponId, ammoMul) {
      const w = T.WEAPONS[weaponId]; if (!w) return;
      const list = (this.state.owned.attach[weaponId] || []);
      w._dmgMul = 1; w._rangeMul = 1; w._spdMul = 1; w._reloadMul = 1; w._pierce = 0;
      w._spread = w.spread || 0; w._mag = w.mag || 0; w._critAdd = 0; w._ap = false; w._fire = !!w.fire; w._silent = !!w.silent;
      list.forEach(aid => {
        const a = T.ATTACHMENTS[aid]; if (!a) return;
        const m = a.mods || {};
        if (m.mag) w._mag = Math.round(w._mag * (1 + m.mag));
        if (m.spread) w._spread = Math.max(0, w._spread * (1 + m.spread));
        if (m.reload) w._reloadMul *= (1 - m.reload);
        if (m.range) w._rangeMul *= (1 + m.range);
        if (m.spd) w._spdMul *= (1 + m.spd);
        if (m.dmg) w._dmgMul *= (1 + m.dmg);
        if (m.crit) w._critAdd += m.crit;
        if (m.pierce) w._pierce += m.pierce;
        if (a.ap) w._ap = true;
        if (a.fire) w._fire = true;
        if (a.silent) w._silent = true;
      });
      w._reserve = Math.round((w.reserve || 0) * ammoMul);
    }

    // ---------- deploy / waves ----------
    deploy() {
      const stats = this.computeStats();
      const eq = this.state.equipped;
      const gear = this.gearColors();
      const ammo = {};
      ['primary', 'secondary'].forEach(slot => {
        const id = eq[slot]; if (!id || !T.WEAPONS[id]) return;
        this.applyAttachments(id, stats.ammoMul);
        const w = T.WEAPONS[id];
        ammo[id] = { mag: w._mag, reserve: w._reserve };
      });
      this.player = new T.Player(this.arena.w / 2, this.arena.h / 2);
      this.player.initFromLoadout(stats, gear, ammo, eq);
      this.zombies.length = 0; this.bullets.length = 0; this.traps.length = 0;
      this.turrets.length = 0; this.throwables.length = 0; this.hazards.length = 0; this.pets.length = 0; this.fxArcs.length = 0; this.shockwaves.length = 0; this.beam = null;
      if (eq.pet && T.PETS[eq.pet]) this.pets.push(new T.Pet(this.player.x + 20, this.player.y + 12, eq.pet));
      (eq.companions || []).forEach((cid, i) => { if (cid && T.COMPANIONS && T.COMPANIONS[cid]) this.pets.push(new T.Companion(this.player.x - 18 - i * 14, this.player.y + 10, cid)); });
      this.particles.clear();
      this.buildEnvironment();
      this.startWave();
      this.mode = 'play';
      this.ui.showScreen('hud');
      this.ui.updateBelt();
      // clear any stuck input from the menus so you never start a round mid-drift
      T.Input.keys = {}; T.Input.firing = false; T.Input.stabbing = false; T.Input.pressed = {};
    }

    buildEnvironment() {
      const ids = Object.keys(T.ENVIRONMENTS);
      this.env = T.ENVIRONMENTS[ids[(this.wave - 1) % ids.length]];
      this.lighting = T.LIGHTING[this.env.light] || T.LIGHTING.day;
      T.FX.sun = this.lighting.sun || [0.5, 0.6];
      this.props.length = 0;
      const n = 7 + ((this.wave) % 3);
      for (let i = 0; i < n; i++) {
        const kind = T.pick(this.env.props);
        let x = T.rand(120, this.arena.w - 120), y = T.rand(120, this.arena.h - 120);
        if (T.dist(x, y, this.arena.w / 2, this.arena.h / 2) < 140) { x += 180; }
        this.addProp(kind, x, y);
      }
      this.addProp('bus', this.arena.w / 2 - 70, this.arena.h / 2 + 62); this.props[this.props.length - 1].rot = -0.12; // Dave's bus, parked at the stop
      this.bakeGround();                        // after props so their sun shadows get baked in
      this.weather.set(this.env.weather || []);
    }

    addProp(kind, x, y) {
      const dims = {
        car: [34, 18, true, '#3a3d40'], barrier: [30, 11, true, '#9a9a8a'], sandbag: [26, 13, true, '#7a6a4a'],
        fence: [34, 5, false, '#5a4a32'], rubble: [22, 16, false, '#6a6458'], fire: [16, 16, false, '#e07a2a'],
        tent: [30, 22, false, '#3a5a3a'], barricade: [24, 10, true, '#6a5a3a'], bus: [74, 26, true, '#c8a020'],
      }[kind] || [20, 14, true, '#555'];
      const pr = { kind, x, y, w: dims[0], h: dims[1], solid: dims[2], dcol: dims[3], rot: T.chance(.5) ? 0 : T.rand(-0.3, 0.3) };
      if (kind === 'car' && this.env && (this.env.mat === 'burnt' || T.chance(0.15))) pr.burnt = true;
      this.props.push(pr);
    }

    bakeGround() {
      const gnd = T.FX.bakeGround(this.env, this.arena.w, this.arena.h, this.props, this.lighting);
      this.groundCanvas = gnd.c; this.groundCtx = gnd.x;
      this.particles.setDecalLayer(gnd.x);
    }

    startWave() {
      const N = this.wave;
      this.bossId = this.bossForWave(N);
      this.isBoss = !!this.bossId;
      this._split = false;
      this.bossPending = this.isBoss ? this.bossId : null;
      this.bossSpawned = false;
      this.killedThisWave = 0;
      this.hpScale = 1 + (N - 1) * 0.08;
      this.spdScale = Math.min(1.55, 1 + (N - 1) * 0.015);
      this.spawnTimer = 1.2;
      let count = 8 + N * 4, bossName = '';
      if (this.isBoss) { count = Math.round(count * 0.45); bossName = T.ZOMBIES[this.bossId].name; } // boss appears AFTER the goons
      this.toSpawn = count;
      this.totalThisWave = count + (this.isBoss ? 1 : 0);
      this.aliveCap = 36 + N;
      // Wave 3 (and every 10th after): two gold-immune, shielded Golden Attackers
      if (N === 3 || (N > 3 && (N - 3) % 10 === 0)) {
        for (let i = 0; i < 2; i++) { const a = T.rand(0, T.TAU); this.spawnAt(this.player.x + Math.cos(a) * 340, this.player.y + Math.sin(a) * 340, 'z_golden_attacker'); }
      }
      const sub = this.isBoss ? ('CLEAR THE GOONS — then ⚠ ' + bossName + ' ⚠') : this.totalThisWave + ' INFECTED INBOUND';
      this.ui.waveBanner('WAVE ' + N, sub + '  —  ' + this.env.name);
      T.Audio.scream();
    }
    bossForWave(N) {
      if (N % 15 === 0) return 'z_boss_overlord';                          // 15,30 — final boss (2 phases)
      if (N === 12 || (N > 12 && (N - 12) % 15 === 0)) return 'z_boss_void';// 12,27 — THE VOID HERALD
      if (N === 8 || (N > 8 && (N - 8) % 15 === 0)) return 'z_boss_shadow';// 8,23 — Shadow Elite
      if (N % 20 === 0) return 'z_boss_mother';                            // 20,40
      if (N % 10 === 0) return 'z_boss_giant';                             // 10,50 — THE GOLDEN GIANT
      if (N % 5 === 0) return 'z_boss_vanguard';                           // 5,25,35 — Vanguard Elite
      return null;
    }
    spawnBossNow() {
      this.bossSpawned = true;
      const p = this.player, a = T.rand(0, T.TAU);
      this.spawnAt(p.x + Math.cos(a) * 330, p.y + Math.sin(a) * 330, this.bossPending, 1 + (this.wave / 12));
      this.ui.waveBanner('⚠ ' + T.ZOMBIES[this.bossPending].name + ' ⚠', 'the goons are dead — now face the boss');
      this.particles.shakeBy(8); T.Audio.scream();
    }
    bossLaser(x, y, ang, range, dmg) {
      const x2 = x + Math.cos(ang) * range, y2 = y + Math.sin(ang) * range;
      this.fxArcs.push({ x1: x, y1: y, x2, y2, color: '#ffd24a', life: 0.32, max: 0.32, thick: true });
      if (T.distToSeg(this.player.x, this.player.y, x, y, x2, y2) < 16) this.player.takeDamage(dmg, this);
      this.particles.shakeBy(4); T.Audio.shot('Sniper');
    }

    waveType() {
      const N = this.wave;
      const pool = [];
      const add = (id, w) => { if (T.ZOMBIES[id].tier <= N) for (let i = 0; i < w; i++) pool.push(id); };
      add('z_walker', 6); add('z_crawler', 3); add('z_runner', 4); add('z_dog', 2);
      add('z_spitter', 2); add('z_screamer', 1); add('z_bloater', 2); add('z_armored', 2);
      add('z_brute', 1); add('z_stalker', this.env && this.env.light === 'night' ? 3 : 1);
      add('z_rioter', N >= 8 ? 2 : 1);
      add('z_spider', 3); add('z_flesh', 2); add('z_abom', N >= 10 ? 2 : 1);
      return pool.length ? T.pick(pool) : 'z_walker';
    }

    spawnTick(dt) {
      if (this.toSpawn <= 0) return;
      this.spawnTimer -= dt;
      if (this.spawnTimer > 0) return;
      if (this.zombiesAlive() >= this.aliveCap) { this.spawnTimer = 0.3; return; }
      const burst = Math.min(this.toSpawn, T.randInt(1, 3 + Math.floor(this.wave / 4)));
      for (let i = 0; i < burst; i++) {
        const a = T.rand(0, T.TAU), d = T.rand(300, 360);
        this.spawnAt(this.player.x + Math.cos(a) * d, this.player.y + Math.sin(a) * d, this.waveType());
        this.toSpawn--;
        if (this.toSpawn <= 0) break;
      }
      this.spawnTimer = T.rand(0.5, 1.4) * Math.max(0.4, 1 - this.wave * 0.02);
    }

    spawnAt(x, y, defId, hpMul) {
      x = T.clamp(x, 16, this.arena.w - 16); y = T.clamp(y, 16, this.arena.h - 16);
      this.zombies.push(new T.Zombie(x, y, defId, this.hpScale * (hpMul || 1), this.spdScale));
    }

    // ---------- callbacks from entities ----------
    onZombieKilled(z) {
      this.kills++; this.killedThisWave++;
      const cash = z.def.cash; this.state.cash += cash; this.score += z.def.score;
      if (z.def.boss) { this.state.salvage += 3 + Math.floor(this.wave / 5); }
      else if ((z.def.big || z.def.armored || z.def.summon || z.def.ranged || z.def.night) && T.chance(0.14)) { this.state.salvage += 1; this.particles.floatText(z.x, z.y - 18, '+1 ◆', '#54c6e8'); }
    }
    addCash(n) { this.state.cash += n; }
    addHazard(x, y, r, dur, type) {
      this.hazards.push(new T.Hazard(x, y, r, dur, type));
      if (this.groundCtx) { if (type === 'fire') T.FX.scorch(this.groundCtx, x, y, r * 0.55); else T.FX.splat(this.groundCtx, x, y, r * 0.6, null, 'rgba(90,140,30,0.35)'); }
    }
    screamBuff(src) { for (const z of this.zombies) if (!z.dead && T.dist(src.x, src.y, z.x, z.y) < 160) z.spd = z.def.spd * this.spdScale * 1.3; }
    zombiesAlive() { let n = 0; for (const z of this.zombies) if (!z.dead) n++; return n; }
    zombiesLeft() { return this.toSpawn + this.zombiesAlive(); }

    blocked(x, y, r) {
      for (const p of this.props) {
        if (!p.solid) continue;
        if (x > p.x - p.w / 2 - r && x < p.x + p.w / 2 + r && y > p.y - p.h / 2 - r && y < p.y + p.h / 2 + r) return true;
      }
      return false;
    }

    // ---------- loop ----------
    loop() {
      const now = performance.now();
      let dt = (now - this.last) / 1000; this.last = now;
      if (dt > 0.05) dt = 0.05;
      this._dt = dt;
      if (this.hitStop > 0) { this.hitStop -= dt; dt *= 0.12; } // impact freeze-frame
      if (this.mode === 'play') this.update(dt);
      this.render();
      T.Input.endFrame();
      requestAnimationFrame(() => this.loop());
    }

    update(dt) {
      const p = this.player;
      this.beam = null; // re-set each frame by the laser if firing
      // camera + mouse world
      this.cam.x = T.clamp(p.x - VW / 2, 0, this.arena.w - VW);
      this.cam.y = T.clamp(p.y - VH / 2, 0, this.arena.h - VH);
      this.mouseWorld.x = T.Input.mouse.sx / SCALE + this.cam.x;
      this.mouseWorld.y = T.Input.mouse.sy / SCALE + this.cam.y;

      // hotkeys
      if (T.Input.justPressed('q')) p.swap(this);
      if (T.Input.justPressed('r')) p.reload(this);
      if (T.Input.justPressed('e')) p.placeTrap(this);
      if (T.Input.justPressed('f') || T.Input.stabbing) p.doMelee(this);
      if (T.Input.justPressed(' ')) p.useConsumable(this);
      for (let i = 1; i <= 4; i++) if (T.Input.justPressed('' + i)) { if (p.belt[i - 1] != null) { p.beltIndex = i - 1; this.ui.updateBelt(); } }

      p.update(dt, this);
      this.spawnTick(dt);

      for (const z of this.zombies) if (!z.dead) z.update(dt, this);
      for (const pet of this.pets) pet.update(dt, this);
      for (const b of this.bullets) b.update(dt, this);
      for (const t of this.traps) t.update(dt, this);
      for (const t of this.turrets) t.update(dt, this);
      for (const t of this.throwables) t.update(dt, this);
      for (const h of this.hazards) h.update(dt, this);
      // fire props emit
      for (const pr of this.props) if (pr.kind === 'fire' && T.chance(0.6)) this.particles.fire(pr.x, pr.y - 2, 1);
      for (const pr of this.props) if (pr.burnt && T.chance(0.08)) this.particles.smoke(pr.x + T.rand(-8, 8), pr.y + T.rand(-4, 4), 1, 'rgba(40,36,32,0.45)');
      this.particles.update(dt);
      for (let i = this.fxArcs.length - 1; i >= 0; i--) { this.fxArcs[i].life -= dt; if (this.fxArcs[i].life <= 0) this.fxArcs.splice(i, 1); }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) { const s = this.shockwaves[i]; s.r += (s.max - s.r) * dt * 6; s.life -= dt; if (s.life <= 0) this.shockwaves.splice(i, 1); }
      const cwm = this.player.curWeapon(); if (cwm && cwm.rarity === 'mythical' && T.chance(0.3)) this.particles.spark(this.player.x + T.rand(-6, 6), this.player.y + T.rand(-9, 3), -Math.PI / 2, 1, '#ffe08a');

      if (this.meleeSlash) { this.meleeSlash.life -= dt; if (this.meleeSlash.life <= 0) this.meleeSlash = null; }
      if (this.damageFlash > 0) this.damageFlash -= dt;
      if (this.relicFlash > 0) this.relicFlash -= dt;

      if (this.hitMark && (this.hitMark.t -= dt) <= 0) this.hitMark = null;
      for (const b of this.bullets) if (b.dead && b.me && (b.type === 'rail' || b.type === 'lightning')) this.trails.push({ x1: b.ox, y1: b.oy, x2: b.x, y2: b.y, col: b.color, life: 0.35, max: 0.35, w: b.type === 'rail' ? 2.4 : 1.5 });
      for (let i = this.trails.length - 1; i >= 0; i--) if ((this.trails[i].life -= dt) <= 0) this.trails.splice(i, 1);
      // cull
      this.zombies = this.zombies.filter(z => !z.dead);
      this.bullets = this.bullets.filter(b => !b.dead);
      this.traps = this.traps.filter(t => t.active);
      this.turrets = this.turrets.filter(t => t.active);
      this.throwables = this.throwables.filter(t => !t.dead);
      this.hazards = this.hazards.filter(h => !h.dead);

      this.ui.updateHUD();

      // wave complete? (on boss waves the boss only appears once the goons are dead)
      if (this.toSpawn <= 0 && this.zombies.length === 0 && this.mode === 'play') {
        if (this.bossPending && !this.bossSpawned) this.spawnBossNow();
        else this.completeWave();
      }
    }

    completeWave() {
      this.mode = 'wavecomplete';
      const bonus = 100 + this.wave * 50;
      this.state.cash += bonus; this.score += bonus;
      const sal = this.isBoss ? 0 : (T.chance(0.5) ? 1 : 0);
      this.state.salvage += sal;
      // medic romance: gain 5-10 affection per wave depending on how much you flirted
      const rows = [
        ['Wave Survived', this.wave],
        ['Kills This Run', this.kills],
        ['Clear Bonus', '$' + bonus],
        ['Salvage Found', '◆ ' + (sal + (this.isBoss ? 3 : 0))],
        ['Cash on Hand', '$' + T.fmt(this.state.cash)],
        ['Score', T.fmt(this.score)],
      ];
      const L = this.state.love, medicOn = (this.state.equipped.companions || []).includes('comp_medic');
      if (medicOn && L && !L.married) {
        const aff = Math.min(10, 5 + (L.flirts || 0));
        L.pts = Math.min(100, L.pts + aff); L.flirts = 0;
        const hearts = '♥'.repeat(Math.round(L.pts / 20)) + '♡'.repeat(5 - Math.round(L.pts / 20));
        rows.push(['Affection · Medic', '+' + aff + '  ' + hearts]);
      }
      this.ui.waveComplete(rows);
      this.wave++;
    }

    gameOver() {
      if (this.mode === 'gameover') return;
      this.mode = 'gameover';
      T.Audio.explosion();
      this.ui.gameOver([
        ['You Reached', 'Wave ' + this.wave],
        ['Total Kills', this.kills],
        ['Final Score', T.fmt(this.score)],
        ['Cash Banked', '$' + T.fmt(this.state.cash)],
      ]);
    }

    // ---------- render (GRAPHICS 2.0) ----------
    worldTf(x, ox, oy) { x.setTransform(RES, 0, 0, RES, Math.round(-ox * RES), Math.round(-oy * RES)); }
    render() {
      const x = this.bx, dt = this._dt || 0.016;
      this.t += dt;
      if (this.mode === 'menu' || this.mode === 'hub' || !this.player || !this.groundCanvas) {
        this.renderMenuBg(x, dt);
        this.blit({ bloom: 0.75, grade: 'rgba(60,110,150,0.22)', vig: 1.1, grain: 0.08 });
        return;
      }
      const cam = this.cam, p = this.player, sh = this.particles.shake;
      const shx = sh ? T.rand(-sh, sh) : 0, shy = sh ? T.rand(-sh, sh) : 0;
      const ox = cam.x - shx, oy = cam.y - shy;
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = false;
      x.fillStyle = '#0b0c0a'; x.fillRect(0, 0, BW, BH);
      this.worldTf(x, ox, oy);
      // ground (baked at 2x — every blood stain, scorch mark, casing and corpse lives in it)
      const sx = T.clamp(Math.floor(ox) - 2, 0, this.arena.w - 1), sy = T.clamp(Math.floor(oy) - 2, 0, this.arena.h - 1);
      const sw = Math.min(this.arena.w - sx, VW + 8), shh = Math.min(this.arena.h - sy, VH + 8);
      x.drawImage(this.groundCanvas, sx * RES, sy * RES, sw * RES, shh * RES, sx, sy, sw, shh);
      for (const h of this.hazards) h.draw(x);
      for (const t of this.traps) t.draw(x);
      // depth-sorted props + actors
      const drawList = [];
      for (const pr of this.props) drawList.push({ y: pr.y + (pr.solid ? 0 : -6), t: 0, o: pr });
      for (const z of this.zombies) drawList.push({ y: z.y, t: 1, o: z });
      for (const tu of this.turrets) drawList.push({ y: tu.y, t: 1, o: tu });
      for (const pet of this.pets) drawList.push({ y: pet.y, t: 1, o: pet });
      drawList.push({ y: p.y, t: 2, o: p });
      drawList.sort((a, b) => a.y - b.y);
      for (const d of drawList) {
        if (d.t === 0) this.drawProp(x, d.o);
        else if (d.t === 1) d.o.draw(x);
        else p.draw(x, this);
      }
      for (const tw of this.throwables) tw.draw(x);
      this.particles.drawParts(x);
      // ---- real lighting: ambient light map + flashlight with dynamic prop shadows ----
      this.renderLighting(ox, oy);
      this.lightSys.apply(x, BW, BH);
      // ---- emissive pass (glows in the dark) ----
      this.worldTf(x, ox, oy);
      this.glowPass(x);
      for (const pr of this.props) if (pr.kind === 'fire') T.FX.flames(x, pr.x, pr.y, this.t + pr.x * 0.1, 1);
      if (this.meleeSlash) this.drawSlash(x, this.meleeSlash);
      this.drawLaserSight(x);
      this.drawTrails(x);
      for (const b of this.bullets) b.draw(x);
      this.drawArcs(x);
      this.drawShockwaves(x);
      if (this.beam) this.drawBeam(x);
      this.particles.drawAdditive(x);
      // weather (screen space, world anchored)
      this.weather.update(dt, ox, oy);
      this.weather.draw(x, ox, oy);
      // world-space HUD
      this.worldTf(x, ox, oy);
      for (const z of this.zombies) z.drawHud(x);
      p.drawHud(x);
      this.particles.drawFloaters(x);
      if (this.mode === 'play') { this.drawReticle(x); this.drawHitMarker(x); }
      // screen-space overlays
      x.setTransform(RES, 0, 0, RES, 0, 0);
      if (this.relicFlash > 0) { x.globalAlpha = Math.min(1, this.relicFlash * 0.9); x.fillStyle = '#dceaff'; x.fillRect(0, 0, VW, VH); x.globalAlpha = 1; }
      this.drawBossBar(x);
      x.setTransform(1, 0, 0, 1, 0, 0);
      const dark = this.lighting.dark || 0, hpF = p.hp / p.maxHp;
      this.blit({
        bloom: 0.5 + dark * 0.35,
        grade: this.env && this.env.grade,
        vig: 0.8 + dark * 0.35,
        hurt: this.damageFlash * 2.4 + (hpF < 0.3 ? 0.32 + 0.22 * Math.sin(performance.now() / 170) : 0),
        holy: this.relicFlash * 3,
        grain: 0.065,
      });
    }

    renderLighting(ox, oy) {
      const L = this.lightSys, Lt = this.lighting, p = this.player, t = this.t, FX = T.FX;
      const night = Lt.dark || 0, bolt = this.weather.bolt();
      let amb = Lt.amb || 'rgb(255,255,255)';
      if (bolt > 0 || this.relicFlash > 0) { const c = FX.parseCol(amb), k = bolt * 170 + this.relicFlash * 600; amb = 'rgb(' + Math.min(255, c[0] + k | 0) + ',' + Math.min(255, c[1] + k | 0) + ',' + Math.min(255, c[2] + k | 0) + ')'; }
      L.begin(amb, ox, oy);
      if (night < 0.25) for (let i = 0; i < 4; i++) { // slow-drifting cloud shadows on bright maps
        const cx = ((i * 530 + t * 14) % (this.arena.w + 700)) - 350, cy = ((i * 370 + t * 5) % (this.arena.h + 500)) - 250;
        L.shadeBlob(cx, cy, 240 + i * 30, 0.2);
      }
      L.player(p.x, p.y, p.angle, { aura: 70 + night * 55, auraCol: 'rgb(255,228,186)', auraA: 0.3 + night * 0.65, cone: !!Lt.cone, coneLen: 280, coneA: 0.55 + night * 0.45 }, this.props);
      const cw = p.curWeapon();
      if (cw && (cw.rarity === 'mythical' || cw.rarity === 'heavenly')) L.light(p.x, p.y, 70, 'rgb(255,210,100)', 0.5);
      if (p.stats && p.stats.transformed) L.light(p.x, p.y, 100 + 10 * Math.sin(t * 8), 'rgb(150,210,255)', 0.85);
      if (p.charging) L.light(p.x, p.y, 30 + (p.exCharge || 0) * 70, 'rgb(255,220,120)', 0.4 + (p.exCharge || 0) * 0.5);
      for (const l of this.particles.lights) L.light(l.x, l.y, l.r * 1.7, l.col, T.clamp(l.life / l.max, 0, 1));
      for (const pr of this.props) if (pr.kind === 'bus') { const c = Math.cos(pr.rot || 0), sn = Math.sin(pr.rot || 0); for (const sd of [-1, 1]) { const hx = pr.x + c * 38 - sn * sd * 9, hy = pr.y + sn * 38 + c * sd * 9; L.light(hx + c * 30, hy + sn * 30, 60, 'rgb(255,236,190)', 0.7); L.light(hx, hy, 16, 'rgb(255,250,220)', 0.9); } L.light(pr.x, pr.y, 46, 'rgb(255,200,120)', 0.35); }
      for (const pr of this.props) if (pr.kind === 'fire') L.light(pr.x, pr.y, 115 + Math.sin(t * 13 + pr.x) * 9 + Math.sin(t * 31) * 4, 'rgb(255,132,52)', 0.95);
      for (const h of this.hazards) L.light(h.x, h.y, h.r * 2.3, h.type === 'fire' ? 'rgb(255,120,40)' : 'rgb(120,200,60)', 0.65 * T.clamp(h.life / h.max, 0, 1));
      for (const tr of this.traps) { if (tr.def.effect === 'shock') L.light(tr.x, tr.y, tr.def.r * 1.5, 'rgb(90,190,255)', 0.35); else if (tr.def.effect === 'fire') L.light(tr.x, tr.y, tr.def.r * 2, 'rgb(255,120,40)', 0.6); }
      for (const b of this.bullets) L.light(b.x, b.y, b.r > 2.5 ? 46 : ((b.type === 'round' || b.type === 'slug') ? 16 : 32), b.acid ? 'rgb(140,220,60)' : (b.color || '#ffd24a'), 0.6);
      for (const a of this.fxArcs) { const k = T.clamp(a.life / a.max, 0, 1); L.light((a.x1 + a.x2) / 2, (a.y1 + a.y2) / 2, 70, a.color, 0.7 * k); L.light(a.x2, a.y2, 45, a.color, 0.85 * k); }
      if (this.beam) { const bm = this.beam; for (let i = 0; i <= 6; i++) { const k = i / 6; L.light(bm.x1 + (bm.x2 - bm.x1) * k, bm.y1 + (bm.y2 - bm.y1) * k, 55, 'rgb(140,210,255)', 0.75); } }
      for (const s of this.shockwaves) L.light(s.x, s.y, s.r * 1.25, s.color, 0.4 * T.clamp(s.life / s.maxLife, 0, 1));
      for (const z of this.zombies) {
        const d = z.def;
        if (d.boss) L.light(z.x, z.y, d.r * 3.3, d.golden ? 'rgb(255,200,80)' : d.void ? 'rgb(150,60,255)' : d.light ? 'rgb(255,245,220)' : 'rgb(255,60,40)', 0.55);
        else if (night > 0.15) L.light(z.x + Math.cos(z.angle) * d.r * 0.7, z.y + Math.sin(z.angle) * d.r * 0.7, 10, 'rgb(255,60,30)', 0.5);
        if (z.burnT > 0) L.light(z.x, z.y, 34, 'rgb(255,120,40)', 0.6);
      }
      for (const pet of this.pets) if (pet.def && pet.def.kind === 'ranged') L.light(pet.x, pet.y - 8, 20, 'rgb(255,60,40)', 0.4);
    }
    glowPass(x) {
      const FX = T.FX, t = this.t, p = this.player;
      x.save(); x.globalCompositeOperation = 'lighter';
      for (const l of this.particles.lights) FX.drawLight(x, l.x, l.y, l.r * 0.85, l.col, 0.42 * T.clamp(l.life / l.max, 0, 1));
      for (const pr of this.props) if (pr.kind === 'bus') { const c = Math.cos(pr.rot || 0), sn = Math.sin(pr.rot || 0); for (const sd of [-1, 1]) FX.drawLight(x, pr.x + c * 38 - sn * sd * 9, pr.y + sn * 38 + c * sd * 9, 7, 'rgb(255,245,210)', 0.85); for (const sd of [-1, 1]) FX.drawLight(x, pr.x - c * 37 - sn * sd * 10, pr.y - sn * 37 + c * sd * 10, 4, 'rgb(255,40,30)', 0.7); }
      for (const pr of this.props) if (pr.kind === 'fire') FX.drawLight(x, pr.x, pr.y, 46, 'rgb(255,120,40)', 0.24 + 0.05 * Math.sin(t * 17));
      for (const h of this.hazards) if (h.type === 'fire') FX.drawLight(x, h.x, h.y, h.r * 1.25, 'rgb(255,110,30)', 0.32 * T.clamp(h.life / h.max, 0, 1));
      if (p.stats && p.stats.transformed) FX.drawLight(x, p.x, p.y, 34 + 4 * Math.sin(t * 8), 'rgb(150,210,255)', 0.35);
      const cw = p.curWeapon(); if (cw && (cw.rarity === 'mythical' || cw.rarity === 'heavenly')) FX.drawLight(x, p.x, p.y, 26, 'rgb(255,210,90)', 0.22);
      const eyes = (this.lighting.dark || 0) > 0.15;
      for (const z of this.zombies) {
        const d = z.def;
        if (d.boss) { FX.drawLight(x, z.x, z.y, d.r * 1.7, d.golden ? 'rgb(255,200,80)' : d.void ? 'rgb(140,50,255)' : d.light ? 'rgb(255,240,210)' : 'rgb(255,50,30)', 0.2); continue; }
        if (eyes) FX.drawLight(x, z.x + Math.cos(z.angle) * d.r * 0.74, z.y + Math.sin(z.angle) * d.r * 0.74, 3.2, 'rgb(255,70,40)', 0.85);
      }
      x.restore(); x.globalAlpha = 1;
    }
    drawSlash(x, s) {
      const a = T.clamp(s.life / s.max, 0, 1), k = 1 - a, st = s.style || (s.fire ? 'fire' : s.gold ? 'gold' : 'slash');
      if (st === 'saw') return;
      const col = st === 'fire' ? '255,140,40' : (st === 'gold' || st === 'holy') ? '255,220,120' : st === 'electric' ? '120,200,255' : st === 'heavy' ? '255,236,210' : '230,240,255';
      x.save(); x.translate(s.x, s.y); x.rotate(s.a); x.globalCompositeOperation = 'lighter';
      if (st === 'thrust') { // a piercing lunge streak
        const len = s.range * (0.7 + k * 0.4), g = x.createLinearGradient(4, 0, len, 0);
        g.addColorStop(0, 'rgba(' + col + ',0)'); g.addColorStop(1, 'rgba(' + col + ',' + (0.85 * a) + ')');
        x.fillStyle = g; x.beginPath(); x.moveTo(4, -2.2); x.lineTo(len, -0.4); x.lineTo(len + 4, 0); x.lineTo(len, 0.4); x.lineTo(4, 2.2); x.closePath(); x.fill();
        x.restore(); return;
      }
      const heavy = st === 'heavy' || st === 'electric' || st === 'holy';
      const r0 = s.range * (heavy ? 0.38 : 0.5), r1 = s.range * (0.94 + k * 0.14), sw = s.arc * (0.55 + k * 0.45);
      const g = x.createRadialGradient(0, 0, r0, 0, 0, r1);
      g.addColorStop(0, 'rgba(' + col + ',0)'); g.addColorStop(0.7, 'rgba(' + col + ',' + ((heavy ? 0.42 : 0.3) * a) + ')'); g.addColorStop(1, 'rgba(' + col + ',' + (0.9 * a) + ')');
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, r1, -sw, sw); x.arc(0, 0, r0, sw, -sw, true); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(255,255,255,' + (0.9 * a) + ')'; x.lineWidth = heavy ? 1.8 : 1.1; x.beginPath(); x.arc(0, 0, r1, -sw, sw); x.stroke();
      if (st === 'electric') { x.strokeStyle = 'rgba(180,230,255,' + a + ')'; x.lineWidth = 0.8; x.beginPath(); for (let i = 0; i <= 10; i++) { const aa = -sw + i / 10 * sw * 2, rr = r1 + (Math.random() - 0.5) * 6; i ? x.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : x.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } x.stroke(); }
      x.restore();
    }
    drawTrails(x) { // lingering railgun / lightning-spear beams
      if (!this.trails.length) { for (const b of this.bullets) if (b.me && b.type === 'rail') this._beamLine(x, b.ox, b.oy, b.x, b.y, b.color, 1, 2.4); return; }
      for (const tr of this.trails) this._beamLine(x, tr.x1, tr.y1, tr.x2, tr.y2, tr.col, tr.life / tr.max, tr.w);
      for (const b of this.bullets) if (b.me && b.type === 'rail') this._beamLine(x, b.ox, b.oy, b.x, b.y, b.color, 1, 2.4);
    }
    _beamLine(x, x1, y1, x2, y2, col, a, w) {
      x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2);
      x.strokeStyle = T.FX.rgba(col, 0.22 * a); x.lineWidth = w * 4; x.stroke();
      x.strokeStyle = T.FX.rgba(col, 0.7 * a); x.lineWidth = w; x.stroke();
      x.strokeStyle = 'rgba(255,255,255,' + (0.8 * a) + ')'; x.lineWidth = w * 0.35; x.stroke();
      x.restore();
    }
    drawLaserSight(x) { // snipers / crossbow / tesla project an aiming laser
      if (this.mode !== 'play') return;
      const p = this.player, id = p.curWeaponId(), w = T.WEAPONS[id];
      if (!w || !(w.fam === 'Sniper' || id === 'spec_crossbow' || id === 'spec_rail') || p.reloading) return;
      const g = T.Sprites.gun(id), d0 = 6 + g.len, ca = Math.cos(p.angle), sa = Math.sin(p.angle);
      const x1 = p.x + ca * d0, y1 = p.y + sa * d0; let len = w.range;
      for (const z of this.zombies) { const dx = z.x - x1, dy = z.y - y1, tt = dx * ca + dy * sa; if (tt <= 0 || tt > len) continue; if (Math.abs(dx * sa - dy * ca) < z.def.r) len = tt; }
      const x2 = x1 + ca * len, y2 = y1 + sa * len, col = id === 'spec_rail' ? '120,210,255' : '255,40,30';
      x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      const gr = x.createLinearGradient(x1, y1, x2, y2); gr.addColorStop(0, 'rgba(' + col + ',0.55)'); gr.addColorStop(1, 'rgba(' + col + ',0.12)');
      x.strokeStyle = gr; x.lineWidth = 0.6; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
      T.FX.drawLight(x, x2, y2, 4, 'rgb(' + col + ')', 0.9); x.restore();
    }
    drawHitMarker(x) {
      const hm = this.hitMark; if (!hm) return;
      const m = this.mouseWorld, k = T.clamp(hm.t / 0.16, 0, 1), s0 = hm.kill ? 4 : 3, s1 = (hm.kill ? 8.5 : 6.5) + (1 - k) * 1.5;
      x.save(); x.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) {
        x.strokeStyle = pass ? (hm.kill ? 'rgba(255,60,50,' + k + ')' : hm.crit ? 'rgba(255,214,90,' + k + ')' : 'rgba(255,255,255,' + k + ')') : 'rgba(0,0,0,' + (0.6 * k) + ')';
        x.lineWidth = pass ? (hm.kill ? 1.4 : 1) : 2.4; x.beginPath();
        for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { x.moveTo(m.x + dx * s0 * 0.7, m.y + dy * s0 * 0.7); x.lineTo(m.x + dx * s1 * 0.7, m.y + dy * s1 * 0.7); }
        x.stroke();
      }
      x.restore();
    }
    drawArcs(x) {
      x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineJoin = 'round';
      for (const arc of this.fxArcs) {
        const al = T.clamp(arc.life / arc.max, 0, 1);
        if (arc.thick) { // straight laser (Golden Giant)
          x.beginPath(); x.moveTo(arc.x1, arc.y1); x.lineTo(arc.x2, arc.y2);
          x.strokeStyle = arc.color; x.globalAlpha = al * 0.3; x.lineWidth = 15; x.stroke();
          x.globalAlpha = al * 0.7; x.lineWidth = 6; x.stroke();
          x.strokeStyle = '#fffbe8'; x.globalAlpha = al; x.lineWidth = 2.2; x.stroke();
          continue;
        }
        const dx = arc.x2 - arc.x1, dy = arc.y2 - arc.y1, len = Math.hypot(dx, dy) || 1;
        const segs = Math.max(4, Math.min(16, (len / 12) | 0)), nx = -dy / len, ny = dx / len, amp = Math.min(14, len * 0.12);
        const pts = [[arc.x1, arc.y1]];
        for (let i = 1; i < segs; i++) { const k = i / segs, j = (Math.random() - 0.5) * amp; pts.push([arc.x1 + dx * k + nx * j, arc.y1 + dy * k + ny * j]); }
        pts.push([arc.x2, arc.y2]);
        x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
        x.strokeStyle = arc.color; x.globalAlpha = al * 0.25; x.lineWidth = 7; x.stroke();
        x.globalAlpha = al * 0.65; x.lineWidth = 2.8; x.stroke();
        x.strokeStyle = '#ffffff'; x.globalAlpha = al; x.lineWidth = 1; x.stroke();
        if (segs > 5 && Math.random() < 0.7) {
          const b = pts[(segs / 2) | 0], ba = Math.atan2(dy, dx) + (Math.random() < 0.5 ? -1 : 1) * T.rand(0.5, 1.1);
          let bx = b[0], by = b[1]; x.beginPath(); x.moveTo(bx, by);
          for (let i = 0; i < 4; i++) { const aa = ba + T.rand(-0.5, 0.5), st = T.rand(4, 9); bx += Math.cos(aa) * st; by += Math.sin(aa) * st; x.lineTo(bx, by); }
          x.strokeStyle = arc.color; x.globalAlpha = al * 0.7; x.lineWidth = 1; x.stroke();
        }
      }
      x.restore(); x.globalAlpha = 1;
    }
    drawShockwaves(x) {
      for (const s of this.shockwaves) {
        const a = T.clamp(s.life / s.maxLife, 0, 1), c = T.FX.parseCol(s.color), dark = c[0] + c[1] + c[2] < 150;
        x.save();
        if (dark) { // void black flash: an inky ring with a violet rim
          x.globalAlpha = a * 0.8; x.strokeStyle = s.color; x.lineWidth = 10 * a + 2; x.beginPath(); x.arc(s.x, s.y, s.r, 0, Math.PI * 2); x.stroke();
          x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.strokeStyle = 'rgba(170,80,255,0.9)'; x.lineWidth = 1.4; x.beginPath(); x.arc(s.x, s.y, s.r + 4 * a, 0, Math.PI * 2); x.stroke();
        } else {
          x.globalCompositeOperation = 'lighter';
          const g = x.createRadialGradient(s.x, s.y, Math.max(0, s.r - 12), s.x, s.y, s.r + 2);
          g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.7, T.FX.rgba(s.color, 0.22 * a)); g.addColorStop(1, T.FX.rgba(s.color, 0.8 * a));
          x.fillStyle = g; x.beginPath(); x.arc(s.x, s.y, s.r + 2, 0, Math.PI * 2); x.fill();
          x.globalAlpha = a; x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 1; x.beginPath(); x.arc(s.x, s.y, s.r, 0, Math.PI * 2); x.stroke();
        }
        x.restore();
      }
      x.globalAlpha = 1;
    }
    drawBeam(x) {
      const b = this.beam, w = 1 + Math.sin(this.t * 60) * 0.25;
      x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      x.beginPath(); x.moveTo(b.x1, b.y1); x.lineTo(b.x2, b.y2);
      x.strokeStyle = 'rgba(80,170,255,0.18)'; x.lineWidth = 16 * w; x.stroke();
      x.strokeStyle = 'rgba(120,200,255,0.45)'; x.lineWidth = 7 * w; x.stroke();
      x.strokeStyle = 'rgba(205,240,255,0.95)'; x.lineWidth = 2.6; x.stroke();
      x.strokeStyle = '#ffffff'; x.lineWidth = 1; x.stroke();
      T.FX.drawLight(x, b.x1, b.y1, 16, 'rgb(160,220,255)', 0.9);
      x.restore(); x.globalAlpha = 1;
    }
    drawBossBar(x) {
      let boss = null; for (const z of this.zombies) if (z.def.boss && !z.dead && (!boss || z.maxHp > boss.maxHp)) boss = z;
      if (!boss) { this._bossLag = null; return; }
      const f = T.clamp(boss.hp / boss.maxHp, 0, 1);
      this._bossLag = this._bossLag == null ? f : Math.max(f, this._bossLag - (this._dt || 0.016) * 0.3);
      const w = 230, h = 6, bx = (VW - w) / 2, by = 32, d = boss.def;
      const cols = d.golden ? ['#ffe08a', '#e0a82a', '#7a5410'] : d.void ? ['#c890ff', '#7a2ad8', '#2a0a50'] : d.light ? ['#ffffff', '#d8d2c0', '#7a7466'] : ['#ff6a4a', '#c81e1e', '#5a0808'];
      x.save();
      x.font = '9px "Black Ops One", Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'bottom'; x.lineJoin = 'round';
      x.lineWidth = 2.4; x.strokeStyle = 'rgba(0,0,0,0.9)'; x.strokeText('☠ ' + d.name + ' ☠', VW / 2, by - 2);
      x.fillStyle = cols[0]; x.fillText('☠ ' + d.name + ' ☠', VW / 2, by - 2);
      x.fillStyle = 'rgba(0,0,0,0.72)'; x.fillRect(bx - 2, by - 1.5, w + 4, h + 3);
      x.fillStyle = 'rgba(255,240,220,0.65)'; x.fillRect(bx, by, w * this._bossLag, h);
      const g = x.createLinearGradient(0, by, 0, by + h); g.addColorStop(0, cols[0]); g.addColorStop(0.45, cols[1]); g.addColorStop(1, cols[2]);
      x.fillStyle = g; x.fillRect(bx, by, w * f, h);
      x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(bx, by, w * f, 1.1);
      x.fillStyle = 'rgba(0,0,0,0.45)'; for (let i = 1; i < 10; i++) x.fillRect(bx + w * i / 10, by, 0.6, h);
      x.strokeStyle = 'rgba(255,215,180,0.55)'; x.lineWidth = 0.6; x.strokeRect(bx - 2, by - 1.5, w + 4, h + 3);
      x.restore();
    }
    drawReticle(x) {
      const m = this.mouseWorld, p = this.player;
      let hot = false; for (const z of this.zombies) if (T.dist2(m.x, m.y, z.x, z.y) < (z.def.r + 3) * (z.def.r + 3)) { hot = true; break; }
      const col = hot ? '255,72,60' : '236,242,230', r = 5 + Math.min(6, (p.recoilKick || 0) * 1.5);
      x.save(); x.lineCap = 'round';
      x.globalCompositeOperation = 'lighter'; T.FX.drawLight(x, m.x, m.y, 11, 'rgb(' + col + ')', hot ? 0.3 : 0.12); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      for (let pass = 0; pass < 2; pass++) {
        x.strokeStyle = pass ? 'rgba(' + col + ',0.96)' : 'rgba(0,0,0,0.55)'; x.lineWidth = pass ? 0.9 : 2.2;
        x.beginPath();
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; x.moveTo(m.x + Math.cos(a - 0.42) * r, m.y + Math.sin(a - 0.42) * r); x.arc(m.x, m.y, r, a - 0.42, a + 0.42); }
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; x.moveTo(m.x + Math.cos(a) * (r + 1.6), m.y + Math.sin(a) * (r + 1.6)); x.lineTo(m.x + Math.cos(a) * (r + 4.6), m.y + Math.sin(a) * (r + 4.6)); }
        x.stroke();
      }
      x.fillStyle = 'rgba(' + col + ',1)'; x.beginPath(); x.arc(m.x, m.y, 0.8, 0, Math.PI * 2); x.fill();
      x.restore();
    }
    drawProp(x, pr) {
      const s = T.FX.propSprite(pr);
      x.save(); x.translate(pr.x, pr.y); x.rotate(pr.rot || 0); x.imageSmoothingEnabled = true;
      x.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); x.restore();
    }
    renderMenuBg(x, dt) {
      if (!this.menuScene) { try { this.menuScene = new T.FX.MenuScene(VW, VH, BW, BH); } catch (e) { console.warn('menu scene', e); this.menuScene = false; } }
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      x.fillStyle = '#060706'; x.fillRect(0, 0, BW, BH);
      if (this.menuScene) { this.menuScene.update(Math.min(dt, 0.05)); this.menuScene.render(x); }
      x.setTransform(1, 0, 0, 1, 0, 0);
    }
    blit(o) {
      const c = this.ctx;
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false;
      c.drawImage(this.buf, 0, 0, BW, BH, 0, 0, this.canvas.width, this.canvas.height);
      this.post.apply(c, this.buf, o || {});
    }
  }

  window.addEventListener('DOMContentLoaded', () => { T.game = new Game(); });
})(window.TAC);
