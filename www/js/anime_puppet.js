/* =========================================================
   AnimePuppet v7.5 — Real Anatomical Anime Human Rig
   Combines each hero's REAL crisp illustrated anime HEAD/FACE/HAIR
   (www/assets/heads/head_*.png) with a smooth, cel-shaded, contoured
   2-segment humanoid skeletal body (Hip -> Knee -> Ankle -> Foot,
   Shoulder -> Elbow -> Wrist -> Hand, Waist -> Chest -> Neck,
   plus flowing multi-segment cape/scarf & ornate hero weapons!).

   - True human WALK & RUN gaits (thigh lifts forward, knee bends back,
     heel-to-toe foot strike, counter-phase arm pumping, shrinking shadows!)
   - True TWO-HAND OVERHEAD SWORD RAISE (both arms lift straight overhead!)
   - True 3-HIT SAMURAI SWORD COMBO (overhead cleave, upward slash, 360 spin!)
   - True HIGH TYPHOON KICK (standing leg bends, front leg kicks high!)
   - True CROUCH / DEEP KNEE BEND (both boots flat on ground, hips low!)
   - True SAMURAI HONOR BOW (smooth 45° waist bow + drifting sakura petals!)
   - Built-in Sprite Sheet player remains ready for v8.0 hand-drawn sheets!
   ========================================================= */
(function () {
  'use strict';

  const HERO_PALETTES = {
    teoman: {
      torso: '#1e3a5f', armor: '#d4a34a', armorHi: '#fde68a', armorSh: '#7c5319',
      thigh: '#262b38', boot: '#8a622a', bootHi: '#e6c175', cape: '#9f1d28', capeEdge: '#f5b742',
      skin: '#f3d0b5', glove: '#4b3621', wType: 'greatsword', wCol: '#fbbf24', wEdge: '#fff7d6',
      headScale: 1.0, bulky: 1.06, capeLen: 56, headNeckX: 0.47, headNeckY: 0.90, headRatio: 1.19, hairCol: '#24222c', ribbonCol: '#9f1d28'
    },
    lucy: {
      torso: '#1e6b58', armor: '#f4eed7', armorHi: '#ffffff', armorSh: '#124236',
      thigh: '#322b2e', boot: '#6e472b', bootHi: '#c48f60', cape: '#1f7a63', capeEdge: '#f4d38c',
      skin: '#f8d7c0', glove: '#4f3524', wType: 'sword', wCol: '#38bdf8', wEdge: '#e0f7ff',
      headScale: 1.08, bulky: 0.90, capeLen: 46, headNeckX: 0.63, headNeckY: 0.90, headRatio: 1.55, hairCol: '#b05b38', ribbonCol: '#f4d38c'
    },
    bousy: {
      torso: '#6c4223', armor: '#3f6e34', armorHi: '#8ed06b', armorSh: '#223d1b',
      thigh: '#f1ccb0', boot: '#7d4f28', bootHi: '#d4a26a', cape: '#3f6e34', capeEdge: '#d9c273',
      skin: '#f9d8c0', glove: '#5e3a1e', wType: 'bow', wCol: '#4ade80', wEdge: '#ecfdf5',
      headScale: 1.02, bulky: 0.88, capeLen: 44, headNeckX: 0.49, headNeckY: 0.89, headRatio: 1.20, hairCol: '#d4a156', ribbonCol: '#4ade80'
    },
    lolita: {
      torso: '#3e2c6b', armor: '#9e54b3', armorHi: '#e9d5ff', armorSh: '#241740',
      thigh: '#f7d8c5', boot: '#46337a', bootHi: '#f4c763', cape: '#432d7c', capeEdge: '#f4c763',
      skin: '#fce0ce', glove: '#6c3f8a', wType: 'staff', wCol: '#c084fc', wEdge: '#f5f3ff',
      headScale: 1.06, bulky: 0.88, capeLen: 48, headNeckX: 0.50, headNeckY: 0.90, headRatio: 1.51, hairCol: '#5b428a', ribbonCol: '#c084fc'
    },
    misa: {
      torso: '#1e5f68', armor: '#dce4ec', armorHi: '#ffffff', armorSh: '#7e8fa2',
      thigh: '#323845', boot: '#b8c4d1', bootHi: '#ffffff', cape: '#1d6f73', capeEdge: '#f1cf6f',
      skin: '#f7d7c3', glove: '#a8b5c2', wType: 'sword', wCol: '#fde047', wEdge: '#ffffff',
      headScale: 1.06, bulky: 0.96, capeLen: 50, headNeckX: 0.60, headNeckY: 0.90, headRatio: 1.65, hairCol: '#242933', ribbonCol: '#1d6f73'
    },
    bedromen: {
      torso: '#7a4b25', armor: '#967b4d', armorHi: '#e3c88c', armorSh: '#4a381d',
      thigh: '#2f2924', boot: '#6e5633', bootHi: '#c4a162', cape: '#a65722', capeEdge: '#e3b868',
      skin: '#e8bc9a', glove: '#4d3a24', wType: 'axe', wCol: '#fb923c', wEdge: '#ffedd5',
      headScale: 0.96, bulky: 1.24, capeLen: 42, headNeckX: 0.48, headNeckY: 0.82, headRatio: 0.99, hairCol: '#593d28', ribbonCol: '#a65722'
    },
    noyan: {
      torso: '#23314a', armor: '#8c99ad', armorHi: '#e2e8f0', armorSh: '#141d2e',
      thigh: '#1f293d', boot: '#4a5568', bootHi: '#93c5fd', cape: '#234c80', capeEdge: '#93c5fd',
      skin: '#f5d2b8', glove: '#2b3545', wType: 'spear', wCol: '#38bdf8', wEdge: '#e0f2fe',
      headScale: 0.98, bulky: 0.98, capeLen: 58, headNeckX: 0.55, headNeckY: 0.86, headRatio: 0.96, hairCol: '#1d2738', ribbonCol: '#38bdf8'
    },
    sezen: {
      torso: '#1f2b2e', armor: '#2f827c', armorHi: '#facc15', armorSh: '#10181a',
      thigh: '#262b30', boot: '#4e3b2d', bootHi: '#2fb0a6', cape: '#26857f', capeEdge: '#facc15',
      skin: '#f3cfa9', glove: '#2d231c', wType: 'daggers', wCol: '#facc15', wEdge: '#fefce8',
      headScale: 1.04, bulky: 0.90, capeLen: 52, headNeckX: 0.59, headNeckY: 0.92, headRatio: 1.36, hairCol: '#c48f3d', ribbonCol: '#facc15'
    },
  };

  // Optional real head image cache (auto-loads ./assets/heads/head_<id>.png)
  const headImages = {};
  function getHeadImage(heroId) {
    if (headImages[heroId]) return headImages[heroId];
    const img = new Image();
    img.src = `./assets/heads/head_${heroId}.png?v=7.5.0`;
    headImages[heroId] = img;
    return img;
  }
  // Preload all 8 crisp head cutouts right away
  Object.keys(HERO_PALETTES).forEach(getHeadImage);

  // Plug-in Sprite Sheet registry (ready for v8.0 hand-drawn multi-frame sheets)
  const spriteSheets = {};
  function registerSpriteSheet(heroId, stateName, config) {
    if (!spriteSheets[heroId]) spriteSheets[heroId] = {};
    spriteSheets[heroId][stateName] = config;
  }

  // ===== Auto-Register Hand-Drawn Multi-Frame Anime Sprite Sheets (v9.0.0) =====
  // Pure organic full-body frames — head, neck, shoulders, spine, arms, legs & cape move together naturally!
  const V8_SPRITES = [
    ['teoman', 'run',    './assets/sprites/teoman_run.png?v=12.11.0',    { scale: 1.18, idleFrame: 0 }],
    ['teoman', 'attack', './assets/sprites/teoman_attack.png?v=12.11.0', { scale: 1.24, idleFrame: 3 }],
    ['teoman', 'kick',   './assets/sprites/teoman_kick.png?v=12.11.0',   { scale: 1.18 }],
    ['lucy',   'run',    './assets/sprites/lucy_run.png?v=12.11.0',      { scale: 1.18, idleFrame: 0 }],
    ['lucy',   'attack', './assets/sprites/lucy_attack.png?v=12.11.0',   { scale: 1.24, idleFrame: 3 }],
    ['bousy',  'run',    './assets/sprites/bousy_run.png?v=12.11.0',     { scale: 1.18, idleFrame: 0 }],
    ['bousy',  'attack', './assets/sprites/bousy_attack.png?v=12.11.0',  { scale: 1.22, idleFrame: 3 }],
    ['lolita', 'run',    './assets/sprites/lolita_run.png?v=12.11.0',    { scale: 1.18, idleFrame: 0 }],
    ['lolita', 'attack', './assets/sprites/lolita_attack.png?v=12.11.0', { scale: 1.24, idleFrame: 3 }],
    ['misa',     'run',    './assets/sprites/misa_run.png?v=12.11.0',        { scale: 1.18, idleFrame: 0 }],
    ['misa',     'attack', './assets/sprites/misa_attack.png?v=12.11.0',    { scale: 1.24, idleFrame: 3 }],
    ['bedromen', 'run',    './assets/sprites/bedromen_run.png?v=12.11.0',   { scale: 1.20, idleFrame: 0 }],
    ['bedromen', 'attack', './assets/sprites/bedromen_attack.png?v=12.11.0',{ scale: 1.34, idleFrame: 3 }],
    ['noyan',    'run',    './assets/sprites/noyan_run.png?v=12.11.0',      { scale: 1.20, idleFrame: 0 }],
    ['noyan',    'attack', './assets/sprites/noyan_attack.png?v=12.11.0',   { scale: 1.28, idleFrame: 3 }],
    ['sezen',    'run',    './assets/sprites/sezen_run.png?v=12.11.0',      { scale: 1.18, idleFrame: 0 }],
    ['sezen',    'attack', './assets/sprites/sezen_attack.png?v=12.11.0',   { scale: 1.24, idleFrame: 3 }],
  ];
  V8_SPRITES.forEach(([hid, st, url, extra]) => {
    const si = new Image();
    si.src = url;
    registerSpriteSheet(hid, st, { img: si, cols: 4, rows: 1, frames: 4, ...extra });
  });

  function pickSpriteState(p, heroId) {
    const hs = spriteSheets[heroId];
    if (!hs) return null;
    if (p.kickTimer > 0 && hs.kick) return 'kick';
    if (p.charging && (hs.raise || hs.attack)) return hs.raise ? 'raise' : 'attack';
    if (p.swingTimer > 0 && hs.attack) return 'attack';
    if (p.bowTimer > 0 && hs.idle) return 'idle';
    if (p.bowTimer > 0 && hs.attack) return 'idle_from_attack';
    if ((p.crouching || (!p.grounded && (p.z || 0) > 6) || (p.grounded && (p.kneeBend || 0) > 0.32) || (p.moving && (p.speedRatio || 0) > 0.08)) && hs.run) return 'run';
    if (hs.idle) return 'idle';
    if (hs.attack) return 'idle_from_attack';
    if (hs.run) return 'idle_from_run';
    return null;
  }

  function drawSpriteFrame(g, sheet, stateKey, p, t, targetH, face, hero, styleObj) {
    const img = sheet.img;
    if (!img || !img.complete || img.naturalWidth === 0) return false;
    const cols = sheet.cols || sheet.frames || 4;
    const rows = sheet.rows || 1;
    const total = sheet.frames || cols * rows;
    const fw = img.naturalWidth / cols;
    const fh = img.naturalHeight / rows;

    let frameIdx = 0;
    let isRaiseHold = false;
    const crouching = !!p.crouching && !p.charging && !(p.swingTimer > 0) && !(p.kickTimer > 0);
    const bowAmt = p.bowTimer > 0 ? Math.sin((1 - p.bowTimer / (p.bowDur || 1.25)) * Math.PI) : 0;
    const actualSpeed = Math.hypot(p.vx || 0, p.vy || 0);
    const walkCyc = typeof p.walkCycle === 'number' ? p.walkCycle : (p.runCycle || 0);
    const isAirJumpFrame = stateKey === 'run' && !p.grounded && (p.z || 0) > 6;
    const isRunning = stateKey === 'run' && (actualSpeed > 5 || (p.moving && (p.speedRatio || 0) > 0.08));
    const spd = isRunning ? Math.min(1, Math.max(0.25, p.speedRatio || (actualSpeed / 220))) : 0;
    const cyc = walkCyc;

    const isDeepLand = stateKey === 'run' && !airborneCheck(p) && !isRunning && !crouching && (p.kneeBend || 0) > 0.32;
    if (stateKey === 'idle_from_attack') {
      frameIdx = sheet.idleFrame != null ? sheet.idleFrame : (total - 1);
    } else if (stateKey === 'idle_from_run') {
      frameIdx = sheet.idleFrame != null ? sheet.idleFrame : 0;
    } else if (p.kickTimer > 0) {
      const k = 1 - p.kickTimer / (p.kickDur || 0.34);
      frameIdx = Math.min(total - 1, Math.floor(k * total));
    } else if (p.charging) {
      frameIdx = 0;
      isRaiseHold = true;
    } else if (p.swingTimer > 0) {
      const s = 1 - p.swingTimer / (p.swingDur || 0.24);
      if (p.isHeavySlam) frameIdx = Math.min(total - 1, 1 + Math.floor(s * (total - 1)));
      else frameIdx = Math.min(total - 1, Math.floor(s * total));
    } else if (crouching) {
      // REAL deep bent-knee pose (Frame 1) — alternates Frame 1 <-> Frame 2 when crouch-walking!
      frameIdx = isRunning ? (1 + (Math.floor(Math.abs(walkCyc) * 0.65) % 2)) : 1;
    } else if (isDeepLand) {
      // Brief bent-knee landing squat absorb frame!
      frameIdx = 1;
    } else if (isAirJumpFrame && !isRunning) {
      frameIdx = (p.vz || 0) > 0 ? Math.min(total - 1, 2) : Math.min(total - 1, 3);
    } else if (isRunning) {
      frameIdx = Math.floor(Math.abs(walkCyc) * 0.88) % total;
      if (frameIdx < 0) frameIdx += total;
    } else {
      frameIdx = sheet.idleFrame != null ? sheet.idleFrame : 0;
    }

    const colIdx = frameIdx % cols;
    const rowIdx = Math.floor(frameIdx / cols);
    const heroId = (hero && hero.id) || 'teoman';
    const pal = HERO_PALETTES[heroId] || HERO_PALETTES.teoman;
    const glowCol = (hero && hero.accentTint) || pal.wCol || '#fbbf24';

    const drawH = targetH * (sheet.scale || 1.16);
    const drawW = drawH * (fw / fh);
    const groundY = 16;
    const jumpZ = Math.max(0, p.z || 0);
    const airborne = !p.grounded && jumpZ > 4;
    const kneeBend = Math.max(0, Math.min(1, p.kneeBend || 0));
    const torsoLean = typeof p.torsoLean === 'number' ? p.torsoLean : 0;
    const liftY = (p.raiseLift || 0) * (isRaiseHold ? 0.85 : 0.6);

    // ===== Dynamic Human Weight, Thigh-Drive, Knee-Absorb & Combat Lunge =====
    let bobY = 0;
    let bodyPitch = 0;
    let sxDyn = 1;
    let syDyn = 1;
    let slashData = null;
    let lungeOffX = 0, lungeOffY = 0;

    // Unified 360° heading (smoothly rotated in index.html — NEVER snaps!)
    const heading = typeof p.heading === 'number'
      ? p.heading
      : (p.moving ? Math.atan2(p.moveDirY || 0, p.moveDirX || face) : (face < 0 ? Math.PI : 0));
    const hSin = Math.sin(heading);
    const hCos = Math.cos(heading);

    if (isRunning) {
      const bounce = Math.abs(Math.sin(walkCyc));
      const waistTwist = Math.sin(walkCyc) * 0.032 * spd;
      bobY = -bounce * (crouching ? 2.6 : 4.8 * spd);
      bodyPitch = 0.04 * spd + waistTwist;
      sxDyn = 1 + bounce * 0.016 * spd;
      syDyn = 1 - bounce * 0.018 * spd;
    } else if (isRaiseHold) {
      const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
      bobY = -1.5 * ch + Math.sin(t * 14) * 0.8;
      bodyPitch = -0.06 * ch;
    } else if (p.kickTimer > 0) {
      const k = 1 - p.kickTimer / (p.kickDur || 0.34);
      const ks = Math.sin(k * Math.PI);
      bobY = -5.0 * ks;
      bodyPitch = -0.06 * ks;
      lungeOffX = hCos * 18 * ks;
      lungeOffY = hSin * 8 * ks;
    } else if (p.swingTimer > 0) {
      const s = 1 - p.swingTimer / (p.swingDur || 0.24);
      const combo = p.lastCombo || 1;
      const punch = Math.sin(s * Math.PI);
      lungeOffX = hCos * (p.isHeavySlam ? 18 : (combo === 3 ? 20 : 12)) * punch;
      lungeOffY = hSin * (p.isHeavySlam ? 9 : 6) * punch;
      bodyPitch = p.isHeavySlam ? lerp(-0.08, 0.14, s) : (combo === 2 ? lerp(0.08, -0.07, s) : lerp(-0.06, 0.11, s));
      slashData = { combo, sp: s, heavy: !!p.isHeavySlam };
    } else {
      // Calm living chest breathing while standing idle
      const br = Math.sin(t * 2.4);
      syDyn = 1 + br * 0.016;
      sxDyn = 1 - br * 0.008;
      bodyPitch = Math.sin(t * 1.2) * 0.012;
    }

    if (kneeBend > 0.02 && !crouching) {
      sxDyn *= 1 + kneeBend * (airborne ? 0.04 : 0.06);
      syDyn *= 1 - kneeBend * (airborne ? 0.07 : 0.10);
      if (!airborne) bobY += kneeBend * 6.5;
    }
    if (p.hitFlash > 0) {
      bodyPitch -= 0.07;
    }

    // ===== True Smooth 360° Yaw Foreshortening (NO sudden backwards snap-flip!) =====
    const isSprinting = !!p.isSprinting && isRunning;
    const isDashing = p.dashTimer > 0;
    const smoothFace = (typeof p.smoothYaw === 'number') ? (p.smoothYaw >= 0 ? 1 : -1) : face;
    const rawYaw = (typeof p.smoothYaw === 'number') ? Math.abs(p.smoothYaw) : Math.abs(hCos);
    // Natural 3/4 to front/side perspective width (minimum 0.66 so hero never flattens thin when walking up/down!)
    const yawWidth360 = 0.66 + 0.34 * Math.min(1, rawYaw * 1.2);
    const sprintBoost = isDashing ? 0.17 : (isSprinting ? 0.095 : 0);
    const diagLean = isRunning ? (hSin * Math.abs(hCos) * 0.065 * spd) : 0;
    const depthY360 = 1 + hSin * 0.03 * (isRunning ? spd : 0.4);

    // Full 360° spinning whirlwind waist rotation on Combo 3 (like 3D's 2H_Melee_Attack_Spin!)
    const swirlX = (p.swingTimer > 0 && p.lastCombo === 3)
      ? Math.cos((1 - p.swingTimer / (p.swingDur || 0.24)) * Math.PI * 2)
      : 1;
    const safeSwirl = Math.abs(swirlX) < 0.34 ? (swirlX < 0 ? -0.34 : 0.34) : swirlX;

    const cfg = (typeof window !== 'undefined' && window.GAME_CONFIG) || null;
    const sqX = typeof p.squashX === 'number' ? p.squashX : 1;
    const sqY = typeof p.squashY === 'number' ? p.squashY : 1;
    const turnLean = typeof p.turnLean === 'number' ? p.turnLean : 0;
    const breathAmp = (cfg && cfg.player && cfg.player.breathAmp) || 0.016;
    const breathRate = (cfg && cfg.player && cfg.player.breathRate) || 2.4;
    const idleBreath = (!isRunning && !isDashing && !isRaiseHold) ? (Math.sin(t * breathRate) * breathAmp) : 0;
    const dashStretchX = isDashing ? 1.13 : (isSprinting ? 1.04 : 1);
    const dashStretchY = isDashing ? 0.90 : 1;
    const sx = sxDyn * sqX * yawWidth360 * dashStretchX * safeSwirl;
    const sy = (syDyn + idleBreath) * sqY * dashStretchY;
    const tilt = bodyPitch + sprintBoost + diagLean + torsoLean * 0.72 + turnLean * smoothFace;

    // 1. Dynamic Ground Contact Shadow + Sleek 360° Directional Compass Ring
    const totalAir = Math.max(0, liftY - bobY + jumpZ);
    const airScale = Math.max(0.36, 1 - totalAir / 165);
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.42)';
    g.beginPath();
    g.ellipse(lungeOffX * 0.45, groundY + lungeOffY * 0.25, (crouching ? 34 : 30) * airScale, 10.5 * airScale, 0, 0, Math.PI * 2);
    g.fill();
    drawCompass360(g, groundY, heading, glowCol, pal.wEdge || '#fff7d6', isRunning || isDashing || !!slashData, 39);
    g.restore();

    // 1B. Curving Elemental Wind Ribbons during Fast Sprint / Dash / Jump
    if (airborne && Math.abs(p.vz || 0) > 120) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.translate(0, groundY - jumpZ + 10);
      g.scale(1, 0.36);
      g.strokeStyle = glowCol;
      g.globalAlpha = Math.min(0.65, Math.abs(p.vz) / 620);
      g.lineWidth = 4;
      g.beginPath(); g.arc(0, 0, 32 + Math.sin(t * 24) * 4, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
    if ((isRunning && (isSprinting || spd > 0.72)) || isDashing) {
      g.save();
      g.translate(0, groundY - jumpZ - drawH * 0.42);
      g.rotate(heading);
      g.globalCompositeOperation = 'lighter';
      const wLen = isDashing ? 96 : (isSprinting ? 78 : 52);
      for (let i = -1; i <= 1; i++) {
        const yOff = i * 16 + Math.sin(t * 16 + i * 2) * 3;
        g.strokeStyle = i === 0 ? (pal.wEdge || '#fff') : glowCol;
        g.globalAlpha = isDashing ? 0.65 : (isSprinting ? 0.45 : 0.25);
        g.lineWidth = i === 0 ? 3.0 : 2.0;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-6, yOff);
        g.quadraticCurveTo(-wLen * 0.5, yOff + Math.sin(t * 14 + i) * 6, -wLen, yOff * 0.5);
        g.stroke();
      }
      g.restore();
    }

    // 2. Samurai Rune Circle + Feathered Vertical Aura during Heavy Raise Hold
    if (isRaiseHold) {
      const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
      g.save();
      g.globalCompositeOperation = 'lighter';
      const beamW = 54 + ch * 16;
      const beamH = drawH + liftY + 60;
      g.translate(0, groundY - beamH * 0.45);
      g.scale(1, (beamH * 0.6) / beamW);
      const pil = g.createRadialGradient(0, 0, 4, 0, 0, beamW);
      pil.addColorStop(0, glowCol + '64');
      pil.addColorStop(0.5, glowCol + '28');
      pil.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = pil;
      g.beginPath(); g.arc(0, 0, beamW, 0, Math.PI * 2); g.fill();
      g.restore();

      g.save();
      g.translate(0, groundY); g.scale(1, 0.42); g.rotate(t * 2.5);
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = pal.wEdge || '#fff7d6'; g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, 56, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = glowCol; g.lineWidth = 2;
      g.setLineDash([12, 8]);
      g.beginPath(); g.arc(0, 0, 42, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
      g.restore();
    }

    // 3. Sakura Petals during Samurai Honor Bow
    if (bowAmt > 0.08) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const px = Math.sin(t * 2.4 + i * 1.4) * 38 + smoothFace * 14;
        const py = -112 + ((t * 42 + i * 24) % 128);
        g.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#fde68a';
        g.globalAlpha = bowAmt * 0.9;
        g.beginPath(); g.ellipse(px, py, 4.8, 2.3, t * 2 + i, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }

    // 3B. Dynamic Speed-Synced Trailing Scarf / Cape Ribbon orbiting 360° behind hero!
    if (isRunning || isDashing || slashData) {
      drawFlowingScarf(g, -hCos * 8, groundY - jumpZ - drawH * (crouching ? 0.56 : 0.66) + bobY, heading, Math.min(1.3, spd + (isDashing ? 0.4 : 0) + (slashData ? 0.35 : 0) + (airborne ? 0.35 : 0)), cyc, t, pal.cape || glowCol, pal.capeEdge || '#fde68a', 44);
    }

    // 4. Render Crisp Hand-Drawn Anime Hero with REAL Waist-Pivot Bow/Crouch & Smooth 360° Yaw!
    g.save();
    g.translate(lungeOffX, groundY - jumpZ - liftY + 8 + bobY + lungeOffY);
    if (p.flipAngle) {
      g.translate(0, -drawH * 0.45);
      g.rotate(p.flipAngle);
      g.translate(0, drawH * 0.45);
    }
    g.scale(smoothFace * sx, sy * depthY360);
    if (isRaiseHold) {
      g.translate(Math.sin(t * 36) * 0.9, 0);
    }
    if (bowAmt > 0.02) {
      // REAL SAMURAI BOW: legs/boots anchored straight on ground, ONLY waist->chest->head bends forward!
      const hipFrac = 0.58;
      const hipSy = fh * hipFrac;
      const legSh = fh - hipSy;
      const hipDy = -drawH * (1 - hipFrac);
      const legDh = drawH * (1 - hipFrac);
      const upDh = drawH * hipFrac;
      g.drawImage(img, colIdx * fw, rowIdx * fh + hipSy, fw, legSh, -drawW / 2, hipDy, drawW, legDh);
      g.save();
      g.translate(0, hipDy + 3);
      g.rotate(bowAmt * 0.52);
      g.drawImage(img, colIdx * fw, rowIdx * fh, fw, hipSy + 8, -drawW / 2, -upDh - 3, drawW, upDh + 8);
      g.restore();
    } else if (crouching) {
      // REAL HUMAN CROUCH: bent-knee Frame 1 legs compress & widen firmly on ground + hips drop + torso/head lean forward at waist!
      const hipFrac = 0.56;
      const hipSy = fh * hipFrac;
      const legSh = fh - hipSy;
      const legScaleY = 0.78;
      const legDh = drawH * (1 - hipFrac) * legScaleY;
      const upDh = drawH * hipFrac;
      g.save();
      g.scale(1.12, 1.0);
      g.drawImage(img, colIdx * fw, rowIdx * fh + hipSy - 3, fw, legSh + 3, -drawW / 2, -legDh - 3, drawW, legDh + 3);
      g.restore();
      g.save();
      g.translate(4, -legDh + 5);
      g.rotate(0.22 + (isRunning ? Math.sin(walkCyc) * 0.05 : 0));
      g.drawImage(img, colIdx * fw, rowIdx * fh, fw, hipSy + 10, -drawW / 2, -upDh, drawW, upDh + 10);
      g.restore();
    } else {
      // Crisp full-body 1-piece frame (zero sliced weapon, zero detached head!)
      if (tilt) {
        const pivotY = -drawH * 0.30;
        g.translate(0, pivotY);
        g.rotate(tilt);
        g.translate(0, -pivotY);
      }
      g.drawImage(img, colIdx * fw, rowIdx * fh, fw, fh, -drawW / 2, -drawH, drawW, drawH);
    }
    if (p.hitFlash > 0) {
      // Zero-stall additive hit flash (replaces slow CPU/GPU g.filter on Android!)
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.56;
      g.fillStyle = '#fffbeb';
      g.beginPath(); g.ellipse(0, -drawH * 0.48, drawW * 0.28, drawH * 0.40, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.restore();

    // 5. 3D-Style Elemental Crescent Slash Ribbon aimed at exact 360° heading!
    if (slashData) {
      const { combo, sp, heavy } = slashData;
      const alpha = Math.sin(sp * Math.PI);
      const r = heavy ? 86 : (combo === 3 ? 78 : 68);
      const startA = combo === 2 ? 0.95 : (combo === 3 ? 0 : -1.55);
      const endA = combo === 2 ? -1.45 : (combo === 3 ? Math.PI * 2 : 0.90);
      const curA = startA + (endA - startA) * (1 - Math.pow(1 - sp, 2.4));
      const tailA = combo === 3 ? curA - Math.PI * 1.35 : (curA + (combo === 2 ? 1.15 : -1.15));
      g.save();
      g.translate(lungeOffX, groundY - jumpZ - drawH * 0.44 - liftY + bobY + lungeOffY);
      g.rotate(heading);
      g.scale(1, combo === 3 ? 0.56 : 0.82); // true 3D angled ground-plane perspective!
      g.globalCompositeOperation = 'lighter';
      g.lineCap = 'round';
      g.strokeStyle = combo === 3 ? '#fde047' : pal.wCol;
      g.globalAlpha = alpha * 0.82;
      g.lineWidth = heavy ? 20 : (combo === 3 ? 16 : 13);
      g.beginPath(); g.arc(0, 0, r, Math.min(tailA, curA), Math.max(tailA, curA)); g.stroke();
      g.strokeStyle = '#ffffff';
      g.globalAlpha = alpha * 0.92;
      g.lineWidth = heavy ? 6 : 4;
      g.beginPath(); g.arc(0, 0, r + 2, Math.min(tailA, curA), Math.max(tailA, curA)); g.stroke();
      g.restore();
    }

    // 6. Golden Wind Vortex aimed along exact 360° heading during High Kick!
    if (p.kickTimer > 0) {
      const k = 1 - p.kickTimer / (p.kickDur || 0.34);
      g.save();
      g.translate(lungeOffX + hCos * 24, groundY - jumpZ - drawH * 0.32 - liftY + bobY + hSin * 12);
      g.rotate(heading);
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = '#ffe6a3';
      g.globalAlpha = 0.9 * Math.sin(k * Math.PI);
      g.lineWidth = 8.5; g.lineCap = 'round';
      g.beginPath(); g.ellipse(8, 0, 50 + k * 24, 18 + k * 7, -0.18, -Math.PI * 0.4, Math.PI * 0.9); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 3.2;
      g.beginPath(); g.ellipse(8, 0, 42 + k * 20, 12 + k * 5, -0.18, -Math.PI * 0.3, Math.PI * 0.78); g.stroke();
      g.restore();
    }

    return {
      x: isRaiseHold ? smoothFace * 14 : hCos * 52 + lungeOffX,
      y: isRaiseHold ? -drawH - jumpZ - liftY + 12 + bobY : -drawH * 0.46 - jumpZ - liftY + bobY + hSin * 18 + lungeOffY
    };
  }
  function airborneCheck(p) { return !p.grounded && (p.z || 0) > 4; }

  // ===== Smooth Tapered Anatomical Limb Helper (ZERO boxy rectangles!) =====
  function drawTaperedLimb(g, x1, y1, x2, y2, r1, r2, fill, hiCol, outlineCol) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5;

    g.beginPath();
    g.moveTo(x1 + nx * r1, y1 + ny * r1);
    g.quadraticCurveTo(mx + nx * (r1 + r2) * 0.56, my + ny * (r1 + r2) * 0.56, x2 + nx * r2, y2 + ny * r2);
    g.arc(x2, y2, r2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
    g.quadraticCurveTo(mx - nx * (r1 + r2) * 0.56, my - ny * (r1 + r2) * 0.56, x1 - nx * r1, y1 - ny * r1);
    g.arc(x1, y1, r1, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
    g.closePath();

    // Two-tone anime cel shading across the limb
    const gr = g.createLinearGradient(x1 - nx * r1, y1 - ny * r1, x1 + nx * r1, y1 + ny * r1);
    gr.addColorStop(0, fill);
    gr.addColorStop(0.55, fill);
    gr.addColorStop(1, hiCol || fill);
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = outlineCol || '#1f1824';
    g.lineWidth = 1.6;
    g.lineJoin = 'round';
    g.stroke();
  }

  function drawBoot(g, ax, ay, footAngle, pal, dim) {
    g.save();
    g.translate(ax, ay);
    g.rotate(footAngle);
    g.beginPath();
    g.moveTo(-6.5, -5);
    g.quadraticCurveTo(-8, 4, -5, 7.5);
    g.lineTo(14.5, 7.5);
    g.quadraticCurveTo(18, 5, 13.5, 0.5);
    g.quadraticCurveTo(6, -2.5, 4.5, -6);
    g.closePath();
    g.fillStyle = dim ? pal.armorSh : pal.boot;
    g.fill();
    g.strokeStyle = '#1f1824';
    g.lineWidth = 1.6;
    g.stroke();
    // Bright anime specular toe highlight
    if (!dim) {
      g.fillStyle = pal.bootHi;
      g.globalAlpha = 0.65;
      g.beginPath();
      g.ellipse(7, 2.2, 5.2, 1.8, 0.12, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 1;
    }
    // Dark sole trim
    g.strokeStyle = '#1f1612';
    g.lineWidth = 2.0;
    g.beginPath(); g.moveTo(-5, 7.2); g.lineTo(14.5, 7.2); g.stroke();
    g.restore();
  }

  function drawWeaponAtHand(g, hx, hy, angle, pal, glowBoost, t) {
    const col = pal.wCol, edge = pal.wEdge;
    g.save();
    g.translate(hx, hy);
    g.rotate(angle);

    if (pal.wType === 'axe') {
      // Sharp forged steel double war-axe with blazing runic edge!
      g.fillStyle = '#4a2b17'; g.strokeStyle = '#1f1824'; g.lineWidth = 1.6;
      g.beginPath(); g.roundRect(-2.6, -58, 5.2, 74, 2); g.fill(); g.stroke();
      const ag = g.createLinearGradient(-26, -58, 26, -26);
      ag.addColorStop(0, '#475569'); ag.addColorStop(0.5, '#cbd5e1'); ag.addColorStop(1, '#334155');
      g.fillStyle = ag; g.strokeStyle = '#1f1824'; g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(0, -48);
      g.quadraticCurveTo(15, -62, 26, -56);
      g.quadraticCurveTo(22, -41, 26, -26);
      g.quadraticCurveTo(14, -22, 0, -34);
      g.quadraticCurveTo(-14, -22, -26, -26);
      g.quadraticCurveTo(-22, -41, -26, -56);
      g.quadraticCurveTo(-15, -62, 0, -48);
      g.closePath(); g.fill(); g.stroke();
      // Glowing molten rune edge
      g.strokeStyle = col; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(25, -55); g.quadraticCurveTo(21, -41, 25, -27); g.stroke();
      g.beginPath(); g.moveTo(-25, -55); g.quadraticCurveTo(-21, -41, -25, -27); g.stroke();
      // Top spear spike
      g.fillStyle = edge; g.beginPath(); g.moveTo(0, -64); g.lineTo(4.5, -48); g.lineTo(-4.5, -48); g.closePath(); g.fill(); g.stroke();
    } else if (pal.wType === 'spear') {
      g.fillStyle = '#2b394f'; g.strokeStyle = '#1f1824'; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect(-2.2, -52, 4.4, 80, 2); g.fill(); g.stroke();
      g.fillStyle = edge;
      g.beginPath(); g.moveTo(0, -82); g.lineTo(7, -48); g.lineTo(0, -54); g.lineTo(-7, -48); g.closePath();
      g.fill(); g.strokeStyle = col; g.lineWidth = 1.8; g.stroke();
    } else if (pal.wType === 'staff') {
      g.fillStyle = '#3b1c6e'; g.strokeStyle = '#1f1824'; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect(-2.2, -50, 4.4, 76, 2); g.fill(); g.stroke();
      g.fillStyle = edge;
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + t * 1.4;
        const r = i % 2 === 0 ? 13 : 5.5;
        if (i === 0) g.moveTo(Math.cos(a) * r, -58 + Math.sin(a) * r);
        else g.lineTo(Math.cos(a) * r, -58 + Math.sin(a) * r);
      }
      g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = 1.8; g.stroke();
    } else if (pal.wType === 'bow') {
      // Oriented UP (0, -1) at angle=0 so it aims naturally forward during Combat & Crouch & straight UP during Raise!
      g.strokeStyle = '#6b4226'; g.lineWidth = 4.8;
      g.beginPath(); g.arc(0, 8, 30, -Math.PI * 0.90, -Math.PI * 0.10); g.stroke();
      g.strokeStyle = col; g.lineWidth = 2.0;
      g.beginPath(); g.arc(0, 8, 30, -Math.PI * 0.84, -Math.PI * 0.16); g.stroke();
      g.strokeStyle = edge; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(-28, -2); g.lineTo(28, -2); g.stroke();
      // Glowing nocked arrow pointing straight UP
      g.strokeStyle = col; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(0, 4); g.lineTo(0, -40); g.stroke();
      g.fillStyle = edge;
      g.beginPath(); g.moveTo(0, -48); g.lineTo(5.2, -36); g.lineTo(-5.2, -36); g.closePath(); g.fill();
    } else if (pal.wType === 'daggers') {
      g.fillStyle = '#3b2414'; g.fillRect(-2.5, -2, 5, 16);
      g.fillStyle = edge; g.strokeStyle = col; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(-3.5, -2); g.quadraticCurveTo(8, -26, 2, -48); g.quadraticCurveTo(-5, -28, -3.5, -2); g.closePath();
      g.fill(); g.stroke();
    } else {
      // Heroic ornate anime sword / greatsword
      const big = pal.wType === 'greatsword';
      const blen = big ? 74 : 62;
      const bw = big ? 5.6 : 4.2;
      // Handle & pommel
      g.fillStyle = '#3a1d0b'; g.strokeStyle = '#17121b'; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect(-2.8, 0, 5.6, 17, 2); g.fill(); g.stroke();
      g.fillStyle = col; g.beginPath(); g.arc(0, 18.5, 3.8, 0, Math.PI * 2); g.fill(); g.stroke();
      // Crossguard
      g.fillStyle = pal.armor; g.strokeStyle = '#17121b'; g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-13, 0); g.lineTo(-4, -3.8); g.lineTo(4, -3.8); g.lineTo(13, 0);
      g.lineTo(9, 4.2); g.lineTo(-9, 4.2); g.closePath(); g.fill(); g.stroke();
      // Blade body
      const bg = g.createLinearGradient(-bw, 0, bw, -blen);
      bg.addColorStop(0, col);
      bg.addColorStop(0.45, edge);
      bg.addColorStop(1, '#ffffff');
      g.fillStyle = bg;
      g.strokeStyle = '#1f2937'; g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(-bw, -2.5);
      g.lineTo(-bw * 0.78, -blen + 13);
      g.lineTo(0, -blen);
      g.lineTo(bw * 0.78, -blen + 13);
      g.lineTo(bw, -2.5);
      g.closePath(); g.fill(); g.stroke();
      // Glowing rune core down center of blade
      g.strokeStyle = col; g.lineWidth = big ? 2.0 : 1.5;
      g.beginPath(); g.moveTo(0, -6); g.lineTo(0, -blen + 10); g.stroke();
    }

    // Glowing star flare on blade tip when charging
    let tipLocalX = 0, tipLocalY = -62;
    if (pal.wType === 'greatsword') tipLocalY = -74;
    else if (pal.wType === 'spear') tipLocalY = -82;
    else if (pal.wType === 'axe') tipLocalY = -62;
    else if (pal.wType === 'bow') { tipLocalX = 0; tipLocalY = -48; }
    else if (pal.wType === 'daggers') tipLocalY = -48;

    if (glowBoost > 0.35) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      const sg = g.createRadialGradient(tipLocalX, tipLocalY, 1, tipLocalX, tipLocalY, 20 + Math.sin(t * 22) * 4);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.4, col);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sg;
      g.beginPath(); g.arc(tipLocalX, tipLocalY, 20 + Math.sin(t * 22) * 4, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    g.restore();

    // Return world-relative tip coordinates inside hero space (before face flip)
    return {
      x: hx + tipLocalX * Math.cos(angle) - tipLocalY * Math.sin(angle),
      y: hy + tipLocalX * Math.sin(angle) + tipLocalY * Math.cos(angle)
    };
  }

  // Forward Kinematics for 2-segment human leg (0 = down, + = forward right, knee bends BACK -)
  function solveLeg(hx, hy, thighLen, shinLen, hipAng, kneeBend) {
    const kx = hx + Math.sin(hipAng) * thighLen;
    const ky = hy + Math.cos(hipAng) * thighLen;
    const shinAng = hipAng - Math.max(0, kneeBend);
    const ax = kx + Math.sin(shinAng) * shinLen;
    const ay = ky + Math.cos(shinAng) * shinLen;
    return { hx, hy, kx, ky, ax, ay, shinAng };
  }

  // Forward Kinematics for 2-segment human arm (0 = down, + = forward right, elbow bends FORWARD +)
  function solveArm(sx, sy, upLen, loLen, shAng, elbowBend) {
    const ex = sx + Math.sin(shAng) * upLen;
    const ey = sy + Math.cos(shAng) * upLen;
    const foreAng = shAng + elbowBend;
    const wx = ex + Math.sin(foreAng) * loLen;
    const wy = ey + Math.cos(foreAng) * loLen;
    return { sx, sy, ex, ey, wx, wy, foreAng };
  }

  // Slightly tint colors to match selected outfit style (ريفي / متمدن / قروي)
  function applyStylePalette(base, styleId) {
    if (styleId === 'urban') return { ...base, cape: '#1e3a8a', armorHi: '#bae6fd', capeEdge: '#38bdf8' };
    if (styleId === 'villager') return { ...base, armor: '#c09058', cape: '#5f7236', capeEdge: '#fde68a' };
    return base;
  }

  window.AnimePuppet = {
    registerSpriteSheet,
    hasSpriteSheet(heroId, stateName) {
      return !!(spriteSheets[heroId] && spriteSheets[heroId][stateName]);
    },

    draw(g, fallbackImg, p, hero, styleObj, t, opts = {}) {
      const heroId = (hero && hero.id) || 'teoman';
      const face = p.face < 0 ? -1 : 1;
      const targetH = opts.height || 150;

      // 1) Play REAL hand-drawn 4-frame side-profile anime sprite sheets whenever registered (v8.0.0)!
      const stName = pickSpriteState(p, heroId);
      if (stName) {
        const keyLookup = stName === 'idle_from_attack' ? 'attack' : (stName === 'idle_from_run' ? 'run' : stName);
        const sheet = spriteSheets[heroId] && spriteSheets[heroId][keyLookup];
        if (sheet) {
          const tip = drawSpriteFrame(g, sheet, stName, p, t, targetH, face, hero, styleObj);
          if (tip) return tip;
        }
      }

      // 2) For heroes without multi-frame sprite sheets yet (bedromen, noyan, sezen),
      //    render their REAL, FULL, UN-CUT Genshin Impact illustrated anime body!
      //    ZERO detached cutout head, ZERO cartoon vector body — head & body are ALWAYS 100% locked together!
      const pal = HERO_PALETTES[heroId] || HERO_PALETTES.teoman;
      const glowCol = (hero && hero.accentTint) || pal.wCol || '#fbbf24';
      let portrait = fallbackImg;
      if (!portrait || !portrait.complete || portrait.naturalWidth === 0) {
        portrait = headImages['__full_' + heroId];
        if (!portrait) {
          portrait = new Image();
          portrait.src = `./assets/hero_${heroId}.png`;
          headImages['__full_' + heroId] = portrait;
        }
      }

      const groundY = 16;
      const jumpZ = Math.max(0, p.z || 0);
      const airborne = !p.grounded && jumpZ > 4;
      const kneeBend = Math.max(0, Math.min(1, p.kneeBend || 0));
      const torsoLean = typeof p.torsoLean === 'number' ? p.torsoLean : 0;
      const cyc = p.runCycle || 0;
      const spd = p.speedRatio || 0;
      const moving = !!p.moving && spd > 0.08;
      const crouching = !!p.crouching && !p.charging && !(p.swingTimer > 0) && !(p.kickTimer > 0);
      const bowAmt = p.bowTimer > 0 ? Math.sin((1 - p.bowTimer / (p.bowDur || 1.25)) * Math.PI) : 0;
      const isRaiseHold = !!p.charging;
      const liftY = (p.raiseLift || 0) * (isRaiseHold ? 0.85 : 0.6);

      // Unified 360° heading (shortest-arc smoothed from joystick/aim!)
      const heading = typeof p.heading === 'number'
        ? p.heading
        : (moving ? Math.atan2(p.moveDirY || 0, p.moveDirX || face) : (face < 0 ? Math.PI : 0));
      const hSin = Math.sin(heading);
      const hCos = Math.cos(heading);

      let bobY = 0;
      let bodyPitch = 0;
      let sxDyn = 1;
      let syDyn = 1;
      let lungeX = 0;
      let slashData = null;

      if (moving) {
        // Exact same graceful stride bounce, lean & breathing rhythm as Lucy!
        const bounce = Math.abs(Math.sin(p.walkCycle || cyc));
        bobY = -bounce * (4.2 * spd);
        bodyPitch = 0.035 * spd + hSin * Math.abs(hCos) * 0.06 * spd;
        sxDyn = 1 + bounce * 0.014 * spd;
        syDyn = 1 - bounce * 0.016 * spd;
      } else if (isRaiseHold) {
        const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
        bobY = -4 * ch + Math.sin(t * 14) * 1.1;
        bodyPitch = -0.08 * ch;
        syDyn = 1 + 0.04 * ch;
      } else if (p.kickTimer > 0) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        const ks = Math.sin(k * Math.PI);
        bobY = -10 * ks;
        lungeX = face * 14 * ks;
        bodyPitch = -0.14 * ks;
      } else if (p.swingTimer > 0) {
        const s = 1 - p.swingTimer / (p.swingDur || 0.24);
        const combo = p.lastCombo || 1;
        const punch = Math.sin(s * Math.PI);
        lungeX = face * 12 * punch;
        bodyPitch = p.isHeavySlam ? lerp(-0.14, 0.16, s) : (combo === 2 ? lerp(0.12, -0.1, s) : lerp(-0.08, 0.14, s));
        slashData = { combo, sp: s, heavy: !!p.isHeavySlam };
      } else {
        // Calm living breathing idle
        const br = Math.sin(t * 2.4);
        syDyn = 1 + br * 0.018;
        sxDyn = 1 - br * 0.01;
        bodyPitch = Math.sin(t * 1.2) * 0.015;
      }

      if (crouching) {
        sxDyn *= 1.07;
        syDyn *= 0.82;
        bodyPitch += 0.10;
      }
      if (bowAmt > 0.01) {
        bodyPitch += bowAmt * 0.44;
      }
      if (p.hitFlash > 0) {
        bodyPitch -= 0.11;
      }

      const isSprinting = !!p.isSprinting && moving;
      const isDashing = p.dashTimer > 0;
      const rawYaw = typeof p.displayYaw === 'number' ? p.displayYaw : face;
      const yawMag = Math.max(0.32, Math.abs(rawYaw));
      const sprintBoost = isDashing ? 0.16 : (isSprinting ? 0.085 : 0);
      const diagLean = moving ? (hSin * Math.abs(hCos) * 0.06 * spd) : 0;
      const depthX360 = moving ? (1 - Math.abs(hSin) * 0.08 * spd) : 1;
      const depthY360 = moving ? (1 + hSin * 0.025 * spd) : 1;
      const swirlX = (p.swingTimer > 0 && p.lastCombo === 3)
        ? Math.cos((1 - p.swingTimer / (p.swingDur || 0.24)) * Math.PI * 2)
        : 1;
      const safeSwirl = Math.abs(swirlX) < 0.28 ? (swirlX < 0 ? -0.28 : 0.28) : swirlX;
      bodyPitch += sprintBoost + diagLean;
      const cfg = (typeof window !== 'undefined' && window.GAME_CONFIG) || null;
      const sqX = typeof p.squashX === 'number' ? p.squashX : 1;
      const sqY = typeof p.squashY === 'number' ? p.squashY : 1;
      const turnLean = typeof p.turnLean === 'number' ? p.turnLean : 0;
      const breathAmp = (cfg && cfg.player && cfg.player.breathAmp) || 0.018;
      const breathRate = (cfg && cfg.player && cfg.player.breathRate) || 2.4;
      const idleBreath = (!moving && !isDashing && !isRaiseHold) ? (Math.sin(t * breathRate) * breathAmp) : 0;
      bodyPitch += torsoLean * 0.72 + turnLean * face;
      if (kneeBend > 0.02) {
        sxDyn *= 1 + kneeBend * (airborne ? 0.04 : 0.06);
        syDyn *= 1 - kneeBend * (airborne ? 0.08 : 0.11);
      }
      const dashStretchX = isDashing ? 1.12 : (isSprinting ? 1.04 : 1);
      const dashStretchY = isDashing ? 0.90 : 1;
      const sx = sxDyn * sqX * yawMag * depthX360 * dashStretchX * (p.turnPop || 1) * safeSwirl;
      const sy = (syDyn + idleBreath) * sqY * depthY360 * dashStretchY;
      const drawH = targetH * 1.12;
      const drawW = (portrait && portrait.naturalWidth > 0)
        ? drawH * (portrait.naturalWidth / portrait.naturalHeight)
        : drawH * 0.72;

      // 1) Dynamic Ground Contact Shadow + Minimalist Genshin Directional Ring (planted on ground!)
      const totalAir = Math.max(0, liftY - bobY + jumpZ);
      const airScale = Math.max(0.36, 1 - totalAir / 165);
      g.save();
      g.fillStyle = 'rgba(0,0,0,0.42)';
      g.beginPath();
      g.ellipse(0, groundY, 30 * airScale, 10 * airScale, 0, 0, Math.PI * 2);
      g.fill();
      drawCompass360(g, groundY, heading, glowCol, pal.wEdge || '#fff7d6', moving || isDashing, 38);
      g.restore();

      // 1B) Curving Elemental Wind Ribbons during Fast Sprint / Dash / Jump
      if (airborne && Math.abs(p.vz || 0) > 120) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.translate(0, groundY - jumpZ + 10);
        g.scale(1, 0.36);
        g.strokeStyle = glowCol;
        g.globalAlpha = Math.min(0.65, Math.abs(p.vz) / 620);
        g.lineWidth = 4;
        g.beginPath(); g.arc(0, 0, 32 + Math.sin(t * 24) * 4, 0, Math.PI * 2); g.stroke();
        g.restore();
      }
      if ((moving && (isSprinting || spd > 0.72)) || isDashing) {
        g.save();
        g.translate(0, groundY - jumpZ - drawH * 0.42);
        g.rotate(heading);
        g.globalCompositeOperation = 'lighter';
        const wLen = isDashing ? 92 : (isSprinting ? 74 : 50);
        for (let i = -1; i <= 1; i++) {
          const yOff = i * 16 + Math.sin(t * 16 + i * 2) * 3;
          g.strokeStyle = i === 0 ? (pal.wEdge || '#fff') : glowCol;
          g.globalAlpha = isDashing ? 0.65 : (isSprinting ? 0.45 : 0.25);
          g.lineWidth = i === 0 ? 3.0 : 2.0;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(-6, yOff);
          g.quadraticCurveTo(-wLen * 0.5, yOff + Math.sin(t * 14 + i) * 6, -wLen, yOff * 0.5);
          g.stroke();
        }
        g.restore();
      }

      // 2) Samurai Rune Circle + Elemental Pillar during Heavy Raise Hold
      if (isRaiseHold) {
        const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
        g.save();
        g.globalCompositeOperation = 'lighter';
        const beamW = 54 + ch * 16;
        const beamH = drawH + liftY + 60;
        g.translate(0, groundY - beamH * 0.45);
        g.scale(1, (beamH * 0.6) / beamW);
        const pil = g.createRadialGradient(0, 0, 4, 0, 0, beamW);
        pil.addColorStop(0, glowCol + '64');
        pil.addColorStop(0.5, glowCol + '28');
        pil.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = pil;
        g.beginPath(); g.arc(0, 0, beamW, 0, Math.PI * 2); g.fill();
        g.restore();

        g.save();
        g.translate(0, groundY); g.scale(1, 0.42); g.rotate(t * 2.5);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = pal.wEdge || '#fff7d6'; g.lineWidth = 3;
        g.beginPath(); g.arc(0, 0, 56, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = glowCol; g.lineWidth = 2; g.setLineDash([12, 8]);
        g.beginPath(); g.arc(0, 0, 42, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
        g.restore();
      }

      // 3) Sakura Petals during Samurai Honor Bow
      if (bowAmt > 0.08) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) {
          const px = Math.sin(t * 2.4 + i * 1.4) * 38 + face * 14;
          const py = -112 + ((t * 42 + i * 24) % 128);
          g.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#fde68a';
          g.globalAlpha = bowAmt * 0.9;
          g.beginPath(); g.ellipse(px, py, 4.8, 2.3, t * 2 + i, 0, Math.PI * 2); g.fill();
        }
        g.restore();
      }

      // 3B) Dynamic Speed-Synced Trailing Scarf / Cape Ribbon
      if (moving || isDashing) {
        drawFlowingScarf(g, -face * 6, groundY - jumpZ - drawH * 0.66 + bobY, heading, Math.min(1.25, spd + (isDashing ? 0.4 : 0) + (airborne ? 0.35 : 0)), cyc, t, pal.cape || glowCol, pal.capeEdge || '#fde68a', 44);
      }

      // 4) Real Articulated Genshin Hero Illustration:
      //    Separated Left Leg & Right Leg swinging via ctx.save()/translate()/rotate(±Math.sin(walkCycle)*0.4)
      //    + Torso & Head bouncing via Math.abs(Math.sin(walkCycle)) (ZERO detached head!)
      const pActualSpd = Math.hypot(p.vx || 0, p.vy || 0);
      const pWalk = typeof p.walkCycle === 'number' ? p.walkCycle : (p.runCycle || 0);
      const legSwing = (pActualSpd > 5 || moving) ? Math.sin(pWalk) * 0.4 : 0;
      const walkBounce = (pActualSpd > 5 || moving) ? -Math.abs(Math.sin(pWalk)) * (5.5 * Math.min(1.2, Math.max(0.35, spd || pActualSpd / 200))) : 0;

      // Exact hip + KNEE split & leg x-regions per hero (keeps weapons intact with upper torso!)
      const legSpec = (heroId === 'noyan')
        ? { hipFrac: 0.58, kneeFrac: 0.78, leftX0: 0.30, splitX: 0.52, rightX1: 0.88, keepLeftX: 0.30 }
        : (heroId === 'sezen')
          ? { hipFrac: 0.56, kneeFrac: 0.77, leftX0: 0.28, splitX: 0.56, rightX1: 0.86, keepLeftX: 0 }
          : { hipFrac: 0.62, kneeFrac: 0.80, leftX0: 0.14, splitX: 0.48, rightX1: 0.86, keepLeftX: 0 };

      const kneeDrop = airborne ? 0 : kneeBend * 6.5;
      g.save();
      g.translate(lungeX, groundY - jumpZ - liftY + 6 + bobY + walkBounce + kneeDrop);
      if (p.flipAngle) {
        g.translate(0, -drawH * 0.45);
        g.rotate(p.flipAngle);
        g.translate(0, drawH * 0.45);
      }
      g.scale(face * sx, sy);
      if (bodyPitch) {
        const pivotY = bowAmt > 0.01 ? -drawH * 0.25 : -drawH * 0.30;
        g.translate(0, pivotY);
        g.rotate(bodyPitch);
        g.translate(0, -pivotY);
      }
      if (isRaiseHold) g.translate(Math.sin(t * 36) * 0.9, 0);
      g.filter = p.hitFlash > 0 ? 'brightness(2.6) saturate(0.2)' : ((styleObj && styleObj.filter) || 'none');

      if (portrait && portrait.complete && portrait.naturalWidth > 0) {
        const sw = portrait.naturalWidth;
        const sh = portrait.naturalHeight;
        const hipSy = sh * legSpec.hipFrac;
        const hipDy = -drawH * (1 - legSpec.hipFrac);
        const legH = drawH * (1 - legSpec.hipFrac);
        const legSh = sh * (1 - legSpec.hipFrac);
        const lx0 = sw * legSpec.leftX0;
        const sxMid = sw * legSpec.splitX;
        const rx1 = sw * legSpec.rightX1;

        const kneeSy = sh * legSpec.kneeFrac;
        const thighSh = kneeSy - hipSy;
        const shinSh = sh - kneeSy;
        const thighH = drawH * (legSpec.kneeFrac - legSpec.hipFrac);
        const shinH = drawH * (1 - legSpec.kneeFrac);
        const crouchAmt = crouching ? 0.55 : 0;
        const walkActive = (pActualSpd > 5 || moving);

        // True 2-segment Hip -> Thigh -> KNEE JOINT -> Shin/Boot angles!
        // Facing RIGHT (+1): forward thigh lifts (-angle? Wait: canvas Y-down +rotate = CW = LEFT/back; -rotate = CCW = RIGHT/forward)
        // So lifting thigh forward = negative angle; bending knee BACK = positive angle!
        const lHipAng = airborne
          ? (-0.42 - kneeBend * 0.25)
          : (walkActive ? -Math.sin(pWalk) * 0.44 : -crouchAmt * 0.48);
        const rHipAng = airborne
          ? (0.28 + kneeBend * 0.16)
          : (walkActive ? Math.sin(pWalk) * 0.44 : -crouchAmt * 0.34);
        const lKneeBend = airborne
          ? (0.72 + kneeBend * 0.25)
          : (walkActive ? Math.max(0.06, Math.sin(pWalk + 0.9) * 0.56 + kneeBend * 0.22) : crouchAmt * 0.85);
        const rKneeBend = airborne
          ? (0.58 + kneeBend * 0.22)
          : (walkActive ? Math.max(0.06, Math.sin(pWalk + Math.PI + 0.9) * 0.56 + kneeBend * 0.22) : crouchAmt * 0.65);

        const drawArticulatedLeg = (sx0, sWidth, hipAng, kBend) => {
          const legW = sWidth * (drawW / sw);
          const pivotX = -drawW / 2 + ((sx0 + sWidth * 0.5) / sw) * drawW;
          g.save();
          g.translate(pivotX, hipDy);
          g.rotate(hipAng);
          // Upper Thigh (Hip -> Knee)
          g.drawImage(portrait, sx0, hipSy - 4, sWidth, thighSh + 8, -legW / 2, -4, legW, thighH + 8);
          // True Knee Joint Pivot -> Lower Shin & Boot bends backward cleanly!
          g.translate(0, thighH - 1);
          g.rotate(kBend);
          g.drawImage(portrait, sx0, kneeSy - 4, sWidth, shinSh + 4, -legW / 2, -4, legW, shinH + 4);
          g.restore();
        };

        if (walkActive || airborne || kneeBend > 0.05 || crouching) {
          // Back/Left articulated leg with real bending knee
          drawArticulatedLeg(lx0, sxMid - lx0, lHipAng, lKneeBend);
          // Front/Right articulated leg with real bending knee
          drawArticulatedLeg(sxMid, rx1 - sxMid, rHipAng, rKneeBend);

          // Keep Noyan's spear shaft connected seamlessly to upper body/hand
          if (legSpec.keepLeftX > 0) {
            const kw = sw * legSpec.keepLeftX;
            g.drawImage(portrait, 0, hipSy - 2, kw, legSh + 2, -drawW / 2, hipDy - 2, (kw / sw) * drawW, legH + 2);
          }

          // UPPER TORSO + ARMS + HEAD (opposite subtle counter-sway synced to walkCycle!)
          const armCounter = -legSwing * 0.14;
          g.save();
          g.translate(0, hipDy);
          g.rotate(armCounter);
          g.drawImage(portrait, 0, 0, sw, hipSy + 4, -drawW / 2, -drawH * legSpec.hipFrac, drawW, drawH * legSpec.hipFrac + 4);
          g.restore();
        } else {
          // Idle: draw crisp full un-split Genshin portrait
          g.drawImage(portrait, -drawW / 2, -drawH, drawW, drawH);
        }
      }
      if (p.hitFlash > 0) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.56;
        g.fillStyle = '#fffbeb';
        g.beginPath(); g.ellipse(0, -drawH * 0.48, drawW * 0.28, drawH * 0.40, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      g.restore();

      // 5) Elemental Crescent Slash Ribbon (follows 360° attack heading!)
      if (slashData) {
        const { combo, sp, heavy } = slashData;
        const alpha = Math.sin(sp * Math.PI);
        const r = heavy ? 86 : (combo === 3 ? 78 : 70);
        const startA = combo === 2 ? 0.8 : (combo === 3 ? 0 : -1.55);
        const endA = combo === 2 ? -1.4 : (combo === 3 ? Math.PI * 2 : 0.75);
        const curA = startA + (endA - startA) * (1 - Math.pow(1 - sp, 2.5));
        const tailA = curA + (combo === 2 ? 1.15 : -1.15);
        g.save();
        g.translate(lungeX, groundY - jumpZ - drawH * 0.45 - liftY + bobY);
        g.rotate(heading);
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        g.strokeStyle = pal.wCol;
        g.globalAlpha = alpha * 0.85;
        g.lineWidth = heavy ? 20 : 14;
        g.beginPath(); g.arc(0, 0, r, Math.min(tailA, curA), Math.max(tailA, curA)); g.stroke();
        g.strokeStyle = pal.wEdge;
        g.globalAlpha = alpha * 0.95;
        g.lineWidth = heavy ? 6 : 4;
        g.beginPath(); g.arc(0, 0, r + 3, Math.min(tailA, curA), Math.max(tailA, curA)); g.stroke();
        g.restore();
      }

      // 6) Golden Wind Vortex during High Kick
      if (p.kickTimer > 0) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        g.save();
        g.translate(lungeX + face * 26, groundY - jumpZ - drawH * 0.32 - liftY + bobY);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = '#ffe6a3';
        g.globalAlpha = 0.9 * Math.sin(k * Math.PI);
        g.lineWidth = 8.5; g.lineCap = 'round';
        g.beginPath(); g.ellipse(0, 0, 52 + k * 24, 18 + k * 7, -0.22 * face, -Math.PI * 0.4, Math.PI * 0.9); g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 3.2;
        g.beginPath(); g.ellipse(0, 0, 44 + k * 20, 12 + k * 5, -0.22 * face, -Math.PI * 0.3, Math.PI * 0.78); g.stroke();
        g.restore();
      }

      return {
        x: isRaiseHold ? face * 14 : Math.cos(heading) * 48,
        y: isRaiseHold ? -drawH - jumpZ - liftY + 12 + bobY : -drawH * 0.48 - jumpZ - liftY + bobY + Math.sin(heading) * 14
      };
    }
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clampAngle(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  // Crisp 360° directional compass ring beneath hero (cardinal ticks + active arc + glowing pointer)
  function drawCompass360(g, groundY, heading, glowCol, edgeCol, active, r) {
    g.save();
    g.translate(0, groundY);
    g.scale(1, 0.42);
    g.globalCompositeOperation = 'lighter';
    // Subtle full 360° base ring
    g.strokeStyle = glowCol;
    g.globalAlpha = active ? 0.34 : 0.16;
    g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    // 4 cardinal ticks (N / E / S / W)
    g.globalAlpha = active ? 0.46 : 0.22;
    for (let i = 0; i < 4; i++) {
      const ca = i * Math.PI * 0.5;
      g.beginPath();
      g.moveTo(Math.cos(ca) * (r - 4), Math.sin(ca) * (r - 4));
      g.lineTo(Math.cos(ca) * (r + 3), Math.sin(ca) * (r + 3));
      g.stroke();
    }
    // Bright directional heading arc & sharp needle pointer
    g.rotate(heading);
    g.strokeStyle = glowCol;
    g.globalAlpha = active ? 0.85 : 0.45;
    g.lineWidth = 3.5;
    g.beginPath(); g.arc(0, 0, r, -0.7, 0.7); g.stroke();
    g.fillStyle = edgeCol || '#fff7d6';
    g.globalAlpha = active ? 0.96 : 0.65;
    g.beginPath(); g.moveTo(r + 12, 0); g.lineTo(r - 2, -8); g.lineTo(r + 2, 0); g.lineTo(r - 2, 8); g.closePath(); g.fill();
    g.restore();
  }

  // Dynamic speed-reactive flowing cape/scarf ribbon anchored behind shoulders
  function drawFlowingScarf(g, anchorX, anchorY, heading, spd, cyc, t, col, edgeCol, lenBase) {
    const wave1 = Math.sin(cyc * 1.4 || t * 3.0) * (4 + 9 * spd);
    const wave2 = Math.cos((cyc * 1.9) || t * 3.4) * (5 + 11 * spd);
    const len = lenBase * (0.45 + 0.95 * spd);
    const backAng = heading + Math.PI;
    const dx = Math.cos(backAng), dy = Math.sin(backAng) * 0.45;
    const px = -dy, py = dx;
    g.save();
    g.globalAlpha = 0.72 + Math.min(0.25, spd * 0.2);
    g.beginPath();
    g.moveTo(anchorX, anchorY - 4);
    g.quadraticCurveTo(
      anchorX + dx * len * 0.5 + px * wave1,
      anchorY + dy * len * 0.5 + py * wave1 - 3,
      anchorX + dx * len + px * wave2,
      anchorY + dy * len + py * wave2 + 4
    );
    g.quadraticCurveTo(
      anchorX + dx * len * 0.55 + px * (wave1 * 0.45),
      anchorY + dy * len * 0.55 + py * (wave1 * 0.45) + 8,
      anchorX,
      anchorY + 6
    );
    g.closePath();
    g.fillStyle = col;
    g.fill();
    g.strokeStyle = edgeCol;
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();
  }
})();
