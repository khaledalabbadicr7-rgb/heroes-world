/* =========================================================
   AnimePuppet v7.1 — Cohesive Mobile Anime Motion + Sprite-Sheet Ready
   1. When a hero has hand-drawn multi-frame sprite sheets registered
      (run / attack / raise / kick / crouch / bow), renders true
      frame-by-frame human anime animation!
   2. Otherwise renders the hero's full seamless high-detail anime art
      with clean Live2D-style curved spine lean, rhythmic stride bounce,
      squash-and-stretch footfalls, wind-swept hair/cloak, crouch/bow,
      dramatic elemental slash arcs, lightning aura pillar, and zero
      harsh cuts, zero ankle-flopping hinges, and zero double swords!
   ========================================================= */
(function () {
  'use strict';

  const HERO_ACCENTS = {
    teoman:   { col: '#fbbf24', edge: '#fff7d6' },
    lucy:     { col: '#38bdf8', edge: '#e0f7ff' },
    bousy:    { col: '#4ade80', edge: '#ecfdf5' },
    lolita:   { col: '#c084fc', edge: '#f5f3ff' },
    misa:     { col: '#fde047', edge: '#ffffff' },
    bedromen: { col: '#fb923c', edge: '#ffedd5' },
    noyan:    { col: '#38bdf8', edge: '#e0f2fe' },
    sezen:    { col: '#facc15', edge: '#fefce8' },
  };

  // Plug-in registry for hand-drawn anime sprite sheets (e.g. from v8.0)
  // Format: spriteSheets[heroId][state] = { img, cols, rows, frames, fps, loop, anchorY }
  const spriteSheets = {};

  function registerSpriteSheet(heroId, stateName, config) {
    if (!spriteSheets[heroId]) spriteSheets[heroId] = {};
    spriteSheets[heroId][stateName] = config;
  }

  function pickSpriteState(p) {
    if (p.kickTimer > 0) return 'kick';
    if (p.charging) return 'raise';
    if (p.swingTimer > 0) return p.isHeavySlam ? 'slam' : 'attack';
    if (p.bowTimer > 0) return 'bow';
    if (p.crouching) return p.moving ? 'crouch_walk' : 'crouch';
    if (p.moving && (p.speedRatio || 0) > 0.08) return 'run';
    return 'idle';
  }

  function drawSpriteFrame(g, sheet, p, t, targetH, face, styleObj) {
    const img = sheet.img;
    if (!img || !img.complete || img.naturalWidth === 0) return false;
    const cols = sheet.cols || sheet.frames || 4;
    const rows = sheet.rows || 1;
    const total = sheet.frames || cols * rows;
    const fw = img.naturalWidth / cols;
    const fh = img.naturalHeight / rows;

    let frameIdx = 0;
    if (p.kickTimer > 0) {
      const k = 1 - p.kickTimer / (p.kickDur || 0.34);
      frameIdx = Math.min(total - 1, Math.floor(k * total));
    } else if (p.swingTimer > 0) {
      const s = 1 - p.swingTimer / (p.swingDur || 0.24);
      frameIdx = Math.min(total - 1, Math.floor(s * total));
    } else if (p.bowTimer > 0) {
      const b = 1 - p.bowTimer / (p.bowDur || 1.25);
      frameIdx = Math.min(total - 1, Math.floor(b * total));
    } else if (sheet.loop === false) {
      frameIdx = Math.min(total - 1, Math.floor(t * (sheet.fps || 10)));
    } else {
      const fps = (sheet.fps || 10) * (p.moving ? Math.max(0.65, p.speedRatio || 1) : 1);
      frameIdx = Math.floor((p.moving ? (p.runCycle || 0) * 0.95 : t * fps)) % total;
      if (frameIdx < 0) frameIdx += total;
    }

    const colIdx = frameIdx % cols;
    const rowIdx = Math.floor(frameIdx / cols);
    const drawH = targetH * (sheet.scale || 1);
    const drawW = drawH * (fw / fh);
    const anchorY = sheet.anchorY || 16;

    g.save();
    g.fillStyle = 'rgba(0,0,0,0.42)';
    g.beginPath(); g.ellipse(0, 16, 26, 9, 0, 0, Math.PI * 2); g.fill();
    g.translate(0, anchorY - (p.raiseLift || 0));
    g.scale(face * (p.turnPop || 1), 1);
    g.filter = p.hitFlash > 0 ? 'brightness(2.6) saturate(0.2)' : (styleObj.filter || 'none');
    g.drawImage(img, colIdx * fw, rowIdx * fh, fw, fh, -drawW / 2, -drawH, drawW, drawH);
    g.filter = 'none';
    g.restore();
    return true;
  }

  window.AnimePuppet = {
    registerSpriteSheet,
    hasSpriteSheet(heroId, stateName) {
      return !!(spriteSheets[heroId] && spriteSheets[heroId][stateName]);
    },

    draw(g, img, p, hero, styleObj, t, opts = {}) {
      const heroId = (hero && hero.id) || 'teoman';
      const targetH = opts.height || 148;
      const face = p.face < 0 ? -1 : 1;

      // 1) Use REAL hand-drawn multi-frame sprite sheet whenever available!
      const stName = pickSpriteState(p);
      const sheet = spriteSheets[heroId] && (spriteSheets[heroId][stName] || (stName === 'crouch_walk' && spriteSheets[heroId].crouch));
      if (sheet && drawSpriteFrame(g, sheet, p, t, targetH, face, styleObj)) {
        return { x: face * 42, y: p.charging ? -targetH - 12 : -targetH * 0.5 };
      }

      if (!img || !img.complete || img.naturalWidth === 0) {
        return { x: face * 32, y: -56 };
      }

      const accent = HERO_ACCENTS[heroId] || HERO_ACCENTS.teoman;
      const col = (hero && hero.accentTint) || accent.col;
      const edge = accent.edge || '#ffffff';

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const targetW = targetH * (iw / ih);

      const cyc = p.runCycle || 0;
      const spd = p.speedRatio || 0;
      const moving = !!p.moving && spd > 0.08;
      const turnPop = p.turnPop || 1;
      const crouching = !!p.crouching && !p.charging && !(p.swingTimer > 0) && !(p.kickTimer > 0);
      const bowAmt = p.bowTimer > 0 ? Math.sin((1 - p.bowTimer / (p.bowDur || 1.25)) * Math.PI) : 0;

      // Smooth full-body organic animation (Guardian Tales / Epic Seven / AFK Journey style)
      const groundY = 16;
      let liftY = p.raiseLift || 0;
      let bobY = moving ? Math.abs(Math.sin(cyc)) * (crouching ? 6.5 : 13.5 * spd) : Math.sin(t * 2.8) * 2.2;
      let squashX = 1;
      let squashY = 1;
      let tilt = 0;
      let spineCurve = 0;
      let rotWhole = p.flipAngle || 0;
      let showRaiseSigil = false;
      let showKickVortex = false;
      let slashData = null;

      if (moving) {
        // Springy rhythmic landing squash & mid-air stretch!
        const hop = Math.abs(Math.sin(cyc));
        squashY = 1 + (hop - 0.35) * (crouching ? 0.04 : 0.095 * spd);
        squashX = 1 / Math.sqrt(Math.max(0.85, squashY));
        // Natural dynamic running lean into direction of travel
        tilt = (p.moveDirX || face) * (crouching ? 0.22 : 0.17 * spd);
        spineCurve = face * (crouching ? 0.14 : 0.12 * spd);
      } else {
        squashY = 1 + Math.sin(t * 2.8) * 0.015;
        squashX = 1 - Math.sin(t * 2.8) * 0.008;
      }

      if (crouching) {
        // Cohesive low stealth stance (clean knee-compress squash + forward samurai ready lean!)
        squashY *= 0.80;
        squashX *= 1.12;
        tilt += face * 0.16;
      }

      if (bowAmt > 0.01) {
        // Graceful forward waist honor bow (Jin Sakai style)
        spineCurve = face * (0.48 * bowAmt);
        tilt = face * (0.34 * bowAmt);
        squashY *= 1 - 0.08 * bowAmt;
      }

      // Combat states — clean, punchy, NO double floating swords!
      if (p.kickTimer > 0) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        const snap = Math.sin(k * Math.PI);
        liftY += snap * 22;
        tilt = -face * (0.32 * snap);
        spineCurve = face * (0.26 * snap);
        squashX = 1 + snap * 0.08;
        rotWhole = face * Math.sin(k * Math.PI * 2) * 0.22;
        showKickVortex = true;
      } else if (p.charging) {
        const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
        liftY += 8 + ch * 20;
        tilt = -face * (0.06 * ch);
        squashY = 1.03 + ch * 0.04;
        squashX = 0.98;
        spineCurve = Math.sin(t * 16) * 0.018;
        showRaiseSigil = true;
      } else if (p.swingTimer > 0) {
        const sp = 1 - p.swingTimer / (p.swingDur || 0.24);
        const combo = p.lastCombo || 1;
        slashData = { combo, sp, heavy: !!p.isHeavySlam };
        if (p.isHeavySlam) {
          liftY += Math.sin(sp * Math.PI) * 18;
          tilt = face * (-0.14 + sp * 0.38);
          squashX = 1 + Math.sin(sp * Math.PI) * 0.12;
        } else if (combo === 1) {
          tilt = face * (0.24 * (1 - sp * 0.6));
          spineCurve = face * 0.12;
        } else if (combo === 2) {
          tilt = -face * (0.16 * Math.sin(sp * Math.PI));
          squashX = 1 + Math.sin(sp * Math.PI) * 0.09;
        } else {
          // Combo 3: high-impact 360° anime spinning lunge!
          const spin = Math.cos(sp * Math.PI * 2);
          squashX = (Math.abs(spin) * 0.85 + 0.22) * (spin >= 0 ? 1 : -1);
          liftY += Math.sin(sp * Math.PI) * 16;
          spineCurve = face * 0.18;
        }
      }

      // ===== 1. Dynamic Ground Contact Shadow (scales naturally during jump/run hop!) =====
      const airScale = Math.max(0.45, 1 - (bobY + liftY) / 70);
      g.save();
      g.fillStyle = 'rgba(0,0,0,0.44)';
      g.beginPath();
      g.ellipse(0, groundY, 27 * airScale * (crouching ? 1.12 : 1), 9.5 * airScale, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();

      // ===== 2. Motion Speed Wind Streaks Behind Feet while Running =====
      if (moving && spd > 0.35) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = col;
        g.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const sx = -face * (18 + i * 11 + ((t * 95 + i * 17) % 18));
          const sy = groundY - 4 - i * 10;
          g.globalAlpha = (0.34 - i * 0.08) * spd;
          g.lineWidth = 2.6 - i * 0.5;
          g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx - face * (14 + spd * 14), sy); g.stroke();
        }
        g.restore();
      }

      // ===== 3. Samurai Rune Circle + Rising Energy Pillar during Heavy Charge =====
      if (showRaiseSigil) {
        const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
        // Soft horizontally-feathered aura beam behind hero (zero hard rectangle edges!)
        g.save();
        g.globalCompositeOperation = 'lighter';
        const beamH = targetH + liftY + 76;
        const beamW = 54 + ch * 16;
        const cxBeam = 0, cyBeam = groundY - beamH * 0.45;
        g.translate(cxBeam, cyBeam);
        g.scale(1, (beamH * 0.62) / beamW);
        const pil = g.createRadialGradient(0, 0, 4, 0, 0, beamW);
        pil.addColorStop(0, col + '66');
        pil.addColorStop(0.45, col + '30');
        pil.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = pil;
        g.beginPath(); g.arc(0, 0, beamW, 0, Math.PI * 2); g.fill();
        g.restore();

        // Rotating ground rune circle
        g.save();
        g.translate(0, groundY);
        g.scale(1, 0.42);
        g.rotate(t * 2.5);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = edge;
        g.lineWidth = 3.2;
        g.beginPath(); g.arc(0, 0, 56, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = col;
        g.lineWidth = 2;
        g.setLineDash([12, 8]);
        g.beginPath(); g.arc(0, 0, 42, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          g.beginPath();
          g.moveTo(Math.cos(a) * 42, Math.sin(a) * 42);
          g.lineTo(Math.cos(a + Math.PI / 3) * 42, Math.sin(a + Math.PI / 3) * 42);
          g.stroke();
        }
        g.restore();
      }

      // ===== 4. Sakura Petals during Samurai Honor Bow =====
      if (bowAmt > 0.08) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) {
          const px = Math.sin(t * 2.3 + i * 1.3) * 38 + face * 10;
          const py = -110 + ((t * 42 + i * 24) % 126);
          g.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#fde68a';
          g.globalAlpha = bowAmt * 0.9;
          g.beginPath(); g.ellipse(px, py, 4.8, 2.3, t * 2 + i, 0, Math.PI * 2); g.fill();
        }
        g.restore();
      }

      // ===== 5. Seamless 20-Strip Curved Spine Anime Art Render (ZERO harsh cuts!) =====
      g.save();
      g.translate(0, groundY - bobY - liftY);
      if (rotWhole) {
        g.translate(0, -targetH * 0.45);
        g.rotate(rotWhole);
        g.translate(0, targetH * 0.45);
      } else {
        g.rotate(tilt);
      }
      g.scale(face * turnPop * squashX, squashY);
      g.filter = p.hitFlash > 0 ? 'brightness(2.6) saturate(0.2)' : (styleObj.filter || 'none');

      const strips = 20;
      const srcH = ih / strips;
      const dstH = targetH / strips;
      const windAmp = moving ? (2.0 + spd * 5.2) : 1.3;

      for (let i = 0; i < strips; i++) {
        const v = (i + 0.5) / strips;
        const fromBot = 1 - v;
        // Smooth organic spine curve (top bends naturally more during run/bow!)
        const bendX = Math.pow(fromBot, 1.35) * spineCurve * targetW * 0.58;
        // Flowing hair & cloak ripple in the wind
        const flutter = (v > 0.20 && v < 0.78)
          ? Math.sin(t * (moving ? 11.5 : 3.8) - v * 5.8) * windAmp * (0.35 + Math.sin(v * Math.PI) * 0.7)
          : 0;
        const dx = -targetW / 2 + bendX + flutter;
        const dy = -targetH + i * dstH;
        g.drawImage(img, 0, Math.max(0, i * srcH - 0.6), iw, srcH + 1.2, dx, dy - 0.6, targetW, dstH + 1.4);
      }

      // Subtle rim glow on charge / hit combo (never washes out the anime face!)
      if (p.auraBoost > 0.12 || p.charging) {
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = Math.min(0.14, p.charging ? 0.14 : p.auraBoost * 0.09);
        g.drawImage(img, -targetW / 2, -targetH, targetW, targetH);
      }
      g.filter = 'none';
      g.restore();

      // ===== 6. Clean Elemental Crescent Slash Ribbon on Combos (NO double sword!) =====
      if (slashData) {
        const { combo, sp, heavy } = slashData;
        const alpha = Math.sin(sp * Math.PI);
        const r = heavy ? 96 : (combo === 3 ? 88 : 78);
        const startA = combo === 2 ? -0.9 : (combo === 3 ? 0 : -1.7);
        const endA = combo === 2 ? 1.5 : (combo === 3 ? Math.PI * 2 : 0.85);
        const sweepCur = startA + (endA - startA) * (1 - Math.pow(1 - sp, 2.5));
        const sweepTail = sweepCur - (combo === 3 ? 2.4 : 1.35);

        g.save();
        g.translate(face * 12, -targetH * 0.44 - liftY);
        g.scale(face, combo === 2 ? -1 : 1);
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        // Outer elemental ribbon
        g.strokeStyle = col;
        g.globalAlpha = alpha * 0.85;
        g.lineWidth = heavy ? 22 : 15;
        g.beginPath(); g.arc(0, 0, r * 0.78, sweepTail, sweepCur); g.stroke();
        // Hot white razor edge
        g.strokeStyle = edge;
        g.globalAlpha = alpha * 0.95;
        g.lineWidth = heavy ? 6.5 : 4.5;
        g.beginPath(); g.arc(0, 0, r * 0.82, sweepTail + 0.12, sweepCur); g.stroke();
        g.restore();
      }

      // ===== 7. Typhoon Kick Spinning Golden Wind Rings =====
      if (showKickVortex) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        g.save();
        g.translate(face * 26, -32 - Math.sin(k * Math.PI) * 14);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = '#ffe6a3';
        g.globalAlpha = 0.9 * Math.sin(k * Math.PI);
        g.lineWidth = 8.5;
        g.lineCap = 'round';
        g.beginPath(); g.ellipse(0, 0, 56 + k * 24, 19 + k * 7, -0.2 * face, -Math.PI * 0.4, Math.PI * 0.92); g.stroke();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 3.2;
        g.beginPath(); g.ellipse(0, 0, 48 + k * 20, 13 + k * 5, -0.2 * face, -Math.PI * 0.3, Math.PI * 0.78); g.stroke();
        g.restore();
      }

      if (p.charging) return { x: face * 14, y: -targetH - liftY - 12 };
      return { x: face * (targetW * 0.42), y: -targetH * 0.46 - liftY };
    }
  };
})();
