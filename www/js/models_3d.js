import * as THREE from '../vendor/three.module.js';

// Toon gradient map (3-band crisp Genshin-Impact cel shading!)
let _toonGrad = null;
function getToonRamp() {
  if (_toonGrad) return _toonGrad;
  const c = document.createElement('canvas');
  c.width = 4; c.height = 1;
  const g = c.getContext('2d');
  g.fillStyle = '#6b6f82'; g.fillRect(0, 0, 1, 1);
  g.fillStyle = '#b7bccb'; g.fillRect(1, 0, 1, 1);
  g.fillStyle = '#e7eaf0'; g.fillRect(2, 0, 1, 1);
  g.fillStyle = '#ffffff'; g.fillRect(3, 0, 1, 1);
  _toonGrad = new THREE.CanvasTexture(c);
  _toonGrad.minFilter = THREE.NearestFilter;
  _toonGrad.magFilter = THREE.NearestFilter;
  return _toonGrad;
}

export function toonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonRamp(),
    emissive: opts.emissive || 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.side || THREE.FrontSide
  });
}

function makeAnimeFaceTexture(skinHex, eyeHex, isFemale, hasBeard) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#' + skinHex.toString(16).padStart(6, '0');
  g.fillRect(0, 0, 256, 256);

  // Soft anime cheek blush
  if (isFemale) {
    g.fillStyle = 'rgba(244, 114, 148, 0.34)';
    g.beginPath(); g.ellipse(76, 152, 22, 11, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(180, 152, 22, 11, 0, 0, Math.PI * 2); g.fill();
  }

  // Beard for Bedromen
  if (hasBeard) {
    g.fillStyle = '#4a2c18';
    g.beginPath();
    g.ellipse(128, 188, 66, 46, 0, 0, Math.PI);
    g.fill();
    g.fillRect(72, 158, 112, 22);
  }

  // Expressive anime eyes
  const drawEye = (cx, cy) => {
    // Upper lash
    g.fillStyle = '#141218';
    g.beginPath(); g.ellipse(cx, cy - 8, 22, 18, 0, Math.PI, Math.PI * 2); g.fill();
    // Sclera
    g.fillStyle = '#f8fafc';
    g.beginPath(); g.ellipse(cx, cy, 20, 17, 0, 0, Math.PI * 2); g.fill();
    // Iris
    const ig = g.createLinearGradient(cx, cy - 12, cx, cy + 14);
    ig.addColorStop(0, '#0f172a'); ig.addColorStop(0.5, eyeHex); ig.addColorStop(1, '#fff');
    g.fillStyle = ig;
    g.beginPath(); g.ellipse(cx, cy + 2, 13, 14, 0, 0, Math.PI * 2); g.fill();
    // Pupil
    g.fillStyle = '#09090b';
    g.beginPath(); g.arc(cx, cy + 2, 6, 0, Math.PI * 2); g.fill();
    // Crisp white specular highlights
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(cx - 5, cy - 4, 5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + 6, cy + 6, 2.6, 0, Math.PI * 2); g.fill();
    // Eyebrow
    g.strokeStyle = '#1f1814'; g.lineWidth = isFemale ? 4.5 : 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx - 20, cy - 26); g.quadraticCurveTo(cx, cy - 33, cx + 20, cy - 26); g.stroke();
  };
  drawEye(88, 126);
  drawEye(168, 126);

  // Delicate nose dot + smile
  g.fillStyle = 'rgba(130, 80, 60, 0.45)';
  g.beginPath(); g.arc(128, 150, 3, 0, Math.PI * 2); g.fill();
  g.strokeStyle = hasBeard ? '#f5d0b5' : '#6e3526';
  g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.arc(128, 165, 16, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildWeapon3D(weaponId) {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.22 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xf5c451, metalness: 0.82, roughness: 0.2 });
  const wood = toonMat(0x6b3f1e);

  if (weaponId === 'wood_blade' || weaponId === 'steel_sword') {
    const big = weaponId === 'steel_sword';
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.42, 8), wood);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.56 : 0.36, 0.08, 0.14), gold);
    guard.position.y = 0.23;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(big ? 0.14 : 0.09, big ? 1.55 : 0.95, 4), big ? new THREE.MeshStandardMaterial({ color: 0xcbe8ff, metalness: 0.7, roughness: 0.18, emissive: 0x38bdf8, emissiveIntensity: 0.25 }) : metal);
    blade.scale.set(1, 1, 0.3);
    blade.position.y = 0.23 + (big ? 0.78 : 0.48);
    g.add(grip, guard, blade);
  } else if (weaponId === 'battle_axe') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.0, 8), wood);
    shaft.position.y = 0.6;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.14), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.3 }));
    head.position.y = 1.45;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 0.17), gold);
    trim.position.y = 1.45;
    g.add(shaft, head, trim);
  } else if (weaponId === 'hunter_bow') {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.055, 8, 18, Math.PI * 1.15), wood);
    arc.rotation.z = Math.PI * 0.42;
    arc.position.y = 0.4;
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.32, 6), toonMat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.8 }));
    str.position.set(-0.22, 0.4, 0);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.9, 6), toonMat(0x4ade80, { emissive: 0x4ade80, emissiveIntensity: 0.9 }));
    arrow.rotation.z = -Math.PI / 2; arrow.position.set(0.28, 0.4, 0);
    g.add(arc, str, arrow);
  } else if (weaponId === 'lightning_spear') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 2.6, 8), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.6, roughness: 0.3 }));
    pole.position.y = 0.85;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.75, 4), toonMat(0x7dd3fc, { emissive: 0x38bdf8, emissiveIntensity: 1.4 }));
    tip.position.y = 2.4;
    const wing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), gold);
    wing.rotation.x = Math.PI / 2; wing.position.y = 2.02;
    g.add(pole, tip, wing);
  } else if (weaponId === 'magic_staff') {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.2, 8), toonMat(0x4c1d95));
    rod.position.y = 0.75;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 18), gold);
    ring.position.y = 2.05;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), toonMat(0xe879f9, { emissive: 0xc084fc, emissiveIntensity: 1.6 }));
    gem.position.y = 2.05;
    g.add(rod, ring, gem);
  } else if (weaponId === 'golden_blades') {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.38, 8), wood);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.14), gold);
    guard.position.y = 0.2;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.42, 4), toonMat(0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 0.7 }));
    blade.scale.set(1, 1, 0.28); blade.position.y = 0.92;
    g.add(grip, guard, blade);
  } else {
    // star_cannon
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.15, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.25 }));
    body.rotation.x = Math.PI / 2; body.position.set(0, 0.25, 0.35);
    const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 14), gold);
    muzzle.position.set(0, 0.25, 0.9);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), toonMat(0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 1.8 }));
    core.position.set(0, 0.25, 0.92);
    g.add(body, muzzle, core);
  }

  g.traverse(obj => { if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = false; } });
  g.rotation.x = Math.PI / 2 - 0.35;
  return g;
}

export function buildHero3D(hero, styleObj, weaponId) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const scale = hero.big ? 1.14 : (hero.gender === 'female' ? 0.96 : 1.03);
  body.scale.setScalar(scale);

  // Legs
  const legGeo = new THREE.CapsuleGeometry(0.14, 0.46, 6, 10);
  const bootGeo = new THREE.BoxGeometry(0.26, 0.22, 0.42);
  const legMat = toonMat(styleObj.pants);
  const bootMat = toonMat(styleObj.boots);

  const leftLegPivot = new THREE.Group(); leftLegPivot.position.set(-0.21, 0.86, 0);
  const leftLeg = new THREE.Mesh(legGeo, legMat); leftLeg.position.y = -0.34;
  const leftBoot = new THREE.Mesh(bootGeo, bootMat); leftBoot.position.set(0, -0.74, 0.07);
  leftLegPivot.add(leftLeg, leftBoot);

  const rightLegPivot = new THREE.Group(); rightLegPivot.position.set(0.21, 0.86, 0);
  const rightLeg = new THREE.Mesh(legGeo, legMat); rightLeg.position.y = -0.34;
  const rightBoot = new THREE.Mesh(bootGeo, bootMat); rightBoot.position.set(0, -0.74, 0.07);
  rightLegPivot.add(rightLeg, rightBoot);
  body.add(leftLegPivot, rightLegPivot);

  // Torso / Tunic
  const tunicMat = toonMat(styleObj.tunic);
  const accentMat = toonMat(styleObj.accent, { emissive: styleObj.accent, emissiveIntensity: 0.14 });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(hero.gender === 'female' ? 0.34 : 0.42, hero.gender === 'female' ? 0.46 : 0.36, 0.92, 12), tunicMat);
  torso.position.y = 1.32;
  body.add(torso);

  // Skirt / Coat hem
  const hem = new THREE.Mesh(new THREE.ConeGeometry(hero.gender === 'female' ? 0.62 : 0.52, 0.55, 12), tunicMat);
  hem.position.y = 0.86;
  body.add(hem);

  // Belt & Chest trim
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.42, 0.14, 12), toonMat(0x4a2f1a));
  belt.position.y = 0.98;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.1), toonMat(0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.25 }));
  buckle.position.set(0, 0.98, 0.41);
  const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), toonMat(hero.accent, { emissive: hero.accent, emissiveIntensity: 0.9 }));
  chestGem.position.set(0, 1.56, 0.38);
  body.add(belt, buckle, chestGem);

  // Shoulder pauldrons for armored heroes or urban style
  if (hero.armor || styleObj.id === 'urban') {
    const pMat = hero.armor ? new THREE.MeshStandardMaterial({ color: 0xd4a44e, metalness: 0.72, roughness: 0.28 }) : accentMat;
    const pl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), pMat); pl.position.set(-0.48, 1.68, 0);
    const pr = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), pMat); pr.position.set(0.48, 1.68, 0);
    body.add(pl, pr);
  }

  // Flowing 3D Cape / Scarf
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 1.72, -0.28);
  const capeMat = toonMat(styleObj.id === 'villager' ? styleObj.tunic : hero.accent, { side: THREE.DoubleSide });
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.28, 0.06), capeMat);
  cape.position.set(0, -0.62, -0.06);
  cape.rotation.x = 0.22;
  capePivot.add(cape);
  body.add(capePivot);

  // Arms + Weapon Slot
  const armGeo = new THREE.CapsuleGeometry(0.11, 0.44, 6, 8);
  const skinMat = toonMat(hero.skin);

  const leftArmPivot = new THREE.Group(); leftArmPivot.position.set(-0.5, 1.64, 0);
  const lSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.24, 6, 8), tunicMat); lSleeve.position.y = -0.14;
  const lArm = new THREE.Mesh(armGeo, skinMat); lArm.position.y = -0.34;
  leftArmPivot.add(lSleeve, lArm);

  // Shield for Misa / offhand blade for Golden Twin Blades
  if (weaponId === 'golden_blades') {
    const offBlade = buildWeapon3D('golden_blades');
    offBlade.position.set(0, -0.58, 0.12);
    leftArmPivot.add(offBlade);
  } else if (hero.shield) {
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.92, 0.68), new THREE.MeshStandardMaterial({ color: 0xf0ca75, metalness: 0.72, roughness: 0.24, emissive: 0x38bdf8, emissiveIntensity: 0.18 }));
    shield.position.set(-0.18, -0.45, 0.15);
    leftArmPivot.add(shield);
  }

  const rightArmPivot = new THREE.Group(); rightArmPivot.position.set(0.5, 1.64, 0);
  const rSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.24, 6, 8), tunicMat); rSleeve.position.y = -0.14;
  const rArm = new THREE.Mesh(armGeo, skinMat); rArm.position.y = -0.34;
  const weaponMesh = buildWeapon3D(weaponId);
  weaponMesh.position.set(0, -0.58, 0.14);
  rightArmPivot.add(rSleeve, rArm, weaponMesh);
  body.add(leftArmPivot, rightArmPivot);

  // Head with mapped Anime Face Texture
  const headGroup = new THREE.Group(); headGroup.position.set(0, 2.22, 0);
  const faceTex = makeAnimeFaceTexture(hero.skin, hero.eyeHex, hero.gender === 'female', hero.hairType === 'beard');
  const headMats = [skinMat, skinMat, skinMat, skinMat, new THREE.MeshToonMaterial({ map: faceTex, gradientMap: getToonRamp() }), skinMat];
  // Use slightly rounded sphere head facing +Z with anime face plane wrapped cleanly
  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 16), skinMat);
  const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.62), new THREE.MeshBasicMaterial({ map: faceTex, transparent: false }));
  facePlane.position.set(0, -0.03, 0.47);
  // Subtle rounded curve on face plane
  const fPos = facePlane.geometry.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const fx = fPos.getX(i), fy = fPos.getY(i);
    fPos.setZ(i, -Math.min(0.08, (fx * fx + fy * fy) * 0.35));
  }
  facePlane.geometry.computeVertexNormals();
  headGroup.add(headSphere, facePlane);
  void headMats;

  // Hair styles
  const hairMat = toonMat(hero.hair);
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.495, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
  hairCap.position.y = 0.14;
  headGroup.add(hairCap);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 12), hairMat);
  hairBack.position.set(0, 0.02, -0.2);
  headGroup.add(hairBack);

  if (hero.hairType === 'ponytail') {
    const pt = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.92, 10), hairMat);
    pt.position.set(0, 0.12, -0.58); pt.rotation.x = 0.95;
    headGroup.add(pt);
  } else if (hero.hairType === 'twin') {
    const t1 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 10), hairMat); t1.position.set(-0.48, -0.06, -0.2); t1.rotation.z = 0.35; t1.rotation.x = 0.3;
    const t2 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 10), hairMat); t2.position.set(0.48, -0.06, -0.2); t2.rotation.z = -0.35; t2.rotation.x = 0.3;
    headGroup.add(t1, t2);
  } else if (hero.hairType === 'long') {
    const lh = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.96, 0.28), hairMat);
    lh.position.set(0, -0.44, -0.32);
    headGroup.add(lh);
  } else if (hero.hairType === 'spiky' || hero.hairType === 'acrobat') {
    for (let i = -2; i <= 2; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 6), hairMat);
      sp.position.set(i * 0.16, 0.45, -0.04); sp.rotation.z = -i * 0.25; sp.rotation.x = -0.3;
      headGroup.add(sp);
    }
  }

  // Distinct 3D Style Headgear (ريفي / متمدن / قروي)
  if (styleObj.id === 'rural') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.08, 20), toonMat(styleObj.hat));
    brim.position.y = 0.38;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.36, 16), toonMat(styleObj.hat));
    crown.position.y = 0.54;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.5, 0.09, 16), toonMat(styleObj.hatBand));
    band.position.y = 0.44;
    headGroup.add(brim, crown, band);
  } else if (styleObj.id === 'urban') {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.16), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.1, emissive: 0x38bdf8, emissiveIntensity: 0.38 }));
    visor.position.set(0, 0.02, 0.43);
    headGroup.add(visor);
  } else {
    const hb = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.07, 8, 20), toonMat(styleObj.hatBand));
    hb.rotation.x = Math.PI / 2; hb.position.y = 0.26;
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), toonMat(0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 1.0 }));
    jewel.position.set(0, 0.28, 0.48);
    headGroup.add(hb, jewel);
  }

  body.add(headGroup);

  // Subtle glowing elemental aura ring at feet
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.96, 32),
    new THREE.MeshBasicMaterial({ color: styleObj.aura, side: THREE.DoubleSide, transparent: true, opacity: 0.58 })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.05;
  root.add(auraRing);

  root.traverse(obj => { if (obj.isMesh && obj !== auraRing && obj !== facePlane) { obj.castShadow = true; obj.receiveShadow = true; } });
  root.userData = { body, leftLegPivot, rightLegPivot, leftArmPivot, rightArmPivot, capePivot, auraRing, headGroup };
  return root;
}

export function buildEnemy3D(def, isBoss = false) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  if (isBoss) {
    // Towering Elden Ring × Genshin Dragon/Titan Boss!
    const armorMat = toonMat(def.color);
    const darkMat = toonMat(0x1b1922);
    const glowMat = toonMat(def.accent, { emissive: def.accent, emissiveIntensity: 1.5 });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.85, 2.3, 10), armorMat);
    torso.position.y = 2.5;
    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.38), glowMat);
    chestCore.position.set(0, 2.75, 1.0);
    body.add(torso, chestCore);

    // Legs
    const legGeo = new THREE.CapsuleGeometry(0.38, 1.0, 6, 8);
    const lLeg = new THREE.Mesh(legGeo, darkMat); lLeg.position.set(-0.55, 0.95, 0);
    const rLeg = new THREE.Mesh(legGeo, darkMat); rLeg.position.set(0.55, 0.95, 0);
    body.add(lLeg, rLeg);

    // Massive Shoulders
    const spL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75), armorMat); spL.position.set(-1.55, 3.35, 0);
    const spR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75), armorMat); spR.position.set(1.55, 3.35, 0);
    body.add(spL, spR);

    // Helmet + Curved Horns + Glowing Eyes
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72), darkMat); head.position.set(0, 4.15, 0.15);
    const hL = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.55, 7), armorMat); hL.position.set(-0.68, 4.95, 0); hL.rotation.z = 0.55;
    const hR = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.55, 7), armorMat); hR.position.set(0.68, 4.95, 0); hR.rotation.z = -0.55;
    const eL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), glowMat); eL.position.set(-0.24, 4.18, 0.72);
    const eR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), glowMat); eR.position.set(0.24, 4.18, 0.72);
    body.add(head, hL, hR, eL, eR);

    // Articulated Flapping Wings
    const wingGeo = new THREE.BoxGeometry(2.6, 1.9, 0.12);
    const wMat = toonMat(def.color, { emissive: def.accent, emissiveIntensity: 0.25, side: THREE.DoubleSide });
    const wingL = new THREE.Group(); wingL.position.set(-0.85, 3.25, -0.65);
    const wmL = new THREE.Mesh(wingGeo, wMat); wmL.position.set(-1.3, 0.45, -0.2); wmL.rotation.z = 0.35; wingL.add(wmL);
    const wingR = new THREE.Group(); wingR.position.set(0.85, 3.25, -0.65);
    const wmR = new THREE.Mesh(wingGeo, wMat); wmR.position.set(1.3, 0.45, -0.2); wmR.rotation.z = -0.35; wingR.add(wmR);
    body.add(wingL, wingR);

    // Giant Glowing Greatsword
    const swordPivot = new THREE.Group(); swordPivot.position.set(1.75, 2.5, 0.4);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.6, 0.14), glowMat); blade.position.set(0, 1.2, 1.0); blade.rotation.x = 0.9;
    swordPivot.add(blade);
    body.add(swordPivot);

    // Aura ring at boss feet
    const aura = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.55, 36), new THREE.MeshBasicMaterial({ color: def.accent, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }));
    aura.rotation.x = -Math.PI / 2; aura.position.y = 0.08;
    root.add(aura);

    // Telegraph Slam Circle & Charge Line (hidden until active)
    const slamRing = new THREE.Mesh(new THREE.RingGeometry(0.4, 7.6, 40), new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.35 }));
    slamRing.rotation.x = -Math.PI / 2; slamRing.position.y = 0.12; slamRing.visible = false;
    root.add(slamRing);

    const chargeLane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 16), new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.38 }));
    chargeLane.rotation.x = -Math.PI / 2; chargeLane.position.set(0, 0.12, 8); chargeLane.visible = false;
    root.add(chargeLane);

    root.traverse(o => { if (o.isMesh && o !== aura && o !== slamRing && o !== chargeLane) o.castShadow = true; });
    root.userData = { body, wingL, wingR, swordPivot, aura, slamRing, chargeLane, isBoss: true };
    return root;
  }

  // Stylized 3D Small Monsters
  const mMat = toonMat(def.color);
  const rimMat = toonMat(def.rim, { emissive: def.rim, emissiveIntensity: 0.9 });
  if (def.type === 'slime') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.82, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.68), toonMat(def.color, { transparent: true, opacity: 0.88, emissive: def.rim, emissiveIntensity: 0.35 }));
    dome.position.y = 0.28;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 5), rimMat); crown.position.y = 1.15;
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), toonMat(0xffffff, { emissive: 0xfef08a, emissiveIntensity: 1.0 })); e1.position.set(-0.26, 0.56, 0.66);
    const e2 = e1.clone(); e2.position.x = 0.26;
    body.add(dome, crown, e1, e2);
  } else if (def.armored) {
    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.55, 1.05), mMat); chest.position.y = 1.15;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), rimMat); core.position.set(0, 1.25, 0.55);
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46), toonMat(0x1f2937)); head.position.y = 2.15;
    const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.6, 5), rimMat); h1.position.set(-0.42, 2.52, 0); h1.rotation.z = 0.45;
    const h2 = h1.clone(); h2.position.x = 0.42; h2.rotation.z = -0.45;
    body.add(chest, core, head, h1, h2);
  } else {
    const orb = new THREE.Mesh(new THREE.DodecahedronGeometry(def.radius * 0.72), mMat); orb.position.y = def.fly ? 1.8 : 0.88;
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), rimMat); e1.position.set(-0.24, orb.position.y + 0.14, def.radius * 0.6);
    const e2 = e1.clone(); e2.position.x = 0.24;
    body.add(orb, e1, e2);
    if (def.fly) {
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.52), rimMat); w1.position.set(-0.9, 1.85, 0);
      const w2 = w1.clone(); w2.position.x = 0.9;
      body.add(w1, w2);
      root.userData.wingL = w1; root.userData.wingR = w2;
    } else {
      const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 5), rimMat); h1.position.set(-0.32, 1.55, 0); h1.rotation.z = 0.4;
      const h2 = h1.clone(); h2.position.x = 0.32; h2.rotation.z = -0.4;
      body.add(h1, h2);
    }
  }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  root.userData.body = body;
  return root;
}
