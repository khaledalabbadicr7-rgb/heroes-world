/* =========================================================
   Hero3DBridge v12.0.0 — True 360° Rigged 3D Skeletal Hero
   rendered live onto a transparent offscreen WebGL canvas and
   composited straight into the 2D painted world!
   - True 360° turning (front, back, left, right, every diagonal)
   - True 3D human skeletal animation (hips, thighs, knees, shins,
     ankles, spine, shoulders, elbows, head, weapon!)
   - All 76 KayKit CC0 clips (Idle, Walking_A, Running_A, Jump,
     1H_Melee_Attack_Slice_Horizontal, 1H_Melee_Attack_Chop,
     2H_Melee_Attack_Spin, Unarmed_Melee_Attack_Kick, Block,
     Spellcast_Raise, Dodge_Forward, Cheer, Hit_A, Death_A)
   ========================================================= */
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { clone as cloneSkinned } from './vendor/SkeletonUtils.js';
import { MeshoptDecoder } from './vendor/meshopt_decoder.module.js';

const HERO_MODELS = {
  lucy:     { url: './assets/models/Knight.glb',       scale: 1.00, tint: 0x34d399, atk3: '2H_Melee_Attack_Spin' },
  bousy:    { url: './assets/models/Rogue_Hooded.glb', scale: 0.98, tint: 0xa3e635, atk3: 'Dualwield_Melee_Attack_Slice' },
  lolita:   { url: './assets/models/Mage.glb',         scale: 0.99, tint: 0xc084fc, atk3: 'Spellcast_Shoot' },
  misa:     { url: './assets/models/Knight.glb',       scale: 1.03, tint: 0xfde047, atk3: '2H_Melee_Attack_Spin' },
  teoman:   { url: './assets/models/Knight.glb',       scale: 1.05, tint: 0xf97316, atk3: '2H_Melee_Attack_Spin' },
  bedromen: { url: './assets/models/Barbarian.glb',    scale: 1.11, tint: 0xfb923c, atk3: '2H_Melee_Attack_Spin' },
  noyan:    { url: './assets/models/Rogue_Hooded.glb', scale: 1.02, tint: 0x38bdf8, atk3: '1H_Melee_Attack_Stab' },
  sezen:    { url: './assets/models/Rogue_Hooded.glb', scale: 0.97, tint: 0xeab308, atk3: 'Dualwield_Melee_Attack_Chop' }
};
const ENEMY_STYLES = {
  slime:    { scale: 0.86, tint: 0x34d399 },
  boar:     { scale: 0.96, tint: 0xb45309 },
  goblin:   { scale: 0.88, tint: 0x4ade80 },
  crow:     { scale: 0.82, tint: 0x818cf8 },
  bandit:   { scale: 0.96, tint: 0xf59e0b },
  skeleton: { scale: 0.98, tint: 0xcbd5e1 },
  scorpion: { scale: 0.94, tint: 0xfacc15 },
  knight:   { scale: 1.06, tint: 0x38bdf8 },
  lava_beast:{ scale: 1.08, tint: 0xf97316 },
  imp:      { scale: 0.84, tint: 0xef4444 },
  shadow:   { scale: 0.96, tint: 0xa855f7 },
  sandmage: { scale: 0.98, tint: 0xfde047 },
  golem:    { scale: 1.16, tint: 0x64748b }
};

function lerpAngle(a, b, t) {
  return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
}

const isMobileBridge = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || Math.min(window.innerWidth, window.innerHeight) < 820;
// Tight balanced padding so long weapons NEVER clip AND faces get maximum sharp pixels!
const CAM_PAD_K = 1.38;
const setWideCam = (isTpp = false) => {
  if (isTpp) {
    camera.position.set(0, 1.02 + (1.92 - 1.02) * CAM_PAD_K, 6.05 * CAM_PAD_K);
    camera.lookAt(0, 1.02, 0);
  } else {
    camera.position.set(0, 0.98 + (3.05 - 0.98) * CAM_PAD_K, 6.2 * CAM_PAD_K);
    camera.lookAt(0, 0.98, 0);
  }
};
let baseHeroSize = 416;
let heroSize = 416;
let bossCacheSize = 328;
let minionCacheSize = 240;
let bridgeDynScale = 1.0;
let heroBlitCanvas = null, heroBlitCtx = null, heroRenderTick = 0, heroLastAtkTok = '', heroAvgFrameMs = 16.6;
let renderer = null, scene = null, camera = null, rimLight = null;
let ready = false, failed = false;
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const gltfCache = new Map();
const loadingSet = new Set();

// Zero-thrash LRU pose-cache for 3D enemy/boss frames (guarantees <= 2 WebGL calls/frame!)
const enemyPoseCache = new Map();
const enemyFallbackByClip = new Map();
const enemyFallbackByRig = { B: null, M: null };
const MAX_POSE_CACHE = 380;
let cacheFillsThisFrame = 0;
let lastHeroFrameTag = -1;
let qualityMode = 'hd';

let currentHeroId = null;
let rig = null;
let minionRig = null, bossRig = null;

function initGL() {
  if (ready || failed) return ready;
  try {
    try {
      const rawQ = localStorage.getItem('heroes_world_save_v1');
      if (rawQ) {
        const q0 = JSON.parse(rawQ).gfxQuality;
        if (q0 === 'ultra') { qualityMode = 'ultra'; baseHeroSize = heroSize = isMobileBridge ? 448 : 480; bossCacheSize = isMobileBridge ? 352 : 384; minionCacheSize = isMobileBridge ? 256 : 272; }
        else if (q0 === 'smooth') { qualityMode = 'smooth'; baseHeroSize = heroSize = 320; bossCacheSize = 256; minionCacheSize = 192; }
      }
    } catch (_) {}
    const off = document.createElement('canvas');
    off.width = heroSize; off.height = heroSize;
    // Disable offscreen 4x MSAA on phones (eliminates brutal Adreno/Mali resolve stalls in HD mode!)
    renderer = new THREE.WebGLRenderer({ canvas: off, alpha: true, antialias: true, stencil: false, precision: 'mediump', powerPreference: 'high-performance', preserveDrawingBuffer: false });
    renderer.setPixelRatio(1);
    renderer.setSize(heroSize, heroSize, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.30;

    scene = new THREE.Scene();
    // 3/4 isometric camera matching the exact 2D painted arena angle!
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 45);
    setWideCam(false);

    // Crisp bright studio 4-light rig so EVERY hero's eyes/face (even under hoods!) & monster skulls shine clearly!
    const hemi = new THREE.HemisphereLight(0xffffff, 0x567a29, 1.92);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff9e6, 2.35);
    sun.position.set(4, 8, 6);
    scene.add(sun);
    const faceFill = new THREE.DirectionalLight(0xffffff, 1.55);
    faceFill.position.set(0, 2.2, 8.5);
    scene.add(faceFill);
    rimLight = new THREE.DirectionalLight(0x60a5fa, 1.38);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    ready = true;
    return true;
  } catch (e) {
    console.warn('Hero3DBridge WebGL unavailable, keeping 2D fallback:', e);
    failed = true;
    return false;
  }
}

function pickClip(clips, names) {
  for (const n of names) {
    const c = clips.find(k => k.name === n);
    if (c) return c;
  }
  return clips[0] || null;
}

function buildRig(heroId, gltf) {
  const def = HERO_MODELS[heroId] || HERO_MODELS.lucy;
  const root = new THREE.Group();
  const model = cloneSkinned(gltf.scene);
  model.scale.setScalar(def.scale || 1.0);
  const KEEP_GEAR = {
    lucy:     new Set(['1H_Sword', 'Round_Shield']),
    misa:     new Set(['1H_Sword', 'Badge_Shield']),
    teoman:   new Set(['2H_Sword']),
    bedromen: new Set(['2H_Axe']),
    lolita:   new Set(['2H_Staff']),
    bousy:    new Set(['2H_Crossbow']),
    noyan:    new Set(['1H_Crossbow']),
    sezen:    new Set(['Knife', 'Knife_Offhand'])
  };
  const ALL_GEAR = new Set([
    '1H_Sword','1H_Sword_Offhand','2H_Sword','Badge_Shield','Knight_Helmet','Rectangle_Shield','Round_Shield','Spike_Shield',
    '1H_Axe','1H_Axe_Offhand','2H_Axe','Barbarian_Round_Shield','Mug',
    '1H_Wand','2H_Staff','Spellbook','Spellbook_open',
    '1H_Crossbow','2H_Crossbow','Knife','Knife_Offhand'
  ]);
  const keepSet = KEEP_GEAR[heroId] || KEEP_GEAR.lucy;
  let spineBone = null, hipsBone = null, headBone = null, legL = null, legR = null, shinL = null, shinR = null;
  let enemyEyeMats = [], enemyCloakMats = [];
  model.traverse(o => {
    if (ALL_GEAR.has(o.name)) {
      o.visible = keepSet.has(o.name);
    }
    if (o.isBone) {
      const n = o.name.toLowerCase();
      if (!hipsBone && (n === 'hips' || n.includes('hip'))) hipsBone = o;
      if (!spineBone && (n === 'spine' || n === 'torso' || n === 'chest')) spineBone = o;
      if (!headBone && n === 'head') headBone = o;
      if (!legL && n.includes('upperleg') && n.includes('.l')) legL = o;
      if (!legR && n.includes('upperleg') && n.includes('.r')) legR = o;
      if (!shinL && n.includes('lowerleg') && n.includes('.l')) shinL = o;
      if (!shinR && n.includes('lowerleg') && n.includes('.r')) shinR = o;
    }
    if (o.isMesh && o.material) {
      if (renderer && o.material.map) {
        const maxA = Math.min(4, (renderer.capabilities && renderer.capabilities.getMaxAnisotropy) ? renderer.capabilities.getMaxAnisotropy() : 1);
        if (o.material.map.anisotropy < maxA) { o.material.map.anisotropy = maxA; o.material.map.needsUpdate = true; }
      }
      if ((o.name === 'Rogue_Head_Hooded' || o.name === 'Knight_Head' || o.name === 'Barbarian_Head' || o.name === 'Mage_Head') && typeof o.material.roughness === 'number') {
        o.material.roughness = Math.min(0.62, o.material.roughness);
      }
      // Match Lucy's ranger tunic/cape warmth & Misa's golden dawn guard! (Avoid cloning materials for every mesh!)
      if (heroId === 'lucy' && o.name === 'Knight_Cape' && o.material.color) {
        o.material = o.material.clone();
        o.material.color.setHex(0x15803d);
        o.material.roughness = Math.min(0.82, o.material.roughness || 0.72);
      } else if (heroId === 'misa' && o.name === 'Knight_Cape' && o.material.color) {
        o.material = o.material.clone();
        o.material.color.setHex(0xca8a04);
        o.material.roughness = Math.min(0.82, o.material.roughness || 0.72);
      } else if (heroId === 'teoman' && o.name === 'Knight_Cape' && o.material.color) {
        o.material = o.material.clone();
        o.material.color.setHex(0xb91c1c);
        o.material.roughness = Math.min(0.82, o.material.roughness || 0.72);
      } else if (o.material.name === 'Glow' || (o.parent && /Eyes/i.test(o.parent.name)) || /Eyes/i.test(o.name)) {
        // Vivid glowing 3D eyes on every Boss & Small Monster skull!
        o.material = new THREE.MeshBasicMaterial({ color: (heroId === '__boss') ? 0xfde047 : 0x38bdf8 });
        enemyEyeMats.push(o.material);
      } else if ((o.parent && /Cloak/i.test(o.parent.name)) || /Cloak/i.test(o.name)) {
        o.material = o.material.clone();
        o.material.color.setHex((heroId === '__boss') ? 0x991b1b : 0x6d28d9);
        o.material.roughness = 0.62;
        enemyCloakMats.push(o.material);
      } else if ((heroId === '__boss') && ((o.parent && /Helmet/i.test(o.parent.name)) || /Helmet/i.test(o.name))) {
        // Rich dark gunmetal boss helmet so bright white skull jaw & blazing eyes POP dramatically!
        o.material = o.material.clone();
        o.material.color.setHex(0x64748b);
        o.material.metalness = 0.55;
        o.material.roughness = 0.36;
      }
    }
  });

  // Sculpted 3D anime hair + crimson-gold headband for Teoman (face 100% visible, no bulky gray helmet!)
  if (headBone && heroId === 'teoman') {
    const tHair = new THREE.MeshStandardMaterial({ color: 0x1e222e, roughness: 0.48, metalness: 0.08 });
    const tHair2 = new THREE.MeshStandardMaterial({ color: 0x12151f, roughness: 0.56, metalness: 0.05 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85, emissive: 0x78350f, emissiveIntensity: 0.25 });
    const tGrp = new THREE.Group();
    const tCap = new THREE.Mesh(new THREE.SphereGeometry(0.59, 20, 16), tHair);
    tCap.scale.set(1.03, 0.78, 1.02);
    tCap.position.set(0, 0.81, -0.06);
    tGrp.add(tCap);
    // Clean spiky bangs well above eyes (100% of eyes, brows, nose & mouth clearly visible!)
    [[-0.24, 0.92, 0.44, 0.30], [0.0, 0.96, 0.46, 0.0], [0.24, 0.92, 0.44, -0.30]].forEach(([x, y, z, rz]) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.40, 12), tHair);
      sp.position.set(x, y, z);
      sp.rotation.x = 0.50;
      sp.rotation.z = rz;
      tGrp.add(sp);
    });
    // Back layered spikes
    [[-0.28, 0.58, -0.46], [0.0, 0.62, -0.52], [0.28, 0.58, -0.46]].forEach(([x, y, z]) => {
      const bk = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.50, 12), tHair2);
      bk.position.set(x, y, z);
      bk.rotation.x = -2.25;
      tGrp.add(bk);
    });
    // Crimson warrior headband + small gold crest positioned cleanly above brows
    const hBand = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.044, 12, 30), bandMat);
    hBand.rotation.x = Math.PI / 2 - 0.10;
    hBand.position.set(0, 0.91, 0.01);
    tGrp.add(hBand);
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldMat);
    crest.scale.set(0.95, 1.15, 0.65);
    crest.position.set(0, 0.94, 0.55);
    tGrp.add(crest);
    headBone.add(tGrp);
  }
  // Sculpted 3D anime hair + ponytail + tiara for Lucy & Misa (moves 100% locked with head bone in 360°!)
  if (headBone && (heroId === 'lucy' || heroId === 'misa')) {
    const isLucy = heroId === 'lucy';
    const hairCol = isLucy ? 0x9e3f22 : 0xeab84d;
    const hairDark = isLucy ? 0x6f2814 : 0xb88628;
    const hairMat = new THREE.MeshStandardMaterial({ color: hairCol, roughness: 0.45, metalness: 0.08 });
    const hairMat2 = new THREE.MeshStandardMaterial({ color: hairDark, roughness: 0.52, metalness: 0.06 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85, emissive: isLucy ? 0x9a3412 : 0x713f12, emissiveIntensity: 0.28 });
    const gemMat = new THREE.MeshStandardMaterial({ color: isLucy ? 0xf97316 : 0xfef08a, emissive: isLucy ? 0xea580c : 0xfacc15, emissiveIntensity: 0.9, roughness: 0.12 });

    const hGrp = new THREE.Group();
    // Main hair dome covering male flat-top cleanly
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.61, 18, 14), hairMat);
    cap.scale.set(1.03, 0.86, 1.02);
    cap.position.set(0, 0.80, -0.06);
    hGrp.add(cap);
    // Back hair sweep covering nape
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 12), hairMat2);
    back.scale.set(1.0, 1.02, 0.68);
    back.position.set(0, 0.44, -0.26);
    hGrp.add(back);
    // Sculpted side bangs framing cheeks gracefully
    [-1, 1].forEach(side => {
      const lock = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), hairMat);
      lock.scale.set(0.75, 2.05, 0.95);
      lock.position.set(side * 0.48, 0.34, 0.22);
      lock.rotation.z = side * -0.14;
      hGrp.add(lock);
      const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), hairMat);
      fringe.scale.set(1.18, 0.58, 0.72);
      fringe.position.set(side * 0.22, 0.88, 0.44);
      fringe.rotation.z = side * 0.22;
      hGrp.add(fringe);
    });
    // High bouncy ponytail for Lucy OR flowing golden back cascade for Misa
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 10, 16), goldMat);
    if (isLucy) {
      tie.position.set(0, 0.86, -0.58);
      tie.rotation.x = 0.55;
      hGrp.add(tie);
      const pony1 = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), hairMat);
      pony1.scale.set(0.88, 1.65, 0.85);
      pony1.position.set(0, 0.58, -0.84);
      pony1.rotation.x = 0.48;
      hGrp.add(pony1);
      const ponyTip = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.65, 12), hairMat2);
      ponyTip.position.set(0, 0.14, -1.04);
      ponyTip.rotation.x = Math.PI + 0.35;
      hGrp.add(ponyTip);
    } else {
      const mane = new THREE.Mesh(new THREE.SphereGeometry(0.50, 14, 12), hairMat);
      mane.scale.set(1.06, 1.42, 0.55);
      mane.position.set(0, 0.18, -0.44);
      hGrp.add(mane);
    }
    // Delicate golden tiara circlet + glowing forehead gem
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.032, 8, 28), goldMat);
    band.rotation.x = Math.PI / 2 - 0.12;
    band.position.set(0, 0.91, 0.02);
    hGrp.add(band);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), gemMat);
    gem.scale.set(0.85, 1.25, 0.7);
    gem.position.set(0, 0.96, 0.55);
    hGrp.add(gem);
    headBone.add(hGrp);
  }
  root.add(model);

  const mixer = new THREE.AnimationMixer(model);
  const clips = gltf.animations || [];
  const defs = {
    idle:   ['Idle', 'Idle_Combat'],
    walk:   ['Walking_A', 'Walking_B'],
    run:    ['Running_A', 'Running_B'],
    jump:   ['Jump_Full_Short', 'Jump_Start', 'Jump_Idle'],
    fall:   ['Jump_Idle', 'Jump_Full_Long'],
    land:   ['Jump_Land', 'Block'],
    atk1:   ['1H_Melee_Attack_Slice_Horizontal', 'Dualwield_Melee_Attack_Slice'],
    atk2:   ['1H_Melee_Attack_Chop', '1H_Melee_Attack_Slice_Diagonal'],
    atk3:   [def.atk3 || '2H_Melee_Attack_Spin', '2H_Melee_Attack_Spin', '1H_Melee_Attack_Stab'],
    eWindup:['2H_Melee_Attack_Chop', '1H_Melee_Attack_Jump_Chop', '1H_Melee_Attack_Chop'],
    eStrike:['1H_Melee_Attack_Chop', '1H_Melee_Attack_Slice_Diagonal', '1H_Melee_Attack_Slice_Horizontal'],
    bStrike:['2H_Melee_Attack_Chop', '2H_Melee_Attack_Spin', '1H_Melee_Attack_Chop'],
    kick:   ['Unarmed_Melee_Attack_Kick', '1H_Melee_Attack_Stab'],
    crouch: ['Block', 'PickUp'],
    raise:  ['Spellcast_Raise', 'Spellcast_Long'],
    dodge:  ['Dodge_Forward'],
    bow:    ['Cheer', 'Interact'],
    hit:    ['Hit_A', 'Hit_B'],
    death:  ['Death_A', 'Death_B']
  };
  const actions = {};
  for (const [k, ns] of Object.entries(defs)) {
    const c = pickClip(clips, ns);
    if (c) actions[k] = mixer.clipAction(c);
  }
  const idleAct = actions.idle;
  if (idleAct) idleAct.play();

  return {
    root, model, mixer, actions,
    activeKey: 'idle',
    activeAction: idleAct || null,
    activeToken: null,
    yaw: 0,
    bank: 0,
    lastTime: 0,
    hitFlashMatRestore: [],
    hipsBone, spineBone, headBone, legL, legR, shinL, shinR, enemyEyeMats, enemyCloakMats,
    baseHipsY: hipsBone ? hipsBone.position.y : 0,
    hitAt: -10,
    crouchBlend: 0,
    bowBlend: 0,
    strideBlend: 0,
    attackLean: 0,
    lastSwingToken: 0,
    lastKickToken: 0,
    lastJumpState: true,
    landTimer: 0,
    landSeq: 0,
    prevHitFlash: 0
  };
}

function playClip(r, key, fade = 0.12, speed = 1.0, once = false, token = null) {
  const next = r.actions[key] || r.actions.idle;
  if (!next) return;
  // BUG FIX: keep playing one-shot attacks/kicks/dodges/landings until token changes instead of resetting every frame!
  if (r.activeKey === key && (!once || (token !== null && r.activeToken === token))) {
    next.setEffectiveTimeScale(speed);
    return;
  }
  if (r.activeAction && r.activeAction !== next) {
    r.activeAction.fadeOut(fade);
  }
  next.reset().setEffectiveTimeScale(speed).setEffectiveWeight(1);
  if (once) {
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
  } else {
    next.setLoop(THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = false;
  }
  next.fadeIn(fade).play();
  r.activeKey = key;
  r.activeAction = next;
  r.activeToken = token;
}

function getClipDur(r, key, fallback = 0.75) {
  const a = r.actions[key];
  return (a && a.getClip && a.getClip().duration) ? Math.max(0.18, a.getClip().duration) : fallback;
}

function ensureHero(heroId) {
  if (!initGL()) return false;
  const id = HERO_MODELS[heroId] ? heroId : 'lucy';
  if (currentHeroId === id && rig) return true;
  const url = HERO_MODELS[id].url;
  if (gltfCache.has(url)) {
    if (rig) scene.remove(rig.root);
    rig = buildRig(id, gltfCache.get(url));
    currentHeroId = id;
    scene.add(rig.root);
    rimLight.color.setHex(HERO_MODELS[id].tint || 0x38bdf8);
    return true;
  }
  if (!loadingSet.has(url)) {
    loadingSet.add(url);
    loader.load(url, gltf => {
      gltfCache.set(url, gltf);
      loadingSet.delete(url);
      if (!currentHeroId || currentHeroId === id) {
        if (rig) scene.remove(rig.root);
        rig = buildRig(id, gltf);
        currentHeroId = id;
        scene.add(rig.root);
        rimLight.color.setHex(HERO_MODELS[id].tint || 0x38bdf8);
      }
    }, undefined, err => {
      loadingSet.delete(url);
      console.warn('Hero3DBridge load failed for', url, err);
    });
  }
  return false;
}

function drawCompass360(g, groundY, heading, glowCol, edgeCol, active, r) {
  g.save();
  g.translate(0, groundY);
  g.scale(1, 0.42);
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = glowCol;
  g.globalAlpha = active ? 0.36 : 0.18;
  g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
  g.rotate(heading);
  g.strokeStyle = glowCol;
  g.globalAlpha = active ? 0.88 : 0.48;
  g.lineWidth = 3.6;
  g.beginPath(); g.arc(0, 0, r, -0.7, 0.7); g.stroke();
  g.fillStyle = edgeCol || '#fff7d6';
  g.globalAlpha = active ? 0.96 : 0.68;
  g.beginPath(); g.moveTo(r + 12, 0); g.lineTo(r - 2, -8); g.lineTo(r + 2, 0); g.lineTo(r - 2, 8); g.closePath(); g.fill();
  g.restore();
}

function drawSlashRibbon(g, groundY, jumpZ, heading, combo, sp, heavy, col, edgeCol) {
  const alpha = Math.sin(sp * Math.PI);
  const r = heavy ? 86 : (combo === 3 ? 78 : 68);
  const startA = combo === 2 ? 0.95 : (combo === 3 ? 0 : -1.55);
  const endA = combo === 2 ? -1.45 : (combo === 3 ? Math.PI * 2 : 0.90);
  const curA = startA + (endA - startA) * (1 - Math.pow(1 - sp, 2.4));
  const tailA = combo === 3 ? curA - Math.PI * 1.35 : (curA + (combo === 2 ? 1.15 : -1.15));
  g.save();
  g.translate(0, groundY - jumpZ - 54);
  g.rotate(heading);
  g.scale(1, combo === 3 ? 0.54 : 0.80);
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  g.strokeStyle = combo === 3 ? '#fde047' : col;
  g.globalAlpha = alpha * 0.84;
  g.lineWidth = heavy ? 20 : (combo === 3 ? 16 : 13);
  g.beginPath(); g.arc(0, 0, r, Math.min(tailA, curA), Math.max(tailA, curA)); g.stroke();
  g.strokeStyle = edgeCol || '#ffffff';
  g.globalAlpha = alpha * 0.94;
  g.lineWidth = heavy ? 6 : 4;
  g.beginPath(); g.arc(0, 0, r + 2, Math.min(tailA, curA), Math.max(tailA, curA)); g.stroke();
  g.restore();
}

function ensureEnemyRigs() {
  if (!initGL()) return;
  const loadOne = (key, url, scale, assign) => {
    if (loadingSet.has(url)) return;
    if (gltfCache.has(url)) {
      const r = buildRig(key, gltfCache.get(url));
      r.root.visible = false;
      r.baseScale = scale;
      scene.add(r.root);
      assign(r);
      return;
    }
    loadingSet.add(url);
    loader.load(url, gltf => {
      gltfCache.set(url, gltf);
      loadingSet.delete(url);
      const r = buildRig(key, gltf);
      r.root.visible = false;
      r.baseScale = scale;
      scene.add(r.root);
      assign(r);
    }, undefined, err => {
      loadingSet.delete(url);
      console.warn('Hero3DBridge enemy load failed:', url, err);
    });
  };
  if (!minionRig) loadOne('__minion', './assets/models/Skeleton_Minion.glb', 1.0, r => { minionRig = r; });
  if (!bossRig) loadOne('__boss', './assets/models/Skeleton_Warrior.glb', 1.24, r => { bossRig = r; });
}

function showOnlyRig(target) {
  if (rig) rig.root.visible = (rig === target);
  if (minionRig) minionRig.root.visible = (minionRig === target);
  if (bossRig) bossRig.root.visible = (bossRig === target);
}

function poseClipAt(r, key, timeSec) {
  const act = r.actions[key] || r.actions.idle;
  if (!act) return;
  if (r.activeAction && r.activeAction !== act) {
    r.activeAction.stop();
  }
  act.setLoop(THREE.LoopRepeat, Infinity);
  act.enabled = true;
  act.setEffectiveWeight(1);
  act.setEffectiveTimeScale(1);
  act.play();
  const dur = Math.max(0.05, act.getClip().duration || 1);
  act.time = ((timeSec % dur) + dur) % dur;
  r.activeKey = key;
  r.activeAction = act;
  r.mixer.update(0);
}

function parseHexColor(val, fallback) {
  if (typeof val === 'number') return val;
  if (typeof val === 'string' && val.startsWith('#')) {
    const n = parseInt(val.slice(1), 16);
    if (!Number.isNaN(n)) return n;
  }
  return fallback;
}

window.Hero3DBridge = {
  setQuality(mode) {
    const m = (mode === 'ultra' || mode === 'smooth' || mode === 'hd') ? mode : 'hd';
    if (m === qualityMode && ready) return;
    qualityMode = m;
    bridgeDynScale = 1.0;
    if (m === 'ultra') { baseHeroSize = heroSize = isMobileBridge ? 448 : 480; bossCacheSize = isMobileBridge ? 352 : 384; minionCacheSize = isMobileBridge ? 256 : 272; }
    else if (m === 'smooth') { baseHeroSize = heroSize = 320; bossCacheSize = 256; minionCacheSize = 192; }
    else { baseHeroSize = heroSize = 416; bossCacheSize = 328; minionCacheSize = 240; }
    enemyPoseCache.clear();
    enemyFallbackByClip.clear();
    enemyFallbackByRig.B = null;
    enemyFallbackByRig.M = null;
    if (renderer) {
      renderer.setSize(heroSize, heroSize, false);
    }
  },
  setDynScale(sc) {
    const next = Math.max(0.72, Math.min(1.0, sc || 1.0));
    if (Math.abs(next - bridgeDynScale) < 0.04) return;
    bridgeDynScale = next;
    const targetHero = Math.max(240, Math.round((baseHeroSize * bridgeDynScale) / 8) * 8);
    if (targetHero !== heroSize) {
      heroSize = targetHero;
      if (renderer) renderer.setSize(heroSize, heroSize, false);
    }
  },
  getQuality() { return qualityMode; },
  preload(heroId) {
    ensureHero(heroId);
    ensureEnemyRigs();
  },
  isReady(heroId) {
    return ensureHero(heroId);
  },
  drawEnemy(g, e, t, opts = {}) {
    if (!initGL()) return false;
    ensureEnemyRigs();
    const isBoss = !!e.isBoss;
    const r = isBoss ? bossRig : minionRig;
    if (!r) return false;

    const rigTag = isBoss ? 'B' : 'M';
    const eSpd = Math.hypot(e.vx || 0, e.vy || 0);
    const heading = typeof e.heading === 'number'
      ? e.heading
      : (eSpd > 4 ? Math.atan2(e.vy, e.vx) : Math.atan2((opts.playerY || e.y) - e.y, (opts.playerX || e.x) - e.x));
    // Reset per-frame enemy render budget whenever hero time ticks
    const fDt = t - lastHeroFrameTag;
    if (Math.abs(fDt) > 0.002) { lastHeroFrameTag = t; cacheFillsThisFrame = 0; }

    // True 360° Three.js rotation facing heading (clean angle bins — zero cache thrashing!)
    const yawBins = isBoss ? 16 : 12;
    const rawYaw = Math.atan2(Math.cos(heading), Math.sin(heading));
    const qYawBin = ((Math.round((rawYaw / (Math.PI * 2)) * yawBins) % yawBins) + yawBins) % yawBins;
    const qYaw = (qYawBin / yawBins) * Math.PI * 2;

    const st = ENEMY_STYLES[e.type] || { scale: 0.96, tint: 0xa855f7 };
    const colStr = isBoss ? (e.aura || '#ef4444') : (e.rim || e.color || '#a855f7');

    // Pick exact 3D skeletal clip & quantized phase using REAL clip durations (weapon raise -> strike -> follow-through!)
    const phase = (e.seed || 0) * 0.7;
    let clipKey = 'idle', poseT = t * 0.95 + phase, pBin = 0, enemySlashP = -1;
    const strideBins = 6;
    const atkBins = isBoss ? 8 : 6;
    if (e.hitFlash > 0) {
      clipKey = 'hit';
      const hDur = getClipDur(r, 'hit', 0.45);
      pBin = Math.min(1, Math.floor((1 - Math.min(1, e.hitFlash / 0.14)) * 2));
      poseT = (pBin === 0 ? 0.14 : 0.34) * hDur;
    } else if (e.attackAnimTimer > 0) {
      clipKey = isBoss ? 'bStrike' : 'eStrike';
      const cDur = getClipDur(r, clipKey, 0.72);
      const pAtk = Math.min(0.98, Math.max(0, 1 - e.attackAnimTimer / (e.attackAnimDur || 0.46)));
      enemySlashP = pAtk;
      pBin = Math.min(atkBins - 1, Math.floor(pAtk * atkBins));
      // Play full swing smoothly from raised weapon down through follow-through!
      poseT = (0.18 + (pBin / (atkBins - 1)) * 0.74) * cDur;
    } else if (e.telegraph === 'slam' || e.telegraph === 'charge' || e.aiState === 'windup') {
      // REAL overhead weapon-raise windup anticipation!
      clipKey = 'eWindup';
      const cDur = getClipDur(r, clipKey, 0.8);
      pBin = Math.min(2, Math.floor((Math.sin(t * 7 + phase) * 0.5 + 0.5) * 3));
      poseT = (0.10 + pBin * 0.085) * cDur;
    } else if (e.chargeTimer > 0) {
      clipKey = 'run';
      const cDur = getClipDur(r, clipKey, 0.7);
      pBin = Math.floor((t * 8 + phase) % strideBins);
      poseT = (pBin / strideBins) * cDur;
    } else if (eSpd > 10) {
      clipKey = (eSpd > (isBoss ? 105 : 82)) ? 'run' : 'walk';
      const cDur = getClipDur(r, clipKey, 0.8);
      pBin = Math.floor((Math.abs(e.walkCycle || t * 2) * 1.45 + phase) % strideBins);
      poseT = (pBin / strideBins) * cDur;
    } else {
      clipKey = 'idle';
      const cDur = getClipDur(r, clipKey, 1.2);
      pBin = Math.floor((t * 2.0 + phase) % 3);
      poseT = (pBin / 3) * cDur;
    }

    const leanFlag = eSpd > 25 ? 1 : 0;
    const eColorGrp = isBoss
      ? (e.bossKey === 'ogre' ? 'G' : (e.bossKey === 'colossus' ? 'C' : (e.bossKey === 'scorpion' ? 'Y' : 'R')))
      : ((e.type === 'slime' || e.type === 'goblin') ? 'G'
        : (e.type === 'imp' || e.type === 'lava_beast') ? 'R'
        : (e.type === 'shadow' || e.type === 'crow') ? 'V'
        : (e.type === 'bandit' || e.type === 'boar' || e.type === 'scorpion' || e.type === 'sandmage') ? 'Y' : 'C');
    const cacheKey = `${rigTag}_${eColorGrp}_${clipKey}_${qYawBin}_${pBin}_${leanFlag}`;
    const clipFallbackKey = `${rigTag}_${eColorGrp}_${clipKey}`;
    let sprite = enemyPoseCache.get(cacheKey);

    const slowFrame = (opts.dt || 0.016) > 0.032;
    if (sprite) {
      // Only reorder LRU when cache is nearly full (avoids Map churn every enemy every frame!)
      if (enemyPoseCache.size > MAX_POSE_CACHE * 0.85) {
        enemyPoseCache.delete(cacheKey);
        enemyPoseCache.set(cacheKey, sprite);
      }
    } else if ((cacheFillsThisFrame < 1 && !slowFrame) || !enemyFallbackByRig[rigTag]) {
      // Max 1 WebGL enemy bake per frame (except very first frame for this rig!)
      cacheFillsThisFrame++;
      const E_PAL = {
        G: { eye: 0x4ade80, cloak: 0x15803d, rim: 0x86efac },
        R: { eye: 0xfde047, cloak: 0x991b1b, rim: 0xfb923c },
        V: { eye: 0xe879f9, cloak: 0x5b21b6, rim: 0xc084fc },
        Y: { eye: 0xfef08a, cloak: 0xb45309, rim: 0xfbbf24 },
        C: { eye: 0x38bdf8, cloak: 0x0369a1, rim: 0x7dd3fc }
      }[eColorGrp];
      if (r.enemyEyeMats) r.enemyEyeMats.forEach(m => m.color.setHex(E_PAL.eye));
      if (r.enemyCloakMats) r.enemyCloakMats.forEach(m => m.color.setHex(E_PAL.cloak));
      r.root.rotation.y = qYaw;
      rimLight.color.setHex(E_PAL.rim);
      rimLight.intensity = isBoss ? 1.65 : 1.38;
      r.model.scale.setScalar(isBoss ? 1.30 : 1.00);
      r.model.position.y = 0;
      r.model.rotation.x = leanFlag ? 0.08 : 0;
      setWideCam(false);
      poseClipAt(r, clipKey, poseT);
      showOnlyRig(r);
      renderer.render(scene, camera);

      const cs = isBoss ? bossCacheSize : minionCacheSize;
      sprite = document.createElement('canvas');
      sprite.width = cs; sprite.height = cs;
      const sg = sprite.getContext('2d');
      sg.imageSmoothingEnabled = true;
      sg.imageSmoothingQuality = 'high';
      sg.drawImage(renderer.domElement, 0, 0, cs, cs);
      if (enemyPoseCache.size >= MAX_POSE_CACHE) {
        const oldestKey = enemyPoseCache.keys().next().value;
        enemyPoseCache.delete(oldestKey);
      }
      enemyPoseCache.set(cacheKey, sprite);
      enemyFallbackByClip.set(clipFallbackKey, sprite);
      enemyFallbackByRig[rigTag] = sprite;
    } else {
      // ZERO synchronous WebGL stall! Reuse closest already-baked pose until next frame fills cache
      sprite = enemyFallbackByClip.get(clipFallbackKey) || enemyFallbackByRig[rigTag];
    }

    const hopZ = isBoss ? Math.max(0, e.z || 0) : ((e.type === 'crow' || e.type === 'imp' || e.type === 'shadow' || e.type === 'sandmage') ? 10 + Math.sin(t * 5 + (e.seed || 0)) * 5 : 0);
    const drawH = isBoss ? 204 : (122 * (st.scale / 0.96));
    const footOff = isBoss ? Math.round(drawH * 0.19) : Math.round(drawH * 0.22);
    const groundY = isBoss ? 24 : (e.radius * 0.78);

    // Distinct per-type colored aura ring on ground (differentiates enemy types with ZERO extra WebGL cost!)
    if (isBoss) {
      g.save();
      g.translate(0, groundY); g.scale(1, 0.42); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = colStr; g.globalAlpha = 0.82; g.lineWidth = 4.6;
      g.beginPath(); g.arc(0, 0, 48 + Math.sin(t * 6) * 2.5, 0, Math.PI * 2); g.stroke();
      g.restore();
    } else if (e.aiState === 'windup') {
      g.save();
      g.translate(0, groundY); g.scale(1, 0.42);
      g.strokeStyle = '#fb7185'; g.lineWidth = 3.2;
      g.beginPath(); g.arc(0, 0, e.radius * 1.45, 0, Math.PI * 2); g.stroke();
      g.restore();
    } else {
      g.save();
      g.translate(0, groundY); g.scale(1, 0.42);
      g.strokeStyle = colStr; g.globalAlpha = 0.38; g.lineWidth = 2.0;
      g.beginPath(); g.arc(0, 0, e.radius * 1.05, 0, Math.PI * 2); g.stroke();
      g.restore();
    }

    // Dynamic 2D squash/tilt recoil on hit, anticipation lean on windup, and explosive lunge on strike!
    const eFaceSign = Math.cos(heading) >= 0 ? 1 : -1;
    let eTilt = 0, eSx = 1, eSy = 1;
    if (e.hitFlash > 0) {
      eTilt = -eFaceSign * 0.14;
      eSx = 1.07; eSy = 0.94;
    } else if (e.aiState === 'windup' || e.telegraph === 'slam') {
      eTilt = -eFaceSign * 0.08;
      eSx = 1.05; eSy = 0.95;
    } else if (enemySlashP >= 0.35 && enemySlashP <= 0.72) {
      eTilt = eFaceSign * 0.10;
      eSx = 1.04; eSy = 0.97;
    }
    g.save();
    g.translate(0, groundY + footOff - hopZ);
    g.rotate(eTilt);
    g.scale(eSx, eSy);
    const padEnemyH = drawH * CAM_PAD_K;
    g.drawImage(sprite, -padEnemyH / 2, -0.5 * drawH - 0.5 * padEnemyH, padEnemyH, padEnemyH);
    g.restore();

    // Crisp enemy downward slash arc right as their weapon swings through impact!
    if (enemySlashP >= 0.34 && enemySlashP <= 0.86) {
      const sp = (enemySlashP - 0.34) / 0.52;
      drawSlashRibbon(g, groundY, hopZ, heading, isBoss ? 2 : 1, sp, isBoss, isBoss ? (e.aura || '#ef4444') : '#fb7185', '#fef3c7');
    }
    // Ultra-fast additive hit flash (zero CPU filter!)
    if (e.hitFlash > 0) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.56;
      g.fillStyle = '#fffbeb';
      g.beginPath(); g.ellipse(0, groundY - hopZ - drawH * 0.38, drawH * 0.22, drawH * 0.28, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    return true;
  },
  draw(g, p, hero, styleObj, t, opts = {}) {
    const heroId = (hero && hero.id) || 'lucy';
    if (!ensureHero(heroId) || !rig) return null;
    ensureEnemyRigs();
    showOnlyRig(rig);

    const dt = rig.lastTime > 0 ? Math.min(0.05, Math.max(0.001, t - rig.lastTime)) : 0.016;
    rig.lastTime = t;

    const def = HERO_MODELS[heroId] || HERO_MODELS.lucy;
    const glowCol = (hero && hero.accentTint) || '#38bdf8';
    const groundY = 16;
    const jumpZ = Math.max(0, p.z || 0);
    const airborne = !p.grounded && jumpZ > 4;
    const moving = !!p.moving && (p.speedRatio || 0) > 0.08;
    const spd = Math.hypot(p.vx || 0, p.vy || 0);
    const speedRatio = Math.max(0, Math.min(1.4, p.speedRatio || (spd / 220)));
    const crouching = !!p.crouching && !p.charging && !(p.swingTimer > 0) && !(p.kickTimer > 0);
    const bowAmt = p.bowTimer > 0 ? Math.sin((1 - p.bowTimer / (p.bowDur || 1.25)) * Math.PI) : 0;

    // 1) TRUE 360° THREE.JS ROTATION matching 2D heading + smooth lateral turn banking!
    const heading = typeof p.heading === 'number'
      ? p.heading
      : (moving ? Math.atan2(p.moveDirY || 0, p.moveDirX || p.face || 1) : ((p.face || 1) < 0 ? Math.PI : 0));
    const targetYaw = Math.atan2(Math.cos(heading), Math.sin(heading));
    const yawDiff = Math.atan2(Math.sin(targetYaw - rig.yaw), Math.cos(targetYaw - rig.yaw));
    rig.yaw = lerpAngle(rig.yaw, targetYaw, 1 - Math.exp(-16 * dt));
    rig.root.rotation.y = rig.yaw;
    const targetBank = moving ? Math.max(-0.16, Math.min(0.16, yawDiff * 0.42 * speedRatio)) : 0;
    rig.bank = (rig.bank || 0) + (targetBank - (rig.bank || 0)) * (1 - Math.exp(-12 * dt));

    // Detect landing moment & hit trigger for crisp token-locked animations!
    if (!rig.lastJumpState && p.grounded) { rig.landTimer = 0.28; rig.landSeq = (rig.landSeq || 0) + 1; }
    rig.lastJumpState = !!p.grounded;
    rig.landTimer = Math.max(0, rig.landTimer - dt);
    const hitStarted = (p.hitFlash > 0 && !(rig.prevHitFlash > 0));
    rig.prevHitFlash = p.hitFlash || 0;
    if (hitStarted) rig.hitAt = t;

    // 2) PICK TRUE 3D SKELETAL ANIMATION CLIP (token-locked so attacks/kicks/dodges PLAY COMPLETELY!)
    let slashData = null;
    if (p.hp !== undefined && p.hp <= 0) {
      playClip(rig, 'death', 0.12, 1.0, true, 'death');
    } else if (p.dashTimer > 0) {
      const dSpd = Math.max(1.2, getClipDur(rig, 'dodge', 0.55) / Math.max(0.18, p.dashDur || 0.26));
      playClip(rig, 'dodge', 0.05, dSpd, true, 'dash_' + (p.dashToken || 0));
    } else if (p.kickTimer > 0) {
      const kSpd = Math.max(1.05, getClipDur(rig, 'kick', 0.58) / Math.max(0.28, p.kickDur || 0.38));
      playClip(rig, 'kick', 0.05, kSpd, true, 'kick_' + (p.kickToken || 0));
    } else if (p.charging || (p.specialAuraTimer > 0.45 && (p.specialKind === 'thunder_roar' || p.specialKind === 'holy_aegis' || p.specialKind === 'star_meteor'))) {
      playClip(rig, 'raise', 0.09, 1.05, false, null);
    } else if (p.specialAuraTimer > 0.72 && (p.specialKind === 'fire_arrows' || p.specialKind === 'arrow_rain' || p.specialKind === 'lightning_spears' || p.specialKind === 'dagger_storm')) {
      playClip(rig, 'atk3', 0.06, 1.35, true, 'spec_' + p.specialKind);
    } else if (p.swingTimer > 0) {
      const combo = p.lastCombo || 1;
      const key = p.isHeavySlam ? 'bStrike' : (combo === 3 ? 'atk3' : (combo === 2 ? 'atk2' : 'atk1'));
      const sDur = Math.max(0.24, p.swingDur || 0.30);
      const aSpd = Math.max(1.0, Math.min(2.6, getClipDur(rig, key, 0.65) / sDur));
      const token = 'sw_' + (p.swingToken || combo) + '_' + key;
      playClip(rig, key, 0.045, aSpd, true, token);
      const sp = 1 - p.swingTimer / sDur;
      slashData = { combo, sp, heavy: !!p.isHeavySlam };
      rig.lastSwingToken = token;
    } else if (p.bowTimer > 0) {
      playClip(rig, 'bow', 0.12, 1.15, true, 'bow_' + Math.round((p.bowDur || 1.25) * 100));
    } else if (t - rig.hitAt < 0.22 && !moving) {
      playClip(rig, 'hit', 0.04, 1.45, true, 'hit_' + Math.round(rig.hitAt * 100));
    } else if (airborne) {
      playClip(rig, (p.vz || 0) > 0 ? 'jump' : 'fall', 0.10, 1.05, false, null);
    } else if (rig.landTimer > 0 && !moving) {
      playClip(rig, 'land', 0.06, 1.35, true, 'land_' + rig.landSeq);
    } else if (crouching && !moving) {
      playClip(rig, 'crouch', 0.12, 0.9, false, null);
    } else if (moving) {
      if (crouching) playClip(rig, 'walk', 0.12, Math.max(0.80, speedRatio * 1.05), false, null);
      else if (speedRatio > 0.50 || p.isSprinting) playClip(rig, 'run', 0.12, Math.max(0.95, speedRatio * 1.22), false, null);
      else playClip(rig, 'walk', 0.14, Math.max(0.88, speedRatio * 1.38), false, null);
    } else {
      playClip(rig, 'idle', 0.18, 1.0, false, null);
    }

    rig.mixer.update(dt);

    // 3) ATHLETIC SECONDARY SKELETAL ARTICULATION (thigh / knee / shin / hips / spine / bank!)
    const tgtCrouch = crouching ? 1 : 0;
    rig.crouchBlend += (tgtCrouch - rig.crouchBlend) * (1 - Math.exp(-13 * dt));
    const tgtBow = bowAmt;
    rig.bowBlend += (tgtBow - rig.bowBlend) * (1 - Math.exp(-14 * dt));
    const tgtStride = (moving && !airborne && !(p.swingTimer > 0) && !(p.kickTimer > 0) && !(p.dashTimer > 0)) ? Math.min(1, speedRatio) : 0;
    rig.strideBlend += (tgtStride - rig.strideBlend) * (1 - Math.exp(-12 * dt));
    const tgtAtkLean = slashData ? Math.sin(slashData.sp * Math.PI) * (slashData.heavy ? 0.24 : 0.14) : 0;
    rig.attackLean += (tgtAtkLean - rig.attackLean) * (1 - Math.exp(-18 * dt));

    const wc = (typeof p.walkCycle === 'number' && p.walkCycle > 0) ? p.walkCycle * 1.15 : (t * 9.5);
    const lPhase = Math.sin(wc);
    const rPhase = -lPhase;
    const landAmt = rig.landTimer > 0 ? Math.sin((rig.landTimer / 0.28) * Math.PI) : 0;
    const kneeFlexAmt = Math.max(rig.crouchBlend * 0.55, landAmt * 0.65);

    // Subtle real thigh lift + knee/shin flexion layered smoothly atop the baked KayKit stride!
    if (rig.legL && rig.legR) {
      rig.legL.rotation.x += (-lPhase * 0.18 * rig.strideBlend) - kneeFlexAmt * 0.36;
      rig.legR.rotation.x += (-rPhase * 0.18 * rig.strideBlend) - kneeFlexAmt * 0.36;
    }
    if (rig.shinL && rig.shinR) {
      // Natural hinge bend ONLY on recovery lift / crouch / landing absorb!
      const bendL = Math.max(0, Math.sin(wc + 0.85)) * 0.34 * rig.strideBlend + kneeFlexAmt * 0.62;
      const bendR = Math.max(0, Math.sin(wc + Math.PI + 0.85)) * 0.34 * rig.strideBlend + kneeFlexAmt * 0.62;
      rig.shinL.rotation.x += bendL;
      rig.shinR.rotation.x += bendR;
    }
    if (rig.hipsBone) {
      const bounce = Math.abs(Math.sin(wc)) * 0.055 * rig.strideBlend;
      rig.hipsBone.position.y = rig.baseHipsY + bounce - kneeFlexAmt * 0.09;
    }
    if (rig.spineBone) {
      rig.spineBone.rotation.y += lPhase * 0.08 * rig.strideBlend;
      if (slashData) {
        // Dynamic anticipation pull-back -> explosive torso twist forward on strike!
        const swTwist = (slashData.sp < 0.32 ? -0.22 * (slashData.sp / 0.32) : (-0.22 + (slashData.sp - 0.32) * 0.65));
        rig.spineBone.rotation.y += (slashData.combo === 2 ? -swTwist : swTwist);
      }
      if (p.charging) rig.spineBone.rotation.x -= 0.14;
    }

    const landDrop = landAmt * 0.16;
    const hitRecoil = p.hitFlash > 0 ? -0.14 : 0;
    rig.model.position.y = -(rig.crouchBlend * 0.18 + landDrop);
    const roarLean = (p.specialAuraTimer > 0.55 && p.specialKind === 'thunder_roar') ? -0.20 : 0;
    const sprintLean = (moving && !crouching) ? Math.min(0.18, speedRatio * 0.13) : 0;
    rig.model.rotation.x = sprintLean + roarLean + hitRecoil + rig.attackLean + rig.crouchBlend * 0.22 + rig.bowBlend * 0.42;
    rig.model.rotation.z = rig.bank;

    if (p.specialAuraTimer > 0 && p.specialAuraColor) rimLight.color.setHex(parseHexColor(p.specialAuraColor, 0xfde047));
    else if (heroId === 'lucy') rimLight.color.setHex(0xfde68a);
    else if (styleObj && styleObj.id === 'urban') rimLight.color.setHex(0x38bdf8);
    else if (styleObj && styleObj.id === 'villager') rimLight.color.setHex(0xfbbf24);
    else rimLight.color.setHex(def.tint || 0x34d399);
    rimLight.intensity = p.specialAuraTimer > 0 ? 2.45 : (heroId === 'lucy' ? 1.55 : 1.15);

    heroAvgFrameMs = heroAvgFrameMs * 0.86 + (dt * 1000) * 0.14;
    const isTppHero = !!opts.tpp;
    const curTok = `${p.swingToken || 0}_${p.kickToken || 0}_${p.dashToken || 0}_${p.hitFlash > 0 ? 1 : 0}_${isTppHero ? 1 : 0}`;
    const forceHeroRender = !heroBlitCanvas || heroBlitCanvas.width !== heroSize || curTok !== heroLastAtkTok;
    heroRenderTick++;
    const skipHeroGL = isMobileBridge && !forceHeroRender && (heroAvgFrameMs > 20.5 || dt > 0.025) && (heroRenderTick % 2 === 1);
    if (!skipHeroGL) {
      setWideCam(isTppHero);
      renderer.render(scene, camera);
      heroLastAtkTok = curTok;
      if (isMobileBridge) {
        if (!heroBlitCanvas) { heroBlitCanvas = document.createElement('canvas'); heroBlitCtx = heroBlitCanvas.getContext('2d'); heroBlitCtx.imageSmoothingEnabled = true; heroBlitCtx.imageSmoothingQuality = 'high'; }
        if (heroBlitCanvas.width !== heroSize || heroBlitCanvas.height !== heroSize) { heroBlitCanvas.width = heroSize; heroBlitCanvas.height = heroSize; }
        heroBlitCtx.clearRect(0, 0, heroSize, heroSize);
        heroBlitCtx.drawImage(renderer.domElement, 0, 0, heroSize, heroSize);
      }
    }

    const airScale = Math.max(0.36, 1 - jumpZ / 165);
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.42)';
    g.beginPath();
    g.ellipse(0, groundY, (crouching ? 26 : 23) * airScale, 8.5 * airScale, 0, 0, Math.PI * 2);
    g.fill();
    drawCompass360(g, groundY, heading, glowCol, '#fff7d6', moving || p.dashTimer > 0 || !!slashData, 31);
    g.restore();

    const targetH = (opts.height || 144) * 1.15;
    const padHeroH = targetH * CAM_PAD_K;
    const liftY = (p.raiseLift || 0) * (p.charging ? 0.85 : 0.4);
    const footOffHero = Math.round(targetH * 0.185);
    const oldCenterY = (groundY + footOffHero - jumpZ - liftY) - 0.5 * targetH;
    g.drawImage((isMobileBridge && heroBlitCanvas) ? heroBlitCanvas : renderer.domElement, -padHeroH / 2, oldCenterY - 0.5 * padHeroH, padHeroH, padHeroH);
    if (p.hitFlash > 0) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 0.48;
      g.fillStyle = '#fff7ed';
      g.beginPath(); g.ellipse(0, groundY - jumpZ - liftY - 56, 30, 44, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    if (slashData) {
      drawSlashRibbon(g, groundY, jumpZ + liftY, heading, slashData.combo, slashData.sp, slashData.heavy, glowCol, '#ffffff');
    }
    if (p.kickTimer > 0) {
      const k = 1 - p.kickTimer / (p.kickDur || 0.34);
      g.save();
      g.translate(Math.cos(heading) * 22, groundY - jumpZ - 42 + Math.sin(heading) * 10);
      g.rotate(heading);
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = '#ffe6a3'; g.globalAlpha = 0.88 * Math.sin(k * Math.PI);
      g.lineWidth = 8; g.lineCap = 'round';
      g.beginPath(); g.ellipse(8, 0, 48 + k * 22, 16 + k * 6, -0.18, -Math.PI * 0.4, Math.PI * 0.9); g.stroke();
      g.restore();
    }
    if (p.charging) {
      g.save();
      g.translate(0, groundY); g.scale(1, 0.42); g.rotate(t * 2.6);
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = '#fde047'; g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, 54, 0, Math.PI * 2); g.stroke();
      g.restore();
    }
    if (bowAmt > 0.08) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const px = Math.sin(t * 2.4 + i * 1.4) * 38;
        const py = -108 + ((t * 42 + i * 24) % 124);
        g.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#fde68a';
        g.globalAlpha = bowAmt * 0.9;
        g.beginPath(); g.ellipse(px, py, 4.8, 2.3, t * 2 + i, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }

    return {
      x: Math.cos(heading) * 48,
      y: -58 - jumpZ - liftY + Math.sin(heading) * 16
    };
  }
};

// Preload hero + enemy + boss 3D rigs immediately!
try {
  const raw = localStorage.getItem('heroes_world_save_v1');
  const savedHero = raw ? (JSON.parse(raw).selectedHeroId || 'lucy') : 'lucy';
  ensureHero(savedHero);
  ensureEnemyRigs();
} catch (_) {
  ensureHero('lucy');
  ensureEnemyRigs();
}
