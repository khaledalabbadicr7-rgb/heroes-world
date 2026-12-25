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

function lerpAngle(a, b, t) {
  return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
}

const SIZE = 320;
let renderer = null, scene = null, camera = null, rimLight = null;
let ready = false, failed = false;
const loader = new GLTFLoader();
const gltfCache = new Map();
const loadingSet = new Set();

let currentHeroId = null;
let rig = null; // { root, model, mixer, actions, activeKey, activeAction, yaw, lastTime, spineBone, hipsBone, baseHipsY }

function initGL() {
  if (ready || failed) return ready;
  try {
    const off = document.createElement('canvas');
    off.width = SIZE; off.height = SIZE;
    renderer = new THREE.WebGLRenderer({ canvas: off, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(SIZE, SIZE, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    scene = new THREE.Scene();
    // 3/4 isometric camera matching the exact 2D painted arena angle!
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    camera.position.set(0, 3.05, 6.2);
    camera.lookAt(0, 0.98, 0);

    const hemi = new THREE.HemisphereLight(0xf0f9ff, 0x3f6212, 1.35);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff7dc, 2.25);
    sun.position.set(4, 8, 5);
    scene.add(sun);
    rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);
    const fill = new THREE.DirectionalLight(0xffffff, 0.55);
    fill.position.set(0, 2, 6);
    scene.add(fill);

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
    lucy:     new Set(['1H_Sword', 'Round_Shield', 'Knight_Helmet']),
    misa:     new Set(['1H_Sword', 'Badge_Shield', 'Knight_Helmet']),
    teoman:   new Set(['2H_Sword', 'Knight_Helmet']),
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
  let spineBone = null, hipsBone = null, legL = null, legR = null, shinL = null, shinR = null;
  model.traverse(o => {
    if (ALL_GEAR.has(o.name)) {
      o.visible = keepSet.has(o.name);
    }
    if (o.isBone) {
      const n = o.name.toLowerCase();
      if (!hipsBone && (n === 'hips' || n.includes('hip'))) hipsBone = o;
      if (!spineBone && (n === 'spine' || n === 'torso' || n === 'chest')) spineBone = o;
      if (!legL && n.includes('upperleg') && n.includes('.l')) legL = o;
      if (!legR && n.includes('upperleg') && n.includes('.r')) legR = o;
      if (!shinL && n.includes('lowerleg') && n.includes('.l')) shinL = o;
      if (!shinR && n.includes('lowerleg') && n.includes('.r')) shinR = o;
    }
    if (o.isMesh && o.material) {
      o.material = o.material.clone();
      o.material.roughness = Math.min(0.82, o.material.roughness || 0.72);
    }
  });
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
    yaw: 0,
    lastTime: 0,
    hitFlashMatRestore: [],
    hipsBone, spineBone, legL, legR, shinL, shinR,
    baseHipsY: hipsBone ? hipsBone.position.y : 0,
    hitAt: -10,
    crouchBlend: 0,
    bowBlend: 0,
    lastSwingToken: 0,
    lastKickToken: 0,
    lastJumpState: true,
    landTimer: 0
  };
}

function playClip(r, key, fade = 0.12, speed = 1.0, once = false) {
  const next = r.actions[key] || r.actions.idle;
  if (!next) return;
  if (r.activeKey === key && !once) {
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

window.Hero3DBridge = {
  preload(heroId) {
    ensureHero(heroId);
  },
  isReady(heroId) {
    return ensureHero(heroId);
  },
  draw(g, p, hero, styleObj, t, opts = {}) {
    const heroId = (hero && hero.id) || 'lucy';
    if (!ensureHero(heroId) || !rig) return null;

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

    // 1) TRUE 360° THREE.JS ROTATION matching 2D heading!
    //    2D (Right=+x, Down=+y) -> Three.js (Right=+X, Front/Camera=+Z)
    const heading = typeof p.heading === 'number'
      ? p.heading
      : (moving ? Math.atan2(p.moveDirY || 0, p.moveDirX || p.face || 1) : ((p.face || 1) < 0 ? Math.PI : 0));
    const targetYaw = Math.atan2(Math.cos(heading), Math.sin(heading));
    rig.yaw = lerpAngle(rig.yaw, targetYaw, 1 - Math.exp(-15 * dt));
    rig.root.rotation.y = rig.yaw;

    // Detect landing moment for real bent-knee Jump_Land absorb!
    if (!rig.lastJumpState && p.grounded) rig.landTimer = 0.24;
    rig.lastJumpState = !!p.grounded;
    rig.landTimer = Math.max(0, rig.landTimer - dt);

    // 2) PICK TRUE 3D SKELETAL ANIMATION CLIP!
    let slashData = null;
    if (p.hp !== undefined && p.hp <= 0) {
      playClip(rig, 'death', 0.12, 1.0, true);
    } else if (p.dashTimer > 0) {
      playClip(rig, 'dodge', 0.06, 1.45, true);
    } else if (p.kickTimer > 0) {
      playClip(rig, 'kick', 0.04, 1.75, true);
    } else if (p.charging) {
      playClip(rig, 'raise', 0.08, 1.0, false);
    } else if (p.swingTimer > 0) {
      const combo = p.lastCombo || 1;
      const key = p.isHeavySlam ? 'atk2' : (combo === 3 ? 'atk3' : (combo === 2 ? 'atk2' : 'atk1'));
      const token = (p.lastCombo || 1) + '_' + Math.round((p.swingDur || 0.24) * 100);
      playClip(rig, key, 0.04, 1.85, true);
      const sp = 1 - p.swingTimer / (p.swingDur || 0.24);
      slashData = { combo, sp, heavy: !!p.isHeavySlam };
      rig.lastSwingToken = token;
    } else if (p.bowTimer > 0) {
      playClip(rig, 'bow', 0.12, 1.15, true);
    } else if (airborne) {
      playClip(rig, (p.vz || 0) > 0 ? 'jump' : 'fall', 0.10, 1.05, false);
    } else if (rig.landTimer > 0 && !moving) {
      playClip(rig, 'land', 0.06, 1.25, true);
    } else if (crouching && !moving) {
      playClip(rig, 'crouch', 0.12, 0.9, false);
    } else if (moving) {
      if (crouching) playClip(rig, 'walk', 0.12, Math.max(0.75, speedRatio * 0.95), false);
      else if (speedRatio > 0.52 || p.isSprinting) playClip(rig, 'run', 0.12, Math.max(0.88, speedRatio * 1.12), false);
      else playClip(rig, 'walk', 0.14, Math.max(0.85, speedRatio * 1.35), false);
    } else {
      playClip(rig, 'idle', 0.18, 1.0, false);
    }

    // Advance real 3D skeletal mixer!
    rig.mixer.update(dt);

    // 3) Real 3D Crouch / Knee-Drop / Forward Lean / Bow posture layered seamlessly on the skeleton!
    const tgtCrouch = crouching ? 1 : 0;
    rig.crouchBlend += (tgtCrouch - rig.crouchBlend) * (1 - Math.exp(-13 * dt));
    const tgtBow = bowAmt;
    rig.bowBlend += (tgtBow - rig.bowBlend) * (1 - Math.exp(-14 * dt));

    const landDrop = rig.landTimer > 0 ? Math.sin((rig.landTimer / 0.24) * Math.PI) * 0.16 : 0;
    rig.model.position.y = -(rig.crouchBlend * 0.20 + landDrop);
    // Subtle athletic forward torso lean when sprinting/crouching/landing (true 3D pitch!)
    const sprintLean = (moving && !crouching) ? Math.min(0.16, speedRatio * 0.11) : 0;
    rig.model.rotation.x = sprintLean + rig.crouchBlend * 0.22 + rig.bowBlend * 0.42;

    // Gentle style tint on rim light (ريفي green / متمدن cyan / قروي gold)
    if (styleObj && styleObj.id === 'urban') rimLight.color.setHex(0x38bdf8);
    else if (styleObj && styleObj.id === 'villager') rimLight.color.setHex(0xfbbf24);
    else rimLight.color.setHex(def.tint || 0x34d399);

    // Render crystal-clear transparent 3D hero frame!
    renderer.render(scene, camera);

    // 4) Ground shadow + 360° directional compass ring on 2D arena
    const airScale = Math.max(0.36, 1 - jumpZ / 165);
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.42)';
    g.beginPath();
    g.ellipse(0, groundY, (crouching ? 31 : 27) * airScale, 10 * airScale, 0, 0, Math.PI * 2);
    g.fill();
    drawCompass360(g, groundY, heading, glowCol, '#fff7d6', moving || p.dashTimer > 0 || !!slashData, 37);
    g.restore();

    // 5) Composite the REAL 3D skeletal hero onto the 2D arena (full Y-sorted depth!)
    const targetH = (opts.height || 152) * 1.24;
    const drawW = targetH;
    const liftY = (p.raiseLift || 0) * (p.charging ? 0.85 : 0.4);
    g.save();
    if (p.hitFlash > 0) g.filter = 'brightness(2.2) saturate(0.3)';
    g.drawImage(renderer.domElement, -drawW / 2, groundY + 38 - jumpZ - liftY - targetH, drawW, targetH);
    g.filter = 'none';
    g.restore();

    // 6) Elemental 3D-perspective slash ribbon + kick vortex + raise rune circle!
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

// Preload default hero immediately!
try {
  const raw = localStorage.getItem('heroes_world_save_v1');
  const savedHero = raw ? (JSON.parse(raw).selectedHeroId || 'lucy') : 'lucy';
  ensureHero(savedHero);
} catch (_) {
  ensureHero('lucy');
}
