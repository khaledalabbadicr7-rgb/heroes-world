/* =========================================================
   AnimePuppet — Real Illustrated Anime Mesh-Warp Animator
   Renders the REAL high-detail anime illustrations (hero_*.png)
   with smooth Spine/Live2D-style curved spine bend, breathing,
   wind-fluttering coat/hair, dynamic combo twists, high-kick
   spinning vortex, and overhead lightning-raise levitation!
   Zero boxy shapes, zero cartoon stick-figures, zero harsh cuts!
   ========================================================= */
(function () {
  'use strict';

  window.AnimePuppet = {
    draw(g, img, p, hero, styleObj, t, opts = {}) {
      if (!img || !img.complete || img.naturalWidth === 0) {
        return { x: (p.face < 0 ? -1 : 1) * 32, y: -56 };
      }

      const targetH = opts.height || 138;
      const targetW = targetH * (img.naturalWidth / img.naturalHeight);
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      const cyc = p.runCycle || 0;
      const spd = p.speedRatio || 0;
      const moving = !!p.moving && spd > 0.08;
      const face = p.face < 0 ? -1 : 1;
      const turnPop = p.turnPop || 1;
      const glowHex = hero.accentTint || '#56ccf2';

      // Dynamic pose parameters (blended smoothly!)
      let liftY = p.raiseLift || 0;
      let bobY = moving ? Math.abs(Math.sin(cyc)) * (6.5 * spd) : Math.sin(t * 2.8) * 2.0;
      let baseTilt = moving ? (p.moveDirX * spd * 0.14) : 0;
      let spineCurve = moving ? (face * spd * 0.11) : Math.sin(t * 2.6) * 0.015;
      let scaleX = face * turnPop;
      let scaleY = moving ? (1 - Math.abs(Math.sin(cyc)) * 0.032 * spd) : (1 + Math.sin(t * 2.8) * 0.014);
      let rotAngle = p.flipAngle || 0;

      // Pose overrides for Combat (Sword Combo / High Kick / Heavy Raise / Slam)
      let showKickVortex = false;
      let showRaiseSigil = false;
      if (p.kickTimer > 0) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        const snap = Math.sin(k * Math.PI);
        liftY += snap * 22;
        // Dramatic martial-arts spin kick lean!
        baseTilt = face * (-0.34 * snap);
        spineCurve = face * (0.28 * snap);
        rotAngle = face * (Math.sin(k * Math.PI * 2) * 0.24);
        scaleX = face * (1 + snap * 0.12);
        showKickVortex = true;
      } else if (p.charging) {
        const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
        liftY += 10 + ch * 26;
        baseTilt = -face * 0.08 * ch;
        spineCurve = Math.sin(t * 14) * 0.025;
        scaleY = 1.04 + ch * 0.04;
        showRaiseSigil = true;
      } else if (p.swingTimer > 0) {
        const sp = 1 - p.swingTimer / (p.swingDur || 0.24);
        const combo = p.lastCombo || 1;
        if (p.isHeavySlam) {
          liftY += Math.sin(sp * Math.PI) * 18;
          baseTilt = face * (0.26 * Math.sin(sp * Math.PI));
          spineCurve = face * 0.18;
          scaleX = face * (1 + Math.sin(sp * Math.PI) * 0.14);
        } else if (combo === 1) {
          baseTilt = face * (0.22 * (1 - sp));
          spineCurve = face * 0.12;
        } else if (combo === 2) {
          baseTilt = -face * (0.14 * Math.sin(sp * Math.PI));
          scaleX = face * (1 + Math.sin(sp * Math.PI) * 0.1);
        } else {
          // Combo 3 spinning anime finisher!
          const spin = Math.cos(sp * Math.PI * 2);
          scaleX = face * (Math.abs(spin) * 0.85 + 0.25) * (spin >= 0 ? 1 : -1);
          liftY += Math.sin(sp * Math.PI) * 14;
          spineCurve = face * 0.22;
        }
      }

      // ===== 1. Glowing Rotating Rune Circle under hero during Heavy Raise =====
      if (showRaiseSigil) {
        g.save();
        g.translate(0, 16);
        g.scale(1, 0.45);
        g.rotate(t * 2.2);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = '#ffe6a3';
        g.lineWidth = 3.5;
        g.beginPath(); g.arc(0, 0, 56, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = glowHex;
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

      // ===== 2. Typhoon High Kick Spinning Wind Vortex =====
      if (showKickVortex) {
        const k = 1 - p.kickTimer / (p.kickDur || 0.34);
        g.save();
        g.translate(face * 22, -26 - Math.sin(k * Math.PI) * 10);
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = '#ffe6a3';
        g.globalAlpha = 0.85 * Math.sin(k * Math.PI);
        g.lineWidth = 8;
        g.lineCap = 'round';
        g.beginPath();
        g.ellipse(0, 0, 54 + k * 24, 20 + k * 8, -0.18 * face, -Math.PI * 0.4, Math.PI * 0.9);
        g.stroke();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 3;
        g.beginPath();
        g.ellipse(0, 0, 46 + k * 20, 15 + k * 6, -0.18 * face, -Math.PI * 0.3, Math.PI * 0.75);
        g.stroke();
        g.restore();
      }

      // ===== 3. Soft Running Ground Motion Blur under feet =====
      if (moving && spd > 0.3) {
        g.save();
        g.globalAlpha = 0.24 * spd;
        g.fillStyle = styleObj.aura || '#ffe6a3';
        g.beginPath();
        g.ellipse(-face * 18, 16, 26 * spd, 6.5, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }

      // ===== 4. Smooth Curved Spine Strip-Mesh Rendering of REAL ANIME ART =====
      g.save();
      g.translate(0, 16 - bobY - liftY);
      if (rotAngle) {
        g.translate(0, -targetH * 0.46);
        g.rotate(rotAngle);
        g.translate(0, targetH * 0.46);
      } else {
        g.rotate(baseTilt);
      }
      g.scale(scaleX, scaleY);
      g.filter = p.hitFlash > 0 ? 'brightness(2.8) saturate(0.2)' : (styleObj.filter || 'none');

      // 18 smooth horizontal overlapping strips → zero visible seams, organic flowing anime motion!
      const strips = 18;
      const srcStripH = ih / strips;
      const dstStripH = targetH / strips;
      const windWave = moving ? (1.8 + spd * 4.5) : 1.1;

      for (let i = 0; i < strips; i++) {
        // v = 0 at top of head, v = 1 at bottom of boots
        const v = (i + 0.5) / strips;
        const fromBottom = 1 - v;

        // Smooth curved forward lean along spine (head leans more forward, feet stay grounded!)
        const bendX = Math.pow(fromBottom, 1.35) * spineCurve * targetW * 0.65;

        // Subtle wind flutter in hair/scarf/coat hem + rhythmic running stride shift at feet!
        let flutterX = 0;
        let strideShiftX = 0;
        let strideLiftY = 0;

        if (v > 0.28 && v < 0.72) {
          // Hair & cloak flowing back smoothly in wind
          flutterX = Math.sin(t * (moving ? 10 : 3.6) - v * 5.2) * windWave * (0.4 + Math.sin(v * Math.PI) * 0.7);
        }
        if (moving && v > 0.72) {
          // Gentle continuous wave stride in boot zone (NO hard scissor cut!)
          const bootT = (v - 0.72) / 0.28;
          strideShiftX = Math.sin(cyc + v * 2.4) * (5.8 * bootT * spd);
          strideLiftY = -Math.abs(Math.sin(cyc)) * (2.5 * bootT * spd);
        }

        const dx = -targetW / 2 + bendX + flutterX + strideShiftX;
        const dy = -targetH + i * dstStripH + strideLiftY;
        // Tiny 1.2px overlap eliminates sub-pixel hairline gaps on high-DPI mobile screens
        g.drawImage(
          img,
          0, Math.max(0, i * srcStripH - 0.6), iw, srcStripH + 1.2,
          dx, dy - 0.6, targetW, dstStripH + 1.4
        );
      }

      // Soft rim light highlight on hero during combo/charge
      if (p.auraBoost > 0.1 || p.charging) {
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = Math.min(0.28, (p.charging ? 0.25 : p.auraBoost * 0.16));
        g.drawImage(img, -targetW / 2, -targetH, targetW, targetH);
      }

      g.filter = 'none';
      g.restore();

      // Exact glowing blade tip anchor for chaining lightning arcs
      if (p.charging) return { x: face * 18, y: -targetH - liftY };
      return { x: face * (targetW * 0.42), y: -targetH * 0.44 - liftY };
    }
  };
})();
