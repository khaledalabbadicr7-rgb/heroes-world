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

  // ===== Auto-Register Hand-Drawn Multi-Frame Anime Sprite Sheets (v8.0.0) =====
  const V8_SPRITES = [
    ['teoman', 'run',    './assets/sprites/teoman_run.png?v=8.0.0',    { scale: 1.18, idleFrame: 0 }],
    ['teoman', 'attack', './assets/sprites/teoman_attack.png?v=8.0.0', { scale: 1.24, idleFrame: 3 }],
    ['teoman', 'kick',   './assets/sprites/teoman_kick.png?v=8.0.0',   { scale: 1.18 }],
    ['lucy',   'run',    './assets/sprites/lucy_run.png?v=8.0.0',      { scale: 1.18, idleFrame: 0 }],
    ['lucy',   'attack', './assets/sprites/lucy_attack.png?v=8.0.0',   { scale: 1.24, idleFrame: 3 }],
    ['bousy',  'run',    './assets/sprites/bousy_run.png?v=8.0.0',     { scale: 1.18, idleFrame: 0 }],
    ['bousy',  'attack', './assets/sprites/bousy_attack.png?v=8.0.0',  { scale: 1.22, idleFrame: 3 }],
    ['lolita', 'run',    './assets/sprites/lolita_run.png?v=8.0.0',    { scale: 1.18, idleFrame: 0 }],
    ['lolita', 'attack', './assets/sprites/lolita_attack.png?v=8.0.0', { scale: 1.24, idleFrame: 3 }],
    ['misa',   'run',    './assets/sprites/misa_run.png?v=8.0.0',      { scale: 1.18, idleFrame: 0 }],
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
    if (p.moving && (p.speedRatio || 0) > 0.08 && hs.run) return 'run';
    if (hs.idle) return 'idle';
    if (hs.attack) return 'idle_from_attack';
    if (hs.run) return 'idle_from_run';
    return null;
  }

  // Exact per-sheet neck-pivot head rig specs (in 260x240 cell pixel coords)
  // Splits head/face/hair from body/shoulders/weapons ONCE on offscreen canvases
  // so the head pivots genuinely around the neck with ZERO double-head or weapon warping!
  const HEAD_RIG_SPECS = {
    teoman_run: {
      frames: [[158, 56], [156, 61], [160, 59], [164, 61]],
      backHairX: 50, backHairBotY: 22, shoulderX: 14, shoulderY: 10, frontX: 26, chinFrontX: 14, neckR: 6.5, headUp: 52, neckCol: '#d6ab88',
      strideBob: [4, 2, -3, -6]
    },
    lucy_run: {
      frames: [[136, 58], [138, 60], [146, 58], [144, 59]],
      backHairX: 62, backHairBotY: 16, shoulderX: 14, shoulderY: 10, frontX: 24, chinFrontX: 13, neckR: 6.5, headUp: 52, neckCol: '#eac3a6',
      strideBob: [4, 2, -3, -6]
    },
    bousy_run: {
      frames: [[145, 58], [144, 59], [145, 58], [148, 59]],
      backHairX: 28, backHairBotY: 10, shoulderX: 15, shoulderY: 10, frontX: 26, chinFrontX: 14, neckR: 6.5, headUp: 52, neckCol: '#ecc6a8',
      strideBob: [4, 2, -3, -6]
    },
    lolita_run: {
      frames: [[142, 60], [148, 61], [142, 60], [146, 61]],
      backHairX: 22, backHairBotY: 12, shoulderX: 14, shoulderY: 10, frontX: 22, chinFrontX: 12, neckR: 6, headUp: 52, neckCol: '#eed0bc',
      strideBob: [4, 2, -3, -6]
    },
    misa_run: {
      frames: [[148, 59], [142, 60], [146, 59], [156, 60]],
      backHairX: 30, backHairBotY: 16, shoulderX: 14, shoulderY: 10, frontX: 24, chinFrontX: 13, neckR: 6.5, headUp: 52, neckCol: '#ecc6aa',
      strideBob: [4, 2, -3, -6]
    },
    teoman_kick: {
      frames: [[146, 68], [134, 58], null, [144, 68]],
      backHairX: 38, backHairBotY: 18, shoulderX: 14, shoulderY: 10, frontX: 24, chinFrontX: 13, neckR: 6.5, headUp: 52, neckCol: '#d6ab88'
    },
    teoman_attack: {
      frames: [null, null, null, [113, 108]],
      backHairX: 30, backHairBotY: 16, shoulderX: 13, shoulderY: 10, frontX: 22, chinFrontX: 12, neckR: 6, headUp: 46, neckCol: '#d6ab88'
    },
    lucy_attack: {
      frames: [null, null, null, [126, 112]],
      backHairX: 46, backHairBotY: 14, shoulderX: 13, shoulderY: 10, frontX: 22, chinFrontX: 12, neckR: 6, headUp: 46, neckCol: '#eac3a6'
    },
    bousy_attack: {
      frames: [null, null, null, [126, 82]],
      backHairX: 26, backHairBotY: 10, shoulderX: 14, shoulderY: 9, frontX: 24, chinFrontX: 13, neckR: 6, headUp: 46, neckCol: '#ecc6a8'
    },
    lolita_attack: {
      frames: [null, null, null, [124, 112]],
      backHairX: 22, backHairBotY: 12, shoulderX: 13, shoulderY: 9, frontX: 20, chinFrontX: 11, neckR: 5.5, headUp: 46, neckCol: '#eed0bc'
    }
  };

  const splitFrameCache = {};
  function getSplitHeadBody(img, cacheKey, colIdx, rowIdx, fw, fh, spec, neckPt) {
    if (splitFrameCache[cacheKey]) return splitFrameCache[cacheKey];
    const cw = Math.round(fw);
    const ch = Math.round(fh);
    const [nx, ny] = neckPt;

    // Build feathered contoured head+hair mask (keeps shoulders/weapons outside!)
    const maskC = document.createElement('canvas');
    maskC.width = cw; maskC.height = ch;
    const mc = maskC.getContext('2d');
    if ('filter' in mc) mc.filter = 'blur(1.1px)';
    mc.fillStyle = '#fff';
    mc.beginPath();
    mc.moveTo(nx - spec.backHairX, Math.max(0, ny - spec.headUp));
    mc.lineTo(nx + spec.frontX + 2, Math.max(0, ny - spec.headUp));
    mc.lineTo(nx + spec.frontX, ny - 10);
    mc.lineTo(nx + spec.chinFrontX, ny + 1);
    mc.lineTo(nx + 5, ny + 5);
    mc.lineTo(nx - 6, ny + 5);
    mc.lineTo(nx - spec.shoulderX, ny - spec.shoulderY);
    mc.lineTo(nx - spec.backHairX, ny - spec.backHairBotY);
    mc.closePath();
    mc.fill();
    mc.beginPath();
    mc.arc(nx, ny, spec.neckR, 0, Math.PI * 2);
    mc.fill();
    if ('filter' in mc) mc.filter = 'none';

    const bodyC = document.createElement('canvas');
    bodyC.width = cw; bodyC.height = ch;
    const bc = bodyC.getContext('2d');
    bc.drawImage(img, colIdx * fw, rowIdx * fh, fw, fh, 0, 0, cw, ch);
    bc.globalCompositeOperation = 'destination-out';
    bc.drawImage(maskC, 0, 0);
    bc.globalCompositeOperation = 'source-over';

    const headC = document.createElement('canvas');
    headC.width = cw; headC.height = ch;
    const hc = headC.getContext('2d');
    hc.drawImage(img, colIdx * fw, rowIdx * fh, fw, fh, 0, 0, cw, ch);
    hc.globalCompositeOperation = 'destination-in';
    hc.drawImage(maskC, 0, 0);
    hc.globalCompositeOperation = 'source-over';

    const entry = { bodyC, headC, nx, ny, cw, ch, neckCol: spec.neckCol };
    splitFrameCache[cacheKey] = entry;
    return entry;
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
    const isRunning = stateKey === 'run' && p.moving && (p.speedRatio || 0) > 0.08;
    const spd = isRunning ? Math.min(1, Math.max(0.25, p.speedRatio || 0.85)) : 0;
    const cyc = p.runCycle || 0;

    if (stateKey === 'idle_from_attack') {
      frameIdx = sheet.idleFrame != null ? sheet.idleFrame : (total - 1);
    } else if (stateKey === 'idle_from_run') {
      frameIdx = sheet.idleFrame != null ? sheet.idleFrame : 0;
    } else if (p.kickTimer > 0) {
      const k = 1 - p.kickTimer / (p.kickDur || 0.34);
      frameIdx = Math.min(total - 1, Math.floor(k * total));
    } else if (p.charging) {
      frameIdx = 0; // Frame 0 = BOTH HANDS RAISING SWORD/STAFF/BOW HIGH OVERHEAD!
      isRaiseHold = true;
    } else if (p.swingTimer > 0) {
      const s = 1 - p.swingTimer / (p.swingDur || 0.24);
      if (p.isHeavySlam) frameIdx = Math.min(total - 1, 1 + Math.floor(s * (total - 1)));
      else frameIdx = Math.min(total - 1, Math.floor(s * total));
    } else if (isRunning) {
      frameIdx = Math.floor(cyc * 1.15) % total;
      if (frameIdx < 0) frameIdx += total;
    } else {
      frameIdx = sheet.idleFrame != null ? sheet.idleFrame : 0;
    }

    const colIdx = frameIdx % cols;
    const rowIdx = Math.floor(frameIdx / cols);
    const heroId = (hero && hero.id) || 'teoman';
    const pal = HERO_PALETTES[heroId] || HERO_PALETTES.teoman;
    const glowCol = (hero && hero.accentTint) || pal.wCol || '#fbbf24';

    // Map derived idle state back to the actual sprite sheet spec key
    const sheetState = stateKey === 'idle_from_attack' ? 'attack'
      : (stateKey === 'idle_from_run' ? 'run' : stateKey);
    const specKey = `${heroId}_${sheetState}`;
    const rigSpec = HEAD_RIG_SPECS[specKey];
    const neckPt = (rigSpec && rigSpec.frames) ? rigSpec.frames[frameIdx] : null;

    const drawH = targetH * (sheet.scale || 1.16);
    const drawW = drawH * (fw / fh);
    const groundY = 16;
    const liftY = (p.raiseLift || 0) * (isRaiseHold ? 0.85 : 0.6);

    // ===== Whole-Body Natural Athletic Motion =====
    let bobY = 0;
    let bodyPitch = 0;
    let sxDyn = 1;
    let syDyn = 1;
    let headAngleDeg = 0;
    let headShiftX = 0;
    let headShiftY = 0;

    if (isRunning) {
      const strideBob = (rigSpec && rigSpec.strideBob) ? rigSpec.strideBob[frameIdx] : 0;
      const bounce = Math.sin(cyc * 2.3 - 0.5);
      // Real double-bounce vertical sprint motion so hero springs off the ground!
      bobY = bounce * (4.5 + 3.4 * spd) + strideBob * 0.72 * spd;
      bodyPitch = 0.05 * spd + Math.sin(cyc * 2.3) * 0.026 * spd;
      sxDyn = 1 - bounce * 0.022 * spd;
      syDyn = 1 + bounce * 0.026 * spd;
      // Unmistakable overlapping natural runner's head nod & bob behind footsteps!
      const nWave = Math.sin(cyc * 2.3 - 1.05);
      headAngleDeg = 5.5 * spd + nWave * (11.0 + 3.5 * spd);
      headShiftX = Math.cos(cyc * 2.3 - 0.9) * 2.1 * spd;
      headShiftY = Math.sin(cyc * 2.3 - 1.25) * 2.8 * spd;
    } else if (isRaiseHold) {
      const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
      bobY = -2.5 * ch + Math.sin(t * 14) * 1.1;
      bodyPitch = -0.095 * ch - 0.03;
      headAngleDeg = -14 * ch;
    } else if (p.kickTimer > 0) {
      const k = 1 - p.kickTimer / (p.kickDur || 0.34);
      const ks = Math.sin(k * Math.PI);
      bobY = -4 * ks;
      bodyPitch = -0.08 * ks;
      headAngleDeg = -14 * ks;
      headShiftX = -1.8 * ks;
    } else if (p.swingTimer > 0) {
      const s = 1 - p.swingTimer / (p.swingDur || 0.24);
      const combo = p.lastCombo || 1;
      bodyPitch = p.isHeavySlam ? lerp(-0.11, 0.14, s) : (combo === 2 ? lerp(0.08, -0.09, s) : lerp(-0.08, 0.12, s));
      headAngleDeg = bodyPitch * 75;
    } else {
      // Clearly alive breathing rise/fall + gentle head look-up/nod even when idle!
      const br = Math.sin(t * 2.6);
      bobY = br * 2.5;
      bodyPitch = Math.sin(t * 1.3) * 0.026;
      syDyn = 1 + br * 0.016;
      headAngleDeg = Math.sin(t * 2.15 - 0.6) * 10.5;
      headShiftY = Math.sin(t * 2.15 - 0.95) * 2.3;
      headShiftX = Math.sin(t * 1.25) * 1.4;
    }

    if (typeof p.aim === 'number' && !bowAmt && !isRaiseHold && !(p.swingTimer > 0) && !(p.kickTimer > 0)) {
      headAngleDeg += Math.sin(p.aim) * 5.0;
    }
    if (crouching) {
      sxDyn *= 1.07;
      syDyn *= 0.84;
      bodyPitch += 0.12;
      headAngleDeg += 15;
      headShiftY += 1.6;
    }
    if (bowAmt > 0.01) {
      bodyPitch += bowAmt * 0.42;
      headAngleDeg += bowAmt * 28;
      headShiftY += bowAmt * 2.0;
    }
    if (p.hitFlash > 0) {
      bodyPitch -= 0.09;
      headAngleDeg -= 20;
      headShiftX -= 2.2;
    }

    const sx = sxDyn * (p.turnPop || 1);
    const sy = syDyn;
    const tilt = bodyPitch;

    // 1. Dynamic Ground Contact Shadow (responds to stride bounce & jump lift!)
    const totalAir = Math.max(0, liftY - bobY);
    const airScale = Math.max(0.45, 1 - totalAir / 62);
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.44)';
    g.beginPath();
    g.ellipse(0, groundY, 30 * airScale, 10 * airScale, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();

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
        const px = Math.sin(t * 2.4 + i * 1.4) * 38 + face * 14;
        const py = -112 + ((t * 42 + i * 24) % 128);
        g.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#fde68a';
        g.globalAlpha = bowAmt * 0.9;
        g.beginPath(); g.ellipse(px, py, 4.8, 2.3, t * 2 + i, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }

    // 4. Render Articulated Hand-Drawn Multi-Frame Anime Sprite!
    g.save();
    g.translate(0, groundY - liftY + 8 + bobY);
    if (p.flipAngle) {
      g.translate(0, -drawH * 0.45);
      g.rotate(p.flipAngle);
      g.translate(0, drawH * 0.45);
    }
    g.scale(face * sx, sy);
    if (tilt) {
      // Pivot torso/bow lean around the hips/waist so boots stay anchored on the ground!
      const pivotY = bowAmt > 0.01 ? -drawH * 0.28 : -drawH * 0.34;
      g.translate(0, pivotY);
      g.rotate(tilt);
      g.translate(0, -pivotY);
    }
    if (isRaiseHold) {
      g.translate(Math.sin(t * 38) * 1.2, 0);
    }
    g.filter = p.hitFlash > 0 ? 'brightness(2.6) saturate(0.2)' : ((styleObj && styleObj.filter) || 'none');

    if (neckPt) {
      // Two-pass cached ball-and-socket head articulation!
      const cacheKey = `${specKey}_${frameIdx}`;
      const split = getSplitHeadBody(img, cacheKey, colIdx, rowIdx, fw, fh, rigSpec, neckPt);
      const px = -drawW / 2 + (split.nx / split.cw) * drawW;
      const py = -drawH + (split.ny / split.ch) * drawH;
      const unitX = drawW / split.cw;
      const unitY = drawH / split.ch;

      // Pass A: Body, shoulders, cape, legs & weapons stay razor-sharp & grounded
      g.drawImage(split.bodyC, -drawW / 2, -drawH, drawW, drawH);

      // Subtle shaded neck socket bridge prevents any gap at steep nods/bows
      g.fillStyle = split.neckCol || pal.skin;
      g.beginPath();
      g.ellipse(px, py + 0.5 * unitY, 4.2 * unitX, 5.2 * unitY, 0, 0, Math.PI * 2);
      g.fill();

      // Pass B: Rigid head/face/hair pivots smoothly around the exact neck joint!
      const headRad = (headAngleDeg * Math.PI) / 180;
      g.save();
      g.translate(px + headShiftX * unitX, py + headShiftY * unitY);
      g.rotate(headRad);
      g.translate(-px, -py);
      g.drawImage(split.headC, -drawW / 2, -drawH, drawW, drawH);
      g.restore();
    } else {
      g.drawImage(img, colIdx * fw, rowIdx * fh, fw, fh, -drawW / 2, -drawH, drawW, drawH);
    }

    g.filter = 'none';
    g.restore();

    return {
      x: isRaiseHold ? face * 14 : face * 48,
      y: isRaiseHold ? -drawH - liftY + 12 + bobY : -drawH * 0.48 - liftY + bobY
    };
  }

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
    if (glowBoost > 0.1) {
      g.shadowColor = col;
      g.shadowBlur = 10 + glowBoost * 16;
    }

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
    g.shadowBlur = 0;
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

      // 2) Otherwise render our smooth anatomical human rig with the hero's REAL anime head!
      const basePal = HERO_PALETTES[heroId] || HERO_PALETTES.teoman;
      const styleId = (styleObj && styleObj.id) || (p.styleId) || 'rural';
      const pal = applyStylePalette(basePal, styleId);
      const headImg = getHeadImage(heroId);

      const scale = (targetH / 148) * (pal.bulky > 1.15 ? 1.05 : 1.0);
      const thighLen = 31 * scale;
      const shinLen = 31 * scale;
      const torsoLen = 40 * scale;
      const upArmLen = 22 * scale;
      const loArmLen = 21 * scale;
      const groundY = 16;

      const cyc = p.runCycle || 0;
      const spd = p.speedRatio || 0;
      const moving = !!p.moving && spd > 0.08;
      const running = moving && spd >= 0.45;
      const crouching = !!p.crouching && !p.charging && !(p.swingTimer > 0) && !(p.kickTimer > 0);
      const bowAmt = p.bowTimer > 0 ? Math.sin((1 - p.bowTimer / (p.bowDur || 1.25)) * Math.PI) : 0;

      // ===== TRUE HUMAN BIOMECHANICS POSE ANGLES =====
      let fHip = 0.18, fKnee = 0.22, fFoot = 0;
      let bHip = -0.16, bKnee = 0.24, bFoot = 0;
      let torsoLean = 0.08 + Math.sin(t * 2.4) * 0.02;
      let waistBow = bowAmt * 0.78;
      let liftAir = p.raiseLift || 0;

      let fSh = 0.42, fElb = 0.52, weaponAng = 0.72; // 0=down, +1.57=right, +3.14=up
      let bSh = -0.20, bElb = 0.65;
      let twoHandGrip = false;
      let glowBoost = p.auraBoost || 0;
      let slashData = null;
      let showRaiseSigil = false;
      let showKickVortex = false;
      let spinScaleX = 1;

      if (moving) {
        const s = Math.sin(cyc);
        const c = Math.cos(cyc);
        if (crouching) {
          // Stealth crouched stalking walk!
          fHip = 0.72 + s * 0.46; fKnee = 1.05 + Math.max(0, c) * 0.48;
          bHip = 0.72 - s * 0.46; bKnee = 1.05 + Math.max(0, -c) * 0.48;
          fFoot = -fHip + fKnee - 0.15; bFoot = -bHip + bKnee - 0.15;
          torsoLean = 0.42;
          fSh = 0.25 - s * 0.28; fElb = 0.95;
          bSh = -0.12 + s * 0.30; bElb = 0.92;
          weaponAng = 1.48;
        } else if (running) {
          // REAL HUMAN SPRINT: High front knee drive + deep rear knee bend + pumping bent elbows!
          const drive = 0.94 * spd;
          fHip = s * drive + 0.14;
          fKnee = Math.max(0, Math.cos(cyc - 0.35)) * 1.28 + 0.18;
          bHip = -s * drive + 0.14;
          bKnee = Math.max(0, -Math.cos(cyc - 0.35)) * 1.28 + 0.18;
          fFoot = clampAngle(-fHip + fKnee * 0.55 - s * 0.22, -0.5, 0.75);
          bFoot = clampAngle(-bHip + bKnee * 0.55 + s * 0.22, -0.5, 0.75);
          torsoLean = 0.26 * spd + 0.08;
          // Counter-phase arm pumping like a real sprinter!
          bSh = s * 0.85 + 0.06; bElb = 1.22;
          fSh = -s * 0.65 - 0.15; fElb = 0.85;
          weaponAng = 2.05 - s * 0.22; // sword trails naturally back while running!
        } else {
          // NATURAL HUMAN WALK: Smooth heel-to-toe stride!
          fHip = s * 0.46; fKnee = Math.max(0, Math.cos(cyc - 0.25)) * 0.58 + 0.08;
          bHip = -s * 0.46; bKnee = Math.max(0, -Math.cos(cyc - 0.25)) * 0.58 + 0.08;
          fFoot = -fHip + fKnee * 0.45 - 0.06;
          bFoot = -bHip + bKnee * 0.45 - 0.06;
          torsoLean = 0.12;
          bSh = s * 0.42; bElb = 0.48;
          fSh = -s * 0.30 + 0.18; fElb = 0.48;
          weaponAng = 1.15 - s * 0.15;
        }
      } else if (crouching) {
        // Stationary deep crouch — both knees bent sharply, boots planted flat!
        fHip = 0.96; fKnee = 1.48; fFoot = -fHip + fKnee;
        bHip = 0.34; bKnee = 1.32; bFoot = -bHip + bKnee;
        torsoLean = 0.42;
        fSh = 0.55; fElb = 0.85; weaponAng = 1.55;
        bSh = 0.15; bElb = 1.05;
      }

      if (bowAmt > 0.01) {
        fHip = 0.14; fKnee = 0.16; bHip = -0.10; bKnee = 0.18;
        fFoot = -fHip + fKnee; bFoot = -bHip + bKnee;
        fSh = 0.42; fElb = 0.88; bSh = 0.36; bElb = 1.02;
        weaponAng = 1.9;
      }

      // ===== COMBAT POSES (ZERO double swords — the REAL arm & weapon move!) =====
      if (p.kickTimer > 0) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        const snap = Math.sin(k * Math.PI);
        // Standing back leg bends deeply; front leg lifts thigh & snaps shin straight HIGH!
        bHip = -0.22 * snap; bKnee = 0.34 * snap; bFoot = 0;
        fHip = 1.58 * snap + 0.18 * (1 - snap);
        fKnee = (1 - snap) * 0.55 + 0.06;
        fFoot = -0.35 * snap;
        torsoLean = -0.40 * snap;
        bSh = -0.95 * snap; bElb = 0.55;
        fSh = 0.35; fElb = 1.1; weaponAng = -0.7;
        liftAir += snap * 12;
        showKickVortex = true;
      } else if (p.charging) {
        // BOTH ARMS ACTUALLY RAISE THE SWORD HIGH STRAIGHT OVERHEAD!!
        const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
        const vib = Math.sin(t * 36) * 0.03 * ch;
        fHip = 0.36; fKnee = 0.38; bHip = -0.36; bKnee = 0.24;
        fFoot = -fHip + fKnee; bFoot = -bHip + bKnee;
        torsoLean = -0.09 * ch;
        fSh = 2.66 + vib; fElb = 0.28;
        bSh = 2.82 + vib; bElb = 0.34;
        twoHandGrip = true;
        weaponAng = 0.0; // straight UP vertically!
        glowBoost = 1.3 + ch * 0.9;
        liftAir += 6 + ch * 14;
        showRaiseSigil = true;
      } else if (p.swingTimer > 0) {
        const sp = 1 - p.swingTimer / (p.swingDur || 0.24);
        const ease = 1 - Math.pow(1 - sp, 3);
        const combo = p.lastCombo || 1;
        fHip = 0.48; fKnee = 0.48; bHip = -0.42; bKnee = 0.20;
        fFoot = -fHip + fKnee; bFoot = -bHip + bKnee;
        glowBoost = 1.1;

        if (p.isHeavySlam) {
          // Massive overhead-to-ground cleaving slam!
          fSh = lerp(2.68, 0.72, ease);
          fElb = lerp(0.25, 0.14, ease);
          bSh = fSh + 0.12; bElb = fElb + 0.12;
          twoHandGrip = true;
          weaponAng = lerp(0.0, 1.85, ease);
          torsoLean = lerp(-0.18, 0.42, ease);
          slashData = { combo: 1, sp, heavy: true };
        } else if (combo === 1) {
          // Combo 1: High diagonal overhead cleave!
          fSh = lerp(2.55, 0.85, ease);
          fElb = lerp(0.32, 0.12, ease);
          bSh = -0.55; bElb = 0.75;
          weaponAng = lerp(0.05, 1.68, ease);
          torsoLean = lerp(-0.12, 0.34, ease);
          slashData = { combo: 1, sp, heavy: false };
        } else if (combo === 2) {
          // Combo 2: Sweeping low-to-high reverse slash!
          fSh = lerp(0.35, 2.38, ease);
          fElb = lerp(0.55, 0.18, ease);
          bSh = -0.35; bElb = 0.90;
          weaponAng = lerp(2.15, 0.32, ease);
          torsoLean = lerp(0.26, -0.14, ease);
          slashData = { combo: 2, sp, heavy: false };
        } else {
          // Combo 3: 360° spinning whirlwind finisher!
          const spin = Math.cos(sp * Math.PI * 2);
          spinScaleX = (Math.abs(spin) * 0.78 + 0.28) * (spin >= 0 ? 1 : -1);
          fSh = 1.52; fElb = 0.14;
          bSh = -1.2; bElb = 0.45;
          weaponAng = 1.55;
          torsoLean = 0.16;
          liftAir += Math.sin(sp * Math.PI) * 14;
          slashData = { combo: 3, sp, heavy: true };
        }
      }

      // ===== SOLVE LEG POSITIONS & AUTO-GROUND PELVIS (feet NEVER sink or float!) =====
      const tmpBack = solveLeg(0, 0, thighLen, shinLen, bHip, bKnee);
      const tmpFront = solveLeg(0, 0, thighLen, shinLen, fHip, fKnee);
      const lowestFoot = Math.max(tmpBack.ay + 7.5, tmpFront.ay + 7.5);
      const pelvisY = groundY - lowestFoot - liftAir;
      const pelvisX = 0;

      const backLeg = solveLeg(pelvisX - 3, pelvisY, thighLen, shinLen, bHip, bKnee);
      const frontLeg = solveLeg(pelvisX + 3, pelvisY, thighLen, shinLen, fHip, fKnee);

      // Torso, shoulder, neck positions
      const fullLean = torsoLean + waistBow;
      const shX = pelvisX + Math.sin(fullLean) * torsoLen;
      const shY = pelvisY - Math.cos(fullLean) * torsoLen;
      const neckX = shX + Math.sin(fullLean * 0.85) * (6 * scale);
      const neckY = shY - Math.cos(fullLean * 0.85) * (6 * scale);

      const backArm = solveArm(shX - 3, shY + 3, upArmLen, loArmLen, bSh, bElb);
      const frontArm = solveArm(shX + 3, shY + 3, upArmLen, loArmLen, fSh, fElb);

      // ===== 1. Per-Foot Dynamic Contact Shadows (shrink when foot lifts high!) =====
      g.save();
      g.fillStyle = 'rgba(0,0,0,0.44)';
      const bAir = Math.max(0, groundY - (backLeg.ay + 7.5));
      const fAir = Math.max(0, groundY - (frontLeg.ay + 7.5));
      const bs = Math.max(0.42, 1 - bAir / 48);
      const fs = Math.max(0.42, 1 - fAir / 48);
      g.beginPath(); g.ellipse(backLeg.ax * face, groundY + 1, 15 * bs, 5 * bs, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(frontLeg.ax * face, groundY + 1, 15 * fs, 5 * fs, 0, 0, Math.PI * 2); g.fill();
      g.restore();

      // ===== 2. Samurai Rune Circle + Soft Feathered Aura Beam during Heavy Raise =====
      if (showRaiseSigil) {
        const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
        g.save();
        g.globalCompositeOperation = 'lighter';
        const beamW = 52 + ch * 16;
        const beamH = 190 + liftAir;
        g.translate(0, groundY - beamH * 0.45);
        g.scale(1, (beamH * 0.62) / beamW);
        const pil = g.createRadialGradient(0, 0, 4, 0, 0, beamW);
        pil.addColorStop(0, pal.wCol + '60');
        pil.addColorStop(0.5, pal.wCol + '28');
        pil.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = pil;
        g.beginPath(); g.arc(0, 0, beamW, 0, Math.PI * 2); g.fill();
        g.restore();

        g.save();
        g.translate(0, groundY); g.scale(1, 0.42); g.rotate(t * 2.5);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = pal.wEdge; g.lineWidth = 3;
        g.beginPath(); g.arc(0, 0, 54, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = pal.wCol; g.lineWidth = 2;
        g.setLineDash([12, 8]);
        g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
        g.restore();
      }

      // ===== 3. Sakura Petals during Samurai Honor Bow =====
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

      // ===== 4. Render Full Articulated Character Facing `face` =====
      g.save();
      g.scale(face * (p.turnPop || 1) * spinScaleX, 1);
      if (p.flipAngle) {
        g.translate(0, pelvisY);
        g.rotate(p.flipAngle);
        g.translate(0, -pelvisY);
      }
      if (p.hitFlash > 0) g.filter = 'brightness(2.5) saturate(0.2)';

      // 4A. Flowing Multi-Segment Cloth Cape/Scarf behind body!
      g.save();
      const cLen = pal.capeLen * scale;
      const windPush = moving ? (22 + 24 * spd) : (8 + Math.sin(t * 3.1) * 4);
      const wave1 = Math.sin(t * (running ? 13 : 4.2)) * (running ? 11 : 4.5);
      const wave2 = Math.sin(t * (running ? 13 : 4.2) - 1.4) * (running ? 15 : 6.5);
      g.beginPath();
      g.moveTo(shX - 5, shY + 2);
      g.quadraticCurveTo(shX - windPush * 0.55, shY + cLen * 0.45 + wave1, shX - windPush - cLen * 0.25, shY + cLen + wave2);
      g.lineTo(shX - windPush * 0.35 - 6, shY + cLen * 0.88 + wave1 * 0.6);
      g.quadraticCurveTo(pelvisX - 6, pelvisY - 2, shX - 2, shY + 12);
      g.closePath();
      const cg = g.createLinearGradient(shX, shY, shX - windPush, shY + cLen);
      cg.addColorStop(0, pal.cape);
      cg.addColorStop(1, pal.armorSh);
      g.fillStyle = cg;
      g.fill();
      g.strokeStyle = '#17121b'; g.lineWidth = 1.9; g.stroke();
      // Gold embroidered cape hem trim
      g.strokeStyle = pal.capeEdge; g.lineWidth = 2.1;
      g.beginPath();
      g.moveTo(shX - windPush - cLen * 0.25, shY + cLen + wave2);
      g.lineTo(shX - windPush * 0.35 - 6, shY + cLen * 0.88 + wave1 * 0.6);
      g.stroke();
      g.restore();

      // 4B. BACK ARM (shaded deeper for instant 3D depth)
      const bkW = 6.2 * pal.bulky * scale;
      drawTaperedLimb(g, backArm.sx, backArm.sy, backArm.ex, backArm.ey, bkW, bkW * 0.84, pal.armorSh, pal.torso);
      drawTaperedLimb(g, backArm.ex, backArm.ey, twoHandGrip ? frontArm.wx : backArm.wx, twoHandGrip ? frontArm.wy : backArm.wy, bkW * 0.82, bkW * 0.68, pal.glove, pal.armorSh);

      // 4C. BACK LEG (thigh -> knee guard -> shin -> contoured boot)
      const lw = 8.4 * pal.bulky * scale;
      drawTaperedLimb(g, backLeg.hx, backLeg.hy, backLeg.kx, backLeg.ky, lw, lw * 0.78, pal.armorSh, pal.thigh);
      drawTaperedLimb(g, backLeg.kx, backLeg.ky, backLeg.ax, backLeg.ay, lw * 0.76, lw * 0.56, pal.armorSh, pal.boot);
      drawBoot(g, backLeg.ax, backLeg.ay, backLeg.shinAng + bFoot, pal, true);

      // 4D. SCULPTED ANIME TORSO + TUNIC + BELT + CHESTPLATE
      g.save();
      g.translate(pelvisX, pelvisY);
      g.rotate(fullLean);
      const tw = 12.5 * pal.bulky * scale;
      // Waist skirt / coat flaps
      g.beginPath();
      g.moveTo(-tw * 0.85, -4);
      g.lineTo(-tw * 1.15, 13 * scale);
      g.lineTo(tw * 0.95, 12 * scale);
      g.lineTo(tw * 0.8, -4);
      g.closePath();
      g.fillStyle = pal.torso; g.fill();
      g.strokeStyle = '#17121b'; g.lineWidth = 1.9; g.stroke();
      g.strokeStyle = pal.capeEdge; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(-tw * 1.1, 11.5 * scale); g.lineTo(tw * 0.9, 10.5 * scale); g.stroke();
      // Main chest torso (tapered heroic V-silhouette!)
      g.beginPath();
      g.moveTo(-tw * 0.78, 0);
      g.quadraticCurveTo(-tw * 1.05, -torsoLen * 0.55, -tw * 1.12, -torsoLen);
      g.lineTo(tw * 1.08, -torsoLen);
      g.quadraticCurveTo(tw * 1.0, -torsoLen * 0.55, tw * 0.78, 0);
      g.closePath();
      const tg = g.createLinearGradient(-tw, 0, tw, -torsoLen);
      tg.addColorStop(0, pal.torso);
      tg.addColorStop(0.55, pal.armor);
      tg.addColorStop(1, pal.armorHi);
      g.fillStyle = tg; g.fill();
      g.strokeStyle = '#17121b'; g.lineWidth = 2.0; g.stroke();
      // Waist belt + gold buckle
      g.fillStyle = pal.glove;
      g.beginPath(); g.roundRect(-tw * 0.88, -6, tw * 1.76, 7.5, 2.5); g.fill(); g.stroke();
      g.fillStyle = pal.armorHi;
      g.beginPath(); g.roundRect(0, -5.5, 8, 6.5, 1.5); g.fill(); g.stroke();
      // Collar / scarf wrap
      g.fillStyle = pal.cape;
      g.beginPath(); g.ellipse(0, -torsoLen + 1, tw * 0.85, 5.5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();

      // 4E. CONNECTED NECK + EXPRESSIVE LIVE2D HEAD & HAIR-WIND MOTION
      const headAimNod = (typeof p.aim === 'number' && !bowAmt && !p.charging) ? Math.sin(p.aim) * 0.18 : 0;
      let headTilt = fullLean * 0.88 + headAimNod;
      let headBobY = 0;
      let headShiftX = 0;
      let hairLag = 0;

      if (moving) {
        // Bold, clearly visible runner's overlapping head nod & bob behind footsteps!
        const nPhase = cyc * 2 - 0.65;
        headTilt += Math.sin(nPhase) * (0.14 + 0.14 * spd) + (crouching ? 0.18 : 0.14 * spd);
        headBobY += Math.sin(nPhase - 0.35) * (2.6 + 2.8 * spd);
        headShiftX += Math.cos(cyc - 0.35) * (2.6 * spd);
        hairLag = 4.5 + 7.5 * spd + Math.sin(t * 14) * 3.2;
      } else {
        // Clearly alive breathing nod & gentle side-to-side head sway while idle
        headTilt += Math.sin(t * 2.5 - 0.5) * 0.105;
        headBobY += Math.sin(t * 2.5 - 0.8) * 2.2;
        headShiftX += Math.sin(t * 1.4) * 1.8;
        hairLag = 2.0 + Math.sin(t * 3.4) * 2.6;
      }

      if (crouching) {
        headTilt += 0.22;
      }
      if (bowAmt > 0.02) {
        headTilt = fullLean * 1.25;
        headBobY += bowAmt * 2.2;
        hairLag += 5.0 * bowAmt;
      }
      if (p.charging) {
        // Looks unmistakably UP at the blazing raised sword!
        const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
        headTilt = -0.52 * ch + Math.sin(t * 34) * 0.03 * ch;
        headBobY -= 2.0 * ch;
        hairLag = 6.0 * ch + Math.sin(t * 28) * 3.0;
      } else if (p.kickTimer > 0) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        headTilt = -0.44 * Math.sin(k * Math.PI);
        hairLag = 9.0 * Math.sin(k * Math.PI);
      } else if (p.swingTimer > 0) {
        const sp = 1 - p.swingTimer / (p.swingDur || 0.24);
        const combo = p.lastCombo || 1;
        if (p.isHeavySlam || combo === 1) headTilt = lerp(-0.38, 0.46, sp);
        else if (combo === 2) headTilt = lerp(0.28, -0.36, sp);
        else headTilt = 0.34 * Math.sin(sp * Math.PI * 2);
        hairLag = 10.0 * Math.sin(sp * Math.PI);
      }
      if (p.hitFlash > 0) {
        headTilt -= 0.50;
        hairLag = 9.0;
      }

      const hxFinal = neckX + headShiftX;
      const hyFinal = neckY + headBobY;

      // Shaded anatomical neck bridge prevents any gap between collar and chin when head tilts/nods
      drawTaperedLimb(g, shX, shY + 2, hxFinal, hyFinal + 2, 4.9 * scale, 4.1 * scale, pal.skin, pal.armorSh, '#1f1824');

      g.save();
      g.translate(hxFinal, hyFinal);
      g.rotate(headTilt);

      // Flowing secondary hair tail / headband ribbon streaming dynamically behind head!
      g.save();
      const rbWave = Math.sin(t * (running ? 14 : 4.2)) * (running ? 7 : 3.2);
      g.beginPath();
      g.moveTo(-4, -18 * scale);
      g.quadraticCurveTo(-14 - hairLag * 0.7, -14 * scale + rbWave * 0.6, -22 - hairLag * 1.3, -4 * scale + rbWave);
      g.quadraticCurveTo(-13 - hairLag * 0.5, -9 * scale + rbWave * 0.5, -2, -13 * scale);
      g.closePath();
      g.fillStyle = pal.hairCol || pal.cape;
      g.fill();
      g.strokeStyle = '#1f1824'; g.lineWidth = 1.2; g.stroke();
      // Accent ribbon strand
      g.strokeStyle = pal.ribbonCol || pal.capeEdge;
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(-5, -16 * scale);
      g.quadraticCurveTo(-16 - hairLag * 0.85, -10 * scale - rbWave * 0.4, -24 - hairLag * 1.45, -1 * scale + rbWave * 1.1);
      g.stroke();
      g.restore();

      if (headImg && headImg.complete && headImg.naturalWidth > 0) {
        const hh = 40 * scale * pal.headScale;
        const hw = hh * (headImg.naturalWidth / headImg.naturalHeight);
        // 6-strip Live2D hair/gaze parallax: chin stays pinned to neck, hair sways smoothly in the wind!
        const hStrips = 6;
        const shSrc = headImg.naturalHeight / hStrips;
        const dhDst = hh / hStrips;
        for (let i = 0; i < hStrips; i++) {
          const v = (i + 0.5) / hStrips; // 0 = top of hair, 1 = chin
          const fromChin = 1 - v;
          const swayX = -Math.pow(fromChin, 1.4) * (hairLag * 0.42);
          const gazeX = (moving ? 1.8 * spd : Math.sin(t * 1.4) * 1.0) * (1 - Math.abs(v - 0.55));
          g.drawImage(
            headImg,
            0, Math.max(0, i * shSrc - 0.5), headImg.naturalWidth, shSrc + 1.0,
            -hw * pal.headNeckX + swayX + gazeX, -hh * pal.headNeckY + i * dhDst - 0.5,
            hw, dhDst + 1.2
          );
        }
      } else {
        g.fillStyle = pal.skin; g.beginPath(); g.arc(0, -14, 12, 0, Math.PI * 2); g.fill();
      }
      g.restore();

      // 4F. FRONT LEG (brighter cel-shaded, ornate knee guard & boot!)
      drawTaperedLimb(g, frontLeg.hx, frontLeg.hy, frontLeg.kx, frontLeg.ky, lw, lw * 0.78, pal.thigh, pal.armor);
      drawTaperedLimb(g, frontLeg.kx, frontLeg.ky, frontLeg.ax, frontLeg.ay, lw * 0.76, lw * 0.56, pal.boot, pal.bootHi);
      // Rounded armor knee guard cap!
      g.fillStyle = pal.armor; g.strokeStyle = '#17121b'; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(frontLeg.kx + 1.5, frontLeg.ky, 5.6 * scale, 6.2 * scale, frontLeg.shinAng, 0, Math.PI * 2); g.fill(); g.stroke();
      drawBoot(g, frontLeg.ax, frontLeg.ay, frontLeg.shinAng + fFoot, pal, false);

      // 4G. WEAPON & FRONT SWORD ARM (ZERO duplicate swords!)
      const tipLocal = drawWeaponAtHand(g, frontArm.wx, frontArm.wy, weaponAng, pal, glowBoost, t);

      // Rounded armored shoulder pauldron
      g.fillStyle = pal.armor; g.strokeStyle = '#17121b'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(frontArm.sx, frontArm.sy - 1, 7.6 * pal.bulky * scale, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = pal.armorHi; g.globalAlpha = 0.65;
      g.beginPath(); g.ellipse(frontArm.sx + 2, frontArm.sy - 3, 3.6 * scale, 2.0 * scale, -0.3, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1;
      // Front upper arm & gauntlet
      drawTaperedLimb(g, frontArm.sx, frontArm.sy, frontArm.ex, frontArm.ey, bkW * 1.05, bkW * 0.88, pal.torso, pal.armor);
      drawTaperedLimb(g, frontArm.ex, frontArm.ey, frontArm.wx, frontArm.wy, bkW * 0.88, bkW * 0.72, pal.armor, pal.armorHi);
      // Fist gripping hilt
      g.fillStyle = pal.glove; g.strokeStyle = '#17121b'; g.lineWidth = 1.6;
      g.beginPath(); g.arc(frontArm.wx, frontArm.wy, 4.6 * scale, 0, Math.PI * 2); g.fill(); g.stroke();

      // Secondary dagger for Sezen Acrobat in back hand
      if (pal.wType === 'daggers' && !twoHandGrip) {
        drawWeaponAtHand(g, backArm.wx, backArm.wy, weaponAng + 1.4, pal, glowBoost * 0.7, t);
      }

      // 4H. Dynamic Tapered Elemental Slash Ribbon (follows real swing arc!)
      if (slashData) {
        const { combo, sp, heavy } = slashData;
        const alpha = Math.sin(sp * Math.PI);
        const r = heavy ? 86 : (combo === 3 ? 78 : 70);
        const startA = combo === 2 ? 0.8 : (combo === 3 ? 0 : -1.55);
        const endA = combo === 2 ? -1.4 : (combo === 3 ? Math.PI * 2 : 0.75);
        const curA = startA + (endA - startA) * (1 - Math.pow(1 - sp, 2.5));
        const tailA = curA + (combo === 2 ? 1.15 : -1.15);

        g.save();
        g.translate(shX + 4, shY + 6);
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        g.strokeStyle = pal.wCol;
        g.globalAlpha = alpha * 0.85;
        g.lineWidth = heavy ? 20 : 14;
        g.beginPath();
        g.arc(0, 0, r, Math.min(tailA, curA), Math.max(tailA, curA));
        g.stroke();
        g.strokeStyle = pal.wEdge;
        g.globalAlpha = alpha * 0.95;
        g.lineWidth = heavy ? 6 : 4;
        g.beginPath();
        g.arc(0, 0, r + 3, Math.min(tailA, curA), Math.max(tailA, curA));
        g.stroke();
        g.restore();
      }

      g.filter = 'none';
      g.restore();

      // ===== 5. Typhoon High Kick Spinning Golden Wind Vortex =====
      if (showKickVortex) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        g.save();
        g.translate(frontLeg.ax * face * 0.85, frontLeg.ay - 4);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = '#ffe6a3';
        g.globalAlpha = 0.9 * Math.sin(k * Math.PI);
        g.lineWidth = 8.5; g.lineCap = 'round';
        g.beginPath(); g.ellipse(0, 0, 52 + k * 24, 18 + k * 7, -0.22 * face, -Math.PI * 0.4, Math.PI * 0.9); g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 3.2;
        g.beginPath(); g.ellipse(0, 0, 44 + k * 20, 12 + k * 5, -0.22 * face, -Math.PI * 0.3, Math.PI * 0.78); g.stroke();
        g.restore();
      }

      return { x: tipLocal.x * face, y: tipLocal.y };
    }
  };

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clampAngle(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
})();
