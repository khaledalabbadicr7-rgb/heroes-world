/* =========================================================
   AnimePuppet v7.0 — Articulated Spine-Style Anime Rig
   Splits each REAL high-detail anime illustration (hero_*.png)
   into clean offscreen layers (upper body + articulated left/right
   shin+boot cutouts) using verified per-hero pixel coordinates so:
   - Feet ACTUALLY lift 20-26px off the ground & swing ±36° while running!
   - Separate per-boot ground shadows shrink naturally in mid-air!
   - Knees bend visibly during Crouch / Stealth stance!
   - Upper body bows smoothly from the waist for Samurai Honor Bow!
   - Two arms + HUGE glowing hero weapon RAISE HIGH OVERHEAD during HeavyRaise
     and SWEEP through Combo 1 (overhead cleave), Combo 2 (reverse slash),
     and Combo 3 (360° thunder spin)!
   - Right boot cutout ACTUALLY KICKS HIGH during Typhoon Kick!
   ========================================================= */
(function () {
  'use strict';

  // Verified pixel-clean per-hero rig coordinates (from hero_knee_cuts.png audit)
  const RIGS = {
    teoman:   { kneeY: 0.73, waistY: 0.54, l: [0.15, 0.34], r: [0.48, 0.67], lh: 0.25, rh: 0.57, kneeCol: '#8b6d3c', wType: 'greatsword', wColor: '#fbbf24', wEdge: '#fff7d6' },
    lucy:     { kneeY: 0.69, waistY: 0.52, l: [0.13, 0.35], r: [0.55, 0.80], lh: 0.25, rh: 0.65, kneeCol: '#2e6f5e', wType: 'sword',      wColor: '#38bdf8', wEdge: '#e0f7ff' },
    bousy:    { kneeY: 0.64, waistY: 0.50, l: [0.28, 0.48], r: [0.55, 0.79], lh: 0.39, rh: 0.65, kneeCol: '#e8c4a8', wType: 'bow',        wColor: '#4ade80', wEdge: '#ecfdf5' },
    lolita:   { kneeY: 0.72, waistY: 0.54, l: [0.39, 0.525],r: [0.525,0.65], lh: 0.46, rh: 0.58, kneeCol: '#e9c8b4', wType: 'staff',      wColor: '#c084fc', wEdge: '#f5f3ff' },
    misa:     { kneeY: 0.75, waistY: 0.53, l: [0.16, 0.33], r: [0.49, 0.66], lh: 0.25, rh: 0.57, kneeCol: '#cbd5e1', wType: 'sword',      wColor: '#fde047', wEdge: '#ffffff' },
    bedromen: { kneeY: 0.64, waistY: 0.50, l: [0.27, 0.48], r: [0.53, 0.76], lh: 0.38, rh: 0.64, kneeCol: '#6b5539', wType: 'axe',        wColor: '#fb923c', wEdge: '#ffedd5' },
    noyan:    { kneeY: 0.77, waistY: 0.52, l: [0.39, 0.56], r: [0.66, 0.85], lh: 0.47, rh: 0.75, kneeCol: '#475569', wType: 'spear',      wColor: '#38bdf8', wEdge: '#e0f2fe' },
    sezen:    { kneeY: 0.75, waistY: 0.50, l: [0.54, 0.74], r: [0.62, 0.82], lh: 0.63, rh: 0.71, kneeCol: '#3f3f46', wType: 'daggers',    wColor: '#facc15', wEdge: '#fefce8', acrobat: true },
  };

  const layerCache = new Map();

  function buildLayers(img, heroId) {
    const key = heroId + ':' + img.src;
    if (layerCache.has(key)) return layerCache.get(key);

    const cfg = RIGS[heroId] || RIGS.teoman;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const ky = Math.floor(ih * cfg.kneeY);
    const legH = ih - ky;

    // 1. Upper body canvas (0 -> kneeY with soft bottom tuck)
    const upper = document.createElement('canvas');
    upper.width = iw;
    upper.height = ky + 8;
    const ug = upper.getContext('2d');
    ug.drawImage(img, 0, 0, iw, ky + 6, 0, 0, iw, ky + 6);
    // Feather last 8px of leg stumps smoothly so they tuck behind swinging knees without harsh horizontal lines
    ug.globalCompositeOperation = 'destination-out';
    const maskG = ug.createLinearGradient(0, ky - 4, 0, ky + 6);
    maskG.addColorStop(0, 'rgba(0,0,0,0)');
    maskG.addColorStop(1, 'rgba(0,0,0,1)');
    ug.fillStyle = maskG;
    ug.fillRect(0, ky - 4, iw, 12);

    // 2. Left shin+boot cutout (rounded top feather at knee)
    const lx0 = Math.floor(iw * cfg.l[0]);
    const lx1 = Math.floor(iw * cfg.l[1]);
    const lw = Math.max(8, lx1 - lx0);
    const leftLeg = document.createElement('canvas');
    leftLeg.width = lw;
    leftLeg.height = legH + 8;
    const lg = leftLeg.getContext('2d');
    lg.drawImage(img, lx0, Math.max(0, ky - 6), lw, legH + 6, 0, 0, lw, legH + 6);
    // Keep soft knee cap fade on top edge
    lg.globalCompositeOperation = 'destination-out';
    const lm = lg.createLinearGradient(0, 0, 0, 10);
    lm.addColorStop(0, 'rgba(0,0,0,0.85)');
    lm.addColorStop(1, 'rgba(0,0,0,0)');
    lg.fillStyle = lm;
    lg.fillRect(0, 0, lw, 10);

    // 3. Right shin+boot cutout
    const rx0 = Math.floor(iw * cfg.r[0]);
    const rx1 = Math.floor(iw * cfg.r[1]);
    const rw = Math.max(8, rx1 - rx0);
    const rightLeg = document.createElement('canvas');
    rightLeg.width = rw;
    rightLeg.height = legH + 8;
    const rg = rightLeg.getContext('2d');
    if (cfg.acrobat) {
      // Sezen's right leg is already bent up in the air — crop mid-lower leg region cleanly
      const sy = Math.floor(ih * 0.57);
      const sh = Math.floor(ih * 0.25);
      rightLeg.height = sh;
      rg.clearRect(0, 0, rw, sh);
      rg.drawImage(img, rx0, sy, rw, sh, 0, 0, rw, sh);
    } else {
      rg.drawImage(img, rx0, Math.max(0, ky - 6), rw, legH + 6, 0, 0, rw, legH + 6);
      rg.globalCompositeOperation = 'destination-out';
      const rm = rg.createLinearGradient(0, 0, 0, 10);
      rm.addColorStop(0, 'rgba(0,0,0,0.85)');
      rm.addColorStop(1, 'rgba(0,0,0,0)');
      rg.fillStyle = rm;
      rg.fillRect(0, 0, rw, 10);
    }

    const res = { upper, leftLeg, rightLeg, cfg, iw, ih, ky, legH, lx0, lw, rx0, rw };
    layerCache.set(key, res);
    return res;
  }

  // Draw raised anime arms + heroic weapon blade (Overhead Raise / Combo Slash / Spin!)
  function drawActionWeapon(g, cfg, mode, progress, t, glowHex, face) {
    const col = cfg.wColor || glowHex || '#fbbf24';
    const edge = cfg.wEdge || '#ffffff';

    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';

    if (mode === 'raise') {
      // HEROIC OVERHEAD SWORD RAISE (face stays 100% visible, sleek katana blade & crackling pillar!)
      const ch = Math.min(1, progress);
      const tremble = Math.sin(t * 42) * (0.9 + ch * 1.4);
      const gripX = face * 24;
      const hiltY = -126 - ch * 18;

      // Soft atmospheric aura pillar behind blade (does NOT wash out hero face!)
      const pillar = g.createLinearGradient(gripX, 0, gripX, hiltY - 102);
      pillar.addColorStop(0, 'rgba(0,0,0,0)');
      pillar.addColorStop(0.45, col + '28');
      pillar.addColorStop(0.85, col + '55');
      pillar.addColorStop(1, 'rgba(255,255,255,0)');
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = pillar;
      g.fillRect(gripX - 18 - ch * 6, hiltY - 102, 36 + ch * 12, Math.abs(hiltY - 102));
      g.restore();

      // Sleek raised sword-arm gripping the hilt high & clearly beside/above the head!
      const shX = face * 22;
      g.strokeStyle = '#1e293b';
      g.lineWidth = 10;
      g.beginPath(); g.moveTo(shX, -90); g.quadraticCurveTo(shX + face * 10, -112, gripX + tremble * 0.3, hiltY + 8); g.stroke();
      g.strokeStyle = cfg.kneeCol || '#64748b';
      g.lineWidth = 6.5;
      g.beginPath(); g.moveTo(shX, -90); g.quadraticCurveTo(shX + face * 10, -112, gripX + tremble * 0.3, hiltY + 8); g.stroke();
      // Gauntlet fist
      g.fillStyle = cfg.wColor || '#fbbf24';
      g.beginPath(); g.arc(gripX + tremble * 0.3, hiltY + 6, 5.5, 0, Math.PI * 2); g.fill();

      // Draw sleek glowing weapon raised straight UP to the sky
      g.translate(gripX + tremble * 0.5, hiltY);
      const bladeScale = 0.86 + ch * 0.14;
      g.scale(bladeScale, bladeScale);
      drawWeaponShape(g, cfg.wType, col, edge, true);

      // Crisp star flare on blade tip
      const tipY = cfg.wType === 'daggers' ? -56 : -94;
      g.save();
      g.globalCompositeOperation = 'lighter';
      const sg = g.createRadialGradient(0, tipY, 1, 0, tipY, 22 + Math.sin(t * 24) * 4);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(0.4, col);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sg;
      g.beginPath(); g.arc(0, tipY, 22 + Math.sin(t * 24) * 4, 0, Math.PI * 2); g.fill();
      g.restore();

      g.restore();
      return { x: gripX + tremble * 0.5, y: hiltY + tipY * bladeScale };
    }

    if (mode === 'swing') {
      const { combo, sp, heavy } = progress;
      let startAng = -2.1, endAng = 0.65;
      let pivotX = face * 20, pivotY = -68;
      if (heavy) {
        startAng = -2.35; endAng = 0.85;
      } else if (combo === 1) {
        startAng = -1.95; endAng = 0.65;
      } else if (combo === 2) {
        startAng = 0.85; endAng = -1.55;
      } else {
        // Combo 3: full dramatic 360° whirlwind!
        startAng = -1.4; endAng = Math.PI * 2.05;
      }
      const ease = 1 - Math.pow(1 - sp, 3);
      const ang = startAng + (endAng - startAng) * ease;

      g.translate(pivotX, pivotY);
      // Sleek tapered anime crescent slash trail behind the moving blade
      g.save();
      g.globalCompositeOperation = 'lighter';
      const sweepR = heavy ? 98 : (combo === 3 ? 90 : 80);
      const arcStart = Math.min(ang, ang - 0.88);
      const arcEnd = Math.max(ang, ang - 0.88);
      g.strokeStyle = col;
      g.globalAlpha = Math.sin(sp * Math.PI) * 0.82;
      g.lineWidth = heavy ? 20 : 14;
      g.beginPath();
      g.arc(0, 0, sweepR * 0.72, (face < 0 ? Math.PI - arcEnd : arcStart), (face < 0 ? Math.PI - arcStart : arcEnd));
      g.stroke();
      g.strokeStyle = '#ffffff';
      g.globalAlpha = Math.sin(sp * Math.PI) * 0.92;
      g.lineWidth = heavy ? 6 : 4;
      g.beginPath();
      g.arc(0, 0, sweepR * 0.75, (face < 0 ? Math.PI - arcEnd : arcStart), (face < 0 ? Math.PI - arcStart : arcEnd));
      g.stroke();
      g.restore();

      // Rotate and draw the sleek metallic blade with glowing edge
      g.scale(face, 1);
      g.rotate(ang + Math.PI / 2);
      const s = heavy ? 0.96 : 0.82;
      g.scale(s, s);
      drawWeaponShape(g, cfg.wType, col, edge, true);

      g.restore();
      const wx = pivotX + Math.cos(face < 0 ? Math.PI - ang : ang) * 78;
      const wy = pivotY + Math.sin(ang) * 78;
      return { x: wx, y: wy };
    }

    g.restore();
    return null;
  }

  function drawWeaponShape(g, type, col, edge, glowing) {
    if (glowing) {
      g.shadowColor = col;
      g.shadowBlur = 12;
    }
    if (type === 'axe') {
      g.fillStyle = '#4a2c18'; g.fillRect(-3, -78, 6, 94);
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, -60); g.quadraticCurveTo(26, -78, 30, -44); g.quadraticCurveTo(20, -30, 0, -42);
      g.closePath(); g.fill();
      g.beginPath();
      g.moveTo(0, -60); g.quadraticCurveTo(-26, -78, -30, -44); g.quadraticCurveTo(-20, -30, 0, -42);
      g.closePath(); g.fill();
      g.strokeStyle = edge; g.lineWidth = 2; g.stroke();
    } else if (type === 'spear') {
      g.fillStyle = '#1e293b'; g.fillRect(-2.5, -62, 5, 88);
      g.fillStyle = edge;
      g.beginPath(); g.moveTo(0, -98); g.lineTo(8, -60); g.lineTo(0, -67); g.lineTo(-8, -60); g.closePath(); g.fill();
      g.strokeStyle = col; g.lineWidth = 2; g.stroke();
    } else if (type === 'staff') {
      g.fillStyle = '#3b0764'; g.fillRect(-2.5, -72, 5, 96);
      g.fillStyle = edge;
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 18 : 7.5;
        if (i === 0) g.moveTo(Math.cos(a) * r, -84 + Math.sin(a) * r);
        else g.lineTo(Math.cos(a) * r, -84 + Math.sin(a) * r);
      }
      g.closePath(); g.fill();
      g.strokeStyle = col; g.lineWidth = 2; g.stroke();
    } else if (type === 'bow') {
      g.strokeStyle = col; g.lineWidth = 5;
      g.beginPath(); g.arc(0, -40, 34, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
      g.strokeStyle = edge; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-30, -56); g.lineTo(30, -56); g.stroke();
      g.beginPath(); g.moveTo(0, -28); g.lineTo(0, -94); g.stroke();
      g.fillStyle = edge;
      g.beginPath(); g.moveTo(0, -100); g.lineTo(6, -86); g.lineTo(-6, -86); g.closePath(); g.fill();
    } else if (type === 'daggers') {
      for (const side of [-1, 1]) {
        g.save(); g.translate(side * 12, 0); g.rotate(side * 0.16);
        g.fillStyle = '#451a03'; g.fillRect(-2.5, 0, 5, 16);
        g.fillStyle = edge;
        g.beginPath(); g.moveTo(0, -54); g.quadraticCurveTo(side * 10, -26, 3.5, 0); g.lineTo(-3.5, 0); g.closePath(); g.fill();
        g.strokeStyle = col; g.lineWidth = 1.8; g.stroke();
        g.restore();
      }
    } else {
      // Sleek razor-sharp anime katana / greatsword
      g.fillStyle = '#291506'; g.fillRect(-3, 0, 6, 22);
      g.fillStyle = col;
      g.beginPath(); g.arc(0, 23, 4.2, 0, Math.PI * 2); g.fill();
      // Ornate dark-rimmed crossguard
      g.fillStyle = '#1e293b';
      g.strokeStyle = col; g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-17, 0); g.lineTo(-5, -4); g.lineTo(0, -1.5); g.lineTo(5, -4); g.lineTo(17, 0);
      g.lineTo(11, 4.5); g.lineTo(-11, 4.5); g.closePath(); g.fill(); g.stroke();
      // Tapered radiant blade with dark steel edge outline
      const bg = g.createLinearGradient(-5, 0, 5, -92);
      bg.addColorStop(0, col);
      bg.addColorStop(0.5, edge);
      bg.addColorStop(1, '#ffffff');
      g.fillStyle = bg;
      g.strokeStyle = col; g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-5.5, -2);
      g.lineTo(-4.2, -78);
      g.lineTo(0, -96);
      g.lineTo(4.2, -78);
      g.lineTo(5.5, -2);
      g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, -6); g.lineTo(0, -84); g.stroke();
    }
    g.shadowBlur = 0;
  }

  window.AnimePuppet = {
    draw(g, img, p, hero, styleObj, t, opts = {}) {
      if (!img || !img.complete || img.naturalWidth === 0) {
        return { x: (p.face < 0 ? -1 : 1) * 32, y: -56 };
      }

      const heroId = (hero && hero.id) || 'teoman';
      const layers = buildLayers(img, heroId);
      const { upper, leftLeg, rightLeg, cfg, iw, ih, ky, legH, lx0, lw, rx0, rw } = layers;

      const targetH = opts.height || 148;
      const scale = targetH / ih;
      const targetW = iw * scale;
      const kneeScreenY = -targetH + ky * scale; // negative (above feet)
      const waistScreenY = -targetH + ih * cfg.waistY * scale;

      const cyc = p.runCycle || 0;
      const spd = p.speedRatio || 0;
      const moving = !!p.moving && spd > 0.08;
      const face = p.face < 0 ? -1 : 1;
      const turnPop = p.turnPop || 1;
      const glowHex = (hero && hero.accentTint) || cfg.wColor || '#56ccf2';

      // Crouch & Bow states
      const crouching = !!p.crouching && !p.charging && !(p.swingTimer > 0) && !(p.kickTimer > 0);
      const bowAmt = p.bowTimer > 0 ? Math.sin((1 - p.bowTimer / (p.bowDur || 1.2)) * Math.PI) : 0;

      // ===== Articulated Pose Calculation =====
      let hipDropY = crouching ? 22 : 0;
      let liftY = p.raiseLift || 0;
      let bodyBobY = moving ? Math.abs(Math.sin(cyc)) * (11 * spd) : Math.sin(t * 2.6) * 2.0;
      if (crouching && moving) bodyBobY *= 0.55;

      // Left & Right Leg Articulation (Real visible lifting off the ground + knee swing!)
      let lAngle = 0, rAngle = 0;
      let lLift = 0, rLift = 0;
      let lShiftX = 0, rShiftX = 0;
      let upperTilt = 0;
      let upperBow = bowAmt * 0.68; // dramatic samurai bow!
      let scaleX = face * turnPop;
      let scaleY = 1;
      let rotWhole = p.flipAngle || 0;

      let showKickVortex = false;
      let showRaiseSigil = false;
      let weaponMode = null;
      let weaponArg = null;

      if (moving) {
        const s = Math.sin(cyc);
        const c = Math.cos(cyc);
        const stride = crouching ? 0.52 : (0.72 * spd);
        const liftAmp = crouching ? 14 : (24 * spd);

        // Alternating swing: when left lifts forward (+), right pushes back (-)
        lAngle = s * stride;
        rAngle = -s * stride;
        lLift = Math.max(0, c) * liftAmp;
        rLift = Math.max(0, -c) * liftAmp;
        lShiftX = -s * 9 * spd;
        rShiftX = s * 9 * spd;

        // Forward running torso lean (Ghost of Tsushima sprint momentum!)
        upperTilt = (crouching ? 0.24 : 0.14 * spd);
      }

      if (crouching) {
        // Both knees visibly bend outward & drop torso low!
        lAngle += 0.34;
        rAngle -= 0.34;
        upperTilt += 0.22;
      }

      if (bowAmt > 0.02) {
        lAngle = 0.14 * bowAmt;
        rAngle = -0.14 * bowAmt;
        hipDropY += 7 * bowAmt;
      }

      // ===== Combat Pose Overrides =====
      if (p.kickTimer > 0) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        const snap = Math.sin(k * Math.PI);
        liftY += snap * 16;
        // Planting left leg bends deeply; RIGHT LEG ACTUALLY KICKS UP HIGH FORWARD!
        lAngle = 0.22 * snap;
        rAngle = -1.38 * snap; // ~79° HIGH KICK!!
        rLift = 20 * snap;
        rShiftX = 24 * snap;
        upperTilt = -0.34 * snap; // counter-lean back for authentic martial-arts balance!
        showKickVortex = true;
      } else if (p.charging) {
        const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
        liftY += 8 + ch * 18;
        lAngle = 0.18; rAngle = -0.18; // wide braced power stance
        upperTilt = -0.09 * ch;
        showRaiseSigil = true;
        weaponMode = 'raise';
        weaponArg = ch;
      } else if (p.swingTimer > 0) {
        const sp = 1 - p.swingTimer / (p.swingDur || 0.24);
        const combo = p.lastCombo || 1;
        weaponMode = 'swing';
        weaponArg = { combo, sp, heavy: !!p.isHeavySlam };
        if (p.isHeavySlam) {
          liftY += Math.sin(sp * Math.PI) * 14;
          lAngle = 0.28; rAngle = -0.24;
          upperTilt = -0.16 + sp * 0.42;
        } else if (combo === 1) {
          lAngle = 0.22; rAngle = -0.22;
          upperTilt = -0.12 + sp * 0.34;
        } else if (combo === 2) {
          lAngle = -0.18; rAngle = 0.22;
          upperTilt = 0.20 - sp * 0.36;
        } else {
          // Combo 3: spinning anime body twist!
          const spin = Math.cos(sp * Math.PI * 2);
          scaleX = face * (Math.abs(spin) * 0.8 + 0.22) * (spin >= 0 ? 1 : -1);
          liftY += Math.sin(sp * Math.PI) * 14;
          lAngle = 0.28 * Math.sin(sp * Math.PI);
          rAngle = -0.28 * Math.sin(sp * Math.PI);
          upperTilt = 0.14;
        }
      }

      const groundY = 16;

      // ===== 1. Per-Boot Dynamic Contact Shadows (shrink when each foot lifts high!) =====
      const lPivotX = (-targetW / 2 + (iw * cfg.lh) * scale) * face;
      const rPivotX = (-targetW / 2 + (iw * cfg.rh) * scale) * face;
      g.save();
      g.fillStyle = 'rgba(0,0,0,0.44)';
      const ls = Math.max(0.45, 1 - (lLift + liftY) / 48);
      const rs = Math.max(0.45, 1 - (rLift + liftY) / 48);
      g.beginPath(); g.ellipse(lPivotX + lShiftX * face, groundY + 1, 16 * ls, 5.5 * ls, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(rPivotX + rShiftX * face, groundY + 1, 16 * rs, 5.5 * rs, 0, 0, Math.PI * 2); g.fill();
      g.restore();

      // ===== 2. Golden Samurai Rune Circle during Heavy Sword Raise =====
      if (showRaiseSigil) {
        g.save();
        g.translate(0, groundY);
        g.scale(1, 0.44);
        g.rotate(t * 2.4);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = '#ffe6a3';
        g.lineWidth = 3.5;
        g.beginPath(); g.arc(0, 0, 58, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = glowHex;
        g.lineWidth = 2;
        g.setLineDash([12, 8]);
        g.beginPath(); g.arc(0, 0, 44, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          g.beginPath();
          g.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
          g.lineTo(Math.cos(a + Math.PI / 3) * 44, Math.sin(a + Math.PI / 3) * 44);
          g.stroke();
        }
        g.restore();
      }

      // ===== 3. Samurai Honor Bow Golden Sakura Petals =====
      if (bowAmt > 0.1) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) {
          const px = Math.sin(t * 2.2 + i * 1.4) * 34 + face * 12;
          const py = -95 + ((t * 36 + i * 28) % 110);
          g.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#fde68a';
          g.globalAlpha = bowAmt * 0.85;
          g.beginPath(); g.ellipse(px, py, 4.5, 2.3, t * 2 + i, 0, Math.PI * 2); g.fill();
        }
        g.restore();
      }

      // ===== 4. Main Articulated Character Transform =====
      g.save();
      g.translate(0, groundY - bodyBobY - liftY + hipDropY);
      if (rotWhole) {
        g.translate(0, -targetH * 0.45);
        g.rotate(rotWhole);
        g.translate(0, targetH * 0.45);
      }
      g.scale(scaleX, scaleY);
      g.filter = p.hitFlash > 0 ? 'brightness(2.8) saturate(0.2)' : (styleObj.filter || 'none');

      // Shared helper to draw an articulated shin+boot swinging around its knee joint!
      function drawLeg(canvasPart, srcX, srcW, pivotNormX, angle, legLift, shiftX, kneeOffsetY) {
        const px = -targetW / 2 + iw * pivotNormX * scale + shiftX;
        const py = kneeScreenY - legLift - (hipDropY * 0.65) + (kneeOffsetY || 0);
        const drawX = (srcX - iw * pivotNormX) * scale;
        const drawW = srcW * scale;
        const drawH = (canvasPart.height) * scale;

        g.save();
        g.translate(px, py);
        // Subtle rounded knee joint cap prevents ANY visual gap when swinging/crouching/kicking!
        g.fillStyle = cfg.kneeCol || '#475569';
        g.beginPath(); g.ellipse(0, 2, drawW * 0.34, 8, 0, 0, Math.PI * 2); g.fill();
        g.rotate(angle);
        g.drawImage(canvasPart, drawX, -3, drawW, drawH);
        g.restore();
      }

      // Draw BACK leg first (depth sorting!)
      const leftInFront = lLift >= rLift;
      if (leftInFront) {
        drawLeg(rightLeg, rx0, rw, cfg.rh, rAngle, rLift, rShiftX, cfg.acrobat ? -22 * scale : 0);
      } else {
        drawLeg(leftLeg, lx0, lw, cfg.lh, lAngle, lLift, lShiftX, 0);
      }

      // Draw UPPER BODY (head, torso, arms, cape, original weapon) with smooth waist bend/lean/bow!
      g.save();
      g.translate(0, waistScreenY);
      g.rotate(upperTilt + upperBow);
      // Slight subtle breathing sway
      const breath = moving ? 0 : Math.sin(t * 2.8) * 0.014;
      g.scale(1, 1 + breath);
      // Draw upper cutout slightly curved with subtle wind wave
      const upperH = upper.height * scale;
      g.drawImage(upper, -targetW / 2, -targetH - waistScreenY, targetW, upperH);

      // Soft glowing aura overlay on torso during charge/combo
      if (p.auraBoost > 0.1 || p.charging) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = Math.min(0.12, p.charging ? 0.11 : p.auraBoost * 0.08);
        g.drawImage(upper, -targetW / 2, -targetH - waistScreenY, targetW, upperH);
        g.restore();
      }
      g.restore();

      // Draw FRONT leg on top (clear stepping silhouette!)
      if (leftInFront) {
        drawLeg(leftLeg, lx0, lw, cfg.lh, lAngle, lLift, lShiftX, 0);
      } else {
        drawLeg(rightLeg, rx0, rw, cfg.rh, rAngle, rLift, rShiftX, cfg.acrobat ? -22 * scale : 0);
      }

      g.filter = 'none';
      g.restore();

      // ===== 5. Typhoon High Kick Spinning Wind Vortex =====
      if (showKickVortex) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        g.save();
        g.translate(face * 34, -34 - Math.sin(k * Math.PI) * 14);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = '#ffe6a3';
        g.globalAlpha = 0.9 * Math.sin(k * Math.PI);
        g.lineWidth = 9;
        g.lineCap = 'round';
        g.beginPath();
        g.ellipse(0, 0, 56 + k * 26, 20 + k * 8, -0.22 * face, -Math.PI * 0.45, Math.PI * 0.92);
        g.stroke();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 3.5;
        g.beginPath();
        g.ellipse(0, 0, 48 + k * 22, 14 + k * 6, -0.22 * face, -Math.PI * 0.35, Math.PI * 0.78);
        g.stroke();
        g.restore();
      }

      // ===== 6. Blazing Dynamic Action Weapon (Raised Overhead / Combo Slash / 360° Spin) =====
      let tip = { x: face * (targetW * 0.42), y: -targetH * 0.48 - liftY + hipDropY };
      if (weaponMode) {
        g.save();
        g.translate(0, groundY - bodyBobY - liftY + hipDropY);
        const wTip = drawActionWeapon(g, cfg, weaponMode, weaponArg, t, glowHex, face);
        g.restore();
        if (wTip) tip = { x: wTip.x, y: groundY - bodyBobY - liftY + hipDropY + wTip.y };
      }

      return tip;
    }
  };
})();
