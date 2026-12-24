import * as THREE from '../vendor/three.module.js';
import { toonMat } from './models_3d.js';

export const OPEN_WORLD_HALF = 85; // 170 x 170 meters smooth 3D open world
export const STAGE_RADIUS = 30;

export function getTerrainHeight(mode, x, z) {
  if (mode !== 'openworld') return 0;
  const r = Math.hypot(x, z);
  if (r < 22) return 0; // Flat central Sanctuary Village plaza
  const blend = Math.min(1, (r - 22) / 18);
  let h = Math.sin(x * 0.06) * Math.cos(z * 0.055) * 1.9 + Math.sin(x * 0.025 + z * 0.03) * 1.4;
  // Desert dunes slightly higher wavy ridges
  if (x > 0 && z < 0) h += Math.abs(Math.sin(x * 0.075 + z * 0.04)) * 1.4;
  // Volcano plateau rises slightly toward SE
  if (x > 0 && z > 0) h += Math.min(3.5, Math.max(0, (r - 36) * 0.065));
  return h * blend;
}

export function createSkyDome(topHex = 0x24589c, botHex = 0xf3c382) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(topHex) },
      bottomColor: { value: new THREE.Color(botHex) }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y * 0.85 + 0.12, 0.0, 1.0);
        vec3 col = mix(bottomColor, topColor, pow(h, 0.72));
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  return new THREE.Mesh(new THREE.SphereGeometry(260, 24, 16), mat);
}

function makeTree(x, y, z, scale = 1, biome = 'forest') {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.2, 7), toonMat(0x613a1f));
  trunk.position.y = 1.1; trunk.castShadow = true;
  g.add(trunk);

  if (biome === 'forest') {
    const f1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75), toonMat(0x2f8545)); f1.position.y = 3.2; f1.castShadow = true;
    const f2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3), toonMat(0x4cb05b)); f2.position.set(0.45, 4.35, 0.25); f2.castShadow = true;
    g.add(f1, f2);
  } else {
    // Stylized pine
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.4, 7), toonMat(0x2b6e3f)); c1.position.y = 3.0; c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.1, 7), toonMat(0x3f8f54)); c2.position.y = 4.4; c2.castShadow = true;
    g.add(c1, c2);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  return g;
}

function makeCottage(x, y, z, rotY = 0) {
  const g = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 4.6), toonMat(0xf0e1c4)); walls.position.y = 1.8; walls.castShadow = true; walls.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.8, 4), toonMat(0x9a3412)); roof.position.y = 4.85; roof.rotation.y = Math.PI / 4; roof.castShadow = true;
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, 0.14), toonMat(0x5c3416)); door.position.set(0, 1.0, 2.34);
  const winMat = toonMat(0xffe6a3, { emissive: 0xf59e0b, emissiveIntensity: 1.3 });
  const w1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.14), winMat); w1.position.set(-1.6, 2.0, 2.34);
  const w2 = w1.clone(); w2.position.x = 1.6;
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, 0.8), toonMat(0x64748b)); chimney.position.set(1.5, 4.9, -0.8);
  g.add(walls, roof, door, w1, w2, chimney);
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  return g;
}

function makeCrystalCluster(x, y, z, color, scale = 1) {
  const g = new THREE.Group();
  const mat = toonMat(color, { emissive: color, emissiveIntensity: 0.95, transparent: true, opacity: 0.9 });
  const c1 = new THREE.Mesh(new THREE.OctahedronGeometry(1.0), mat); c1.scale.set(0.65, 2.1, 0.65); c1.position.y = 1.25; c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.75), mat); c2.scale.set(0.6, 1.5, 0.6); c2.position.set(0.7, 0.85, 0.2); c2.rotation.z = -0.35;
  const c3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.65), mat); c3.scale.set(0.6, 1.3, 0.6); c3.position.set(-0.65, 0.72, -0.2); c3.rotation.z = 0.4;
  g.add(c1, c2, c3);
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  return g;
}

function makePillar(x, y, z, h = 6.5, color = 0x7c8696) {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.82, h, 8), toonMat(color)); shaft.position.y = h / 2; shaft.castShadow = true; shaft.receiveShadow = true;
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 2.0), toonMat(color)); base.position.y = 0.28; base.receiveShadow = true;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.55, 2.0), toonMat(color)); cap.position.y = h;
  g.add(shaft, base, cap);
  g.position.set(x, y, z);
  return g;
}

export function buildOpenWorld3D(group) {
  const obstacles = [];
  const animated = [];

  // Vertex-colored heightfield terrain (smooth biome blending!)
  const size = OPEN_WORLD_HALF * 2;
  const geo = new THREE.PlaneGeometry(size, size, 92, 92);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = getTerrainHeight('openworld', x, z);
    pos.setY(i, y);

    const r = Math.hypot(x, z);
    if (r < 17) {
      c.setHex(0xd2be96); // Warm village cobblestone plaza
    } else if (Math.abs(x) < 4.5 || Math.abs(z) < 4.5) {
      c.setHex(0xb99d73); // Winding sandy crossroads
    } else if (x < 0 && z < 0) {
      c.setHex(y > 1.2 ? 0x5ca452 : 0x3f8441); // Emerald forest
    } else if (x >= 0 && z < 0) {
      c.setHex(y > 1.4 ? 0xe5be75 : 0xc99c52); // Golden desert
    } else if (x < 0 && z >= 0) {
      c.setHex(y > 1.0 ? 0x5d6e84 : 0x425166); // Ancient twilight ruins
    } else {
      c.setHex(y > 2.2 ? 0x362220 : 0x4b2a24); // Volcanic obsidian lands
    }
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const terrain = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true }));
  terrain.receiveShadow = true;
  group.add(terrain);

  // Outer Distant Mountain Ring
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const distR = OPEN_WORLD_HALF + 20 + (i % 3) * 8;
    const mh = 18 + (i % 4) * 9;
    const mColor = (Math.cos(a) > 0 && Math.sin(a) > 0) ? 0x3d1c19 : (Math.cos(a) > 0 ? 0xb58d54 : 0x355c44);
    const m = new THREE.Mesh(new THREE.ConeGeometry(18 + (i % 3) * 6, mh, 6), toonMat(mColor));
    m.position.set(Math.cos(a) * distR, mh / 2 - 4, Math.sin(a) * distR);
    group.add(m);
  }

  // ===== SANCTUARY VILLAGE AT (0, 0) =====
  // Glowing rune circle on plaza
  const plazaRing = new THREE.Mesh(
    new THREE.RingGeometry(15.5, 16.5, 48),
    new THREE.MeshBasicMaterial({ color: 0xf0ca75, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
  );
  plazaRing.rotation.x = -Math.PI / 2; plazaRing.position.y = 0.08;
  group.add(plazaRing);

  // Healing Fountain at (0, 0)
  const fountain = new THREE.Group();
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.9, 16), toonMat(0x94a3b8)); fBase.position.y = 0.45; fBase.castShadow = true; fBase.receiveShadow = true;
  const fWater = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.16, 16), toonMat(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.9 })); fWater.position.y = 0.86;
  const fSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 2.8, 10), toonMat(0xe2e8f0)); fSpire.position.y = 1.6;
  const fOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.65), toonMat(0x7dd3fc, { emissive: 0x38bdf8, emissiveIntensity: 1.6 })); fOrb.position.y = 3.6;
  fountain.add(fBase, fWater, fSpire, fOrb);
  group.add(fountain);
  obstacles.push({ x: 0, z: 0, r: 3.8 });
  animated.push(t => { fOrb.rotation.y = t * 1.4; fOrb.position.y = 3.55 + Math.sin(t * 2.5) * 0.25; });

  // Cozy medieval cottages framing village
  group.add(makeCottage(-16, 0, -21, 0.35)); obstacles.push({ x: -16, z: -21, r: 3.6 });
  group.add(makeCottage(16, 0, -21, -0.35)); obstacles.push({ x: 16, z: -21, r: 3.6 });
  group.add(makeCottage(0, 0, -24, 0)); obstacles.push({ x: 0, z: -24, r: 3.8 });

  // Merchant Shrine (متجر الأسلحة) at (-11, -7)
  const merchant = new THREE.Group();
  const mPed = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 0.6, 10), toonMat(0x78350f)); mPed.position.y = 0.3;
  const mTop = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.8, 6), toonMat(0xd97706)); mTop.position.y = 4.2; mTop.castShadow = true;
  const mGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.75), toonMat(0xfde047, { emissive: 0xf59e0b, emissiveIntensity: 1.5 })); mGem.position.y = 2.4;
  merchant.add(mPed, mTop, mGem);
  merchant.position.set(-11, 0, -7);
  group.add(merchant);
  obstacles.push({ x: -11, z: -7, r: 2.3 });
  animated.push(t => { mGem.rotation.y = t * 1.9; mGem.position.y = 2.4 + Math.sin(t * 3) * 0.25; });

  // Stage Portal Arch (بوابة المراحل) at (+11, -7)
  const portal = new THREE.Group();
  const pArch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.38, 10, 24), toonMat(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 1.3 })); pArch.position.y = 2.7;
  const pCore = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), new THREE.MeshBasicMaterial({ color: 0x56ccf2, transparent: true, opacity: 0.35, side: THREE.DoubleSide })); pCore.position.y = 2.7;
  portal.add(pArch, pCore);
  portal.position.set(11, 0, -7);
  group.add(portal);
  obstacles.push({ x: 11, z: -7, r: 2.0 });
  animated.push(t => { pArch.rotation.z = t * 1.2; });

  // ===== SCATTERED BIOME LANDMARKS =====
  // Forest trees (NW)
  for (let i = 0; i < 34; i++) {
    const x = -18 - Math.random() * 58, z = -18 - Math.random() * 58;
    const y = getTerrainHeight('openworld', x, z);
    group.add(makeTree(x, y, z, 0.9 + Math.random() * 0.65, i % 2 === 0 ? 'forest' : 'pine'));
    obstacles.push({ x, z, r: 1.2 });
  }
  // Desert pillars & amber crystals (NE)
  for (let i = 0; i < 18; i++) {
    const x = 18 + Math.random() * 56, z = -18 - Math.random() * 56;
    const y = getTerrainHeight('openworld', x, z);
    if (i % 2 === 0) group.add(makePillar(x, y, z, 5 + Math.random() * 4, 0xd4a96a));
    else group.add(makeCrystalCluster(x, y, z, 0xfbbf24, 1.0 + Math.random() * 0.5));
    obstacles.push({ x, z, r: 1.5 });
  }
  // Twilight Ancient Ruins columns & cyan crystals (SW)
  for (let i = 0; i < 18; i++) {
    const x = -18 - Math.random() * 56, z = 18 + Math.random() * 56;
    const y = getTerrainHeight('openworld', x, z);
    if (i % 2 === 0) group.add(makePillar(x, y, z, 6 + Math.random() * 5, 0x64748b));
    else group.add(makeCrystalCluster(x, y, z, 0x38bdf8, 1.0 + Math.random() * 0.55));
    obstacles.push({ x, z, r: 1.5 });
  }
  // Volcanic lava pools & ember spires (SE)
  for (let i = 0; i < 16; i++) {
    const x = 18 + Math.random() * 56, z = 18 + Math.random() * 56;
    const y = getTerrainHeight('openworld', x, z);
    group.add(makeCrystalCluster(x, y, z, 0xff5a1f, 1.15 + Math.random() * 0.7));
    obstacles.push({ x, z, r: 1.6 });
  }
  // Molten lava glowing lake in SE corner
  const lavaPool = new THREE.Mesh(new THREE.CircleGeometry(14, 28), new THREE.MeshBasicMaterial({ color: 0xff5a1f }));
  lavaPool.rotation.x = -Math.PI / 2; lavaPool.position.set(58, 1.35, 58);
  group.add(lavaPool);

  return { obstacles, animated };
}

function makeArenaFloorTex(colA, colB, accent) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const cx = 256, cy = 256;
  const hexA = '#' + colA.toString(16).padStart(6, '0');
  const hexB = '#' + colB.toString(16).padStart(6, '0');
  const hexAcc = '#' + accent.toString(16).padStart(6, '0');
  const rg = g.createRadialGradient(cx, cy, 40, cx, cy, 256);
  rg.addColorStop(0, hexB); rg.addColorStop(0.65, hexA); rg.addColorStop(1, '#1f2937');
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  // Subtle painterly grass/stone speckles
  for (let i = 0; i < 650; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.random() * 250;
    g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.1)';
    g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2 + Math.random() * 5, 0, Math.PI * 2); g.fill();
  }
  // Carved radial stone slabs
  g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 3;
  [90, 145, 200, 240].forEach(rad => { g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.stroke(); });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); g.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 240); g.stroke();
  }
  // Glowing rune compass accents
  g.strokeStyle = hexAcc; g.globalAlpha = 0.55; g.lineWidth = 4;
  g.beginPath(); g.arc(cx, cy, 145, 0, Math.PI * 2); g.stroke();
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildStageArena3D(group, stage) {
  const obstacles = [];
  const animated = [];

  // Main painted circular battle platform
  const floorGeo = new THREE.CylinderGeometry(STAGE_RADIUS + 1.5, STAGE_RADIUS + 3, 2, 48);
  const floorMat = new THREE.MeshStandardMaterial({ map: makeArenaFloorTex(stage.groundA, stage.groundB, stage.boss.accent), roughness: 0.88, metalness: 0.08 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -1.0; floor.receiveShadow = true;
  group.add(floor);

  // Inner carved rune circle
  const innerCircle = new THREE.Mesh(new THREE.CircleGeometry(14, 48), toonMat(stage.groundB));
  innerCircle.rotation.x = -Math.PI / 2; innerCircle.position.y = 0.03; innerCircle.receiveShadow = true;
  group.add(innerCircle);

  const runeRing = new THREE.Mesh(
    new THREE.RingGeometry(13.6, 14.3, 48),
    new THREE.MeshBasicMaterial({ color: stage.boss.accent, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
  );
  runeRing.rotation.x = -Math.PI / 2; runeRing.position.y = 0.06;
  group.add(runeRing);
  animated.push(t => { runeRing.rotation.z = t * 0.2; });

  // Outer dramatic moat / cliffs
  const moat = new THREE.Mesh(new THREE.RingGeometry(STAGE_RADIUS + 1.5, 95, 48), new THREE.MeshBasicMaterial({ color: stage.id === 5 ? 0xff4500 : stage.rim }));
  moat.rotation.x = -Math.PI / 2; moat.position.y = -1.8;
  group.add(moat);

  // Surrounding towering pillars & crystals
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const px = Math.cos(a) * (STAGE_RADIUS - 0.5), pz = Math.sin(a) * (STAGE_RADIUS - 0.5);
    if (i % 2 === 0) group.add(makePillar(px, 0, pz, 8.5 + (i % 3) * 2.5, stage.id === 3 ? 0xd4a96a : 0x5c6678));
    else group.add(makeCrystalCluster(px, 0, pz, stage.boss.accent, 1.35));
    obstacles.push({ x: px, z: pz, r: 1.8 });
  }

  return { obstacles, animated };
}
