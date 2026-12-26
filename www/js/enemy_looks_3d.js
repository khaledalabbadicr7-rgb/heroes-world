/* =========================================================
   enemy_looks_3d.js — v12.20.0
   Zero-download procedural 3D fantasy creatures shared by:
   - Hero3DBridge (www/js/hero_3d_bridge.js — default 2D+3D mode)
   - Full 3D Arena / Open World (www/3d.html)

   Replaces generic Skeleton clones with real, unmistakable,
   articulated 3D fantasy creatures:
   - Bosses: dragon, scorpion, ogre, colossus (warlord keeps GLB)
   - Minions: slime (emerald crystal wolf), boar, crow (shadow bat),
     scorpion, imp, shadow, goblin, bandit, sandmage, golem,
     knight, lava_beast (skeleton keeps GLB)

   Orientation: +Z forward, +Y up, grounded at y = 0.
   ========================================================= */
import * as THREE from './vendor/three.module.min.js';

const BOSS_KEYS = new Set(['dragon', 'scorpion', 'ogre', 'colossus']);
const MINION_KEYS = new Set([
  'slime', 'boar', 'crow', 'scorpion', 'imp', 'shadow',
  'goblin', 'bandit', 'sandmage', 'golem', 'knight', 'lava_beast'
]);

export function hasCustomEnemy3D(key, isBoss = false) {
  if (!key) return false;
  return isBoss ? BOSS_KEYS.has(key) : MINION_KEYS.has(key);
}

// ---------- Material & Mesh Helpers ----------
function std(color, rough = 0.56, metal = 0.10, emissive = 0x000000, emInt = 0) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  if (emissive && emInt > 0) {
    m.emissive = new THREE.Color(emissive);
    m.emissiveIntensity = emInt;
  }
  return m;
}
function glow(color) {
  return new THREE.MeshBasicMaterial({ color });
}
function flat(color, rough = 0.85, metal = 0.08, emissive = 0x000000, emInt = 0) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true });
  if (emissive && emInt > 0) {
    m.emissive = new THREE.Color(emissive);
    m.emissiveIntensity = emInt;
  }
  return m;
}
function addMesh(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function addPivot(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function addEyes(parent, eyeMat, sepX, y, z, r = 0.055, sx = 1, sy = 0.9, sz = 0.7) {
  const geo = new THREE.SphereGeometry(r, 8, 6);
  const eL = addMesh(parent, geo, eyeMat, -sepX, y, z, 0, 0, 0, sx, sy, sz);
  const eR = addMesh(parent, geo, eyeMat,  sepX, y, z, 0, 0, 0, sx, sy, sz);
  eL.castShadow = false; eR.castShadow = false;
  return [eL, eR];
}
function makeWing(matBone, matMem, side, span = 1.45, chord = 0.85, thickness = 0.05) {
  const pivot = new THREE.Group();
  // Leading bone arm hugging upper edge
  addMesh(pivot, new THREE.CylinderGeometry(0.036, 0.056, span * 0.58, 6), matBone,
    side * span * 0.27, span * 0.18, 0, 0, 0, -side * 1.08);
  // Outer wing tip bone finger
  addMesh(pivot, new THREE.CylinderGeometry(0.022, 0.038, span * 0.54, 6), matBone,
    side * span * 0.77, span * 0.24, -0.02, 0.06, 0, -side * 1.42);
  // Curved thumb claw at wrist
  addMesh(pivot, new THREE.ConeGeometry(0.034, 0.17, 5), matBone,
    side * span * 0.52, span * 0.35, 0.06, 0.55, 0, -side * 0.22);
  // Secondary ribs tucked smoothly along the membrane face
  for (let i = 0; i < 3; i++) {
    const t = 0.28 + i * 0.22;
    addMesh(pivot, new THREE.CylinderGeometry(0.015, 0.024, chord * (0.56 - i * 0.07), 5), matBone,
      side * span * t, span * 0.08 - i * 0.02, -0.01, 0.18, 0, -side * (0.28 + i * 0.20));
  }
  // Scalloped wing membrane panels (DoubleSide, flush with bone plane)
  const memMat = matMem.clone();
  memMat.side = THREE.DoubleSide;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.04);
  shape.quadraticCurveTo(span * 0.28, span * 0.35, span * 0.54, span * 0.31);
  shape.quadraticCurveTo(span * 0.80, span * 0.33, span * 1.05, span * 0.14);
  shape.quadraticCurveTo(span * 0.82, -chord * 0.10, span * 0.68, -chord * 0.30);
  shape.quadraticCurveTo(span * 0.46, -chord * 0.12, span * 0.34, -chord * 0.36);
  shape.quadraticCurveTo(span * 0.14, -chord * 0.16, 0, -chord * 0.26);
  shape.closePath();
  const memGeo = new THREE.ShapeGeometry(shape);
  if (side < 0) memGeo.scale(-1, 1, 1);
  const mem = new THREE.Mesh(memGeo, memMat);
  mem.position.set(0, 0.03, -0.015);
  mem.rotation.x = -0.10;
  mem.castShadow = true;
  mem.scale.z = thickness;
  pivot.add(mem);
  return pivot;
}

// ---------- Animation Driver Helper ----------
function applyPoseState(parts, clipKey, phase, rawT = 0) {
  const s = Math.sin(phase * Math.PI * 2);
  const c = Math.cos(phase * Math.PI * 2);
  const breathe = Math.sin((rawT || phase * 3) * 2.6);
  const { body, head, wingL, wingR, tail, legFL, legFR, legBL, legBR, armL, armR, pincerL, pincerR, extra } = parts;

  // Reset base transforms smoothly
  if (body) { body.position.y = parts.baseY || 0; body.rotation.set(0, 0, 0); }
  if (head) head.rotation.set(0, 0, 0);
  if (tail) tail.rotation.set(0, 0, 0);
  if (wingL) wingL.rotation.set(0, 0, 0);
  if (wingR) wingR.rotation.set(0, 0, 0);
  if (armL) armL.rotation.set(0, 0, 0);
  if (armR) armR.rotation.set(0, 0, 0);
  if (pincerL) pincerL.rotation.set(0, 0, 0);
  if (pincerR) pincerR.rotation.set(0, 0, 0);
  [legFL, legFR, legBL, legBR].forEach(l => { if (l) l.rotation.set(0, 0, 0); });

  const isHover = !!parts.hover;
  const baseY = parts.baseY || 0;

  if (clipKey === 'death') {
    const p = Math.min(1, phase);
    if (body) {
      body.rotation.x = -0.95 * p;
      body.rotation.z = 0.35 * p;
      body.position.y = baseY * (1 - 0.58 * p);
    }
    if (wingL) wingL.rotation.z = -0.6 * p;
    if (wingR) wingR.rotation.z = 0.6 * p;
    return;
  }

  if (clipKey === 'hit') {
    const snap = Math.sin(Math.min(1, phase) * Math.PI);
    if (body) { body.rotation.x = -0.26 * snap; body.position.y = baseY + (isHover ? 0.08 : -0.05) * snap; }
    if (head) head.rotation.x = -0.28 * snap;
    if (wingL) wingL.rotation.z = 0.35 * snap;
    if (wingR) wingR.rotation.z = -0.35 * snap;
    if (armL) armL.rotation.x = -0.55 * snap;
    if (armR) armR.rotation.x = -0.55 * snap;
    return;
  }

  if (clipKey === 'eWindup') {
    const w = 0.5 + 0.5 * s;
    if (body) {
      body.rotation.x = -0.22 - 0.1 * w;
      body.position.y = baseY + (isHover ? 0.14 : -0.06);
    }
    if (head) head.rotation.x = -0.20;
    if (wingL) wingL.rotation.z = 0.52 + 0.18 * w;
    if (wingR) wingR.rotation.z = -0.52 - 0.18 * w;
    if (armL) armL.rotation.x = -1.15 - 0.25 * w;
    if (armR) armR.rotation.x = -1.35 - 0.25 * w;
    if (pincerL) { pincerL.rotation.y = 0.42; pincerL.rotation.x = -0.35; }
    if (pincerR) { pincerR.rotation.y = -0.42; pincerR.rotation.x = -0.35; }
    if (tail) tail.rotation.x = 0.32 + 0.14 * w;
    return;
  }

  if (clipKey === 'eStrike' || clipKey === 'bStrike' || clipKey === 'atk2' || clipKey === 'atk3') {
    // Windup -> snap lunge -> follow-through
    const lunge = phase < 0.35 ? -Math.sin((phase / 0.35) * (Math.PI / 2)) * 0.75
      : Math.sin(((phase - 0.35) / 0.65) * Math.PI) * 1.15;
    if (body) {
      body.rotation.x = lunge * 0.28;
      body.position.z = Math.max(0, lunge) * 0.20;
      body.position.y = baseY + Math.sin(phase * Math.PI) * (isHover ? 0.12 : 0.08);
    }
    if (head) head.rotation.x = lunge * 0.30;
    if (wingL) wingL.rotation.z = -lunge * 0.55;
    if (wingR) wingR.rotation.z = lunge * 0.55;
    if (armR) armR.rotation.x = phase < 0.35 ? -1.55 * (phase / 0.35) : -1.55 + ((phase - 0.35) / 0.65) * 2.55;
    if (armL) armL.rotation.x = phase < 0.35 ? -0.9 * (phase / 0.35) : -0.9 + ((phase - 0.35) / 0.65) * 1.5;
    if (pincerL) { pincerL.rotation.x = -0.32 + lunge * 0.45; pincerL.rotation.y = 0.4 - lunge * 0.65; }
    if (pincerR) { pincerR.rotation.x = -0.32 + lunge * 0.45; pincerR.rotation.y = -0.4 + lunge * 0.65; }
    if (tail) tail.rotation.x = 0.55 * lunge;
    if (extra && extra.jaw) extra.jaw.rotation.x = 0.38 * Math.max(0, lunge);
    return;
  }

  if (body) body.position.z = 0;

  if (clipKey === 'run' || clipKey === 'walk') {
    const amp = clipKey === 'run' ? 0.68 : 0.46;
    if (body) {
      body.position.y = baseY + Math.abs(s) * (isHover ? 0.11 : 0.085);
      body.rotation.x = (clipKey === 'run' ? 0.14 : 0.07) + Math.abs(c) * 0.03;
      body.rotation.z = s * 0.045;
    }
    if (head) { head.rotation.x = -0.05 + c * 0.07; head.rotation.y = s * 0.08; }
    if (legFL) legFL.rotation.x = s * amp;
    if (legBR) legBR.rotation.x = s * amp;
    if (legFR) legFR.rotation.x = -s * amp;
    if (legBL) legBL.rotation.x = -s * amp;
    if (armL) armL.rotation.x = -s * amp * 0.85;
    if (armR) armR.rotation.x = s * amp * 0.85;
    if (pincerL) pincerL.rotation.y = 0.12 + s * 0.16;
    if (pincerR) pincerR.rotation.y = -0.12 + s * 0.16;
    if (wingL) wingL.rotation.z = 0.18 + s * 0.56;
    if (wingR) wingR.rotation.z = -0.18 - s * 0.56;
    if (tail) { tail.rotation.y = c * 0.24; tail.rotation.x = 0.08 + s * 0.10; }
    if (extra && extra.scuttles) {
      extra.scuttles.forEach((lg, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        lg.rotation.x = s * amp * 0.65 * dir;
      });
    }
    return;
  }

  // Idle pose (alive breathing, slow wingbeats, swaying tail/pincers)
  if (body) body.position.y = baseY + breathe * (isHover ? 0.085 : 0.025);
  if (head) head.rotation.x = breathe * 0.045;
  if (wingL) wingL.rotation.z = 0.16 + s * 0.34;
  if (wingR) wingR.rotation.z = -0.16 - s * 0.34;
  if (tail) { tail.rotation.y = s * 0.18; tail.rotation.x = breathe * 0.05; }
  if (armL) armL.rotation.x = breathe * 0.07;
  if (armR) armR.rotation.x = -breathe * 0.07;
  if (pincerL) pincerL.rotation.y = 0.12 + s * 0.08;
  if (pincerR) pincerR.rotation.y = -0.12 - s * 0.08;
  if (extra && extra.jaw) extra.jaw.rotation.x = 0.12 + breathe * 0.06;
  if (extra && extra.orb) extra.orb.rotation.y = phase * Math.PI * 2;
}

// =========================================================
// BOSS BUILDERS
// =========================================================
function buildDragon() {
  const m = new THREE.Group();
  const crimson = std(0xb91c1c, 0.44, 0.18);
  const darkRed = std(0x7f1d1d, 0.50, 0.22);
  const belly   = std(0xf59e0b, 0.55, 0.10, 0x92400e, 0.20);
  const horn    = std(0x1f2937, 0.38, 0.35);
  const ivory   = std(0xfef3c7, 0.42, 0.08);
  const mem     = std(0xea580c, 0.50, 0.08, 0x9a3412, 0.42);
  const eyeM    = glow(0xfde047);
  const fireM   = glow(0xf97316);

  const body = addPivot(m, 0, 0.96, 0);
  // Muscular chest & tapered abdomen
  addMesh(body, new THREE.SphereGeometry(0.46, 12, 10), crimson, 0, 0.10, 0.14, 0.2, 0, 0, 0.92, 0.95, 1.32);
  addMesh(body, new THREE.SphereGeometry(0.36, 10, 8), darkRed, 0, 0.04, -0.40, 0.15, 0, 0, 0.85, 0.86, 1.18);
  // Golden armored belly plates
  for (let i = 0; i < 4; i++) {
    addMesh(body, new THREE.BoxGeometry(0.44 - i * 0.05, 0.11, 0.26), belly, 0, -0.22 + i * 0.04, 0.34 - i * 0.20, 0.22, 0, 0);
  }
  // Dorsal lava spines
  for (let i = 0; i < 5; i++) {
    addMesh(body, new THREE.ConeGeometry(0.065, 0.26 - i * 0.02, 5), horn, 0, 0.52 - i * 0.05, 0.26 - i * 0.22, -0.42, 0, 0);
  }

  // Swept Neck & Fierce Horned Head
  const head = addPivot(body, 0, 0.44, 0.50);
  addMesh(head, new THREE.CylinderGeometry(0.18, 0.28, 0.46, 8), crimson, 0, 0.12, 0.12, 0.58, 0, 0);
  addMesh(head, new THREE.SphereGeometry(0.26, 10, 8), crimson, 0, 0.34, 0.34, 0, 0, 0, 0.96, 0.86, 1.15);
  // Upper snout
  addMesh(head, new THREE.BoxGeometry(0.30, 0.16, 0.42), darkRed, 0, 0.32, 0.62, 0.06, 0, 0);
  // Glowing nostrils
  addMesh(head, new THREE.SphereGeometry(0.035, 6, 5), fireM, -0.09, 0.36, 0.80);
  addMesh(head, new THREE.SphereGeometry(0.035, 6, 5), fireM,  0.09, 0.36, 0.80);
  // Articulated lower jaw with glowing fire throat & fangs
  const jaw = addPivot(head, 0, 0.22, 0.42);
  addMesh(jaw, new THREE.BoxGeometry(0.22, 0.085, 0.36), darkRed, 0, -0.02, 0.17);
  addMesh(jaw, new THREE.BoxGeometry(0.18, 0.035, 0.28), belly, 0, -0.055, 0.16);
  addMesh(jaw, new THREE.SphereGeometry(0.085, 6, 5), fireM, 0, 0.04, 0.10, 0, 0, 0, 0.9, 0.65, 1.3);
  [-0.085, 0.085].forEach(fx => {
    addMesh(head, new THREE.ConeGeometry(0.024, 0.10, 5), ivory, fx, 0.21, 0.72, Math.PI, 0, 0);
    addMesh(jaw,  new THREE.ConeGeometry(0.020, 0.085, 5), ivory, fx, 0.04, 0.29);
  });
  // Fierce eyes & brow ridges
  addEyes(head, eyeM, 0.16, 0.42, 0.50, 0.062, 1.0, 0.85, 0.75);
  addMesh(head, new THREE.BoxGeometry(0.14, 0.05, 0.16), darkRed, -0.17, 0.49, 0.48, 0.15, 0, -0.35);
  addMesh(head, new THREE.BoxGeometry(0.14, 0.05, 0.16), darkRed,  0.17, 0.49, 0.48, 0.15, 0,  0.35);
  // Swept obsidian horns & cheek frills
  [-1, 1].forEach(sd => {
    addMesh(head, new THREE.ConeGeometry(0.065, 0.48, 6), horn, sd * 0.18, 0.62, 0.10, -0.95, sd * 0.24, sd * -0.18);
    addMesh(head, new THREE.ConeGeometry(0.04, 0.24, 5), horn, sd * 0.25, 0.36, 0.20, -1.2, sd * 0.55, 0);
  });

  // Two HUGE Articulated Wings (kept nicely inside camera frustum!)
  const wingL = makeWing(horn, mem, -1, 1.50, 0.90);
  wingL.position.set(-0.34, 0.36, 0.16);
  body.add(wingL);
  const wingR = makeWing(horn, mem, 1, 1.50, 0.90);
  wingR.position.set(0.34, 0.36, 0.16);
  body.add(wingR);

  // Clawed Limbs
  const makeLeg = (x, y, z, big) => {
    const lp = addPivot(body, x, y, z);
    addMesh(lp, new THREE.CylinderGeometry(big ? 0.14 : 0.11, big ? 0.10 : 0.08, 0.60, 7), darkRed, 0, -0.28, 0);
    addMesh(lp, new THREE.BoxGeometry(big ? 0.24 : 0.19, 0.10, 0.26), darkRed, 0, -0.58, 0.08);
    [-0.07, 0, 0.07].forEach(cx => addMesh(lp, new THREE.ConeGeometry(0.025, 0.13, 4), horn, cx, -0.58, 0.24, Math.PI * 0.5, 0, 0));
    return lp;
  };
  const legFL = makeLeg(-0.38, -0.18, 0.34, false);
  const legFR = makeLeg( 0.38, -0.18, 0.34, false);
  const legBL = makeLeg(-0.36, -0.20, -0.34, true);
  const legBR = makeLeg( 0.36, -0.20, -0.34, true);

  // Long Spiked Fiery Tail
  const tail = addPivot(body, 0, 0.02, -0.68);
  for (let i = 0; i < 4; i++) {
    addMesh(tail, new THREE.SphereGeometry(0.20 - i * 0.036, 8, 6), i % 2 ? darkRed : crimson, 0, -i * 0.03, -i * 0.25, 0, 0, 0, 0.9, 0.85, 1.35);
    addMesh(tail, new THREE.ConeGeometry(0.04, 0.16, 4), horn, 0, 0.17 - i * 0.03, -i * 0.25, -0.5, 0, 0);
  }
  addMesh(tail, new THREE.OctahedronGeometry(0.18, 0), fireM, 0, -0.08, -1.06, 0.3, 0, 0, 0.85, 0.55, 1.6);

  return { model: m, parts: { body, head, wingL, wingR, tail, legFL, legFR, legBL, legBR, baseY: 0.96, hover: true, extra: { jaw } }, baseScale: 1.06 };
}

function buildScorpion(isBoss = true) {
  const m = new THREE.Group();
  const shell = std(isBoss ? 0xd97706 : 0xb45309, 0.36, 0.32);
  const dark  = std(isBoss ? 0x292524 : 0x451a03, 0.42, 0.38);
  const gold  = std(0xfacc15, 0.30, 0.52);
  const eyeM  = glow(0xef4444);
  const venom = glow(isBoss ? 0x4ade80 : 0x84cc16);

  const body = addPivot(m, 0, 0.54, 0);
  // Broad armored carapace plates
  addMesh(body, new THREE.SphereGeometry(0.42, 10, 8), dark, 0, 0.04, 0.18, 0, 0, 0, 1.18, 0.56, 1.25);
  for (let i = 0; i < 3; i++) {
    addMesh(body, new THREE.CylinderGeometry(0.40 - i * 0.05, 0.42 - i * 0.04, 0.22, 8), i % 2 ? dark : shell,
      0, 0.08 + i * 0.02, -0.10 - i * 0.22, Math.PI * 0.5, 0, 0, 1.15, 1.0, 0.58);
  }
  // Golden dorsal keel ridges
  addMesh(body, new THREE.BoxGeometry(0.14, 0.14, 0.85), gold, 0, 0.22, -0.08);

  const head = addPivot(body, 0, 0.08, 0.52);
  addMesh(head, new THREE.BoxGeometry(0.46, 0.22, 0.28), dark, 0, 0, 0.04);
  // Glowing red eyes cluster
  addEyes(head, eyeM, 0.14, 0.06, 0.18, 0.052);
  addEyes(head, eyeM, 0.06, 0.08, 0.20, 0.036);
  // Mandibles
  addMesh(head, new THREE.ConeGeometry(0.05, 0.22, 5), gold, -0.11, -0.06, 0.24, Math.PI * 0.5, 0.2, 0);
  addMesh(head, new THREE.ConeGeometry(0.05, 0.22, 5), gold,  0.11, -0.06, 0.24, Math.PI * 0.5, -0.2, 0);

  // Two Giant Crushing Pincers
  const makePincer = (sd) => {
    const p = addPivot(body, sd * 0.46, 0.08, 0.40);
    addMesh(p, new THREE.CylinderGeometry(0.09, 0.11, 0.52, 7), shell, sd * 0.22, 0.08, 0.18, Math.PI * 0.42, sd * 0.5, -sd * 0.3);
    addMesh(p, new THREE.SphereGeometry(0.22, 9, 7), dark, sd * 0.36, 0.16, 0.52, 0, 0, 0, 0.92, 0.68, 1.38);
    // Upper & lower jaws of claw
    addMesh(p, new THREE.ConeGeometry(0.09, 0.42, 6), shell, sd * 0.30, 0.20, 0.80, Math.PI * 0.48, -sd * 0.26, 0);
    addMesh(p, new THREE.ConeGeometry(0.075, 0.36, 6), gold, sd * 0.42, 0.12, 0.78, Math.PI * 0.52, sd * 0.22, 0);
    return p;
  };
  const pincerL = makePincer(-1);
  const pincerR = makePincer(1);

  // Scuttling Armored Legs (3 or 4 pairs — seamless knee joints!)
  const scuttles = [];
  const pairs = isBoss ? 4 : 3;
  for (let i = 0; i < pairs; i++) {
    const lz = 0.28 - i * (isBoss ? 0.24 : 0.30);
    [-1, 1].forEach(sd => {
      const lp = addPivot(body, sd * 0.42, -0.02, lz);
      addMesh(lp, new THREE.CylinderGeometry(0.044, 0.060, 0.40, 6), shell, sd * 0.17, 0.08, 0, 0, 0, -sd * 1.12);
      // Knee joint directly at femur tip (sd*0.34, +0.16)
      addMesh(lp, new THREE.SphereGeometry(0.056, 6, 5), gold, sd * 0.34, 0.16, 0);
      addMesh(lp, new THREE.CylinderGeometry(0.030, 0.046, 0.62, 5), dark, sd * 0.44, -0.14, 0, 0, 0, sd * 0.30);
      scuttles.push(lp);
    });
  }

  // Dramatic Arched Segmented Venom Tail!
  const tail = addPivot(body, 0, 0.18, -0.62);
  const segs = [
    [0, 0.16, -0.22, 0.21, 0.45],
    [0, 0.46, -0.36, 0.18, 0.15],
    [0, 0.80, -0.30, 0.16, -0.35],
    [0, 1.08, -0.08, 0.14, -0.88],
    [0, 1.24,  0.22, 0.12, -1.25]
  ];
  segs.forEach(([sx, sy, sz, r, rx], idx) => {
    addMesh(tail, new THREE.SphereGeometry(r, 8, 6), idx % 2 ? shell : dark, sx, sy, sz, rx, 0, 0, 0.9, 0.9, 1.38);
  });
  // Glowing Venom Bulb & Curved Stinger Tip
  addMesh(tail, new THREE.SphereGeometry(0.16, 8, 7), venom, 0, 1.24, 0.46, 0, 0, 0, 0.95, 0.85, 1.25);
  addMesh(tail, new THREE.ConeGeometry(0.065, 0.36, 6), venom, 0, 1.10, 0.68, Math.PI * 0.78, 0, 0);

  return {
    model: m,
    parts: { body, head, tail, pincerL, pincerR, baseY: 0.54, hover: false, extra: { scuttles } },
    baseScale: isBoss ? 1.14 : 0.86
  };
}

function buildOgre() {
  const m = new THREE.Group();
  const skin   = std(0x2f855a, 0.62, 0.06);
  const skinDk = std(0x1f5c3e, 0.68, 0.08);
  const leather= std(0x78350f, 0.78, 0.08);
  const iron   = std(0x475569, 0.38, 0.68);
  const ivory  = std(0xfef3c7, 0.40, 0.08);
  const eyeM   = glow(0xbef264);

  const body = addPivot(m, 0, 0.88, 0);
  // Broad muscular emerald torso + paunch
  addMesh(body, new THREE.SphereGeometry(0.54, 12, 10), skin, 0, 0.42, 0.04, 0, 0, 0, 1.15, 0.96, 0.88);
  addMesh(body, new THREE.SphereGeometry(0.46, 10, 8), skinDk, 0, 0.06, 0.06, 0, 0, 0, 1.05, 0.82, 0.90);
  // Leather belt & brass buckle
  addMesh(body, new THREE.CylinderGeometry(0.48, 0.50, 0.22, 10), leather, 0, -0.04, 0.02);
  addMesh(body, new THREE.BoxGeometry(0.24, 0.20, 0.14), iron, 0, -0.04, 0.46);
  // Cross leather chest strap
  addMesh(body, new THREE.BoxGeometry(0.14, 0.98, 0.14), leather, 0, 0.40, 0.40, 0, 0, 0.58);
  // Mossy shoulder pauldrons
  [-1, 1].forEach(sd => {
    addMesh(body, new THREE.SphereGeometry(0.28, 8, 7), leather, sd * 0.66, 0.72, 0.02, 0, 0, 0, 1.1, 0.72, 1.05);
    addMesh(body, new THREE.ConeGeometry(0.06, 0.22, 5), iron, sd * 0.74, 0.92, 0.02, 0, 0, -sd * 0.5);
  });

  // Fierce tusked head
  const head = addPivot(body, 0, 0.94, 0.14);
  addMesh(head, new THREE.SphereGeometry(0.32, 10, 8), skin, 0, 0.20, 0, 0, 0, 0, 1.02, 0.96, 0.96);
  // Heavy brow & jaw
  addMesh(head, new THREE.BoxGeometry(0.42, 0.16, 0.26), skinDk, 0, 0.04, 0.20);
  addEyes(head, eyeM, 0.12, 0.26, 0.26, 0.056);
  addMesh(head, new THREE.BoxGeometry(0.36, 0.07, 0.14), skinDk, 0, 0.34, 0.24);
  // Big upward ivory tusks
  [-0.14, 0.14].forEach(tx => addMesh(head, new THREE.ConeGeometry(0.042, 0.24, 5), ivory, tx, 0.12, 0.32, 0.28, 0, tx > 0 ? -0.18 : 0.18));
  // Dark horns & ears
  [-1, 1].forEach(sd => {
    addMesh(head, new THREE.ConeGeometry(0.06, 0.30, 5), iron, sd * 0.22, 0.48, 0.04, -0.35, 0, -sd * 0.48);
    addMesh(head, new THREE.ConeGeometry(0.05, 0.18, 5), skin, sd * 0.36, 0.24, -0.02, 0, 0, -sd * 1.2);
  });

  // Heavy articulated arms + MASSIVE SPIKED WAR CLUB
  const armL = addPivot(body, -0.68, 0.62, 0.02);
  addMesh(armL, new THREE.CylinderGeometry(0.16, 0.14, 0.68, 8), skin, 0, -0.32, 0);
  addMesh(armL, new THREE.SphereGeometry(0.19, 8, 6), skinDk, 0, -0.68, 0.05);
  const armR = addPivot(body, 0.68, 0.62, 0.02);
  addMesh(armR, new THREE.CylinderGeometry(0.16, 0.14, 0.68, 8), skin, 0, -0.32, 0);
  addMesh(armR, new THREE.SphereGeometry(0.19, 8, 6), skinDk, 0, -0.68, 0.05);
  // War club held forward-up clearly
  const club = addPivot(armR, 0.08, -0.60, 0.22);
  club.rotation.set(0.52, 0, -0.22);
  addMesh(club, new THREE.CylinderGeometry(0.055, 0.065, 0.72, 7), leather, 0, 0.22, 0);
  addMesh(club, new THREE.CylinderGeometry(0.22, 0.13, 0.72, 8), leather, 0, 0.74, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    addMesh(club, new THREE.ConeGeometry(0.048, 0.22, 4), iron, Math.cos(a) * 0.22, 0.78 + (i % 2) * 0.16, Math.sin(a) * 0.22, Math.sin(a) * 1.4, 0, -Math.cos(a) * 1.4);
  }

  // Sturdy stomping legs
  const legFL = addPivot(body, -0.28, -0.14, 0);
  addMesh(legFL, new THREE.CylinderGeometry(0.18, 0.15, 0.56, 8), skinDk, 0, -0.28, 0);
  addMesh(legFL, new THREE.BoxGeometry(0.28, 0.22, 0.40), leather, 0, -0.60, 0.08);
  const legFR = addPivot(body, 0.28, -0.14, 0);
  addMesh(legFR, new THREE.CylinderGeometry(0.18, 0.15, 0.56, 8), skinDk, 0, -0.28, 0);
  addMesh(legFR, new THREE.BoxGeometry(0.28, 0.22, 0.40), leather, 0, -0.60, 0.08);

  return { model: m, parts: { body, head, armL, armR, legFL, legFR, baseY: 0.88, hover: false }, baseScale: 1.08 };
}

function buildColossus(isBoss = true) {
  const m = new THREE.Group();
  const stone  = flat(isBoss ? 0x475569 : 0x64748b, 0.88, 0.16);
  const stoneD = flat(0x334155, 0.92, 0.14);
  const moss   = flat(0x3f6212, 0.92, 0.04);
  const crys   = glow(isBoss ? 0x22d3ee : 0x38bdf8);

  const body = addPivot(m, 0, 0.94, 0);
  // Broad angular stone torso + glowing cyan chest furnace core
  addMesh(body, new THREE.BoxGeometry(1.16, 0.84, 0.66), stone, 0, 0.44, 0);
  addMesh(body, new THREE.OctahedronGeometry(isBoss ? 0.28 : 0.22, 0), crys, 0, 0.46, 0.34, 0, 0, 0, 0.9, 1.15, 0.55);
  addMesh(body, new THREE.BoxGeometry(0.76, 0.34, 0.46), stoneD, 0, -0.02, 0);
  // Shoulder crystal shards & boulders
  [-1, 1].forEach(sd => {
    addMesh(body, new THREE.DodecahedronGeometry(0.32, 0), stoneD, sd * 0.72, 0.72, 0, 0.2, sd * 0.4, 0);
    if (isBoss) {
      addMesh(body, new THREE.ConeGeometry(0.11, 0.48, 5), crys, sd * 0.78, 1.06, -0.02, -0.15, 0, -sd * 0.32);
      addMesh(body, new THREE.ConeGeometry(0.075, 0.32, 5), crys, sd * 0.58, 0.98, -0.06, -0.25, 0, -sd * 0.18);
    } else {
      addMesh(body, new THREE.DodecahedronGeometry(0.16, 0), moss, sd * 0.70, 0.94, 0.06);
    }
  });

  // Carved stone head with glowing visor eyes
  const head = addPivot(body, 0, 0.94, 0.06);
  addMesh(head, new THREE.BoxGeometry(0.50, 0.42, 0.44), stoneD, 0, 0.18, 0);
  addMesh(head, new THREE.BoxGeometry(0.42, 0.10, 0.06), crys, 0, 0.20, 0.23);
  if (isBoss) addMesh(head, new THREE.ConeGeometry(0.10, 0.34, 5), crys, 0, 0.50, -0.02);

  // Massive stone fists
  const makeFist = (sd) => {
    const a = addPivot(body, sd * 0.80, 0.54, 0.04);
    addMesh(a, new THREE.BoxGeometry(0.30, 0.44, 0.30), stone, 0, -0.24, 0);
    addMesh(a, new THREE.BoxGeometry(0.40, 0.42, 0.42), stoneD, 0, -0.66, 0.06);
    addMesh(a, new THREE.BoxGeometry(0.42, 0.07, 0.08), crys, 0, -0.66, 0.26);
    return a;
  };
  const armL = makeFist(-1);
  const armR = makeFist(1);

  // Pillar legs
  const legFL = addPivot(body, -0.32, -0.14, 0);
  addMesh(legFL, new THREE.BoxGeometry(0.34, 0.68, 0.38), stoneD, 0, -0.38, 0);
  const legFR = addPivot(body, 0.32, -0.14, 0);
  addMesh(legFR, new THREE.BoxGeometry(0.34, 0.68, 0.38), stoneD, 0, -0.38, 0);

  return { model: m, parts: { body, head, armL, armR, legFL, legFR, baseY: 0.94, hover: false }, baseScale: isBoss ? 1.12 : 0.92 };
}

// =========================================================
// SMALL MONSTER BUILDERS
// =========================================================
function buildCrystalWolf() {
  const m = new THREE.Group();
  const fur    = std(0x0d9488, 0.62, 0.08);
  const ruff   = std(0x5eead4, 0.60, 0.06, 0x0f766e, 0.18);
  const dark   = std(0x134e4a, 0.65, 0.10);
  const crys   = glow(0x34d399);
  const eyeM   = glow(0xfde047);
  const fangM  = std(0xfef9c3, 0.4, 0.05);

  const body = addPivot(m, 0, 0.62, 0);
  // Sleek wolf torso + fluffy chest ruff
  addMesh(body, new THREE.SphereGeometry(0.32, 10, 8), fur, 0, 0.06, 0.06, 0, 0, 0, 0.92, 0.86, 1.56);
  addMesh(body, new THREE.SphereGeometry(0.30, 9, 7), ruff, 0, 0.08, 0.36, 0.2, 0, 0, 0.98, 0.92, 0.85);
  // Glowing emerald crystal spikes along the wolf's back!
  for (let i = 0; i < 4; i++) {
    addMesh(body, new THREE.ConeGeometry(0.068 - i * 0.008, 0.30 - i * 0.03, 5), crys,
      0, 0.34 - i * 0.02, 0.26 - i * 0.22, -0.35, 0, 0);
  }

  // Fierce lupine head
  const head = addPivot(body, 0, 0.22, 0.50);
  addMesh(head, new THREE.SphereGeometry(0.24, 10, 8), fur, 0, 0.08, 0.10, 0, 0, 0, 0.95, 0.88, 1.12);
  addMesh(head, new THREE.BoxGeometry(0.22, 0.16, 0.32), dark, 0, 0.02, 0.34);
  addMesh(head, new THREE.SphereGeometry(0.045, 6, 5), std(0x0f172a, 0.3, 0.2), 0, 0.06, 0.50);
  [-0.06, 0.06].forEach(fx => addMesh(head, new THREE.ConeGeometry(0.022, 0.09, 4), fangM, fx, -0.08, 0.43, Math.PI, 0, 0));
  addEyes(head, eyeM, 0.12, 0.14, 0.28, 0.048);
  // Pointed wolf ears
  [-1, 1].forEach(sd => addMesh(head, new THREE.ConeGeometry(0.075, 0.26, 5), dark, sd * 0.15, 0.32, 0.04, 0.1, 0, -sd * 0.22));

  // 4 fast running legs
  const mkLeg = (x, z) => {
    const lp = addPivot(body, x, -0.08, z);
    addMesh(lp, new THREE.CylinderGeometry(0.075, 0.055, 0.52, 7), dark, 0, -0.26, 0);
    addMesh(lp, new THREE.BoxGeometry(0.12, 0.09, 0.18), ruff, 0, -0.52, 0.05);
    return lp;
  };
  const legFL = mkLeg(-0.20, 0.34);
  const legFR = mkLeg( 0.20, 0.34);
  const legBL = mkLeg(-0.20, -0.32);
  const legBR = mkLeg( 0.20, -0.32);

  // Bushy upturned tail with crystal tip
  const tail = addPivot(body, 0, 0.12, -0.46);
  addMesh(tail, new THREE.ConeGeometry(0.13, 0.60, 7), ruff, 0, 0.16, -0.22, -1.05, 0, 0);
  addMesh(tail, new THREE.ConeGeometry(0.06, 0.22, 5), crys, 0, 0.36, -0.48, -0.9, 0, 0);

  return { model: m, parts: { body, head, tail, legFL, legFR, legBL, legBR, baseY: 0.62, hover: false }, baseScale: 0.96 };
}

function buildBoar() {
  const m = new THREE.Group();
  const hide   = std(0x78350f, 0.72, 0.08);
  const dark   = std(0x3b1a06, 0.80, 0.06);
  const armor  = std(0x57534e, 0.45, 0.55);
  const ivory  = std(0xfef3c7, 0.38, 0.06);
  const snoutM = std(0xf59e0b, 0.68, 0.06);
  const eyeM   = glow(0xf97316);

  const body = addPivot(m, 0, 0.58, 0);
  // Barrel-chested wild boar torso + studded leather saddle
  addMesh(body, new THREE.SphereGeometry(0.42, 10, 8), hide, 0, 0.08, 0.02, 0, 0, 0, 0.96, 0.92, 1.32);
  addMesh(body, new THREE.CylinderGeometry(0.41, 0.41, 0.46, 9), armor, 0, 0.12, -0.02, Math.PI * 0.5, 0, 0, 0.98, 1.0, 0.94);
  // Dark bristled dorsal mohawk ridge
  for (let i = 0; i < 5; i++) {
    addMesh(body, new THREE.ConeGeometry(0.075, 0.22, 4), dark, 0, 0.46 - i * 0.02, 0.28 - i * 0.18, -0.25, 0, 0);
  }

  // Boar head with flat snout & HUGE curved ivory tusks!
  const head = addPivot(body, 0, 0.06, 0.46);
  addMesh(head, new THREE.SphereGeometry(0.29, 9, 8), hide, 0, 0.06, 0.08, 0, 0, 0, 0.98, 0.92, 1.05);
  addMesh(head, new THREE.CylinderGeometry(0.14, 0.16, 0.20, 8), snoutM, 0, -0.04, 0.36, Math.PI * 0.5, 0, 0);
  addMesh(head, new THREE.SphereGeometry(0.03, 5, 4), dark, -0.055, -0.04, 0.46);
  addMesh(head, new THREE.SphereGeometry(0.03, 5, 4), dark,  0.055, -0.04, 0.46);
  // Curved ivory tusks
  [-1, 1].forEach(sd => {
    addMesh(head, new THREE.ConeGeometry(0.052, 0.36, 6), ivory, sd * 0.18, 0.02, 0.34, 0.65, sd * 0.32, -sd * 0.36);
    addMesh(head, new THREE.ConeGeometry(0.075, 0.20, 5), dark, sd * 0.22, 0.30, 0.0, 0.15, 0, -sd * 0.45);
  });
  addEyes(head, eyeM, 0.15, 0.14, 0.26, 0.046);

  // 4 fast hoofed legs
  const mkLeg = (x, z) => {
    const lp = addPivot(body, x, -0.14, z);
    addMesh(lp, new THREE.CylinderGeometry(0.095, 0.07, 0.42, 7), hide, 0, -0.21, 0);
    addMesh(lp, new THREE.CylinderGeometry(0.075, 0.08, 0.12, 6), dark, 0, -0.40, 0.02);
    return lp;
  };
  const legFL = mkLeg(-0.24, 0.32);
  const legFR = mkLeg( 0.24, 0.32);
  const legBL = mkLeg(-0.24, -0.32);
  const legBR = mkLeg( 0.24, -0.32);

  const tail = addPivot(body, 0, 0.16, -0.52);
  addMesh(tail, new THREE.ConeGeometry(0.05, 0.28, 5), dark, 0, 0.06, -0.14, -1.1, 0, 0);

  return { model: m, parts: { body, head, tail, legFL, legFR, legBL, legBR, baseY: 0.58, hover: false }, baseScale: 0.94 };
}

function buildShadowBat() {
  const m = new THREE.Group();
  const bodyM = std(0x4c1d95, 0.54, 0.14);
  const darkM = std(0x1e1b4b, 0.58, 0.20);
  const memM  = std(0x7c3aed, 0.50, 0.08, 0x5b21b6, 0.35);
  const eyeM  = glow(0xe879f9);
  const beakM = std(0xfde047, 0.40, 0.20);

  const body = addPivot(m, 0, 1.12, 0);
  addMesh(body, new THREE.SphereGeometry(0.28, 10, 8), bodyM, 0, 0, 0, 0.3, 0, 0, 0.92, 1.05, 0.98);
  const head = addPivot(body, 0, 0.24, 0.12);
  addMesh(head, new THREE.SphereGeometry(0.22, 9, 8), darkM, 0, 0.06, 0.04);
  addEyes(head, eyeM, 0.09, 0.09, 0.21, 0.052);
  addMesh(head, new THREE.ConeGeometry(0.055, 0.20, 5), beakM, 0, 0.02, 0.28, Math.PI * 0.55, 0, 0);
  // Big tufted bat ears
  [-1, 1].forEach(sd => addMesh(head, new THREE.ConeGeometry(0.075, 0.30, 5), darkM, sd * 0.14, 0.30, -0.02, 0.1, 0, -sd * 0.24));

  // Wide articulated scalloped violet bat wings
  const wingL = makeWing(darkM, memM, -1, 1.15, 0.68);
  wingL.position.set(-0.18, 0.10, 0.02);
  body.add(wingL);
  const wingR = makeWing(darkM, memM, 1, 1.15, 0.68);
  wingR.position.set(0.18, 0.10, 0.02);
  body.add(wingR);

  // Tucked clawed feet & fanned tail
  const tail = addPivot(body, 0, -0.18, -0.22);
  addMesh(tail, new THREE.ConeGeometry(0.16, 0.36, 5), darkM, 0, -0.06, -0.14, -1.25, 0, 0, 1.2, 1.0, 0.32);
  [-0.10, 0.10].forEach(fx => addMesh(body, new THREE.ConeGeometry(0.035, 0.16, 4), beakM, fx, -0.32, 0.08, Math.PI * 0.85, 0, 0));

  return { model: m, parts: { body, head, wingL, wingR, tail, baseY: 1.12, hover: true }, baseScale: 0.94 };
}

function buildImp() {
  const m = new THREE.Group();
  const skin  = std(0xdc2626, 0.48, 0.12, 0x991b1b, 0.18);
  const horn  = std(0x1f2937, 0.36, 0.35);
  const mem   = std(0xf97316, 0.48, 0.06, 0xea580c, 0.45);
  const eyeM  = glow(0xfde047);

  const body = addPivot(m, 0, 0.94, 0);
  addMesh(body, new THREE.SphereGeometry(0.26, 9, 8), skin, 0, 0, 0, 0, 0, 0, 0.95, 1.12, 0.92);
  const head = addPivot(body, 0, 0.30, 0.04);
  addMesh(head, new THREE.SphereGeometry(0.24, 9, 8), skin, 0, 0.08, 0);
  addEyes(head, eyeM, 0.095, 0.11, 0.20, 0.052);
  [-1, 1].forEach(sd => addMesh(head, new THREE.ConeGeometry(0.05, 0.28, 5), horn, sd * 0.15, 0.32, -0.02, -0.45, 0, -sd * 0.38));

  const wingL = makeWing(horn, mem, -1, 0.86, 0.54);
  wingL.position.set(-0.20, 0.10, -0.06);
  body.add(wingL);
  const wingR = makeWing(horn, mem, 1, 0.86, 0.54);
  wingR.position.set(0.20, 0.10, -0.06);
  body.add(wingR);

  const armL = addPivot(body, -0.28, 0.08, 0.04);
  addMesh(armL, new THREE.CylinderGeometry(0.05, 0.04, 0.36, 6), skin, 0, -0.18, 0.04, -0.5, 0, 0);
  const armR = addPivot(body, 0.28, 0.08, 0.04);
  addMesh(armR, new THREE.CylinderGeometry(0.05, 0.04, 0.36, 6), skin, 0, -0.18, 0.04, -0.5, 0, 0);
  addMesh(armR, new THREE.OctahedronGeometry(0.11, 0), eyeM, 0, -0.34, 0.18);

  const tail = addPivot(body, 0, -0.16, -0.20);
  addMesh(tail, new THREE.CylinderGeometry(0.025, 0.04, 0.50, 6), skin, 0, -0.04, -0.24, Math.PI * 0.45, 0, 0);
  addMesh(tail, new THREE.OctahedronGeometry(0.11, 0), mem, 0, -0.06, -0.52, 0, 0, 0, 0.8, 0.4, 1.3);

  return { model: m, parts: { body, head, wingL, wingR, armL, armR, tail, baseY: 0.94, hover: true }, baseScale: 0.92 };
}

function buildShadow() {
  const m = new THREE.Group();
  const cloak = std(0x1e1b4b, 0.82, 0.10);
  const rim   = std(0x581c87, 0.65, 0.16, 0x6b21a8, 0.32);
  const eyeM  = glow(0xe879f9);
  const voidM = glow(0x030712);

  const body = addPivot(m, 0, 0.96, 0);
  addMesh(body, new THREE.ConeGeometry(0.46, 1.25, 9), cloak, 0, -0.10, 0);
  addMesh(body, new THREE.TorusGeometry(0.28, 0.075, 6, 12), rim, 0, 0.42, 0, Math.PI * 0.5, 0, 0);

  const head = addPivot(body, 0, 0.56, 0.02);
  addMesh(head, new THREE.ConeGeometry(0.32, 0.58, 8), rim, 0, 0.22, -0.02, -0.18, 0, 0);
  addMesh(head, new THREE.SphereGeometry(0.20, 8, 7), voidM, 0, 0.08, 0.08);
  addEyes(head, eyeM, 0.085, 0.10, 0.26, 0.048);

  const armL = addPivot(body, -0.44, 0.26, 0.10);
  addMesh(armL, new THREE.ConeGeometry(0.11, 0.52, 6), rim, -0.06, -0.16, 0.18, -1.05, 0, -0.2);
  addMesh(armL, new THREE.OctahedronGeometry(0.09, 0), eyeM, -0.08, -0.24, 0.44);
  const armR = addPivot(body, 0.44, 0.26, 0.10);
  addMesh(armR, new THREE.ConeGeometry(0.11, 0.52, 6), rim, 0.06, -0.16, 0.18, -1.05, 0, 0.2);
  addMesh(armR, new THREE.OctahedronGeometry(0.09, 0), eyeM, 0.08, -0.24, 0.44);

  const tail = addPivot(body, 0, -0.60, -0.08);
  addMesh(tail, new THREE.ConeGeometry(0.26, 0.46, 6), rim, 0, -0.12, -0.12, -0.45, 0, 0);

  return { model: m, parts: { body, head, armL, armR, tail, baseY: 0.96, hover: true }, baseScale: 0.98 };
}

function buildGoblin() {
  const m = new THREE.Group();
  const skin = std(0x4ade80, 0.58, 0.06);
  const vest = std(0x78350f, 0.78, 0.08);
  const steel= std(0xcbd5e1, 0.28, 0.78);
  const eyeM = glow(0xfde047);

  const body = addPivot(m, 0, 0.64, 0);
  addMesh(body, new THREE.CylinderGeometry(0.22, 0.26, 0.54, 8), vest, 0, 0.10, 0);
  const head = addPivot(body, 0, 0.44, 0.06);
  addMesh(head, new THREE.SphereGeometry(0.28, 10, 8), skin, 0, 0.16, 0, 0, 0, 0, 1.05, 0.92, 0.98);
  addEyes(head, eyeM, 0.11, 0.20, 0.23, 0.056);
  addMesh(head, new THREE.ConeGeometry(0.055, 0.18, 5), skin, 0, 0.12, 0.30, Math.PI * 0.58, 0, 0);
  // Iconic huge pointed goblin ears!
  [-1, 1].forEach(sd => addMesh(head, new THREE.ConeGeometry(0.07, 0.38, 5), skin, sd * 0.36, 0.22, -0.02, 0, 0, -sd * 1.28));

  const armL = addPivot(body, -0.30, 0.24, 0);
  addMesh(armL, new THREE.CylinderGeometry(0.06, 0.05, 0.42, 6), skin, 0, -0.20, 0);
  const armR = addPivot(body, 0.30, 0.24, 0);
  addMesh(armR, new THREE.CylinderGeometry(0.06, 0.05, 0.42, 6), skin, 0, -0.20, 0);
  // Jagged iron dagger
  addMesh(armR, new THREE.BoxGeometry(0.04, 0.06, 0.48), steel, 0, -0.36, 0.26);

  const legFL = addPivot(body, -0.14, -0.16, 0);
  addMesh(legFL, new THREE.CylinderGeometry(0.08, 0.07, 0.40, 6), skin, 0, -0.20, 0);
  const legFR = addPivot(body, 0.14, -0.16, 0);
  addMesh(legFR, new THREE.CylinderGeometry(0.08, 0.07, 0.40, 6), skin, 0, -0.20, 0);

  return { model: m, parts: { body, head, armL, armR, legFL, legFR, baseY: 0.64, hover: false }, baseScale: 0.96 };
}

function buildBandit() {
  const m = new THREE.Group();
  const coat  = std(0xb45309, 0.70, 0.08);
  const tunic = std(0x78350f, 0.74, 0.08);
  const scarf = std(0xdc2626, 0.64, 0.06);
  const steel = std(0xe2e8f0, 0.24, 0.82);
  const dark  = std(0x334155, 0.68, 0.18);
  const gold  = std(0xfacc15, 0.30, 0.65);
  const eyeM  = glow(0xfde047);

  const body = addPivot(m, 0, 0.76, 0);
  addMesh(body, new THREE.CylinderGeometry(0.28, 0.32, 0.66, 8), tunic, 0, 0.16, 0);
  addMesh(body, new THREE.CylinderGeometry(0.30, 0.31, 0.12, 8), gold, 0, -0.02, 0);
  // Broad desert cloak shoulders + crimson neck scarf & trailing tails
  [-1, 1].forEach(sd => addMesh(body, new THREE.SphereGeometry(0.18, 8, 6), coat, sd * 0.32, 0.42, 0, 0, 0, 0, 1.05, 0.75, 1.05));
  addMesh(body, new THREE.TorusGeometry(0.26, 0.08, 6, 12), scarf, 0, 0.50, 0, Math.PI * 0.5, 0, 0);
  addMesh(body, new THREE.BoxGeometry(0.14, 0.48, 0.045), scarf, -0.10, 0.28, -0.32, -0.32, 0, 0.12);
  addMesh(body, new THREE.BoxGeometry(0.12, 0.36, 0.045), scarf,  0.12, 0.34, -0.30, -0.26, 0, -0.15);

  const head = addPivot(body, 0, 0.60, 0.02);
  addMesh(head, new THREE.SphereGeometry(0.24, 10, 8), dark, 0, 0.16, 0);
  // Flowing desert head-wrap turban
  addMesh(head, new THREE.TorusGeometry(0.23, 0.085, 6, 12), coat, 0, 0.26, -0.02, Math.PI * 0.46, 0, 0);
  addMesh(head, new THREE.SphereGeometry(0.22, 8, 6), coat, 0, 0.32, -0.04, 0, 0, 0, 1.0, 0.62, 1.05);
  addMesh(head, new THREE.BoxGeometry(0.32, 0.12, 0.18), scarf, 0, 0.07, 0.14);
  addEyes(head, eyeM, 0.09, 0.18, 0.22, 0.048);

  const armL = addPivot(body, -0.36, 0.36, 0);
  addMesh(armL, new THREE.CylinderGeometry(0.075, 0.06, 0.48, 6), tunic, 0, -0.22, 0);
  const armR = addPivot(body, 0.36, 0.36, 0);
  addMesh(armR, new THREE.CylinderGeometry(0.075, 0.06, 0.48, 6), tunic, 0, -0.22, 0);
  // Curved scimitar with brass handguard
  addMesh(armR, new THREE.BoxGeometry(0.20, 0.06, 0.07), gold, 0, -0.44, 0.12);
  addMesh(armR, new THREE.BoxGeometry(0.048, 0.11, 0.80), steel, 0, -0.44, 0.44, -0.22, 0, 0);

  const legFL = addPivot(body, -0.15, -0.18, 0);
  addMesh(legFL, new THREE.CylinderGeometry(0.095, 0.08, 0.50, 6), dark, 0, -0.24, 0);
  const legFR = addPivot(body, 0.15, -0.18, 0);
  addMesh(legFR, new THREE.CylinderGeometry(0.095, 0.08, 0.50, 6), dark, 0, -0.24, 0);

  return { model: m, parts: { body, head, armL, armR, legFL, legFR, baseY: 0.76, hover: false }, baseScale: 0.98 };
}

function buildSandMage() {
  const m = new THREE.Group();
  const robe = std(0xd97706, 0.62, 0.14);
  const trim = std(0x0284c7, 0.48, 0.28);
  const gold = std(0xfacc15, 0.28, 0.70);
  const orbM = glow(0x38bdf8);

  const body = addPivot(m, 0, 0.94, 0);
  addMesh(body, new THREE.ConeGeometry(0.42, 1.18, 9), robe, 0, -0.06, 0);
  addMesh(body, new THREE.TorusGeometry(0.32, 0.065, 6, 12), trim, 0, 0.44, 0, Math.PI * 0.5, 0, 0);
  const head = addPivot(body, 0, 0.56, 0.02);
  addMesh(head, new THREE.SphereGeometry(0.22, 9, 8), std(0x0f172a, 0.6, 0.1), 0, 0.12, 0);
  addMesh(head, new THREE.TorusGeometry(0.22, 0.085, 6, 12), gold, 0, 0.26, 0, Math.PI * 0.48, 0, 0);
  addEyes(head, orbM, 0.085, 0.12, 0.20, 0.045);

  const armR = addPivot(body, 0.40, 0.28, 0.08);
  addMesh(armR, new THREE.CylinderGeometry(0.036, 0.042, 1.32, 6), gold, 0, 0.08, 0.22, 0.22, 0, 0);
  const orb = addMesh(armR, new THREE.OctahedronGeometry(0.18, 0), orbM, 0, 0.78, 0.36);

  const armL = addPivot(body, -0.38, 0.28, 0.08);
  addMesh(armL, new THREE.SphereGeometry(0.11, 7, 6), robe, 0, -0.10, 0.12);

  return { model: m, parts: { body, head, armL, armR, baseY: 0.94, hover: true, extra: { orb } }, baseScale: 0.96 };
}

function buildDarkKnight() {
  const m = new THREE.Group();
  const plate  = std(0x475569, 0.32, 0.62);
  const trim   = std(0xdc2626, 0.44, 0.35);
  const blade  = std(0xf97316, 0.24, 0.56, 0xea580c, 0.52);
  const eyeM   = glow(0xef4444);

  const body = addPivot(m, 0, 0.86, 0);
  addMesh(body, new THREE.BoxGeometry(0.68, 0.72, 0.44), plate, 0, 0.28, 0);
  addMesh(body, new THREE.BoxGeometry(0.46, 0.24, 0.48), trim, 0, 0.28, 0);
  // Cape
  addMesh(body, new THREE.BoxGeometry(0.62, 0.96, 0.06), trim, 0, 0.04, -0.26, 0.16, 0, 0);
  // Horned shoulder armor
  [-1, 1].forEach(sd => addMesh(body, new THREE.SphereGeometry(0.22, 8, 7), plate, sd * 0.46, 0.56, 0, 0, 0, 0, 1.0, 0.85, 1.0));

  const head = addPivot(body, 0, 0.72, 0.02);
  addMesh(head, new THREE.BoxGeometry(0.40, 0.42, 0.40), plate, 0, 0.18, 0);
  addMesh(head, new THREE.BoxGeometry(0.32, 0.075, 0.06), eyeM, 0, 0.20, 0.21);
  [-1, 1].forEach(sd => addMesh(head, new THREE.ConeGeometry(0.055, 0.32, 5), trim, sd * 0.20, 0.46, 0, -0.25, 0, -sd * 0.38));

  const armL = addPivot(body, -0.46, 0.48, 0);
  addMesh(armL, new THREE.CylinderGeometry(0.10, 0.09, 0.54, 7), plate, 0, -0.26, 0);
  const armR = addPivot(body, 0.46, 0.48, 0);
  addMesh(armR, new THREE.CylinderGeometry(0.10, 0.09, 0.54, 7), plate, 0, -0.26, 0);
  // Molten Greatsword
  addMesh(armR, new THREE.BoxGeometry(0.30, 0.07, 0.08), plate, 0, -0.50, 0.18);
  addMesh(armR, new THREE.BoxGeometry(0.11, 0.045, 1.12), blade, 0, -0.50, 0.78);

  const legFL = addPivot(body, -0.20, -0.10, 0);
  addMesh(legFL, new THREE.CylinderGeometry(0.12, 0.10, 0.58, 7), plate, 0, -0.32, 0);
  const legFR = addPivot(body, 0.20, -0.10, 0);
  addMesh(legFR, new THREE.CylinderGeometry(0.12, 0.10, 0.58, 7), plate, 0, -0.32, 0);

  return { model: m, parts: { body, head, armL, armR, legFL, legFR, baseY: 0.86, hover: false }, baseScale: 1.00 };
}

function buildLavaBeast() {
  const m = new THREE.Group();
  const basalt = flat(0x57534e, 0.86, 0.14, 0x292524, 0.18);
  const magma  = glow(0xf97316);
  const core   = glow(0xfde047);

  const body = addPivot(m, 0, 0.72, 0);
  addMesh(body, new THREE.DodecahedronGeometry(0.48, 0), basalt, 0, 0.14, 0.04, 0, 0, 0, 1.10, 0.96, 1.24);
  // Glowing molten furnace core & cracks
  addMesh(body, new THREE.OctahedronGeometry(0.28, 0), core, 0, 0.16, 0.42, 0, 0, 0, 1.0, 0.9, 0.6);
  for (let i = 0; i < 4; i++) {
    addMesh(body, new THREE.ConeGeometry(0.08, 0.30, 5), magma, (i % 2 === 0 ? -0.12 : 0.12), 0.52, 0.26 - i * 0.22, -0.35, 0, 0);
  }

  const head = addPivot(body, 0, 0.28, 0.48);
  addMesh(head, new THREE.DodecahedronGeometry(0.28, 0), basalt, 0, 0.10, 0.04);
  addEyes(head, core, 0.12, 0.16, 0.24, 0.056);
  [-1, 1].forEach(sd => addMesh(head, new THREE.ConeGeometry(0.065, 0.34, 5), magma, sd * 0.22, 0.36, 0, -0.32, 0, -sd * 0.45));

  const armL = addPivot(body, -0.58, 0.16, 0.22);
  addMesh(armL, new THREE.DodecahedronGeometry(0.22, 0), basalt, 0, -0.36, 0);
  addMesh(armL, new THREE.OctahedronGeometry(0.11, 0), magma, 0, -0.44, 0.16);
  const armR = addPivot(body, 0.58, 0.16, 0.22);
  addMesh(armR, new THREE.DodecahedronGeometry(0.22, 0), basalt, 0, -0.36, 0);
  addMesh(armR, new THREE.OctahedronGeometry(0.11, 0), magma, 0, -0.44, 0.16);

  const legBL = addPivot(body, -0.32, -0.12, -0.26);
  addMesh(legBL, new THREE.CylinderGeometry(0.14, 0.11, 0.48, 6), basalt, 0, -0.26, 0);
  const legBR = addPivot(body, 0.32, -0.12, -0.26);
  addMesh(legBR, new THREE.CylinderGeometry(0.14, 0.11, 0.48, 6), basalt, 0, -0.26, 0);

  return { model: m, parts: { body, head, armL, armR, legBL, legBR, baseY: 0.72, hover: false }, baseScale: 0.98 };
}

// =========================================================
// PUBLIC FACTORY
// =========================================================
export function createEnemyCreature3D(key, isBoss = false) {
  let built = null;
  if (isBoss) {
    if (key === 'dragon') built = buildDragon();
    else if (key === 'scorpion') built = buildScorpion(true);
    else if (key === 'ogre') built = buildOgre();
    else if (key === 'colossus') built = buildColossus(true);
  } else {
    if (key === 'slime') built = buildCrystalWolf();
    else if (key === 'boar') built = buildBoar();
    else if (key === 'crow') built = buildShadowBat();
    else if (key === 'scorpion') built = buildScorpion(false);
    else if (key === 'imp') built = buildImp();
    else if (key === 'shadow') built = buildShadow();
    else if (key === 'goblin') built = buildGoblin();
    else if (key === 'bandit') built = buildBandit();
    else if (key === 'sandmage') built = buildSandMage();
    else if (key === 'golem') built = buildColossus(false);
    else if (key === 'knight') built = buildDarkKnight();
    else if (key === 'lava_beast') built = buildLavaBeast();
  }
  if (!built) return null;

  const root = new THREE.Group();
  built.model.scale.setScalar(built.baseScale || 1.0);
  root.add(built.model);

  const pose = (clipKey, phase = 0, rawT = 0) => {
    applyPoseState(built.parts, clipKey, phase, rawT);
  };
  pose('idle', 0, 0);

  return {
    root,
    model: built.model,
    parts: built.parts,
    baseScale: built.baseScale || 1.0,
    isProcedural: true,
    pose
  };
}
