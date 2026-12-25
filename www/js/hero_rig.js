/* =========================================================
   HeroRig — 12-Bone Articulated Action-RPG Skeletal Renderer
   Real bending knees, elbows, torso twist, flowing wind cape,
   Ghost-of-Tsushima stances, sword raises, slashes, & high kicks!
   ========================================================= */
(function () {
  'use strict';

  const HERO_PALETTES = {
    lucy:     { skin: '#f7d2b8', hair: '#8d351a', hairType: 'ponytail', eye: '#2b6cb0', accent: '#34d399', armor: '#d6e2dc', female: true },
    bousy:    { skin: '#f4c7a2', hair: '#d89b38', hairType: 'bob',      eye: '#15803d', accent: '#a3e635', armor: '#d8c39b', female: true },
    lolita:   { skin: '#fce0ce', hair: '#5b3f96', hairType: 'twin',     eye: '#6d28d9', accent: '#c084fc', armor: '#e5d4f7', female: true },
    misa:     { skin: '#ecc6a4', hair: '#1d212b', hairType: 'long',     eye: '#0f766e', accent: '#fde047', armor: '#e2e8f0', female: true, shield: true },
    teoman:   { skin: '#e8bc95', hair: '#232329', hairType: 'spiky',    eye: '#b45309', accent: '#f97316', armor: '#c89d4e', female: false, heavyArmor: true },
    bedromen: { skin: '#d8a27a', hair: '#57331b', hairType: 'beard',    eye: '#374151', accent: '#fb923c', armor: '#9b7b56', female: false, heavyArmor: true, scale: 1.12 },
    noyan:    { skin: '#eed0b0', hair: '#161b28', hairType: 'swept',    eye: '#0284c7', accent: '#38bdf8', armor: '#94a3b8', female: false },
    sezen:    { skin: '#efc6a2', hair: '#b8722e', hairType: 'acrobat',  eye: '#ca8a04', accent: '#eab308', armor: '#2dd4bf', female: false }
  };

  const STYLE_OUTFITS = {
    rural:    { tunic: '#2f5d3e', trim: '#e6b84c', pants: '#3b2c20', boot: '#2a1d14', cape: '#6b4226', hat: '#dfc074', hatBand: '#8c3b1e' },
    urban:    { tunic: '#1e3a6e', trim: '#38bdf8', pants: '#131b2b', boot: '#e2e8f0', cape: '#0284c7', hat: '#0f172a', hatBand: '#f59e0b' },
    villager: { tunic: '#7c2317', trim: '#f4d082', pants: '#1f2345', boot: '#36160a', cape: '#9b2c1a', hat: '#f4e3be', hatBand: '#7c2317' }
  };

  function lerp(a, b, t) { return a + (b - a) * t; }

  // Tapered organic limb segment (no blocky rectangles!)
  function drawLimb(g, len, rTop, rBot, color, outline = '#12151c') {
    g.fillStyle = color;
    g.strokeStyle = outline;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(0, 0, rTop, Math.PI, 0, false);
    g.lineTo(rBot, len);
    g.arc(0, len, rBot, 0, Math.PI, false);
    g.closePath();
    g.fill();
    g.stroke();
  }

  function drawWeapon(g, weaponId, glowColor, chargeAmt) {
    g.save();
    // Subtle weapon aura glow along blade
    if (chargeAmt > 0.05) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      const wg = g.createRadialGradient(0, -32, 2, 0, -32, 26 + chargeAmt * 24);
      wg.addColorStop(0, 'rgba(255,255,255,0.75)');
      wg.addColorStop(0.45, glowColor + '99');
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = wg;
      g.beginPath(); g.arc(0, -32, 26 + chargeAmt * 24, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    if (weaponId === 'battle_axe') {
      g.fillStyle = '#5c3416'; g.fillRect(-3, -60, 6, 68);
      g.fillStyle = '#cbd5e1'; g.strokeStyle = '#12151c'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, -56); g.quadraticCurveTo(24, -68, 22, -44); g.quadraticCurveTo(18, -30, 0, -40); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(0, -56); g.quadraticCurveTo(-20, -64, -18, -44); g.quadraticCurveTo(-14, -34, 0, -40); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#f5c451'; g.fillRect(-5, -58, 10, 4);
    } else if (weaponId === 'hunter_bow') {
      g.strokeStyle = '#8a5226'; g.lineWidth = 4.2;
      g.beginPath(); g.arc(-6, -20, 26, -1.25, 1.25); g.stroke();
      g.strokeStyle = '#fef08a'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(2, -45); g.lineTo(2, 5); g.stroke();
    } else if (weaponId === 'lightning_spear') {
      g.fillStyle = '#1e3a8a'; g.fillRect(-2.5, -72, 5, 86);
      g.fillStyle = '#7dd3fc'; g.strokeStyle = '#e0f2fe'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(0, -96); g.lineTo(7, -70); g.lineTo(0, -64); g.lineTo(-7, -70); g.closePath(); g.fill(); g.stroke();
    } else if (weaponId === 'magic_staff') {
      g.fillStyle = '#4c1d95'; g.fillRect(-2.5, -62, 5, 76);
      g.strokeStyle = '#f0ca75'; g.lineWidth = 2.4;
      g.beginPath(); g.arc(0, -70, 9, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#e879f9';
      g.beginPath(); g.moveTo(0, -78); g.lineTo(6, -70); g.lineTo(0, -62); g.lineTo(-6, -70); g.closePath(); g.fill();
    } else if (weaponId === 'star_cannon') {
      g.fillStyle = '#1e293b'; g.strokeStyle = '#f5c451'; g.lineWidth = 1.8;
      g.fillRect(-7, -38, 14, 42); g.strokeRect(-7, -38, 14, 42);
      g.fillStyle = '#ffe6a3'; g.beginPath(); g.arc(0, -40, 6.5, 0, Math.PI * 2); g.fill();
    } else {
      // Sleek curved Katana / Greatsword / Twin Golden Blade!
      const isGold = weaponId === 'golden_blades';
      const isSteel = weaponId === 'steel_sword';
      const blLen = isGold ? 62 : (isSteel ? 66 : 48);
      // Tsuka (wrapped hilt)
      g.fillStyle = '#2d1c16'; g.fillRect(-2.6, -2, 5.2, 16);
      g.fillStyle = '#f5c451'; g.fillRect(-8, -4, 16, 4.2); // Tsuba guard
      // Curved blade
      const bCol = isGold ? '#fde047' : (isSteel ? '#dbeafe' : '#cbd5e1');
      g.fillStyle = bCol; g.strokeStyle = chargeAmt > 0.1 ? glowColor : '#1f2937'; g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(-3.2, -4);
      g.quadraticCurveTo(-5.5, -blLen * 0.55, 1.5, -blLen - 4);
      g.quadraticCurveTo(3.8, -blLen * 0.55, 3.2, -4);
      g.closePath(); g.fill(); g.stroke();
      // Gleaming edge highlight
      g.strokeStyle = chargeAmt > 0.1 ? '#ffffff' : 'rgba(255,255,255,0.75)';
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(1.2, -6); g.quadraticCurveTo(2.4, -blLen * 0.55, 1.5, -blLen - 2); g.stroke();
    }
    g.restore();
  }

  // Computes exact joint angles for every action pose!
  function computePose(p, t, weaponId) {
    const cyc = p.runCycle || 0;
    const spd = p.speedRatio || 0;
    const pose = {
      hipY: 0, torsoLean: 0, headTilt: 0,
      fThigh: 0.12, fShin: 0.1,
      bThigh: -0.14, bShin: 0.15,
      fArm: 0.35, fFore: -0.45,
      bArm: -0.25, bFore: -0.35,
      wepRot: -0.25,
      capeWave: 0.25
    };

    // Base IDLE / Ghost-of-Tsushima calm samurai stance
    if (!p.moving) {
      const br = Math.sin(t * 2.8);
      pose.hipY = br * 1.6;
      pose.torsoLean = 0.08 + br * 0.02;
      pose.headTilt = -0.05;
      pose.fThigh = 0.26; pose.fShin = 0.18;
      pose.bThigh = -0.28; pose.bShin = 0.22;
      pose.fArm = 0.22; pose.fFore = -0.35; pose.wepRot = 1.62;
      pose.bArm = -0.35; pose.bFore = -0.55;
      pose.capeWave = 0.22 + Math.sin(t * 3.8) * 0.12;
    } else {
      // NATURAL WALK / SPRINT 2-BONE STRIDE CYCLE!
      const s = Math.sin(cyc);
      const s2 = Math.cos(cyc);
      const amp = 0.48 + spd * 0.42;
      pose.hipY = -Math.abs(s) * (4.5 + spd * 4.5) + 3;
      pose.torsoLean = 0.16 + spd * 0.26 + Math.sin(cyc * 2) * 0.04;
      pose.headTilt = -pose.torsoLean * 0.55;

      // Front leg: bends knee backward on lift, extends forward on strike!
      pose.fThigh = -s * amp;
      pose.fShin = Math.max(0.06, (s2 * 0.5 + 0.5) * 0.85 * (0.6 + spd * 0.55));
      // Back leg: exact opposite phase
      pose.bThigh = s * amp;
      pose.bShin = Math.max(0.06, (-s2 * 0.5 + 0.5) * 0.85 * (0.6 + spd * 0.55));

      // Opposite natural arm pumping + sword trailing behind like a samurai sprint!
      pose.bArm = -s * amp * 0.82;
      pose.bFore = -0.58 - Math.max(0, -s) * 0.4;
      pose.fArm = 0.62 + s * 0.22;
      pose.fFore = -0.28;
      pose.wepRot = 2.38; // Sweeps katana gracefully backward while sprinting!
      pose.capeWave = 0.72 + spd * 0.55 + Math.sin(cyc * 2) * 0.18;
    }

    // Override with dynamic combat poses!
    if (p.kickTimer > 0) {
      // GHOST OF TSUSHIMA TYPHOON HIGH KICK (رفس حقيقي عالي!)
      const k = 1 - p.kickTimer / (p.kickDur || 0.34);
      const snap = Math.sin(k * Math.PI);
      pose.hipY = -4 - snap * 7;
      pose.torsoLean = lerp(pose.torsoLean, -0.52, snap); // Dramatic counterbalance lean back!
      pose.headTilt = 0.32 * snap;
      pose.bThigh = lerp(pose.bThigh, 0.24, snap); // Planted standing leg
      pose.bShin = lerp(pose.bShin, 0.14, snap);
      // Whipping kicking leg straight out high toward the enemy!
      pose.fThigh = lerp(pose.fThigh, -1.68, snap);
      pose.fShin = lerp(pose.fShin, k < 0.3 ? 1.1 : 0.04, snap);
      pose.bArm = lerp(pose.bArm, -1.15, snap);
      pose.bFore = -0.4;
      pose.fArm = lerp(pose.fArm, 0.9, snap);
      pose.fFore = -0.9;
      pose.wepRot = 0.8;
      pose.capeWave = 1.25;
    } else if (p.charging) {
      // DRAMATIC OVERHEAD SWORD RAISE (رفع السيف للسماء لشحن الصاعقة!)
      const ch = Math.min(1, (p.chargeTime || 0) / 0.6);
      pose.hipY = -2 - ch * 8;
      pose.torsoLean = lerp(pose.torsoLean, -0.22, ch);
      pose.headTilt = -0.28 * ch;
      pose.fThigh = 0.38; pose.fShin = 0.22;
      pose.bThigh = -0.42; pose.bShin = 0.25;
      // BOTH arms raised high overhead holding the blazing sword!
      pose.fArm = lerp(pose.fArm, -2.75, Math.min(1, ch * 1.8 + 0.35));
      pose.fFore = -0.28;
      pose.bArm = lerp(pose.bArm, -2.45, Math.min(1, ch * 1.8 + 0.35));
      pose.bFore = -0.35;
      pose.wepRot = -0.15;
      pose.capeWave = 1.15 + Math.sin(t * 16) * 0.25;
    } else if (p.swingTimer > 0) {
      const sp = 1 - p.swingTimer / (p.swingDur || 0.24);
      const combo = p.lastCombo || 1;
      if (p.isHeavySlam) {
        // Overhead lightning slam straight down!
        pose.torsoLean = lerp(-0.35, 0.72, Math.pow(sp, 0.65));
        pose.fThigh = -0.58; pose.fShin = 0.55;
        pose.bThigh = 0.62; pose.bShin = 0.15;
        pose.fArm = lerp(-2.7, 0.55, Math.pow(sp, 0.6));
        pose.fFore = -0.12;
        pose.bArm = lerp(-2.4, 0.4, Math.pow(sp, 0.6));
        pose.wepRot = lerp(-0.2, 0.55, sp);
        pose.capeWave = 1.4;
      } else if (combo === 1) {
        // Slash 1: Deep lunge horizontal draw-slash
        pose.torsoLean = lerp(-0.18, 0.48, sp);
        pose.fThigh = -0.45; pose.fShin = 0.42;
        pose.bThigh = 0.52; pose.bShin = 0.18;
        pose.fArm = lerp(-1.8, 0.68, Math.pow(sp, 0.7));
        pose.fFore = -0.15;
        pose.bArm = -0.75; pose.bFore = -0.65;
        pose.wepRot = lerp(-0.6, 0.45, sp);
        pose.capeWave = 1.1;
      } else if (combo === 2) {
        // Slash 2: Reverse rising uppercut slash
        pose.torsoLean = lerp(0.42, -0.24, sp);
        pose.fThigh = -0.52; pose.fShin = 0.3;
        pose.bThigh = 0.42; pose.bShin = 0.28;
        pose.fArm = lerp(0.75, -2.35, Math.pow(sp, 0.7));
        pose.fFore = -0.25;
        pose.bArm = 0.55; pose.bFore = -0.8;
        pose.wepRot = lerp(0.55, -0.5, sp);
        pose.capeWave = 1.25;
      } else {
        // Slash 3: Spinning tempest finisher!
        pose.torsoLean = 0.32;
        pose.fThigh = -0.55; pose.fShin = 0.48;
        pose.bThigh = 0.45; pose.bShin = 0.35;
        pose.fArm = lerp(-2.2, 0.9, sp);
        pose.fFore = -0.1;
        pose.bArm = lerp(0.8, -1.6, sp);
        pose.wepRot = 0.2;
        pose.capeWave = 1.5;
      }
      if (weaponId === 'hunter_bow') { pose.fArm = -1.55; pose.fFore = 0; pose.wepRot = 1.55; }
    }

    return pose;
  }

  window.HeroRig = {
    draw(g, p, hero, styleId, weaponId, t, opts = {}) {
      const pal = HERO_PALETTES[hero.id] || HERO_PALETTES.teoman;
      const sty = STYLE_OUTFITS[styleId] || STYLE_OUTFITS.rural;
      const scale = (pal.scale || 1) * (opts.scale || 1.05);
      const pose = computePose(p, t, weaponId);
      const chargeAmt = p.charging ? 1.0 : Math.min(1, p.auraBoost || 0);
      const glowHex = hero.accentTint || '#56ccf2';

      g.save();
      g.translate(0, 14 - (p.raiseLift || 0));
      if (p.flipAngle) {
        g.translate(0, -40); g.rotate(p.flipAngle); g.translate(0, 40);
      }
      g.scale((p.face < 0 ? -1 : 1) * (p.turnPop || 1) * scale, scale);
      if (p.hitFlash > 0) g.filter = 'brightness(2.8) saturate(0.2)';

      // Origin = ground center between feet; hip sits at y = -44
      const hipY = -44 + pose.hipY;

      // ===== 1. FLOWING WIND-WHIPPED CAPE / HAORI (Ghost of Tsushima!) =====
      g.save();
      g.translate(-4, hipY - 26);
      const cw = 30 + pose.capeWave * 28;
      const sway = Math.sin(t * 7.5) * 6;
      g.fillStyle = sty.cape;
      g.strokeStyle = '#12151c';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-cw * 0.55, 16 + sway * 0.5, -cw, 44 + sway);
      g.quadraticCurveTo(-cw * 0.6, 56 + sway, -cw * 0.25, 48);
      g.lineTo(8, 22);
      g.closePath();
      g.fill(); g.stroke();
      // Gold trim stripe on cape
      g.strokeStyle = sty.trim; g.lineWidth = 2;
      g.beginPath();
      g.moveTo(-4, 4);
      g.quadraticCurveTo(-cw * 0.55, 18 + sway * 0.5, -cw + 3, 43 + sway);
      g.stroke();
      g.restore();

      // ===== 2. BACK LEG (Thigh → Knee → Shin → Boot) =====
      g.save();
      g.translate(-4, hipY);
      g.rotate(pose.bThigh);
      drawLimb(g, 21, 6.2, 4.8, sty.pants);
      g.translate(0, 21);
      g.rotate(pose.bShin);
      drawLimb(g, 20, 4.6, 4.0, sty.boot);
      // Boot foot
      g.fillStyle = sty.boot; g.strokeStyle = '#12151c'; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(5, 21, 7.5, 3.8, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();

      // ===== 3. BACK ARM (Upper → Elbow → Forearm → Hand) =====
      g.save();
      g.translate(0, hipY - 26);
      g.rotate(pose.torsoLean);
      g.translate(-5, 0);
      g.rotate(pose.bArm);
      drawLimb(g, 16, 4.8, 3.9, sty.tunic);
      g.translate(0, 16);
      g.rotate(pose.bFore);
      drawLimb(g, 14, 3.8, 3.3, pal.skin);
      g.fillStyle = pal.skin; g.beginPath(); g.arc(0, 15, 3.6, 0, Math.PI * 2); g.fill();
      if (weaponId === 'golden_blades') {
        g.save(); g.translate(0, 15); g.rotate(0.4); drawWeapon(g, 'golden_blades', glowHex, chargeAmt); g.restore();
      } else if (pal.shield) {
        g.fillStyle = '#e5e7eb'; g.strokeStyle = '#f5c451'; g.lineWidth = 2.2;
        g.beginPath(); g.roundRect(-8, 4, 16, 22, 5); g.fill(); g.stroke();
      }
      g.restore();

      // ===== 4. TORSO (Haori / Tunic / Armored Cuirass + Belt) =====
      g.save();
      g.translate(0, hipY);
      g.rotate(pose.torsoLean);

      // Haori skirt tails
      g.fillStyle = sty.tunic; g.strokeStyle = '#12151c'; g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-11, -2); g.lineTo(11, -2);
      g.lineTo(15 + Math.sin(t * 6) * 2, 14);
      g.lineTo(-17, 13); g.closePath(); g.fill(); g.stroke();

      // Main chest torso
      g.fillStyle = sty.tunic;
      g.beginPath();
      g.roundRect(-10.5, -31, 21, 31, 7);
      g.fill(); g.stroke();

      // Diagonal sash & gold trim
      g.strokeStyle = sty.trim; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(-7, -28); g.lineTo(7, -6); g.stroke();
      // Obi Belt
      g.fillStyle = '#2e1f15'; g.fillRect(-11, -7, 22, 6);
      g.fillStyle = sty.trim; g.fillRect(-3, -7.5, 6, 7);

      // Chestplate for heavy warriors
      if (pal.heavyArmor) {
        g.fillStyle = pal.armor; g.strokeStyle = '#12151c'; g.lineWidth = 1.4;
        g.beginPath(); g.roundRect(-10, -29, 20, 14, 4); g.fill(); g.stroke();
      }

      // ===== 5. HEAD, HAIR, ANIME EYES & STYLE HEADGEAR =====
      g.save();
      g.translate(1, -39);
      g.rotate(pose.headTilt);

      // Flowing back hair
      if (pal.hairType === 'ponytail') {
        g.fillStyle = pal.hair; g.strokeStyle = '#12151c'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(-8, -4);
        g.quadraticCurveTo(-24 - pose.capeWave * 8, 2 + Math.sin(t * 8) * 3, -22 - pose.capeWave * 10, 18);
        g.quadraticCurveTo(-12, 10, -6, 2); g.closePath(); g.fill(); g.stroke();
      } else if (pal.hairType === 'long' || pal.hairType === 'twin') {
        g.fillStyle = pal.hair; g.strokeStyle = '#12151c'; g.lineWidth = 1.4;
        g.beginPath(); g.roundRect(-13, -4, 14, 24, 6); g.fill(); g.stroke();
      }

      // Head
      g.fillStyle = pal.skin; g.strokeStyle = '#12151c'; g.lineWidth = 1.6;
      g.beginPath(); g.arc(0, 0, 11.2, 0, Math.PI * 2); g.fill(); g.stroke();

      // Beard for Bedromen
      if (pal.hairType === 'beard') {
        g.fillStyle = pal.hair;
        g.beginPath(); g.arc(3, 4, 8.5, 0.1, Math.PI * 0.9); g.fill();
      }

      // Hair crown
      g.fillStyle = pal.hair;
      g.beginPath();
      g.arc(-1, -3, 11.6, Math.PI * 0.85, Math.PI * 2.05);
      g.lineTo(8, -1); g.lineTo(2, -4); g.lineTo(-4, -1); g.closePath(); g.fill();
      if (pal.hairType === 'spiky' || pal.hairType === 'acrobat') {
        g.beginPath(); g.moveTo(-9, -9); g.lineTo(-14, -18); g.lineTo(-2, -12); g.lineTo(3, -19); g.lineTo(8, -11); g.closePath(); g.fill();
      }

      // Expressive Eyes (side 3/4 view)
      if (styleId !== 'urban') {
        g.fillStyle = '#111'; g.beginPath(); g.ellipse(4.8, 0.5, 2.5, 3.0, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = pal.eye; g.beginPath(); g.arc(5.2, 1.0, 1.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(4.5, -0.4, 0.9, 0, Math.PI * 2); g.fill();
      } else {
        // Urban sleek visor shades
        g.fillStyle = '#0f172a'; g.fillRect(0, -2.5, 11.5, 4.5);
        g.fillStyle = '#38bdf8'; g.fillRect(2, -1.6, 7.5, 1.6);
      }

      // Headgear per Style
      if (styleId === 'rural') {
        // Wide Ghost-of-Tsushima Samurai Straw Hat (Kasa)!
        g.fillStyle = sty.hat; g.strokeStyle = '#5c3c1e'; g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(-22, -7);
        g.quadraticCurveTo(0, -25, 22, -7);
        g.quadraticCurveTo(0, -4, -22, -7);
        g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = sty.hatBand; g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(-12, -10); g.lineTo(12, -10); g.stroke();
      } else if (styleId === 'villager') {
        // Ornate samurai headband with trailing wind ribbons!
        g.fillStyle = sty.hatBand; g.fillRect(-11, -7.5, 22, 4.2);
        g.fillStyle = '#fde047'; g.beginPath(); g.arc(6, -5.4, 2.2, 0, Math.PI * 2); g.fill();
        g.strokeStyle = sty.hatBand; g.lineWidth = 3;
        g.beginPath(); g.moveTo(-10, -5.4); g.quadraticCurveTo(-22 - pose.capeWave * 6, -4 + Math.sin(t * 9) * 4, -26 - pose.capeWave * 8, 2); g.stroke();
      }

      g.restore(); // end head
      g.restore(); // end torso

      // ===== 6. FRONT LEG (Thigh → Knee → Armored Greave → Boot) =====
      g.save();
      g.translate(4, hipY);
      g.rotate(pose.fThigh);
      drawLimb(g, 21, 6.4, 5.0, sty.pants);
      g.translate(0, 21);
      g.rotate(pose.fShin);
      drawLimb(g, 20, 4.8, 4.1, pal.heavyArmor ? pal.armor : sty.boot);
      g.fillStyle = sty.boot; g.strokeStyle = '#12151c'; g.lineWidth = 1.4;
      g.beginPath(); g.ellipse(5.5, 21, 8.0, 4.0, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      // Kick wind streak when kicking!
      if (p.kickTimer > 0) {
        g.save(); g.globalCompositeOperation = 'lighter';
        g.strokeStyle = '#ffe6a3'; g.lineWidth = 4; g.globalAlpha = 0.85;
        g.beginPath(); g.arc(0, 18, 16, -0.6, 1.2); g.stroke();
        g.restore();
      }
      g.restore();

      // ===== 7. FRONT ARM + REAL WEAPON GRIP =====
      let tipLocal = { x: 24, y: -56 };
      g.save();
      g.translate(0, hipY - 26);
      g.rotate(pose.torsoLean);
      g.translate(5, 0);
      if (pal.heavyArmor) {
        g.fillStyle = pal.armor; g.strokeStyle = '#12151c'; g.lineWidth = 1.4;
        g.beginPath(); g.arc(0, -1, 7.5, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      g.rotate(pose.fArm);
      drawLimb(g, 16, 5.0, 4.1, sty.tunic);
      g.translate(0, 16);
      g.rotate(pose.fFore);
      drawLimb(g, 14, 4.0, 3.4, pal.skin);
      g.fillStyle = pal.skin; g.strokeStyle = '#12151c'; g.lineWidth = 1.2;
      g.beginPath(); g.arc(0, 15, 3.8, 0, Math.PI * 2); g.fill(); g.stroke();

      // Draw weapon firmly inside the moving hand!
      g.translate(0, 15);
      g.rotate(pose.wepRot);
      drawWeapon(g, weaponId, glowHex, chargeAmt);
      g.restore();

      // Estimate glowing sword tip world offset for lightning sparks
      if (p.charging) tipLocal = { x: (p.face < 0 ? -1 : 1) * 14, y: -118 * scale };
      else tipLocal = { x: (p.face < 0 ? -1 : 1) * 42 * scale, y: -52 * scale };

      g.filter = 'none';
      g.restore();
      return tipLocal;
    }
  };
})();
