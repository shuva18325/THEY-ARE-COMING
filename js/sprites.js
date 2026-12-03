/* ===== THEY ARE COMING — procedural pixel-art sprites ===== */
(function (T) {
  'use strict';
  const S = {};
  T.Sprites = S;

  // tiny canvas factory
  function cv(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return { c, x };
  }
  S.cv = cv;

  // ---------------- GUNS ----------------
  // built pointing RIGHT, muzzle at right edge, axis (grip line) centered.
  // returns {canvas,len,h,axis,muzzle:{x,y}}
  const GUN_CACHE = {};
  const GUNMETAL = '#2b2d31', GUN_DK = '#16171a', GUN_HI = '#43464c', WOOD = '#5a4126', WOOD_HI='#7a5a33';

  function buildGun(id) {
    if (GUN_CACHE[id]) return GUN_CACHE[id];
    const w = T.WEAPONS[id];
    const fam = w.fam;
    const lenMap = { Pistol:9, SMG:13, Rifle:18, Shotgun:15, Sniper:24, LMG:19, Special:16, Melee:14 };
    let L = lenMap[fam] || 14;
    if (fam === 'Melee') L = { melee_knife:10, melee_spear:24, melee_sledge:17, melee_katana:19, melee_chainsaw:20, melee_king_staff:23, melee_mjolnir:18, melee_blaze:20, heaven_excalibur:21 }[id] || 14;
    if (fam === 'Mythical') L = { myth_tengeshima:24, myth_aztec_staff:20, myth_king_orb:18, relic_avatar:22 }[id] || 20;
    const H = 9, axis = 4;
    const { c, x } = cv(L + 2, H + 2);
    const ox = 1, oy = 1;
    const P = (px, py, w2, h2, col) => { x.fillStyle = col; x.fillRect(ox + px, oy + py, w2, h2); };

    // grip (down) common
    function grip(gx, col) { P(gx, axis, 2, 4, col || GUN_DK); P(gx, axis + 1, 2, 3, GUN_DK); }

    if (fam === 'Pistol') {
      P(2, axis - 1, L - 3, 2, GUNMETAL);          // slide
      P(2, axis - 1, L - 3, 1, GUN_HI);
      P(L - 4, axis, 4, 1, GUNMETAL);              // barrel
      grip(2);
    } else if (fam === 'SMG') {
      P(2, axis - 1, L - 3, 3, GUNMETAL);
      P(2, axis - 1, L - 3, 1, GUN_HI);
      P(L - 5, axis, 5, 1, GUN_DK);                // barrel
      P(4, axis + 2, 2, 4, GUN_DK);                // mag
      grip(2);
      P(0, axis, 2, 1, GUN_DK);                    // stock nub
    } else if (fam === 'Rifle') {
      P(2, axis - 1, L - 4, 3, GUNMETAL);
      P(2, axis - 1, L - 4, 1, GUN_HI);
      P(L - 6, axis, 6, 1, GUN_DK);                // barrel
      P(6, axis + 2, 2, 5, GUN_DK);                // mag
      P(7, axis - 2, 3, 1, GUN_DK);                // rail/sight
      grip(4);
      P(0, axis - 1, 2, 2, GUN_DK);                // stock
    } else if (fam === 'Shotgun') {
      P(2, axis - 1, L - 3, 3, GUNMETAL);
      P(2, axis - 1, L - 3, 1, GUN_HI);
      P(L - 6, axis, 6, 2, GUN_DK);                // thick barrel
      P(5, axis + 2, 4, 2, WOOD);                  // pump
      P(0, axis - 1, 3, 3, WOOD); P(0, axis - 1, 3, 1, WOOD_HI); // wood stock
      grip(3, WOOD);
    } else if (fam === 'Sniper') {
      P(2, axis - 1, L - 5, 2, GUNMETAL);
      P(2, axis - 1, L - 5, 1, GUN_HI);
      P(L - 9, axis, 9, 1, GUN_DK);                // long barrel
      P(8, axis - 3, 5, 2, GUN_DK);                // scope
      P(9, axis - 3, 3, 1, '#6cf');                // scope glass
      P(5, axis + 2, 2, 4, GUN_DK);                // mag
      P(0, axis - 1, 3, 3, GUN_DK);                // stock
      grip(4);
    } else if (fam === 'LMG') {
      P(2, axis - 1, L - 4, 4, GUNMETAL);
      P(2, axis - 1, L - 4, 1, GUN_HI);
      P(L - 7, axis, 7, 2, GUN_DK);                // heavy barrel
      P(4, axis + 3, 4, 4, GUN_DK);                // ammo box
      P(8, axis - 2, 4, 1, GUN_DK);
      grip(3); P(0, axis - 1, 2, 3, GUN_DK);
    } else if (fam === 'Special') {
      if (id === 'spec_evap') {                    // particle laser emitter
        P(1, axis - 1, L - 4, 3, '#2a3540'); P(1, axis - 1, L - 4, 1, '#5fc6e8');
        P(L - 5, axis - 1, 5, 2, '#9fe8ff'); P(L - 1, axis - 2, 1, 4, '#fff');
        P(3, axis + 2, 3, 4, '#5fc6e8'); grip(4);
      } else if (id === 'heaven_gjallar') {        // golden horn launcher
        P(1, axis - 2, L - 5, 5, '#caa030'); P(1, axis - 2, L - 5, 1, '#ffe9a8');
        P(L - 5, axis - 3, 5, 7, '#f2c14e'); P(L - 5, axis - 3, 5, 1, '#fff7d8');
        P(2, axis + 2, 2, 4, '#fff'); grip(5);
      } else if (w.bullet === 'flame') {
        P(2, axis - 1, L - 5, 3, GUNMETAL);
        P(L - 6, axis, 6, 1, '#e07a2a');           // nozzle glow
        P(L - 2, axis - 1, 2, 3, '#f2c14e');
        P(3, axis + 2, 3, 5, '#a03020');           // fuel tank red
        grip(3);
      } else if (w.bullet === 'rail') {
        P(2, axis - 1, L - 3, 3, '#2a3540');
        P(2, axis - 1, L - 3, 1, '#5fc6e8');       // tech glow
        P(L - 7, axis, 7, 1, '#5fc6e8');
        P(6, axis - 2, 5, 1, '#9fe8ff');
        grip(4);
      } else if (w.bullet === 'grenade') {
        P(2, axis - 1, L - 6, 3, GUNMETAL);
        P(L - 7, axis - 1, 7, 4, GUN_DK);          // fat tube
        P(L - 6, axis, 6, 2, '#3a3d40');
        grip(4); P(5, axis + 2, 2, 3, GUN_DK);
      } else if (w.bullet === 'rocket') {
        P(1, axis - 2, L - 4, 5, '#3a4a2a');       // launch tube
        P(1, axis - 2, L - 4, 1, '#5a6a3a');
        P(1, axis + 2, L - 4, 1, '#1a2410');
        P(L - 5, axis - 1, 4, 2, '#b51d1d');       // warhead
        P(L - 2, axis - 1, 2, 2, '#e8632a');
        P(0, axis - 2, 2, 5, '#222');              // back/exhaust
        P(4, axis - 4, 2, 2, '#2a2a2a');           // sight
        grip(5);
      } else { // crossbow
        P(L - 4, axis - 4, 1, 9, '#3a2a1a');       // limbs
        P(L - 5, axis - 4, 2, 2, '#222'); P(L - 5, axis + 2, 2, 2, '#222');
        P(2, axis, L - 4, 1, '#5a4126');           // stock/rail
        P(4, axis - 1, 6, 1, WOOD_HI);
        grip(3, WOOD);
        P(L - 1, axis, 1, 1, '#ccc');              // bolt tip
      }
    } else if (fam === 'Mythical') {
      if (id === 'myth_tengeshima') {              // electrified tanegashima matchlock
        P(0, axis - 1, 6, 3, '#6a4a2a'); P(0, axis, 2, 3, '#5a3a1f');   // wooden stock + butt
        P(0, axis - 1, 6, 1, '#86603a');
        P(5, axis - 1, 4, 3, '#caa030'); P(5, axis - 2, 1, 2, '#8a6a20'); // brass lock + serpentine
        P(8, axis - 1, L - 8, 2, '#2b2d31'); P(8, axis - 1, L - 8, 1, '#4a4d52'); // long barrel
        P(L - 4, axis - 1, 4, 2, '#9fe8ff'); P(L - 1, axis - 2, 1, 4, '#fff'); // muzzle lightning
        for (let i = 9; i < L - 2; i += 3) P(i, axis - 2, 1, 1, '#9fe8ff');     // arcing sparks
      } else if (id === 'myth_aztec_staff') {      // sun-king fire staff
        P(1, axis, L - 6, 1, '#7a5a2a'); P(1, axis - 1, 5, 1, '#a07a3a');
        P(L - 6, axis - 3, 5, 7, '#caa84a'); P(L - 6, axis - 3, 5, 1, '#ffe08a');
        P(L - 5, axis - 1, 3, 3, '#c83a1a'); P(L - 4, axis, 1, 1, '#f2c14e'); grip(3, WOOD);
      } else if (id === 'relic_avatar') {          // THE GODSHAKER — twin-caged golden relic
        P(6, axis, L - 12, 2, '#7a1f1f'); P(6, axis, L - 12, 1, '#a83a2a');           // red-wrapped grip
        for (let i = 7; i < L - 6; i += 2) P(i, axis, 1, 1, '#e0b030');               // gold binding bands
        P(2, axis - 3, 5, 8, '#f2c14e'); P(2, axis - 3, 5, 1, '#ffe9a8'); P(3, axis - 1, 3, 3, '#fff7d8'); // near cage-orb
        P(L - 6, axis - 3, 5, 8, '#f2c14e'); P(L - 6, axis - 3, 5, 1, '#ffe9a8'); P(L - 5, axis - 1, 3, 3, '#9fe8ff'); // far cage-orb (charged)
        P(1, axis - 4, 1, 10, '#caa030'); P(L - 1, axis - 4, 1, 10, '#caa030');       // cage bars
        P(L - 1, axis - 2, 2, 2, '#cfe6ff');                                          // blade/spark tip
      } else {                                     // king orb scepter
        P(2, axis, L - 7, 1, '#caa84a'); P(2, axis - 1, 5, 1, '#ffe08a');
        P(L - 7, axis - 3, 6, 6, '#f2c14e'); P(L - 6, axis - 3, 4, 2, '#ffe9a8');
        P(L - 4, axis - 6, 1, 4, '#ffe08a'); P(L - 5, axis - 5, 3, 1, '#ffe08a'); grip(3);
      }
    } else if (fam === 'Melee') {
      if (id === 'melee_knife') {
        P(2, axis, 3, 1, '#2a2018'); P(5, axis - 1, L - 5, 2, '#c8ccd0'); P(5, axis - 1, L - 5, 1, '#eef'); P(L - 1, axis - 1, 1, 1, '#fff');
      } else if (id === 'melee_bat') {
        P(2, axis, 6, 1, WOOD); P(8, axis - 1, L - 8, 3, '#b0b0a0'); P(8, axis - 1, L - 8, 1, '#d8d8c8');
      } else if (id === 'melee_axe') {
        P(2, axis, L - 4, 1, WOOD); P(L - 5, axis - 3, 4, 7, '#c8ccd0'); P(L - 5, axis - 3, 4, 1, '#e8ecf0'); P(L - 6, axis - 1, 1, 3, '#888');
      } else if (id === 'melee_spear') {
        P(2, axis, L - 5, 1, '#5a4126'); P(2, axis, 6, 1, '#7a5a33'); P(L - 5, axis - 1, 3, 2, '#c8ccd0'); P(L - 2, axis - 1, 2, 1, '#eef'); P(L - 1, axis, 1, 1, '#fff');
      } else if (id === 'melee_sledge') {
        P(2, axis, L - 5, 1, '#3a2a1a'); P(L - 6, axis - 3, 5, 7, '#6a6f78'); P(L - 6, axis - 3, 5, 1, '#9aa0a8'); P(L - 6, axis + 3, 5, 1, '#3a3f48');
      } else if (id === 'melee_katana') {
        P(2, axis, 4, 1, '#1a1a1a'); P(2, axis, 1, 1, '#7a1f1f'); P(4, axis, 1, 1, '#7a1f1f');
        P(6, axis - 1, 1, 3, '#caa84a'); P(7, axis - 1, L - 7, 2, '#dfe6ee'); P(7, axis - 1, L - 7, 1, '#fff'); P(L - 1, axis - 2, 1, 2, '#fff');
      } else if (id === 'melee_chainsaw') {
        P(2, axis - 2, 6, 5, '#c84a1a'); P(2, axis - 2, 6, 1, '#e87a3a'); P(3, axis + 2, 2, 2, '#1a1a1a');
        P(8, axis - 1, L - 8, 2, '#9aa0a8'); for (let i = 8; i < L; i += 2) P(i, axis - 2, 1, 1, '#555'); P(L - 1, axis - 1, 1, 2, '#777');
      } else if (id === 'melee_blaze') {       // blazing katana
        P(2, axis, 4, 1, '#1a1a1a'); P(2, axis, 1, 1, '#7a1f1f');     // wrapped handle
        P(6, axis - 1, 1, 3, '#caa84a');                              // tsuba
        P(7, axis - 1, L - 7, 2, '#ffd24a'); P(7, axis - 1, L - 7, 1, '#ffe9a8'); // glowing blade
        for (let i = 8; i < L; i += 2) { P(i, axis - 2, 1, 1, '#ff8a2a'); P(i + 1, axis + 1, 1, 1, '#c83a1a'); } // flames
        P(L - 1, axis - 2, 1, 2, '#fff');
      } else if (id === 'melee_mjolnir') {     // thunder hammer
        P(2, axis, L - 6, 1, '#5a4a32'); P(2, axis - 1, 5, 1, '#7a5a33');
        P(L - 7, axis - 4, 6, 9, '#9aa0a8'); P(L - 7, axis - 4, 6, 1, '#cfd6e0'); P(L - 7, axis + 4, 6, 1, '#5a5f66');
        P(L - 6, axis - 2, 4, 1, '#5fc6e8'); P(L - 5, axis, 2, 2, '#9fe8ff');
      } else if (id === 'melee_king_staff') {  // royal golden scepter
        P(2, axis, L - 6, 1, '#caa84a'); P(2, axis - 1, L - 8, 1, '#ffe08a'); P(2, axis + 1, L - 8, 1, '#a8862a');
        P(L - 6, axis - 4, 1, 9, '#ffe08a'); P(L - 8, axis - 1, 5, 1, '#ffe08a');
        P(L - 6, axis - 5, 1, 1, '#fff'); P(L - 6, axis + 4, 1, 1, '#c83a1a');
      } else if (id === 'heaven_excalibur') {  // radiant holy sword
        P(2, axis, 4, 1, '#caa030'); P(3, axis - 1, 1, 3, '#ffe9a8');        // gold hilt + guard
        P(6, axis - 1, L - 6, 2, '#fff7d8'); P(6, axis - 1, L - 6, 1, '#ffffff'); // radiant blade
        for (let i = 7; i < L; i += 3) P(i, axis, 1, 1, '#ffe9a8');
        P(L - 1, axis - 2, 1, 4, '#fff');
      } else { // machete
        P(2, axis, 4, 1, '#3a2a1a'); P(6, axis - 1, L - 6, 2, '#c8ccd0'); P(6, axis - 1, L - 6, 1, '#e8ecf0');
      }
    }

    const out = { canvas: c, len: L, h: H, axis: axis + oy, muzzle: { x: L + 1, y: axis + oy } };
    GUN_CACHE[id] = out;
    return out;
  }
  S.gun = buildGun;

  // draw a gun in-world attached to hands; angle handled by caller transform.
  // flip = mirror vertically when aiming left so grip stays down.
  S.drawGunAt = function (ctx, id, gx, gy, scale, flip) {
    const g = buildGun(id);
    ctx.save();
    ctx.translate(gx, gy);
    if (flip) ctx.scale(1, -1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(g.canvas, 0, -g.axis * scale, g.canvas.width * scale, g.canvas.height * scale);
    ctx.restore();
  };

  // ---------------- PLAYER (top-down, facing +x) ----------------
  // styled after the survivor: camo knit helmet, glowing orange goggles, gas
  // mask, blue pack, ragged camo jacket. p.gear = {chest,legs,helmet,boots,gloves,pack,skin}
  S.drawPlayer = function (ctx, p) {
    const g = p.gear, OL = '#0c0e0a', TAU = T.TAU, sh2 = (c, a) => T.FX.sh(c, a);
    const walk = p.moving ? Math.sin(p.walkPhase || 0) : 0;
    const SPH = T.FX && T.FX.sphere(), flipP = Math.cos(p.angle || 0) < 0;
    const worldShade = (cx, cy, rad) => { if (!SPH) return; ctx.save(); ctx.translate(cx, cy); if (flipP) ctx.scale(1, -1); ctx.rotate(-(p.angle || 0)); ctx.drawImage(SPH, -rad, -rad, rad * 2, rad * 2); ctx.restore(); };
    const vg = (y0, y1, col) => { const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, sh2(col, 0.3)); gr.addColorStop(0.5, col); gr.addColorStop(1, sh2(col, -0.42)); return gr; };
    const ell = (x, y, rx, ry, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); };
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // ---- sneakers / boots (stride) ----
    for (const sd of [-1, 1]) {
      const fx = -0.4 + walk * sd * 3.3, fy = sd * 3.1;
      ell(fx, fy, 2.6, 1.6, OL); ell(fx, fy, 2.2, 1.25, g.boots);
      ell(fx - 0.5, fy + sd * 0.55, 1.6, 0.45, 'rgba(0,0,0,0.35)');
      ell(fx + 0.9, fy - sd * 0.3, 0.85, 0.45, 'rgba(255,255,255,0.4)');
    }
    // ---- backpack + bedroll ----
    const pack = g.pack || '#3a4a6a';
    ctx.fillStyle = OL; T.FX.rr(ctx, -11.3, -5.7, 6.6, 11.4, 2.3);
    ctx.fillStyle = vg(-5, 5, pack); T.FX.rr(ctx, -10.7, -5.1, 5.6, 10.2, 1.9);
    ctx.fillStyle = sh2(pack, -0.28); T.FX.rr(ctx, -10.0, -2.6, 2.6, 5.2, 0.8);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 0.25; ctx.setLineDash([0.45, 0.3]); ctx.strokeRect(-10.4, -4.7, 4.8, 9.4); ctx.setLineDash([]);
    ctx.fillStyle = '#5a4630'; T.FX.rr(ctx, -12.6, -4.8, 2.1, 9.6, 1.0); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-12.6, -2.2, 2.1, 0.4); ctx.fillRect(-12.6, 1.8, 2.1, 0.4);
    ctx.fillStyle = '#d8b24a'; ctx.fillRect(-7.1, -3.3, 0.8, 0.8); ctx.fillRect(-7.1, 2.5, 0.8, 0.8);
    // ---- torso: jacket with hood, collar, seams ----
    ell(0, 0, 6.5, 8.3, OL);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 5.9, 7.7, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = vg(-7.7, 7.7, g.chest); ctx.fillRect(-6, -8, 12, 16);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.3; ctx.beginPath();
    ctx.moveTo(-1.5, -7.7); ctx.quadraticCurveTo(1.2, -5.5, 0.4, -3.4); ctx.moveTo(-1.5, 7.7); ctx.quadraticCurveTo(1.2, 5.5, 0.4, 3.4); // shoulder seams
    ctx.moveTo(-5.6, 0); ctx.lineTo(-2.0, 0); ctx.stroke();
    ctx.fillStyle = sh2(g.chest, -0.35); ctx.beginPath(); ctx.ellipse(-2.4, 0, 2.0, 3.6, 0, 0, TAU); ctx.fill(); // bunched hood
    ctx.fillStyle = sh2(g.chest, -0.15); ctx.beginPath(); ctx.ellipse(-2.0, 0, 1.3, 2.7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#eef0f2'; ctx.beginPath(); ctx.ellipse(4.3, 0, 1.2, 2.3, 0, 0, TAU); ctx.fill(); // white tee at the collar
    if (SPH) { if (flipP) ctx.scale(1, -1); ctx.rotate(-(p.angle || 0)); ctx.drawImage(SPH, -8.6, -8.6, 17.2, 17.2); }
    ctx.restore();
    // backpack straps over the shoulders
    ctx.strokeStyle = sh2(pack, -0.35); ctx.lineWidth = 1.0; ctx.beginPath(); ctx.moveTo(-5.2, -3.4); ctx.quadraticCurveTo(-1.5, -5.2, 2.6, -4.6); ctx.moveTo(-5.2, 3.4); ctx.quadraticCurveTo(-1.5, 5.2, 2.6, 4.6); ctx.stroke();

    // ---- arms: shoulder -> elbow -> gloved hands gripping the weapon ----
    const pose = S.heldPose ? S.heldPose(p) : { hands: [[8, 2.6], [8, -2.6]] };
    const arm = (sx, sy, hx, hy, outY) => {
      const mx = (sx + hx) / 2, my = (sy + hy) / 2 + outY;
      ctx.strokeStyle = OL; ctx.lineWidth = 3.3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
      ctx.strokeStyle = sh2(g.chest, -0.08); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
      ctx.strokeStyle = sh2(g.chest, 0.25); ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(sx, sy - 0.6); ctx.quadraticCurveTo(mx, my - 0.6, hx - 0.8, hy - 0.5); ctx.stroke();
    };
    const hands = pose.hands;
    arm(1.0, 5.6, hands[0][0], hands[0][1], 1.6);   // trigger arm
    arm(1.0, -5.6, hands[1][0], hands[1][1], -1.8); // support arm
    if (p.stats && p.stats.transformed) { // RELIC — the four-armed god form
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; T.FX.drawLight(ctx, 0, 0, 14, 'rgb(150,210,255)', 0.35); ctx.restore();
      const s2 = walk * 0.8;
      arm(-0.6, 6.2, 5.6, 9.4 - s2, 1.2); arm(-0.6, -6.2, 5.6, -9.4 + s2, -1.2);
      for (const hy of [9.4 - s2, -9.4 + s2]) { ell(5.8, hy, 1.4, 1.4, OL); ell(5.8, hy, 1.05, 1.05, g.gloves); ctx.save(); ctx.globalCompositeOperation = 'lighter'; T.FX.drawLight(ctx, 5.8, hy, 3.5, 'rgb(160,220,255)', 0.8); ctx.restore(); }
    }
    // ---- weapon ----
    if (S.drawHeld) S.drawHeld(ctx, p, pose);
    for (const h of hands) { ell(h[0], h[1], 1.45, 1.45, OL); ell(h[0], h[1], 1.1, 1.1, g.gloves); ell(h[0] - 0.3, h[1] - 0.35, 0.45, 0.35, 'rgba(255,255,255,0.25)'); }

    // ---- head: ears, face, spiky ginger hair (or helmet) ----
    const hx = 1.6;
    ell(hx - 0.2, -4.0, 0.9, 0.7, OL); ell(hx - 0.2, 4.0, 0.9, 0.7, OL);
    ell(hx - 0.2, -3.9, 0.65, 0.5, sh2(g.skin, -0.1)); ell(hx - 0.2, 3.9, 0.65, 0.5, sh2(g.skin, -0.1));
    ell(hx, 0, 4.7, 4.5, OL);
    ctx.fillStyle = vg(-4, 4, g.skin); ctx.beginPath(); ctx.ellipse(hx, 0, 4.1, 3.9, 0, 0, TAU); ctx.fill();
    if (g.helmetEquipped) {
      ctx.fillStyle = vg(-4.4, 4.4, g.helmet); ctx.beginPath(); ctx.ellipse(hx - 0.5, 0, 4.2, 4.3, 0, Math.PI * 0.4, Math.PI * 1.6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = sh2(g.helmet, -0.45); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.ellipse(hx - 0.5, 0, 4.2, 4.3, 0, Math.PI * 0.4, Math.PI * 1.6); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.ellipse(hx - 1.6, -1.4, 1.4, 0.8, -0.4, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(hx + 0.8, -3.6); ctx.quadraticCurveTo(hx + 3.2, 0, hx + 0.8, 3.6); ctx.stroke(); // chin strap
    } else {
      const hair = g.hair || '#c2632e';
      ctx.fillStyle = vg(-4.6, 4.6, hair); ctx.beginPath(); ctx.ellipse(hx - 0.6, 0, 4.3, 4.4, 0, Math.PI * 0.36, Math.PI * 1.64); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 9; i++) { // spikes swept back
        const a = Math.PI * 0.42 + i * (Math.PI * 1.16 / 8), r0 = 3.2, r1 = 5.2 + (i % 2) * 0.6;
        ctx.fillStyle = i % 2 ? sh2(hair, -0.15) : hair; ctx.beginPath();
        ctx.moveTo(hx - 0.6 + Math.cos(a - 0.22) * r0, Math.sin(a - 0.22) * r0); ctx.lineTo(hx - 0.6 + Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(hx - 0.6 + Math.cos(a + 0.22) * r0, Math.sin(a + 0.22) * r0); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = sh2(hair, 0.35); ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(hx - 3.0, -1.6); ctx.quadraticCurveTo(hx - 0.8, -2.4, hx + 1.4, -2.6); ctx.moveTo(hx - 3.2, 0.6); ctx.quadraticCurveTo(hx - 1.0, 0.2, hx + 1.2, 0.2); ctx.stroke();
      ctx.fillStyle = hair; ctx.beginPath(); ctx.moveTo(hx + 1.0, -3.2); ctx.quadraticCurveTo(hx + 3.4, -1.6, hx + 2.6, 0.4); ctx.lineTo(hx + 1.6, -0.6); ctx.closePath(); ctx.fill(); // fringe
    }
    ctx.fillStyle = '#1e2a3a'; ctx.beginPath(); ctx.ellipse(hx + 3.3, -1.3, 0.4, 0.5, 0, 0, TAU); ctx.ellipse(hx + 3.3, 1.3, 0.4, 0.5, 0, 0, TAU); ctx.fill(); // eyes
    ctx.fillStyle = sh2(g.skin, -0.18); ctx.beginPath(); ctx.ellipse(hx + 4.0, 0, 0.55, 0.5, 0, 0, TAU); ctx.fill(); // nose
    worldShade(hx, 0, 5.0);
    // themed flourishes
    if (g.theme === 'samurai') { ctx.fillStyle = '#f2c14e'; for (const sy of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + 1, sy * 0.6); ctx.quadraticCurveTo(hx + 4, sy * 3.5, hx + 5.4, sy * 5.6); ctx.lineTo(hx + 3.4, sy * 1.2); ctx.closePath(); ctx.fill(); } }
    else if (g.theme === 'aztec') { for (let i = -3; i <= 3; i++) { const a = Math.PI + i * 0.32; ctx.fillStyle = i % 2 ? '#1f8a5a' : '#2fb070'; ctx.beginPath(); ctx.ellipse(hx + Math.cos(a) * 5.4, Math.sin(a) * 5.4, 1.9, 0.7, a, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f2c14e'; ctx.fillRect(hx - 4.2, -0.6, 1.2, 1.2); }
    else if (g.theme === 'king') { ctx.fillStyle = '#f2c14e'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ctx.beginPath(); ctx.moveTo(hx + Math.cos(a - 0.25) * 3.4, Math.sin(a - 0.25) * 3.4); ctx.lineTo(hx + Math.cos(a) * 5.2, Math.sin(a) * 5.2); ctx.lineTo(hx + Math.cos(a + 0.25) * 3.4, Math.sin(a + 0.25) * 3.4); ctx.closePath(); ctx.fill(); } ctx.strokeStyle = '#c8941a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(hx, 0, 3.5, 0, TAU); ctx.stroke(); ctx.fillStyle = '#c8281e'; ctx.beginPath(); ctx.arc(hx + 3.5, 0, 0.6, 0, TAU); ctx.fill(); }
    else if (g.theme === 'heaven') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,247,216,0.95)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(hx - 0.5, 0, 5.4, 5.6, 0, 0, TAU); ctx.stroke(); T.FX.drawLight(ctx, hx, 0, 9, 'rgb(255,240,200)', 0.35); ctx.restore(); }
    if (g.theme === 'king' || g.theme === 'heaven') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; T.FX.drawLight(ctx, 0, 0, 12, 'rgb(255,210,90)', 0.22); ctx.restore(); }
    ctx.restore();
  };

  // ---------------- ZOMBIES (top-down, facing +x) — gritty & detailed ----------------
  S.drawZombie = function (ctx, z) {
    const d = z.def, r = d.r;
    const phase = z.animPhase || 0;
    const sway = Math.sin(phase) * 1.4;
    const OL = '#0a0c08';
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (d.alpha) ctx.globalAlpha *= d.alpha;
    const base = z.hurtFlash > 0 ? lightHex(d.color, 0.38) : d.color;
    const dk = shade(base, -0.34), lt = shade(base, 0.16), flesh = '#9a4a4a';

    if (d.dog) { drawDog(ctx, z, base, sway, OL); ctx.restore(); return; }
    const SPH = T.FX && T.FX.sphere();

    // ---- per-zombie look (clothes, hair, wounds) — rolled once so it never flickers ----
    const humanoid = !(d.spider || d.flesh || d.abom || d.burst || d.boss || d.golden || d.purple || d.night || d.void);
    const look = z.look || (z.look = makeLook());
    const skin = base, hurt = z.hurtFlash > 0 && !z._corpse;
    const shirt = humanoid ? (hurt ? lightHex(look.shirt, 0.38) : look.shirt) : darkHex(base, 0.14);
    const lw = v => Math.max(0.5, v);

    // ---- shuffling feet (peek out from under the body as it lurches along) ----
    if (!d.spider) {
      const st = Math.sin(phase) * r * 0.55;
      for (const sd of [-1, 1]) {
        const fx = -r * 0.2 + st * sd, fy = sd * r * 0.42;
        ctx.fillStyle = OL; ctx.beginPath(); ctx.ellipse(fx, fy, r * 0.37, r * 0.25, 0, 0, T.TAU); ctx.fill();
        ctx.fillStyle = humanoid ? '#2a2420' : darkHex(skin, 0.5); ctx.beginPath(); ctx.ellipse(fx, fy, r * 0.29, r * 0.18, 0, 0, T.TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.ellipse(fx + r * 0.08, fy - r * 0.05, r * 0.14, r * 0.07, 0, 0, T.TAU); ctx.fill();
      }
    }

    // ---- arms: shoulder -> elbow -> clawed hand (torn sleeve + rotting forearm) ----
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const side of [-1, 1]) {
      if (humanoid && look.oneArm && side > 0) { // ripped-off arm: bloody stump with bone
        ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(r * 0.18, side * r * 0.74, r * 0.27, 0, T.TAU); ctx.fill();
        ctx.fillStyle = '#7a1414'; ctx.beginPath(); ctx.arc(r * 0.22, side * r * 0.76, r * 0.18, 0, T.TAU); ctx.fill();
        ctx.fillStyle = '#e0d2b8'; ctx.beginPath(); ctx.arc(r * 0.27, side * r * 0.77, r * 0.07, 0, T.TAU); ctx.fill();
        continue;
      }
      const sw = side < 0 ? sway : -sway, w0 = Math.max(2.6, r * 0.36);
      const sx = r * 0.05, sy = side * r * 0.66, ex = r * 0.5, ey = side * r * 0.8 + sw * 0.45;
      const hx2 = r + 3.5, hy2 = side * r * (0.4 + look.armBias * side * 0.25) + sw;
      ctx.strokeStyle = OL; ctx.lineWidth = w0 + 1.5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx2, hy2); ctx.stroke();
      ctx.strokeStyle = shirt; ctx.lineWidth = w0; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = darkHex(skin, 0.12); ctx.lineWidth = w0 * 0.8; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx2, hy2); ctx.stroke();
      ctx.strokeStyle = lightHex(skin, 0.16); ctx.lineWidth = lw(w0 * 0.22); ctx.beginPath(); ctx.moveTo(ex, ey - side * w0 * 0.2); ctx.lineTo(hx2, hy2 - side * w0 * 0.2); ctx.stroke();
      ctx.fillStyle = '#5a0c0c'; ctx.beginPath(); ctx.arc((ex + hx2) / 2, (ey + hy2) / 2 + side * w0 * 0.1, w0 * 0.2, 0, T.TAU); ctx.fill();
      ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(hx2, hy2, w0 * 0.62 + 0.6, 0, T.TAU); ctx.fill();
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(hx2, hy2, w0 * 0.62, 0, T.TAU); ctx.fill();
      ctx.strokeStyle = '#140e08'; ctx.lineWidth = lw(r * 0.075); ctx.beginPath();
      for (let f = -1; f <= 1; f++) { const fa = f * 0.45 + side * 0.08, bx = hx2 + w0 * 0.42, by = hy2 + f * w0 * 0.3; ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(fa) * w0 * 0.72, by + Math.sin(fa) * w0 * 0.55); }
      ctx.stroke();
    }

    // ---- torso: broad shoulders, clothing, tears, stains, exposed ribs ----
    const bw = r * 0.86, bh = r;
    ctx.fillStyle = OL; ctx.beginPath(); ctx.ellipse(0, 0, bw + 1, bh + 1, 0, 0, T.TAU); ctx.fill();
    ctx.fillStyle = shirt; ctx.beginPath(); ctx.ellipse(0, 0, bw, bh, 0, 0, T.TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, bw, bh, 0, 0, T.TAU); ctx.clip();
    if (humanoid && look.plaid) {
      ctx.fillStyle = 'rgba(0,0,0,0.24)'; for (let i = -bh; i < bh; i += r * 0.44) ctx.fillRect(-bw, i, bw * 2, r * 0.17);
      for (let i = -bw; i < bw; i += r * 0.44) ctx.fillRect(i, -bh, r * 0.17, bh * 2);
      ctx.fillStyle = 'rgba(255,240,220,0.07)'; for (let i = -bh + r * 0.22; i < bh; i += r * 0.44) ctx.fillRect(-bw, i, bw * 2, r * 0.06);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = lw(r * 0.07); ctx.beginPath();
    ctx.moveTo(-bw * 0.65, -bh * 0.35); ctx.quadraticCurveTo(0, -bh * 0.1, bw * 0.4, -bh * 0.5);
    ctx.moveTo(-bw * 0.55, bh * 0.42); ctx.quadraticCurveTo(0, bh * 0.2, bw * 0.3, bh * 0.58);
    ctx.moveTo(-bw, 0); ctx.lineTo(bw * 0.15, 0); ctx.stroke();
    if (humanoid) for (const h of look.holes) {
      const px = h[0] * bw, py = h[1] * bh, hr = h[2] * r;
      ctx.fillStyle = darkHex(d.color, 0.05); ctx.beginPath(); ctx.ellipse(px, py, hr * 1.25, hr, 0.5, 0, T.TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = lw(r * 0.04); ctx.stroke();
    }
    for (const s2 of look.stains) { ctx.fillStyle = 'rgba(84,6,6,0.62)'; ctx.beginPath(); ctx.arc(s2[0] * bw, s2[1] * bh, s2[2] * r, 0, T.TAU); ctx.fill(); }
    ctx.fillStyle = '#4a0a0a'; ctx.beginPath(); ctx.ellipse(-r * 0.05, -r * 0.4, r * 0.27, r * 0.2, 0, 0, T.TAU); ctx.fill();
    ctx.strokeStyle = '#d8bca4'; ctx.lineWidth = lw(r * 0.065); ctx.beginPath();
    for (let i = -1; i <= 1; i++) { ctx.moveTo(-r * 0.2 + i * r * 0.12, -r * 0.5); ctx.lineTo(-r * 0.16 + i * r * 0.12, -r * 0.29); } ctx.stroke();
    ctx.fillStyle = 'rgba(255,190,180,0.22)'; ctx.beginPath(); ctx.arc(-r * 0.12, -r * 0.45, r * 0.07, 0, T.TAU); ctx.fill();
    if (SPH) { ctx.rotate(-(z.angle || 0)); ctx.drawImage(SPH, -bh - 1, -bh - 1, (bh + 1) * 2, (bh + 1) * 2); }
    ctx.restore();
    if (humanoid) { ctx.strokeStyle = darkHex(shirt, 0.4); ctx.lineWidth = lw(r * 0.11); ctx.beginPath(); ctx.arc(r * 0.6, 0, r * 0.64, Math.PI * 0.64, Math.PI * 1.36); ctx.stroke(); }

    // ---- head: hair / exposed skull, sunken glowing eyes, broken teeth ----
    const hx = r * 0.62, hr = r * 0.58;
    ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(hx, 0, hr + 1, 0, T.TAU); ctx.fill();
    roundDot(ctx, hx, 0, hr, lightHex(skin, 0.06));
    ctx.fillStyle = darkHex(skin, 0.3); ctx.beginPath(); ctx.arc(hx, r * 0.2, r * 0.5, 0.1, Math.PI - 0.1); ctx.fill();
    ctx.fillStyle = darkHex(skin, 0.2); ctx.beginPath(); ctx.ellipse(hx - hr * 0.1, -hr * 0.98, hr * 0.2, hr * 0.13, 0, 0, T.TAU); ctx.ellipse(hx - hr * 0.1, hr * 0.98, hr * 0.2, hr * 0.13, 0, 0, T.TAU); ctx.fill();
    if (humanoid && look.hair) {
      const hc = hurt ? lightHex(look.hair, 0.3) : look.hair;
      ctx.fillStyle = hc; ctx.beginPath(); ctx.arc(hx - hr * 0.12, 0, hr * 0.94, Math.PI * 0.48, Math.PI * 1.52); ctx.fill();
      ctx.strokeStyle = hc; ctx.lineWidth = lw(r * 0.08); ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = Math.PI * 0.56 + i * 0.18; ctx.moveTo(hx + Math.cos(a) * hr * 0.6, Math.sin(a) * hr * 0.6); ctx.lineTo(hx + Math.cos(a) * hr * 1.12, Math.sin(a) * hr * 1.12 + (i % 2 ? 0.5 : -0.5)); }
      ctx.stroke();
    } else if (humanoid && look.skull) {
      ctx.fillStyle = '#5a0e0e'; ctx.beginPath(); ctx.arc(hx - hr * 0.25, -hr * 0.28, hr * 0.38, 0, T.TAU); ctx.fill();
      ctx.fillStyle = '#ddd0b6'; ctx.beginPath(); ctx.arc(hx - hr * 0.25, -hr * 0.28, hr * 0.3, 0, T.TAU); ctx.fill();
      ctx.strokeStyle = '#6a5a48'; ctx.lineWidth = lw(r * 0.04); ctx.beginPath(); ctx.moveTo(hx - hr * 0.4, -hr * 0.4); ctx.lineTo(hx - hr * 0.22, -hr * 0.22); ctx.lineTo(hx - hr * 0.3, -hr * 0.05); ctx.stroke();
    }
    const eye = d.night ? '#9fe8ff' : (d.armored ? '#ff6a3a' : (d.boss ? '#ff3020' : '#f2e28a'));
    ctx.fillStyle = '#140e06'; ctx.fillRect(hx + r * 0.18, -r * 0.3, r * 0.32, r * 0.24); ctx.fillRect(hx + r * 0.18, r * 0.06, r * 0.32, r * 0.24);
    ctx.fillStyle = eye; ctx.fillRect(hx + r * 0.26, -r * 0.24, lw(r * 0.13), lw(r * 0.13)); ctx.fillRect(hx + r * 0.26, r * 0.1, lw(r * 0.13), lw(r * 0.13));
    ctx.fillStyle = '#240606'; ctx.fillRect(hx + r * 0.35, -r * 0.13, r * 0.28, r * 0.26);
    ctx.fillStyle = '#e8dcc0'; for (let i = 0; i < 3; i++) ctx.fillRect(hx + r * 0.36 + i * r * 0.085, -r * 0.13, lw(r * 0.05), lw(r * 0.07));
    ctx.fillStyle = '#7a1414'; ctx.fillRect(hx + r * 0.4, r * 0.02, r * 0.18, lw(r * 0.06));
    if (SPH) { const hr2 = hr + 1; ctx.save(); ctx.translate(hx, 0); ctx.rotate(-(z.angle || 0)); ctx.drawImage(SPH, -hr2, -hr2, hr2 * 2, hr2 * 2); ctx.restore(); }

    // ---- type extras ----
    if (d.armored) {
      ctx.fillStyle = '#6a7078'; ctx.fillRect(-r * 0.75, -r * 0.7, r * 1.4, r * 0.55);
      ctx.fillStyle = '#9aa0a8'; ctx.fillRect(-r * 0.75, -r * 0.7, r * 1.4, 1.5);
      ctx.fillStyle = '#4a4f55'; ctx.fillRect(-r * 0.4, -2, r * 0.8, 1.5);
      ctx.fillStyle = '#5a6068'; ctx.beginPath(); ctx.arc(hx, 0, r * 0.62, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
    }
    if (d.burst) { // glossy, swollen pustules
      for (const [px, py, pr] of [[-r * 0.4, -r * 0.4, r * 0.28], [r * 0.25, r * 0.35, r * 0.32], [-r * 0.15, r * 0.5, r * 0.22]]) {
        ctx.fillStyle = 'rgba(16,26,6,0.85)'; ctx.beginPath(); ctx.arc(px, py, pr + 0.8, 0, T.TAU); ctx.fill();
        const g = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, 0, px, py, pr);
        g.addColorStop(0, '#eef290'); g.addColorStop(0.5, '#9ac43a'); g.addColorStop(1, '#4a6a18');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, pr, 0, T.TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,230,0.65)'; ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.35, pr * 0.22, 0, T.TAU); ctx.fill();
      }
    }
    if (d.ranged) { ctx.fillStyle = '#3a5a1a'; ctx.fillRect(hx + r * 0.3, -r * 0.18, r * 0.4, r * 0.36); ctx.fillStyle = '#9ad83a'; ctx.fillRect(hx + r * 0.45, 0, 2, 1); }
    if (d.summon) { roundDot(ctx, hx + r * 0.32, 0, r * 0.34, '#1a0608'); ctx.fillStyle = '#7a1414'; ctx.fillRect(hx + r * 0.2, -r * 0.4, 1, r * 0.8); }
    if (d.big) { // hulking, veined shoulders
      for (const sd of [-1, 1]) {
        const cx = -r * 0.35, cy = sd * r * 0.72, rr = r * 0.52;
        ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(cx, cy, rr + 1, 0, T.TAU); ctx.fill();
        roundDot(ctx, cx, cy, rr, darkHex(skin, 0.12));
        ctx.strokeStyle = 'rgba(60,10,24,0.5)'; ctx.lineWidth = Math.max(0.5, r * 0.05);
        ctx.beginPath(); ctx.moveTo(cx - rr * 0.55, cy - rr * 0.2); ctx.quadraticCurveTo(cx, cy + rr * 0.35 * sd, cx + rr * 0.5, cy - rr * 0.05); ctx.stroke();
        if (SPH) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-(z.angle || 0)); ctx.drawImage(SPH, -rr - 1, -rr - 1, (rr + 1) * 2, (rr + 1) * 2); ctx.restore(); }
      }
    }
    if (d.boss) {
      ctx.fillStyle = '#d8d0c0'; ctx.fillRect(-r * 0.1, -r, 2, r * 0.4); ctx.fillRect(r * 0.3, -r * 0.9, 2, r * 0.3);
      ctx.fillStyle = '#7a1414'; ctx.fillRect(-r * 0.5, -r * 0.1, r, 1.5);
    }
    if (d.shadow) {
      ctx.fillStyle = '#2a2a3a'; ctx.fillRect(hx - r * 0.2, -r * 0.95, 2, r * 0.45); ctx.fillRect(hx + r * 0.35, -r * 0.9, 2, r * 0.4); // wispy horns
      ctx.fillStyle = '#fff'; ctx.fillRect(hx + r * 0.25, -r * 0.22, 2, 2); ctx.fillRect(hx + r * 0.25, r * 0.08, 2, 2);          // glowing eyes
      ctx.fillStyle = 'rgba(160,180,255,0.35)'; ctx.fillRect(hx + r * 0.15, -r * 0.3, r * 0.4, r * 0.6);
    }
    if (d.overlord || d.light || d.dark || d.purple) {
      const plate = d.light ? '#d8d2c2' : (d.dark ? '#241634' : (d.purple ? '#6a4a7a' : '#4a2f5e'));
      const crys = d.light ? '#fff' : '#b06ad8';
      ctx.fillStyle = plate; ctx.fillRect(-r * 0.7, -r * 0.72, r * 1.4, r * 0.6);
      ctx.fillStyle = crys; ctx.fillRect(-r * 0.42, -r * 0.46, r * 0.8, 2);
      roundDot(ctx, -r * 0.45, -r * 0.82, r * 0.46, shade(plate, -0.2));
      roundDot(ctx, -r * 0.45, r * 0.82, r * 0.46, shade(plate, -0.2));
      ctx.fillStyle = shade(plate, -0.35); ctx.fillRect(hx - r * 0.1, -r * 0.98, 2, r * 0.42); ctx.fillRect(hx + r * 0.32, -r * 0.92, 2, r * 0.36); // horned crown
      if (d.overlord || d.slash || d.shockwave) { // great sword
        ctx.fillStyle = d.light ? '#fff7d8' : '#cfd6e0'; ctx.fillRect(r * 0.55, -r * 1.45, 2, r * 1.8);
        ctx.fillStyle = crys; ctx.fillRect(r * 0.5, -r * 1.45, 3, 2);
      }
    }
    if (d.golden) { // blocky golden plating + glowing square face (+ great sword for the giant)
      ctx.fillStyle = '#f2c44a'; ctx.fillRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-r * 0.62, -r * 0.62, r * 1.24, 2);
      ctx.fillStyle = '#caa030'; ctx.fillRect(-r * 0.72, r * 0.25, r * 1.44, r * 0.45);
      ctx.fillStyle = '#9a7a20'; ctx.fillRect(-r * 0.1, -r * 0.72, 2, r * 1.44);
      ctx.fillStyle = '#ff5a2a'; ctx.fillRect(hx - r * 0.1, -r * 0.28, r * 0.55, r * 0.55);
      ctx.fillStyle = '#ffb060'; ctx.fillRect(hx + r * 0.05, -r * 0.12, r * 0.28, r * 0.28);
      if (d.slash) { ctx.fillStyle = '#ffe08a'; ctx.fillRect(r * 0.55, -r * 1.5, 2, r * 1.9); ctx.fillStyle = '#caa030'; ctx.fillRect(r * 0.5, -r * 1.5, 3, 3); ctx.fillStyle = '#fff7d8'; ctx.fillRect(r * 0.55, -r * 1.5, 1, r * 1.9); }
    }
    if (d.spider) { // CRAWLING HORROR — radiating jointed legs + cluster of red eyes
      ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.lineCap = 'round';
      const legs = [-2.4, -1.6, -0.8, 0.8, 1.6, 2.4];
      for (const a0 of legs) {
        const a = a0 + Math.sin(phase * 2 + a0) * 0.2;
        const bx = Math.cos(a) * r * 0.5, by = Math.sin(a) * r * 0.5;
        const mx = Math.cos(a) * (r + 3), my = Math.sin(a) * (r + 3) - 2;
        const tx = Math.cos(a) * (r + 9), ty = Math.sin(a) * (r + 9);
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(mx, my); ctx.lineTo(tx, ty); ctx.stroke();
      }
      ctx.fillStyle = '#ff3a3a';
      ctx.fillRect(hx + r * 0.2, -r * 0.34, 1.3, 1.3); ctx.fillRect(hx + r * 0.46, -r * 0.28, 1.3, 1.3);
      ctx.fillRect(hx + r * 0.2, r * 0.2, 1.3, 1.3); ctx.fillRect(hx + r * 0.46, r * 0.14, 1.3, 1.3);
      ctx.fillRect(hx + r * 0.62, -r * 0.05, 1.3, 1.3);
    }
    if (d.flesh) { // FLESH MOUND — pulsating lumps of raw meat + scattered eyes
      for (const [lx, ly, lr2] of [[-r * 0.5, -r * 0.35, r * 0.5], [-r * 0.4, r * 0.45, r * 0.55], [r * 0.12, -r * 0.55, r * 0.4]]) { ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(lx, ly, lr2 + 0.9, 0, T.TAU); ctx.fill(); }
      roundDot(ctx, -r * 0.5, -r * 0.35, r * 0.5, '#8a3430');
      roundDot(ctx, -r * 0.4, r * 0.45, r * 0.55, '#6a2020');
      roundDot(ctx, r * 0.12, -r * 0.55, r * 0.4, '#9a4038'); ctx.strokeStyle = 'rgba(60,10,40,0.6)'; ctx.lineWidth = Math.max(0.5, r * 0.05); ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.2); ctx.quadraticCurveTo(-r * 0.3, r * 0.1, -r * 0.6, r * 0.7); ctx.moveTo(-r * 0.3, -r * 0.7); ctx.quadraticCurveTo(0, -r * 0.3, r * 0.3, -r * 0.6); ctx.stroke(); ctx.fillStyle = 'rgba(255,200,190,0.18)'; ctx.beginPath(); ctx.arc(-r * 0.6, -r * 0.45, r * 0.15, 0, T.TAU); ctx.fill();
      ctx.fillStyle = '#5a1a1a'; ctx.fillRect(-r * 0.2, 0, r * 0.5, 2); ctx.fillRect(-r * 0.4, -r * 0.15, 2, r * 0.5);
      ctx.fillStyle = '#f2e28a';
      ctx.fillRect(-r * 0.3, -r * 0.3, 1.4, 1.4); ctx.fillRect(r * 0.05, r * 0.25, 1.4, 1.4); ctx.fillRect(-r * 0.55, r * 0.1, 1.4, 1.4);
      ctx.fillStyle = '#7a1414'; ctx.fillRect(-r * 0.62, -r * 0.1, 2, r * 0.55);
    }
    if (d.abom) { // ABOMINATION — a hulking asymmetric mass, many eyes, gaping maw
      roundDot(ctx, -r * 0.55, -r * 0.5, r * 0.6, shade(base, 0.1));
      roundDot(ctx, -r * 0.5, r * 0.6, r * 0.62, shade(base, -0.15));
      roundDot(ctx, r * 0.2, -r * 0.6, r * 0.3, '#c8d84a'); // pustule
      ctx.fillStyle = '#f2e28a';
      ctx.fillRect(hx + r * 0.1, -r * 0.4, 1.6, 1.6); ctx.fillRect(hx + r * 0.4, -r * 0.08, 1.6, 1.6); ctx.fillRect(hx + r * 0.1, r * 0.28, 1.6, 1.6);
      ctx.fillStyle = '#2a0808'; ctx.fillRect(hx + r * 0.2, -r * 0.12, r * 0.5, r * 0.28);
      ctx.fillStyle = '#ff7a3a'; ctx.fillRect(hx + r * 0.3, -r * 0.05, r * 0.28, 1);
    }
    if (d.void) { // THE VOID HERALD — near-black plating cracked with purple void-light
      ctx.fillStyle = '#14091f'; ctx.fillRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
      roundDot(ctx, -r * 0.4, -r * 0.4, r * 0.5, '#2a1440'); roundDot(ctx, -r * 0.4, r * 0.4, r * 0.5, '#2a1440');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(150,60,220,0.55)'; ctx.fillRect(-r * 0.5, -r * 0.08, r, 2); ctx.fillRect(-r * 0.08, -r * 0.5, 2, r);
      ctx.fillStyle = 'rgba(120,40,200,0.28)'; ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, T.TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#e0b0ff'; ctx.fillRect(hx + r * 0.2, -r * 0.3, 2.2, 2.2); ctx.fillRect(hx + r * 0.2, r * 0.1, 2.2, 2.2);
      ctx.fillStyle = '#0d0716'; ctx.fillRect(hx - r * 0.1, -r * 1.0, 2, r * 0.45); ctx.fillRect(hx + r * 0.3, -r * 0.95, 2, r * 0.4); ctx.fillRect(hx + r * 0.6, -r * 0.9, 2, r * 0.35);
      ctx.fillStyle = '#b06ad8'; ctx.fillRect(r * 0.55, -r * 1.5, 2, r * 1.95); ctx.fillStyle = '#e0b0ff'; ctx.fillRect(r * 0.5, -r * 1.5, 4, 3);
    }
    if (d.shielded) { // big riot shield held in front (facing +x = toward player)
      ctx.fillStyle = '#23272c'; ctx.fillRect(r * 0.75, -r * 1.15, 3.5, r * 2.3);
      ctx.fillStyle = 'rgba(150,170,190,0.5)'; ctx.fillRect(r * 0.78, -r * 1.05, 2.4, r * 2.1);
      ctx.fillStyle = '#cfd6e0'; ctx.fillRect(r * 0.75, -r * 1.15, 2, 1);
      ctx.fillStyle = '#101316'; ctx.fillRect(r * 0.75, -2, 3.5, 4);       // viewport slit
      ctx.fillStyle = '#f2c14e'; ctx.fillRect(r * 0.82, -r * 0.4, 1, r * 0.8); // hazard stripe
    }
    if (z.parrying > 0) { // parry shimmer
      ctx.strokeStyle = 'rgba(255,230,150,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, T.TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,230,150,0.15)'; ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, T.TAU); ctx.fill();
    }
    if (z.hurtFlash > 0 && !z._corpse) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, z.hurtFlash * 6) * 0.22; ctx.fillStyle = '#fff4e8'; ctx.beginPath(); ctx.arc(0, 0, r, 0, T.TAU); ctx.fill(); }
    ctx.restore();
  };

  function drawDog(ctx, z, base, sway, OL) {
    const r = z.def.r, dk = shade(base, -0.3);
    ctx.fillStyle = OL; roundRect(ctx, -r * 1.4, -r * 0.8, r * 2.7, r * 1.6, r * 0.5);
    ctx.fillStyle = base; roundRect(ctx, -r * 1.3, -r * 0.7, r * 2.5, r * 1.4, r * 0.45);
    ctx.fillStyle = shade(base, 0.12); roundRect(ctx, -r * 1.1, -r * 0.6, r * 2.0, r * 0.4, r * 0.3);
    ctx.fillStyle = dk; roundRect(ctx, -r * 1.2, r * 0.1, r * 2.2, r * 0.5, r * 0.3);
    // exposed spine + wound
    ctx.fillStyle = '#caa'; for (let i = 0; i < 4; i++) ctx.fillRect(-r * 0.6 + i * r * 0.4, -r * 0.55, 1, r * 0.3);
    ctx.fillStyle = '#9a4a4a'; ctx.fillRect(-r * 0.2, -r * 0.2, r * 0.4, r * 0.3);
    // legs
    ctx.fillStyle = dk;
    ctx.fillRect(-r * 0.95, -r * 0.85 + sway, 2, 4); ctx.fillRect(r * 0.55, -r * 0.85 - sway, 2, 4);
    ctx.fillRect(-r * 0.95, r * 0.6 - sway, 2, 4); ctx.fillRect(r * 0.55, r * 0.6 + sway, 2, 4);
    // head + snout + glowing eyes + ears + teeth
    roundDot(ctx, r * 1.15, 0, r * 0.6, OL);
    roundDot(ctx, r * 1.1, 0, r * 0.55, shade(base, 0.05));
    ctx.fillStyle = '#2a1a14'; ctx.fillRect(r * 1.5, -r * 0.25, r * 0.5, r * 0.5);
    ctx.fillStyle = '#ff5a3a'; ctx.fillRect(r * 1.3, -r * 0.3, 1.4, 1.4); ctx.fillRect(r * 1.3, r * 0.16, 1.4, 1.4);
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(r * 1.0, -r * 0.6, 2, 3); ctx.fillRect(r * 1.0, r * 0.4, 2, 3);
    ctx.fillStyle = '#e8e0d0'; ctx.fillRect(r * 1.7, -r * 0.1, r * 0.3, 1);
  }

  // ---------------- PETS / COMPANIONS (top-down, facing +x) ----------------
  S.drawPet = function (ctx, pet) {
    const d = pet.def, OL = '#0c0e0a';
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (d.kind === 'ranged') { drawDrone(ctx, pet, OL); ctx.restore(); return; }
    const sway = Math.sin(pet.animPhase || 0) * 1.5;
    const base = d.color, dk = shade(base, -0.3), lt = shade(base, 0.14);
    const r = d.big ? 12 : (d.leap ? 9 : 8);
    // body
    ctx.fillStyle = OL; roundRect(ctx, -r * 1.5, -r * 0.85, r * 3.0, r * 1.7, r * 0.55);
    ctx.fillStyle = base; roundRect(ctx, -r * 1.4, -r * 0.75, r * 2.8, r * 1.5, r * 0.5);
    ctx.fillStyle = lt; roundRect(ctx, -r * 1.2, -r * 0.65, r * 2.2, r * 0.45, r * 0.3);
    ctx.fillStyle = dk; roundRect(ctx, -r * 1.3, r * 0.1, r * 2.5, r * 0.55, r * 0.3);
    { // fur texture + world-lit volume
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.4, r * 0.76, 0, 0, T.TAU); ctx.clip();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = Math.max(0.4, r * 0.06); ctx.beginPath();
      for (let i = 0; i < 14; i++) { const fx = -r * 1.2 + (i % 7) * r * 0.38, fy = (i < 7 ? -0.35 : 0.3) * r; ctx.moveTo(fx, fy); ctx.lineTo(fx - r * 0.22, fy + r * 0.12); }
      ctx.stroke();
      const SPH = T.FX && T.FX.sphere(); if (SPH) { ctx.rotate(-(pet.angle || 0)); ctx.drawImage(SPH, -r * 1.5, -r * 1.5, r * 3, r * 3); }
      ctx.restore();
    }
    // curled tail at the back (shiba-like)
    ctx.fillStyle = OL; ctx.beginPath(); ctx.arc(-r * 1.5, -r * 0.55, r * 0.58, 0, T.TAU); ctx.fill();
    ctx.fillStyle = lt; ctx.beginPath(); ctx.arc(-r * 1.5, -r * 0.55, r * 0.5, 0, T.TAU); ctx.fill();
    ctx.fillStyle = base; ctx.beginPath(); ctx.arc(-r * 1.42, -r * 0.48, r * 0.32, 0, T.TAU); ctx.fill();
    if (d.leap) { ctx.fillStyle = '#2a1a10'; for (let i = -1; i < 3; i++) ctx.fillRect(-r * 0.6 + i * r * 0.55, -r * 0.7, 1.5, r * 1.4); }
    if (d.big) { ctx.fillStyle = '#3a3f48'; ctx.fillRect(r * 0.2, -r * 0.8, r * 0.5, r * 1.6); ctx.fillStyle = '#caa84a'; ctx.fillRect(r * 0.35, -r * 0.2, 2, 2); }
    else { ctx.fillStyle = '#b51d1d'; ctx.fillRect(r * 0.5, -r * 0.7, 2, r * 1.4); } // collar
    // legs
    ctx.fillStyle = dk;
    ctx.fillRect(-r * 1.0, -r * 0.9 + sway, 2.4, 4); ctx.fillRect(r * 0.6, -r * 0.9 - sway, 2.4, 4);
    ctx.fillRect(-r * 1.0, r * 0.6 - sway, 2.4, 4); ctx.fillRect(r * 0.6, r * 0.6 + sway, 2.4, 4);
    // head
    const hx = r * 1.3;
    roundDot(ctx, hx, 0, r * 0.66, OL); roundDot(ctx, hx, 0, r * 0.6, shade(base, 0.05));
    if (d.big) { roundDot(ctx, hx - r * 0.2, -r * 0.6, 2.4, base); roundDot(ctx, hx - r * 0.2, r * 0.6, 2.4, base); }
    else { ctx.fillStyle = dk; ctx.fillRect(hx - r * 0.3, -r * 0.75, 2.5, 3); ctx.fillRect(hx - r * 0.3, r * 0.5, 2.5, 3); }
    ctx.fillStyle = '#2a1a14'; ctx.fillRect(hx + r * 0.45, -r * 0.25, r * 0.45, r * 0.5);  // snout
    ctx.fillStyle = '#141414'; ctx.fillRect(hx + r * 0.82, -1, 2, 2);                       // nose
    ctx.fillStyle = '#caa84a'; ctx.fillRect(hx + r * 0.12, -r * 0.3, 1.8, 1.8); ctx.fillRect(hx + r * 0.12, r * 0.14, 1.8, 1.8); // amber eyes
    ctx.fillStyle = '#e8e0d0'; ctx.fillRect(hx + r * 0.7, 0, r * 0.3, 1);  // teeth
    ctx.restore();
  };
  function drawDrone(ctx, pet, OL) {
    ctx.fillStyle = 'rgba(150,200,255,0.12)'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, T.TAU); ctx.fill(); // hover glow
    ctx.strokeStyle = 'rgba(180,200,220,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(8, 6); ctx.moveTo(-8, 6); ctx.lineTo(8, -6); ctx.stroke();
    ctx.fillStyle = '#888'; ctx.fillRect(-9, -7, 3, 2); ctx.fillRect(6, -7, 3, 2); ctx.fillRect(-9, 5, 3, 2); ctx.fillRect(6, 5, 3, 2);
    ctx.fillStyle = OL; roundRect(ctx, -6, -4, 12, 8, 2);
    ctx.fillStyle = pet.def.color; roundRect(ctx, -5, -3, 10, 6, 2);
    ctx.fillStyle = shade(pet.def.color, 0.2); ctx.fillRect(-5, -3, 10, 1);
    ctx.fillStyle = '#ff3020'; ctx.fillRect(3, -1, 2, 2);            // sensor eye
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(5, -1, 6, 2);           // gun barrel
  }
  function drawPetIcon(x, id, size) {
    const p = T.PETS[id], sc = size / 40, col = p.color;
    if (p.kind === 'ranged') {
      x.strokeStyle = 'rgba(180,200,220,0.6)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(-12 * sc, -9 * sc); x.lineTo(12 * sc, 9 * sc); x.moveTo(-12 * sc, 9 * sc); x.lineTo(12 * sc, -9 * sc); x.stroke();
      x.fillStyle = col; roundRect(x, -8 * sc, -5 * sc, 16 * sc, 10 * sc, 2);
      x.fillStyle = '#ff3020'; x.fillRect(3 * sc, -1 * sc, 3 * sc, 3 * sc);
      x.fillStyle = '#1a1a1a'; x.fillRect(7 * sc, -1 * sc, 5 * sc, 2 * sc);
    } else {
      x.fillStyle = col; roundDot(x, 0, 2 * sc, 10 * sc, col);
      x.fillStyle = shade(col, -0.3); x.fillRect(-9 * sc, -8 * sc, 4 * sc, 5 * sc); x.fillRect(5 * sc, -8 * sc, 4 * sc, 5 * sc);
      if (p.leap) { x.fillStyle = '#2a1a10'; x.fillRect(-4 * sc, -6 * sc, 1.5, 12 * sc); x.fillRect(2 * sc, -6 * sc, 1.5, 12 * sc); }
      x.fillStyle = '#caa84a'; x.fillRect(-5 * sc, 0, 2.5, 2.5); x.fillRect(3 * sc, 0, 2.5, 2.5);
      x.fillStyle = '#2a1a14'; x.fillRect(-2 * sc, 6 * sc, 4 * sc, 4 * sc);
    }
  }

  // ---------------- HUMAN COMPANIONS (top-down standing) ----------------
  S.drawCompanion = function (ctx, c) {
    const d = c.def, OL = '#0c0e0a', TAU = T.TAU, sh2 = (a, b) => T.FX.sh(a, b), kind = d.kind;
    const walk = c.moving ? Math.sin(c.walk || 0) : 0, flip = Math.cos(c.angle || 0) < 0;
    const P = ({
      medic: { body: '#e9eef4', trim: '#2faa4a', hair: '#6a3a26', skin: '#f3cea3', boots: '#d8dde4' },
      engineer: { body: '#e07a1a', trim: '#e8e8d8', hair: '#3a2a1a', skin: '#c79c74', boots: '#3a2a1a', hat: '#f2c14e' },
      soldier: { body: '#4a5638', trim: '#2a3020', hair: '#2a2420', skin: '#d8a878', boots: '#1e1e1a', hat: '#4e5a3c' },
    })[kind] || { body: d.color || '#666', trim: '#333', hair: '#333', skin: '#d8a878', boots: '#222' };
    const ell = (x, y, rx, ry, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); };
    const vg = (y0, y1, col) => { const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, sh2(col, 0.3)); gr.addColorStop(0.5, col); gr.addColorStop(1, sh2(col, -0.42)); return gr; };
    const SPH = T.FX && T.FX.sphere();
    const shadeAt = (cx, cy, r) => { if (!SPH) return; ctx.save(); ctx.translate(cx, cy); if (flip) ctx.scale(1, -1); ctx.rotate(-(c.angle || 0)); ctx.drawImage(SPH, -r, -r, r * 2, r * 2); ctx.restore(); };
    { const rc = ({ medic: '47,174,78', engineer: '255,140,40', soldier: '170,190,110' })[kind] || '200,200,200'; ctx.save(); ctx.translate(c.x, c.y); ctx.strokeStyle = 'rgba(' + rc + ',0.55)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(0, 1.5, 8.2, 6.4, 0, 0, T.TAU); ctx.stroke(); ctx.fillStyle = 'rgba(' + rc + ',0.10)'; ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle || 0); if (flip) ctx.scale(1, -1);
    ctx.imageSmoothingEnabled = true; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const sd of [-1, 1]) { const fx = -0.3 + walk * sd * 2.8, fy = sd * 2.6; ell(fx, fy, 2.2, 1.35, OL); ell(fx, fy, 1.85, 1.05, P.boots); }
    if (kind === 'medic') { ctx.fillStyle = OL; T.FX.rr(ctx, -8.6, -3.4, 4, 6.8, 1.4); ctx.fillStyle = vg(-3, 3, '#c8d4de'); T.FX.rr(ctx, -8.1, -2.9, 3, 5.8, 1.1); ctx.fillStyle = '#c0281e'; ctx.fillRect(-7.0, -1.6, 0.8, 3.2); ctx.fillRect(-8.0, -0.4, 2.8, 0.8); }
    if (kind === 'soldier') { ctx.fillStyle = OL; T.FX.rr(ctx, -9, -4.2, 4.6, 8.4, 1.6); ctx.fillStyle = vg(-4, 4, '#3e4a30'); T.FX.rr(ctx, -8.5, -3.7, 3.6, 7.4, 1.2); }
    ell(0, 0, 5.6, 7.0, OL);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 5.0, 6.4, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = vg(-6.4, 6.4, P.body); ctx.fillRect(-5, -7, 10, 14);
    if (kind === 'medic') { ctx.fillStyle = P.trim; ctx.fillRect(-2.6, -0.6, 3.2, 1.2); ctx.fillRect(-1.6, -1.6, 1.2, 3.2); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(1.5, -6.4, 0.5, 12.8); }
    else if (kind === 'engineer') { ctx.fillStyle = '#cfd6e0'; ctx.fillRect(-1.6, -6.4, 0.9, 12.8); ctx.fillRect(1.2, -6.4, 0.9, 12.8); ctx.fillStyle = '#3a2a1a'; ctx.fillRect(2.6, -6.4, 1.1, 12.8); ctx.fillStyle = '#9aa0a8'; ctx.fillRect(2.8, -3.0, 0.7, 1.0); ctx.fillRect(2.8, 2.0, 0.7, 1.0); }
    else if (kind === 'soldier') { ctx.fillStyle = 'rgba(30,36,20,0.55)'; for (const [bx, by, br] of [[-2, -3, 1.6], [1, 2, 1.8], [-3, 3, 1.2], [2, -4, 1.1], [0, -0.5, 1.0]]) { ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill(); } ctx.fillStyle = '#2e3624'; ctx.fillRect(-0.8, -6.4, 3.6, 12.8); ctx.fillStyle = '#3e4a2e'; for (const py of [-4.4, -1.4, 1.6]) T.FX.rr(ctx, 0.2, py, 2.0, 2.2, 0.4); ctx.fillStyle = '#caa030'; for (let i = -5; i < 5; i += 1.2) ctx.fillRect(-2.4, i, 0.8, 0.5); }
    if (SPH) { if (flip) ctx.scale(1, -1); ctx.rotate(-(c.angle || 0)); ctx.drawImage(SPH, -7.2, -7.2, 14.4, 14.4); }
    ctx.restore();
    // arms + held kit
    const hands = kind === 'soldier' ? [[6.6, 2.4], [10.4, 0.6]] : [[5.6, 3.6], [5.6, -3.6]];
    const arm = (sx, sy, hx2, hy2, o) => { const mx = (sx + hx2) / 2, my = (sy + hy2) / 2 + o; ctx.strokeStyle = OL; ctx.lineWidth = 3.0; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx2, hy2); ctx.stroke(); ctx.strokeStyle = sh2(P.body, -0.1); ctx.lineWidth = 2.2; ctx.stroke(); };
    arm(0.8, 4.8, hands[0][0], hands[0][1], 1.2); arm(0.8, -4.8, hands[1][0], hands[1][1], -1.2);
    if (kind === 'soldier' && S.drawGunAt) S.drawGunAt(ctx, 'rifle_ak', 3.6, 1.3, 0.85, false);
    else if (kind === 'medic') { ctx.fillStyle = OL; T.FX.rr(ctx, 5.2, -5.6, 4.0, 3.4, 0.6); ctx.fillStyle = vg(-5.4, -2.4, '#f2f4f6'); T.FX.rr(ctx, 5.5, -5.3, 3.4, 2.8, 0.5); ctx.fillStyle = '#c0281e'; ctx.fillRect(6.85, -4.9, 0.7, 2.0); ctx.fillRect(6.2, -4.25, 2.0, 0.7); }
    else if (kind === 'engineer') { ctx.strokeStyle = '#141414'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(5.4, -3.6); ctx.lineTo(10, -4.2); ctx.stroke(); ctx.strokeStyle = '#9aa2ac'; ctx.lineWidth = 0.8; ctx.stroke(); ctx.fillStyle = '#9aa2ac'; ctx.beginPath(); ctx.arc(10.3, -4.25, 1.1, 0, TAU); ctx.fill(); ctx.fillStyle = OL; ctx.fillRect(10.4, -4.6, 1.2, 0.7); }
    for (const h of hands) { ell(h[0], h[1], 1.3, 1.3, OL); ell(h[0], h[1], 0.95, 0.95, kind === 'medic' ? '#cfe6ff' : '#2a2a2a'); }
    // head
    const hx = 1.4;
    ell(hx, 0, 4.1, 3.9, OL); ctx.fillStyle = vg(-3.6, 3.6, P.skin); ctx.beginPath(); ctx.ellipse(hx, 0, 3.6, 3.4, 0, 0, TAU); ctx.fill();
    if (kind === 'medic') {
      // long chestnut ponytail that swings as she runs, side-swept bangs, nurse cap with green cross
      const sw = walk * 1.4;
      ctx.fillStyle = OL; ctx.beginPath(); ctx.moveTo(hx - 2.6, -1.9); ctx.quadraticCurveTo(hx - 7.2, -1.6 + sw, hx - 9.6, 0.6 + sw * 1.4); ctx.quadraticCurveTo(hx - 7.0, 1.9 + sw, hx - 2.6, 1.9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = vg(-2, 2, '#7e4529'); ctx.beginPath(); ctx.moveTo(hx - 2.8, -1.4); ctx.quadraticCurveTo(hx - 6.8, -1.2 + sw, hx - 8.9, 0.6 + sw * 1.4); ctx.quadraticCurveTo(hx - 6.6, 1.4 + sw, hx - 2.8, 1.4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,180,0.35)'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(hx - 3.2, -0.5); ctx.quadraticCurveTo(hx - 6.4, -0.4 + sw, hx - 8.2, 0.6 + sw * 1.4); ctx.stroke();
      ctx.fillStyle = '#e8eef4'; ctx.beginPath(); ctx.ellipse(hx - 2.6, 0, 0.7, 1.2, 0, 0, TAU); ctx.fill(); // scrunchie
      ctx.fillStyle = vg(-4, 4, '#7e4529'); ctx.beginPath(); ctx.ellipse(hx - 0.4, 0, 3.75, 3.85, 0, Math.PI * 0.3, Math.PI * 1.7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6a3820'; ctx.beginPath(); ctx.moveTo(hx + 1.4, -3.2); ctx.quadraticCurveTo(hx + 3.2, -2.2, hx + 2.6, -0.6); ctx.quadraticCurveTo(hx + 1.6, -1.6, hx + 0.6, -1.9); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,180,0.4)'; ctx.lineWidth = 0.35; ctx.beginPath(); ctx.ellipse(hx - 0.6, 0, 2.6, 2.7, 0, Math.PI * 0.75, Math.PI * 1.25); ctx.stroke();
      ctx.fillStyle = OL; T.FX.rr(ctx, hx - 2.1, -1.9, 3.2, 3.8, 0.7); ctx.fillStyle = vg(-1.6, 1.6, '#ffffff'); T.FX.rr(ctx, hx - 1.85, -1.65, 2.7, 3.3, 0.55);
      ctx.fillStyle = P.trim; ctx.fillRect(hx - 0.8, -0.95, 0.65, 1.9); ctx.fillRect(hx - 1.42, -0.32, 1.9, 0.65);
    } else if (kind === 'soldier') {
      // high-cut combat helmet: camo cover, NVG mount, rails, headset cups
      ell(hx - 0.2, 0, 4.45, 4.35, OL);
      ctx.fillStyle = vg(-4, 4, P.hat); ctx.beginPath(); ctx.ellipse(hx - 0.2, 0, 4.0, 3.9, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(hx - 0.2, 0, 4.0, 3.9, 0, 0, TAU); ctx.clip();
      ctx.fillStyle = 'rgba(36,42,22,0.55)'; for (const [bx, by, br] of [[-1.8, -1.6, 1.3], [0.8, 1.6, 1.5], [-2.6, 1.8, 1.0], [1.6, -2.4, 0.9], [-0.4, 0.2, 0.8]]) { ctx.beginPath(); ctx.arc(hx + bx, by, br, 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'rgba(160,150,105,0.35)'; for (const [bx, by, br] of [[-0.6, -2.6, 0.8], [-2.8, -0.2, 0.7], [1.0, 0.0, 0.6]]) { ctx.beginPath(); ctx.arc(hx + bx, by, br, 0, TAU); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = '#20241a'; T.FX.rr(ctx, hx - 1.6, -4.5, 3.0, 1.1, 0.4); T.FX.rr(ctx, hx - 1.6, 3.4, 3.0, 1.1, 0.4); // rails
      ctx.fillStyle = OL; T.FX.rr(ctx, hx + 2.6, -1.0, 1.9, 2.0, 0.4); ctx.fillStyle = '#3a4030'; T.FX.rr(ctx, hx + 2.8, -0.75, 1.4, 1.5, 0.3); // NVG mount
      for (const sd of [-1, 1]) { ell(hx + 0.4, sd * 4.3, 1.5, 1.1, OL); ell(hx + 0.4, sd * 4.3, 1.15, 0.8, '#3a4234'); }
    } else {
      // hard hat with brim, ridge, goggles strap and a working headlamp
      ell(hx - 0.1, 0, 4.9, 4.7, OL);
      ctx.fillStyle = vg(-4.6, 4.6, sh2(P.hat, -0.1)); ctx.beginPath(); ctx.ellipse(hx - 0.1, 0, 4.5, 4.3, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = vg(-3.6, 3.6, P.hat); ctx.beginPath(); ctx.ellipse(hx - 0.4, 0, 3.6, 3.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = sh2(P.hat, 0.4); ctx.fillRect(hx - 3.6, -0.45, 6.4, 0.9);
      ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.ellipse(hx - 0.4, 0, 3.0, 3.3, 0, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
      ctx.fillStyle = '#4a4a50'; ctx.beginPath(); ctx.arc(hx + 2.4, -1.5, 0.75, 0, TAU); ctx.arc(hx + 2.4, 1.5, 0.75, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffb040'; ctx.beginPath(); ctx.arc(hx + 2.45, -1.5, 0.48, 0, TAU); ctx.arc(hx + 2.45, 1.5, 0.48, 0, TAU); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; T.FX.drawLight(ctx, hx + 3.6, 0, 2.4, 'rgb(255,250,210)', 0.9); ctx.restore();
    }
    ctx.fillStyle = '#1e2a3a'; ctx.beginPath(); ctx.ellipse(hx + 2.8, -1.0, 0.35, 0.42, 0, 0, TAU); ctx.ellipse(hx + 2.8, 1.0, 0.35, 0.42, 0, 0, TAU); ctx.fill();
    shadeAt(hx, 0, 4.3);
    ctx.restore();
  };
  function drawCompanionIcon(x, id, size) {
    const c = T.COMPANIONS[id], sc = size / 40, col = c.color;
    x.fillStyle = col; roundRect(x, -10 * sc, 4 * sc, 20 * sc, 12 * sc, 3);
    x.fillStyle = shade(col, 0.18); x.fillRect(-10 * sc, 4 * sc, 20 * sc, 2);
    x.fillStyle = '#c79c74'; x.beginPath(); x.arc(0, -4 * sc, 8 * sc, 0, T.TAU); x.fill();
    if (c.kind === 'medic') { x.fillStyle = '#d8b24a'; x.fillRect(-8 * sc, -10 * sc, 16 * sc, 4 * sc); x.fillStyle = '#fff'; x.fillRect(-6 * sc, -12 * sc, 12 * sc, 3 * sc); x.fillStyle = '#c33'; x.fillRect(-1 * sc, -12 * sc, 2 * sc, 3 * sc); x.fillRect(-3 * sc, -11 * sc, 6 * sc, 1 * sc); x.fillStyle = '#c33'; x.fillRect(-1 * sc, 7 * sc, 2 * sc, 5 * sc); x.fillRect(-3 * sc, 9 * sc, 6 * sc, 2 * sc); }
    else if (c.kind === 'engineer') { x.fillStyle = '#f2c14e'; x.fillRect(-9 * sc, -11 * sc, 18 * sc, 4 * sc); x.fillRect(-7 * sc, -13 * sc, 14 * sc, 2 * sc); }
    else { x.fillStyle = '#3a4a2a'; x.fillRect(-9 * sc, -12 * sc, 18 * sc, 5 * sc); }
    x.fillStyle = '#1a1a1a'; x.fillRect(-4 * sc, -4 * sc, 2 * sc, 2 * sc); x.fillRect(2 * sc, -4 * sc, 2 * sc, 2 * sc);
  }

  // detailed front-facing NURSE portrait (matches the reference art) — drawn around origin
  S.drawMedicPortrait = function (ctx) {
    const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const HAIR = '#6a3a26', HAIRD = '#4a2818', HAIRH = '#86502f',
      SKIN = '#f3cea3', SKND = '#dba87c', BLUSH = '#ec9a9a',
      UNI = '#eef3f8', UNID = '#cdd9e6', CAP = '#ffffff', CAPD = '#dde6ef', GREEN = '#2faa4a',
      IRIS = '#3f7fc8', LIP = '#d8696e', OL = '#2a1c14';
    ctx.imageSmoothingEnabled = false;
    // uniform / shoulders
    P(-16, 10, 32, 15, UNI); P(-16, 10, 32, 2, '#fff'); P(-16, 19, 32, 6, UNID);
    P(-5, 9, 10, 5, UNID); P(-3, 9, 6, 4, UNI); P(-1, 9, 2, 7, UNID); // collar V
    P(-1, 13, 2, 2, '#9fb0c2'); P(-1, 17, 2, 2, '#9fb0c2');           // buttons
    P(-4, 4, 8, 7, SKIN); P(-4, 9, 8, 2, SKND);                       // neck
    // hair back mass + side curls
    P(-13, -16, 26, 28, HAIRD); P(-13, -14, 26, 9, HAIR);
    P(-14, -2, 4, 13, HAIR); P(10, -2, 4, 13, HAIR);
    P(-15, 3, 3, 6, HAIRD); P(12, 3, 3, 6, HAIRD);
    // face
    P(-9, -12, 18, 20, SKIN); P(-9, 6, 18, 2, SKND); P(-9, -12, 18, 2, SKND);
    // hair front (bangs/waves)
    P(-10, -15, 20, 6, HAIR); P(-10, -15, 20, 2, HAIRH);
    P(-10, -9, 3, 8, HAIR); P(7, -9, 3, 8, HAIR);
    P(-9, -10, 4, 3, HAIRD); P(5, -10, 4, 3, HAIRD); P(-3, -13, 6, 3, HAIR);
    // brows + eyes
    P(-7, -5, 5, 1, HAIRD); P(2, -5, 5, 1, HAIRD);
    P(-7, -3, 5, 4, '#fff'); P(2, -3, 5, 4, '#fff');
    P(-5, -3, 3, 4, IRIS); P(3, -3, 3, 4, IRIS);
    P(-4, -2, 2, 3, '#16202c'); P(4, -2, 2, 3, '#16202c');
    P(-4, -3, 1, 1, '#fff'); P(4, -3, 1, 1, '#fff');
    P(-7, -3, 1, 1, OL); P(6, -3, 1, 1, OL);
    // nose + blush + smile
    P(-1, 1, 2, 2, SKND);
    P(-8, 2, 3, 2, BLUSH); P(5, 2, 3, 2, BLUSH);
    P(-3, 5, 6, 1, LIP); P(-2, 6, 4, 1, '#b84a50');
    // nurse cap with green cross
    P(-9, -19, 18, 6, CAP); P(-9, -19, 18, 2, '#fff'); P(-9, -14, 18, 1, CAPD);
    P(-9, -19, 2, 6, CAPD); P(7, -19, 2, 6, CAPD);
    P(-1, -18, 2, 4, GREEN); P(-2, -17, 4, 2, GREEN);
  };

  // detailed SOLDIER (mercenary) portrait
  S.drawSoldierPortrait = function (ctx) {
    const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const SKIN = '#d8a878', SKND = '#b8885c';
    ctx.imageSmoothingEnabled = false;
    P(-16, 9, 32, 16, '#3a4a2e'); P(-16, 9, 32, 2, '#4a5a38'); P(-16, 18, 32, 7, '#2e3a24'); // vest
    P(-13, 12, 5, 6, '#2a3320'); P(8, 12, 5, 6, '#2a3320'); // pouches
    P(-12, 11, 24, 2, '#4a3a1a'); for (let i = -5; i < 6; i++) P(i * 2, 11, 1, 2, i % 2 ? '#caa84a' : '#a07a30'); // bandolier
    P(-4, 4, 8, 7, SKIN); P(-4, 9, 8, 2, SKND);          // neck
    P(-8, -11, 16, 18, SKIN); P(-8, 5, 16, 2, SKND);     // face
    ctx.fillStyle = '#3a2e22'; for (let i = 0; i < 28; i++) ctx.fillRect(-7 + ((i * 5) % 14), 2 + ((i * 3) % 5), 1, 1); // stubble
    P(-7, -4, 5, 1, '#2a1e14'); P(2, -4, 5, 1, '#2a1e14');
    P(-6, -2, 4, 3, '#fff'); P(2, -2, 4, 3, '#fff');
    P(-5, -2, 2, 3, '#3a4a32'); P(3, -2, 2, 3, '#3a4a32');
    P(-4, -1, 1, 2, '#16201a'); P(4, -1, 1, 2, '#16201a');
    P(-1, 1, 2, 2, SKND); P(-3, 4, 6, 1, '#7a4a40'); P(4, -3, 1, 4, '#c89a6a'); // nose, mouth, scar
    P(-9, -15, 18, 5, '#3a4a2a'); P(-9, -15, 18, 2, '#4a5a38'); P(-9, -11, 18, 1, '#2a3320'); // helmet
    P(-10, -12, 2, 3, '#2a3320'); P(8, -12, 2, 3, '#2a3320'); P(-2, -16, 4, 2, '#222'); P(-1, -17, 2, 1, '#5fc6e8'); // ear pads + NVG
  };
  // detailed ENGINEER portrait
  S.drawEngineerPortrait = function (ctx) {
    const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const SKIN = '#e2b487', SKND = '#c0925f';
    ctx.imageSmoothingEnabled = false;
    P(-16, 9, 32, 16, '#caa030'); P(-16, 9, 32, 2, '#e0c050');           // hi-vis vest
    P(-16, 14, 32, 2, '#cfd6e0'); P(-16, 20, 32, 2, '#cfd6e0'); P(-2, 9, 4, 16, '#3a3a30'); // stripes + zip
    P(-4, 4, 8, 7, SKIN); P(-4, 9, 8, 2, SKND);
    P(-8, -11, 16, 18, SKIN); P(-8, 5, 16, 2, SKND);
    ctx.fillStyle = '#5a4632'; for (let i = 0; i < 16; i++) ctx.fillRect(-6 + ((i * 5) % 12), 3 + ((i * 3) % 4), 1, 1);
    P(-9, -6, 18, 3, '#2a2a2a'); P(-7, -5, 5, 2, '#7fc8e0'); P(2, -5, 5, 2, '#7fc8e0'); // goggles
    P(-6, -1, 4, 3, '#fff'); P(2, -1, 4, 3, '#fff'); P(-5, -1, 2, 2, '#3a2e1a'); P(3, -1, 2, 2, '#3a2e1a');
    P(-1, 2, 2, 2, SKND); P(-3, 5, 6, 1, '#a85a50');
    P(-10, -13, 20, 5, '#f2c14e'); P(-10, -13, 20, 2, '#ffe08a'); P(-11, -9, 22, 2, '#d8a830'); // hard hat
    P(-1, -16, 2, 3, '#d8a830'); P(-1, -12, 2, 2, '#fff');               // ridge + headlamp
  };

  // ---------------- FRONT-FACING PORTRAITS ----------------
  // detailed standing survivor for the loadout preview (matches the reference art)
  S.drawPlayerPortrait = function (ctx, gear, gunId) {
    gear = gear || {};
    const skin = gear.skin || '#f0c8a0', jacket = gear.chest || '#b03a2e',
      pants = gear.legs || '#3a5a8a', boots = gear.boots || '#dfe3ea',
      helm = gear.helmet || '#5a5236', pack = gear.pack || '#3a4a6a', gloves = gear.gloves || '#caa078',
      hair = gear.hair || '#7a4a28';
    const OL = '#241a14';
    const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    ctx.imageSmoothingEnabled = false;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(0, 26, 13, 3, 0, 0, T.TAU); ctx.fill();
    // backpack peeking
    P(-12, -3, 4, 16, OL); P(-11, -2, 3, 14, pack); P(-11, -2, 3, 3, shade(pack, 0.25));
    P(9, -3, 4, 16, OL); P(9, -2, 3, 14, shade(pack, -0.12));
    // legs (jeans)
    P(-7, 9, 14, 13, OL); P(-6, 10, 5, 11, pants); P(1, 10, 5, 11, pants);
    P(-6, 10, 5, 2, shade(pants, 0.18)); P(1, 10, 5, 2, shade(pants, 0.18));
    P(-1, 11, 1, 10, shade(pants, -0.3));
    // sneakers
    P(-7, 21, 6, 4, OL); P(0, 21, 6, 4, OL);
    P(-6, 21, 5, 3, boots); P(1, 21, 5, 3, boots);
    P(-6, 23, 6, 1, shade(boots, -0.25)); P(1, 23, 6, 1, shade(boots, -0.25));
    P(-5, 22, 3, 1, shade(boots, -0.15)); P(2, 22, 3, 1, shade(boots, -0.15));
    // torso: open jacket over white shirt
    P(-9, -8, 18, 18, OL);
    P(-4, -7, 8, 17, '#eef3f8');
    P(-9, -7, 6, 17, jacket); P(3, -7, 6, 17, jacket);
    P(-9, -7, 6, 2, shade(jacket, 0.2)); P(3, -7, 6, 2, shade(jacket, 0.2));
    P(-9, 5, 6, 4, shade(jacket, -0.25)); P(3, 5, 6, 4, shade(jacket, -0.25));
    P(-5, -8, 4, 2, shade(jacket, 0.1)); P(1, -8, 4, 2, shade(jacket, 0.1)); // collar
    P(-1, -2, 1, 1, '#9fb0c2'); P(-1, 2, 1, 1, '#9fb0c2'); // shirt buttons
    // arms (sleeves + hands)
    P(-12, -6, 4, 13, OL); P(-11, -5, 3, 12, jacket); P(-11, 6, 3, 3, skin);
    P(8, -6, 4, 13, OL); P(9, -5, 3, 12, jacket); P(9, 6, 3, 3, skin);
    // weapon across the body
    if (gunId && S.gun(gunId)) {
      const gg = S.gun(gunId);
      ctx.save(); ctx.translate(-3, 6); const sc = 0.9;
      ctx.imageSmoothingEnabled = true; ctx.drawImage(gg.canvas, 0, -gg.axis * sc, (gg.w || gg.canvas.width) * sc, (gg.h || gg.canvas.height) * sc);
      ctx.restore();
    }
    // neck
    P(-3, -13, 6, 4, shade(skin, -0.1));
    // head (young, confident — ~19, no beard)
    P(-8, -27, 16, 18, OL); P(-7, -26, 14, 16, skin);
    P(-7, -26, 14, 2, shade(skin, 0.12));                       // bright young forehead
    P(-5, -20, 4, 5, '#fff'); P(1, -20, 4, 5, '#fff');          // big eyes
    P(-4, -19, 3, 4, '#3f7fc8'); P(2, -19, 3, 4, '#3f7fc8');    // blue irises
    P(-4, -18, 2, 2, '#16263a'); P(2, -18, 2, 2, '#16263a');    // pupils
    P(-4, -20, 1, 1, '#fff'); P(2, -20, 1, 1, '#fff');          // sparkle
    P(-6, -22, 4, 1, shade(hair, -0.2)); P(2, -22, 4, 1, shade(hair, -0.2)); // brows
    P(-1, -14, 2, 1, shade(skin, -0.12));                       // small nose
    P(-2, -11, 4, 1, '#c2705e'); P(2, -11, 1, 1, '#a85a50');    // confident smirk
    P(-7, -13, 2, 2, '#f2a0a0'); P(5, -13, 2, 2, '#f2a0a0');    // subtle blush
    // hair or helmet
    if (gear.helmetEquipped) {
      P(-8, -29, 16, 6, OL); P(-7, -28, 14, 5, helm); P(-7, -28, 14, 2, shade(helm, 0.2));
      P(-8, -24, 2, 4, shade(helm, -0.15)); P(6, -24, 2, 4, shade(helm, -0.15));
    } else {
      // spiky ginger hair (like the reference)
      P(-8, -29, 16, 7, hair); P(-8, -29, 16, 2, shade(hair, 0.25));
      P(-9, -25, 3, 6, hair); P(6, -25, 3, 6, hair);
      P(-6, -23, 12, 2, shade(hair, -0.08));                    // fringe
      P(-7, -32, 3, 4, hair); P(-2, -33, 3, 5, hair); P(3, -33, 3, 4, hair); P(6, -31, 2, 3, hair); // upward spikes
      P(-1, -32, 2, 3, shade(hair, 0.18));
      P(-8, -23, 2, 3, shade(hair, -0.2)); P(6, -23, 2, 3, shade(hair, -0.2));
    }
    // ---- themed regalia ----
    const th = gear.theme;
    if (th === 'samurai') {
      P(-2, -33, 4, 2, '#f2c14e'); P(-5, -32, 3, 2, '#ffe08a'); P(2, -32, 3, 2, '#ffe08a'); P(-1, -36, 2, 4, '#caa84a');
      P(-13, -7, 4, 6, '#7a1f1f'); P(9, -7, 4, 6, '#7a1f1f'); P(-13, -7, 4, 1, '#caa84a'); P(9, -7, 4, 1, '#caa84a');
    } else if (th === 'aztec') {
      for (let i = -4; i <= 4; i++) { const fx = i * 3; P(fx - 1, -37, 2, 7, i % 2 ? '#1f8a5a' : '#2fae6a'); P(fx - 1, -38, 2, 2, '#f2c14e'); }
      P(-7, -30, 14, 2, '#caa84a');
    } else if (th === 'king') {
      P(-8, -34, 16, 4, '#f2c14e'); P(-8, -34, 16, 1, '#ffe9a8');
      P(-8, -38, 2, 5, '#f2c14e'); P(-1, -39, 2, 6, '#f2c14e'); P(6, -38, 2, 5, '#f2c14e');
      P(-7, -32, 2, 2, '#c33'); P(0, -32, 2, 2, '#3f8fe0'); P(5, -32, 2, 2, '#c33');
      P(-1, -42, 2, 3, '#ffe08a'); P(-2, -41, 4, 1, '#ffe08a');
      P(-9, -2, 18, 3, '#7a1414'); P(-9, -2, 18, 1, '#b51d1d');
    } else if (th === 'heaven') {
      P(-7, -38, 14, 2, '#fff7d8'); P(-8, -37, 2, 2, '#fff7d8'); P(7, -37, 2, 2, '#fff7d8'); P(-5, -39, 10, 1, '#ffffff');
      P(-14, -7, 4, 9, '#f0f0e0'); P(10, -7, 4, 9, '#f0f0e0');
    }
    if (th === 'king' || th === 'heaven') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,210,90,0.2)'; ctx.fillRect(-12, -42, 24, 34);
      ctx.restore();
    }
  };

  // CRAZY DAVE — eccentric merchant with a saucepan on his head
  S.drawDavePortrait = function (ctx, look, eyeDir, blink) {
    eyeDir = eyeDir || 0;
    const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    ctx.imageSmoothingEnabled = false;
    const OL = '#0c0e0a';
    // coat / shoulders
    P(-15, 11, 30, 12, OL); P(-14, 12, 28, 11, '#5a4a32'); P(-14, 12, 28, 2, '#6a5a3a');
    // bandolier with shells
    P(-13, 13, 26, 3, '#3a2a1a');
    for (let i = -6; i < 7; i++) P(i * 2, 13, 1, 3, i % 2 ? '#c8a84a' : '#a07a30');
    // neck
    P(-4, 7, 8, 6, shade('#c79c74', -0.08));
    // head
    P(-12, -9, 24, 18, OL); P(-11, -8, 22, 16, '#c79c74');
    P(-11, 3, 22, 4, '#b08a64');                 // cheek shade
    // stubble
    ctx.fillStyle = '#5a4632';
    for (let i = 0; i < 46; i++) { const sx = -10 + ((i * 7) % 20), sy = 1 + ((i * 5) % 6); ctx.fillRect(sx, sy, 1, 1); }
    // big crazy grin + teeth
    P(-7, 4, 14, 4, '#241410'); P(-6, 4, 12, 1, '#e8e0d0');
    P(-4, 5, 1, 2, '#241410'); P(0, 5, 1, 2, '#241410'); P(4, 5, 1, 2, '#241410');
    // nose
    P(-1, -2, 3, 5, '#b08a64'); P(-1, 2, 3, 1, '#9a7050');
    // wide darting eyes
    P(-8, -5, 6, 5, '#fff'); P(2, -5, 6, 5, '#fff');
    const pu = blink ? null : '#1a1a1a';
    if (pu) { P(-6 + eyeDir, -4, 2, 3, pu); P(4 + eyeDir, -4, 2, 3, pu); }
    else { P(-8, -3, 6, 1, '#caa078'); P(2, -3, 6, 1, '#caa078'); }
    P(-8, -6, 6, 1, '#3a2a1a'); P(2, -6, 6, 1, '#3a2a1a'); // raised brows
    P(-8, 0, 6, 1, '#9a7050'); P(2, 0, 6, 1, '#9a7050');   // eyebags
    // ears
    P(-13, -2, 2, 4, '#c79c74'); P(11, -2, 2, 4, '#c79c74');
    // hair tufts under pan
    P(-11, -8, 3, 2, '#5a4632'); P(8, -8, 3, 2, '#5a4632');
    // ---- SAUCEPAN HAT ----
    P(-13, -14, 26, 7, OL); P(-12, -13, 24, 6, '#8a8a92'); P(-12, -13, 24, 2, '#b0b0b8');
    P(-12, -9, 24, 1, '#5a5a62');
    P(12, -12, 8, 2, '#2a2a2a'); P(18, -13, 2, 4, '#2a2a2a'); // handle
    P(-3, -16, 2, 2, '#caa84a'); // little knob
  };

  // ---------------- helpers ----------------
  function roundDot(ctx, cx, cy, r, col) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, T.TAU); ctx.fill();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.fill();
  }
  S.roundRect = roundRect;

  function shade(hex, amt) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    let r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
    if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    else { r *= (1 + amt); g *= (1 + amt); b *= (1 + amt); }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }
  S.shade = shade;
  function lightHex(hex, amt) { // lighten a hex colour, returning hex (safe to feed back into shade())
    let h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const f = i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(v + (255 - v) * amt).toString(16).padStart(2, '0'); };
    return '#' + f(0) + f(2) + f(4);
  }
  S.lightHex = lightHex;
  function darkHex(hex, amt) {
    let h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const f = i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - amt)).toString(16).padStart(2, '0');
    return '#' + f(0) + f(2) + f(4);
  }
  const SHIRTS = ['#5a5446', '#3a4658', '#6a2a24', '#46503a', '#2a2a2e', '#8a8676', '#5a3e2a', '#3e5a6a', '#6a5a2a', '#4a2a44', '#7a7a70', '#2e3e2a', '#7a4a3a'];
  const HAIRS = ['#1a1612', '#3a2a1a', '#5a3a1e', '#6a6058', '#2a2420', '#8a7a5a', '#7a3a1a', null, null];
  function makeLook() {
    const R = Math.random;
    return {
      shirt: SHIRTS[(R() * SHIRTS.length) | 0], plaid: R() < 0.22, hair: HAIRS[(R() * HAIRS.length) | 0],
      holes: [0, 1, 2].map(() => [R() * 1.2 - 0.7, R() * 1.4 - 0.7, 0.12 + R() * 0.16]),
      stains: [0, 1, 2].map(() => [R() * 1.3 - 0.65, R() * 1.3 - 0.65, 0.08 + R() * 0.2]),
      armBias: R() * 0.6 - 0.3, oneArm: R() < 0.12, skull: R() < 0.3,
    };
  }

  // ---------------- ICONS for UI cards ----------------
  // returns a canvas of given size with the item drawn, dark bg
  const ICON_CACHE = {};
  S.icon = function (id, size) {
    size = size || 40;
    const key = id + '@' + size;
    if (ICON_CACHE[key]) return ICON_CACHE[key];
    const { c, x } = cv(size, size);
    x.fillStyle = '#0d100b'; x.fillRect(0, 0, size, size);
    const kind = T.kindOf(id);
    x.save();
    x.translate(size / 2, size / 2);
    if (kind === 'weapon') {
      const g = buildGun(id);
      const sc = Math.min((size - 6) / g.canvas.width, (size - 6) / 8);
      x.imageSmoothingEnabled = false;
      x.drawImage(g.canvas, -g.canvas.width * sc / 2, -g.canvas.height * sc / 2, g.canvas.width * sc, g.canvas.height * sc);
    } else if (kind === 'armor') {
      drawArmorIcon(x, id, size);
    } else if (kind === 'trap') {
      drawTrapIcon(x, id, size);
    } else if (kind === 'item') {
      drawItemIcon(x, id, size);
    } else if (kind === 'attach') {
      x.fillStyle = '#3a3d40'; x.fillRect(-8, -3, 16, 6); x.fillStyle = '#5fc6e8'; x.fillRect(-8, -3, 16, 1);
    } else if (kind === 'pet') {
      drawPetIcon(x, id, size);
    } else if (kind === 'companion') {
      const s = size / 46;
      if (id === 'comp_medic') { x.scale(s, s); x.translate(0, -1); S.drawMedicPortrait(x); }
      else if (id === 'comp_soldier') { x.scale(s, s); x.translate(0, -1); S.drawSoldierPortrait(x); }
      else if (id === 'comp_engineer') { x.scale(s, s); x.translate(0, -1); S.drawEngineerPortrait(x); }
      else drawCompanionIcon(x, id, size);
    }
    x.restore();
    ICON_CACHE[key] = c;
    return c;
  };

  function drawArmorIcon(x, id, size) {
    const a = T.ARMOR[id], col = a.color;
    const sc = size / 40;
    x.fillStyle = col;
    if (a.slot === 'helmet') { x.beginPath(); x.arc(0, 2, 9 * sc, Math.PI, 0); x.fill(); x.fillRect(-9 * sc, 1, 18 * sc, 3); }
    else if (a.slot === 'chest') { roundRect(x, -9 * sc, -10 * sc, 18 * sc, 20 * sc, 3); x.fillStyle = shade(col, 0.2); x.fillRect(-9 * sc, -10 * sc, 18 * sc, 3); }
    else if (a.slot === 'legs') { x.fillRect(-8 * sc, -9 * sc, 7 * sc, 18 * sc); x.fillRect(1 * sc, -9 * sc, 7 * sc, 18 * sc); }
    else if (a.slot === 'boots') { x.fillRect(-9 * sc, -2 * sc, 8 * sc, 6 * sc); x.fillRect(-9 * sc, 4 * sc, 12 * sc, 4 * sc); x.fillRect(1 * sc, -2 * sc, 8 * sc, 6 * sc); x.fillRect(1 * sc, 4 * sc, 12 * sc, 4 * sc); }
    else if (a.slot === 'gloves') { roundRect(x, -8 * sc, -6 * sc, 16 * sc, 12 * sc, 3); x.fillStyle = shade(col, -0.3); for (let i = 0; i < 4; i++) x.fillRect((-7 + i * 4) * sc, -8 * sc, 2 * sc, 3 * sc); }
    else { roundRect(x, -8 * sc, -9 * sc, 16 * sc, 18 * sc, 2); x.fillStyle = shade(col, 0.2); x.fillRect(-5 * sc, -9 * sc, 10 * sc, 4 * sc); x.fillStyle = shade(col, -0.3); x.fillRect(-8 * sc, -3 * sc, 16 * sc, 2); }
  }

  function drawTrapIcon(x, id, size) {
    const t = T.TRAPS[id], col = t.color, sc = size / 40;
    if (t.effect === 'turret') {
      x.fillStyle = '#33352f'; roundRect(x, -7 * sc, -4 * sc, 14 * sc, 12 * sc, 2);
      x.fillStyle = col; x.fillRect(-2 * sc, -11 * sc, 12 * sc, 4 * sc); // barrel
      x.fillStyle = '#1a1a1a'; x.fillRect(-7 * sc, 6 * sc, 14 * sc, 3 * sc);
    } else if (t.effect === 'root') { // bear trap jaws
      x.strokeStyle = col; x.lineWidth = 2 * sc;
      x.beginPath(); x.arc(0, 0, 9 * sc, -0.5, Math.PI + 0.5); x.stroke();
      x.fillStyle = '#444'; for (let i = 0; i < 6; i++) { const a = -0.4 + i * 0.7; x.fillRect(Math.cos(a) * 7 * sc, Math.sin(a) * 7 * sc, 2, 3); }
    } else if (t.effect === 'fire') { drawFlameIcon(x, sc); }
    else if (t.effect === 'shock') { x.strokeStyle = '#5fc6e8'; x.lineWidth = 1.5 * sc; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(i * 6 * sc, -10 * sc); x.lineTo(i * 6 * sc + 3, 0); x.lineTo(i * 6 * sc - 2, 10 * sc); x.stroke(); } }
    else if (t.effect === 'boom') { x.fillStyle = '#4f6a3a'; roundRect(x, -8 * sc, -3 * sc, 16 * sc, 8 * sc, 1); x.fillStyle = '#222'; x.fillRect(-8 * sc, 5 * sc, 3 * sc, 4 * sc); x.fillRect(5 * sc, 5 * sc, 3 * sc, 4 * sc); }
    else { // spikes / barbed
      x.fillStyle = col; x.fillRect(-10 * sc, 2 * sc, 20 * sc, 4 * sc);
      x.fillStyle = '#bbb'; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(i * 3 * sc, 2 * sc); x.lineTo(i * 3 * sc - 2, -6 * sc); x.lineTo(i * 3 * sc + 2, 2 * sc); x.fill(); }
    }
  }
  function drawFlameIcon(x, sc) {
    x.fillStyle = '#e07a2a'; x.beginPath(); x.moveTo(0, -11 * sc); x.quadraticCurveTo(7 * sc, 0, 0, 9 * sc); x.quadraticCurveTo(-7 * sc, 0, 0, -11 * sc); x.fill();
    x.fillStyle = '#f2c14e'; x.beginPath(); x.moveTo(0, -5 * sc); x.quadraticCurveTo(4 * sc, 1, 0, 8 * sc); x.quadraticCurveTo(-4 * sc, 1, 0, -5 * sc); x.fill();
  }
  function drawItemIcon(x, id, size) {
    const it = T.ITEMS[id], sc = size / 40;
    if (it.kind === 'heal') { x.fillStyle = '#e8e8e8'; roundRect(x, -8 * sc, -7 * sc, 16 * sc, 14 * sc, 2); x.fillStyle = '#c33'; x.fillRect(-2 * sc, -4 * sc, 4 * sc, 8 * sc); x.fillRect(-5 * sc, -1 * sc, 10 * sc, 2 * sc); }
    else if (it.kind === 'ammo') { x.fillStyle = '#6a5a2a'; roundRect(x, -8 * sc, -6 * sc, 16 * sc, 12 * sc, 1); x.fillStyle = '#c8a030'; for (let i = 0; i < 4; i++) x.fillRect((-6 + i * 3) * sc, -9 * sc, 2 * sc, 4 * sc); }
    else if (it.kind === 'buff') { x.fillStyle = '#d8d8d8'; x.fillRect(-1 * sc, -10 * sc, 2 * sc, 16 * sc); x.fillStyle = '#5fbf52'; x.fillRect(-3 * sc, 4 * sc, 6 * sc, 5 * sc); x.fillStyle = '#ccc'; x.fillRect(0, -12 * sc, 1, 3 * sc); }
    else if (it.kind === 'throw') { if (it.fire) { x.fillStyle = '#3a6a2a'; roundRect(x, -4 * sc, -4 * sc, 8 * sc, 12 * sc, 2); x.fillStyle = '#a8a8a8'; x.fillRect(-1 * sc, -8 * sc, 2 * sc, 4 * sc); x.fillStyle = '#e07a2a'; x.fillRect(-2 * sc, -11 * sc, 4 * sc, 3 * sc); } else { x.fillStyle = '#3a4a2a'; x.beginPath(); x.arc(0, 1, 7 * sc, 0, T.TAU); x.fill(); x.fillStyle = '#222'; x.fillRect(-2 * sc, -9 * sc, 4 * sc, 4 * sc); x.fillStyle = '#555'; x.fillRect(-5 * sc, -4 * sc, 10 * sc, 1); x.fillRect(-5 * sc, 0, 10 * sc, 1); } }
    else { x.fillStyle = '#6a5a3a'; x.fillRect(-9 * sc, -2 * sc, 18 * sc, 9 * sc); x.fillStyle = shade('#6a5a3a', -0.3); for (let i = 0; i < 3; i++) x.fillRect(-9 * sc, (-2 + i * 3) * sc, 18 * sc, 1); }
  }

})(window.TAC);
