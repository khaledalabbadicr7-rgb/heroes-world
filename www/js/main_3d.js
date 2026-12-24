import * as THREE from '../vendor/three.module.js';
import { STYLES, HEROES, WEAPONS, UPGRADES, STAGES, ENEMY_TYPES } from './game_data.js';
import { buildHero3D, buildEnemy3D, toonMat } from './models_3d.js';
import { OPEN_WORLD_HALF, STAGE_RADIUS, getTerrainHeight, createSkyDome, buildOpenWorld3D, buildStageArena3D } from './world_3d.js';

// =========================================================
// 1. AUDIO FX (iOS-safe Web Audio)
// =========================================================
const AudioFX = {
  ctx: null, enabled: true,
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  },
  tone(freq, endFreq, dur, type = 'sine', vol = 0.08, delay = 0) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.linearRampToValueAtTime(vol, now + 0.01); gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  },
  play(name) {
    if (!this.enabled || !this.ctx) return;
    switch (name) {
      case 'click': this.tone(540, 720, 0.06, 'triangle', 0.06); break;
      case 'slash': this.tone(320, 95, 0.11, 'sawtooth', 0.06); break;
      case 'heavy': this.tone(175, 55, 0.18, 'square', 0.08); break;
      case 'bow': this.tone(640, 260, 0.1, 'triangle', 0.07); break;
      case 'magic': this.tone(520, 900, 0.14, 'sine', 0.07); this.tone(760, 1180, 0.12, 'triangle', 0.05, 0.03); break;
      case 'cannon': this.tone(140, 38, 0.28, 'sawtooth', 0.12); break;
      case 'hit': this.tone(240, 85, 0.08, 'square', 0.05); break;
      case 'crit': this.tone(560, 880, 0.1, 'sawtooth', 0.07); this.tone(880, 1160, 0.11, 'triangle', 0.06, 0.04); break;
      case 'coin': this.tone(940, 1260, 0.08, 'sine', 0.06); this.tone(1260, 1540, 0.12, 'sine', 0.05, 0.05); break;
      case 'power': this.tone(440, 680, 0.12, 'triangle', 0.08); this.tone(680, 920, 0.16, 'sine', 0.07, 0.08); break;
      case 'heal': this.tone(380, 580, 0.14, 'sine', 0.08); this.tone(580, 780, 0.2, 'sine', 0.07, 0.09); break;
      case 'dash': this.tone(280, 660, 0.13, 'triangle', 0.06); break;
      case 'buy': this.tone(523, 659, 0.1, 'triangle', 0.08); this.tone(659, 784, 0.12, 'triangle', 0.08, 0.07); this.tone(1046, 1046, 0.18, 'sine', 0.07, 0.14); break;
      case 'levelup': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f * 1.02, 0.18, 'triangle', 0.08, i * 0.07)); break;
      case 'boss': this.tone(120, 48, 0.45, 'sawtooth', 0.14); this.tone(92, 42, 0.55, 'square', 0.08, 0.15); break;
      case 'victory': [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, f, 0.24, 'triangle', 0.09, i * 0.09)); break;
      case 'defeat': [320, 270, 210, 145].forEach((f, i) => this.tone(f, f * 0.9, 0.22, 'sawtooth', 0.07, i * 0.12)); break;
      case 'chest': [587, 740, 880, 1175].forEach((f, i) => this.tone(f, f, 0.14, 'sine', 0.08, i * 0.06)); break;
    }
  }
};

// =========================================================
// 2. SAVE & STATS
// =========================================================
const DEFAULT_SAVE = {
  coins: 140, xp: 0, level: 1, powerCollected: 0,
  selectedHeroId: 'lucy', selectedStyleId: 'rural',
  ownedWeapons: ['wood_blade'], equippedWeapon: 'wood_blade',
  potions: 2, armor: 0, boots: 0, charm: 0, unlockedStage: 1, muted: false
};
function loadSave() {
  try {
    const raw = localStorage.getItem('heroes_world_save_v1');
    if (raw) return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
  } catch (e) {}
  return { ...DEFAULT_SAVE };
}
function persistSave() {
  try { localStorage.setItem('heroes_world_save_v1', JSON.stringify(save)); } catch (e) {}
}
const save = loadSave();
AudioFX.enabled = !save.muted;

const getHero = id => HEROES.find(h => h.id === id) || HEROES[0];
const getWeapon = id => WEAPONS.find(w => w.id === id) || WEAPONS[0];
const xpNeeded = lv => Math.round(70 + (lv - 1) * 45);
function getStats(heroId = save.selectedHeroId) {
  const h = getHero(heroId), w = getWeapon(save.equippedWeapon);
  return {
    maxHp: h.baseHp + (save.level - 1) * 14 + save.armor * 22,
    atk: h.baseAtk + w.dmg + (save.level - 1) * 4 + save.charm * 8,
    speed: h.baseSpeed + save.boots * 0.65,
    dashCd: Math.max(0.85, h.dashCd - save.boots * 0.12),
    dmgReduction: Math.min(0.45, save.armor * 0.06),
    crit: h.crit
  };
}

// =========================================================
// 3. THREE.JS RENDERER & SCENE
// =========================================================
const el = id => document.getElementById(id);
const canvas = el('gameCanvas');
const minimapCanvas = el('minimapCanvas');
const mctx = minimapCanvas.getContext('2d');
const floatLayer = el('floatLayer');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xc9d7b5, 0.011);

const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.3, 380);
const skyDome = createSkyDome(0x2862a6, 0xf2c98c);
scene.add(skyDome);

const hemiLight = new THREE.HemisphereLight(0xcce6ff, 0x5c4d32, 0.92);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffe9c2, 1.85);
sunLight.position.set(22, 34, 18);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 110;
const sBound = 32;
sunLight.shadow.camera.left = -sBound; sunLight.shadow.camera.right = sBound;
sunLight.shadow.camera.top = sBound; sunLight.shadow.camera.bottom = -sBound;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);
scene.add(sunLight.target);

// Floating atmospheric dust/embers points
const ambCount = 120;
const ambGeo = new THREE.BufferGeometry();
const ambPos = new Float32Array(ambCount * 3);
for (let i = 0; i < ambCount; i++) {
  ambPos[i * 3] = (Math.random() - 0.5) * 65;
  ambPos[i * 3 + 1] = 0.5 + Math.random() * 14;
  ambPos[i * 3 + 2] = (Math.random() - 0.5) * 65;
}
ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
const ambMat = new THREE.PointsMaterial({ color: 0xffe6a3, size: 0.35, transparent: true, opacity: 0.72 });
const ambPoints = new THREE.Points(ambGeo, ambMat);
scene.add(ambPoints);

const worldGroup = new THREE.Group();
scene.add(worldGroup);

const entityGroup = new THREE.Group();
scene.add(entityGroup);

const vfxGroup = new THREE.Group();
scene.add(vfxGroup);

// Menu Pedestal (live 3D rotating showcase!)
const menuGroup = new THREE.Group();
const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 0.45, 24), toonMat(0x283244));
pedBase.position.y = -0.22; pedBase.receiveShadow = true;
const pedRing = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.25, 36), new THREE.MeshBasicMaterial({ color: 0xf0ca75, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
pedRing.rotation.x = -Math.PI / 2; pedRing.position.y = 0.03;
menuGroup.add(pedBase, pedRing);
scene.add(menuGroup);

// =========================================================
// 4. GAME STATE
// =========================================================
const state = {
  mode: 'menu', paused: false, time: 0, shake: 0,
  stageId: 1, waveIndex: 0, totalWaves: 3, bossSpawned: false, stageRewardDone: false,
  camYaw: 0, camPitch: 0.46, camDist: 13.5, menuRotY: 0.25,
  player: {
    x: 0, y: 0, z: 0, yaw: 0, radius: 0.9,
    hp: 125, maxHp: 125, atkCd: 0, dashCd: 0, dashTimer: 0, dashVx: 0, dashVz: 0,
    swingTimer: 0, swingDur: 0.24, invuln: 0, hitFlash: 0, moving: false, mesh: null
  },
  enemies: [], projectiles: [], pickups: [], chests: [],
  obstacles: [], worldAnims: [], slashes: [], particles: [], floatNums: [],
  interactTarget: null, respawnTimer: 0, bannerTimer: 0
};

const input = {
  keys: {}, joyActive: false, joyId: null, joyX: 0, joyY: 0,
  orbitActive: false, orbitId: null, orbitLastX: 0, orbitLastY: 0,
  attackHeld: false
};

const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist2 = (ax, az, bx, bz) => Math.hypot(bx - ax, bz - az);

let toastTimer = null;
function showToast(msg) {
  const t = el('toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), 2200);
}
function showBanner(msg, isGood = false, dur = 2.4) {
  const b = el('bannerAlert'); b.textContent = msg; b.classList.toggle('good', isGood); b.classList.remove('hidden');
  state.bannerTimer = dur;
}

function spawnFloatNumber(wx, wy, wz, text, color = '#fff', size = 16) {
  const node = document.createElement('div');
  node.className = 'float-num';
  node.textContent = text;
  node.style.color = color;
  node.style.fontSize = size + 'px';
  floatLayer.appendChild(node);
  state.floatNums.push({ pos: new THREE.Vector3(wx, wy, wz), el: node, life: 0.9, maxLife: 0.9 });
}

function spawnBurst3D(x, y, z, colorHex, count = 10, speed = 8) {
  const geo = new THREE.SphereGeometry(0.16, 6, 6);
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    vfxGroup.add(m);
    const a = Math.random() * Math.PI * 2, up = rand(2, 7), sp = rand(speed * 0.4, speed);
    state.particles.push({ mesh: m, vx: Math.cos(a) * sp, vy: up, vz: Math.sin(a) * sp, life: rand(0.32, 0.62), maxLife: 0.62 });
  }
}

function rebuildPlayerMesh() {
  if (state.player.mesh) {
    entityGroup.remove(state.player.mesh);
    menuGroup.remove(state.player.mesh);
  }
  const h = getHero(save.selectedHeroId);
  const st = STYLES[save.selectedStyleId] || STYLES.rural;
  const mesh = buildHero3D(h, st, save.equippedWeapon);
  state.player.mesh = mesh;
  pedRing.material.color.setHex(st.aura);
  if (state.mode === 'menu') {
    mesh.position.set(0, 0, 0);
    mesh.rotation.y = state.menuRotY;
    menuGroup.add(mesh);
  } else {
    mesh.position.set(state.player.x, state.player.y, state.player.z);
    entityGroup.add(mesh);
  }
}

function gainXp(amount) {
  save.xp += amount; save.powerCollected += amount;
  let leveled = false;
  while (save.xp >= xpNeeded(save.level)) { save.xp -= xpNeeded(save.level); save.level += 1; leveled = true; }
  if (leveled) {
    const st = getStats();
    state.player.maxHp = st.maxHp; state.player.hp = st.maxHp;
    AudioFX.play('levelup');
    spawnBurst3D(state.player.x, state.player.y + 1.5, state.player.z, 0xffe6a3, 22, 10);
    spawnFloatNumber(state.player.x, state.player.y + 3.4, state.player.z, `🎉 مستوى ${save.level}!`, '#ffe6a3', 21);
    showToast(`ترقية! وصلت إلى مستوى القوة ${save.level}`);
    persistSave(); updateMenuStats();
  }
}

// =========================================================
// 5. WORLD / STAGE BUILD & ENTITIES
// =========================================================
function clearDynamicScene() {
  while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
  while (entityGroup.children.length) entityGroup.remove(entityGroup.children[0]);
  while (vfxGroup.children.length) vfxGroup.remove(vfxGroup.children[0]);
  for (const fn of state.floatNums) fn.el.remove();
  state.enemies = []; state.projectiles = []; state.pickups = []; state.chests = [];
  state.slashes = []; state.particles = []; state.floatNums = [];
  state.obstacles = []; state.worldAnims = [];
}

function setAtmosphere(skyTop, skyBot, fogHex, fogDens = 0.011, sunColor = 0xffe9c2, ambColor = 0xffe6a3) {
  skyDome.material.uniforms.topColor.value.setHex(skyTop);
  skyDome.material.uniforms.bottomColor.value.setHex(skyBot);
  scene.fog.color.setHex(fogHex);
  scene.fog.density = fogDens;
  sunLight.color.setHex(sunColor);
  ambMat.color.setHex(ambColor);
}

function spawnEnemy3D(type, x, z, isBoss = false, bossDef = null) {
  const y = getTerrainHeight(state.mode, x, z);
  if (isBoss && bossDef) {
    const mesh = buildEnemy3D(bossDef, true);
    mesh.position.set(x, y, z);
    entityGroup.add(mesh);
    state.enemies.push({
      type, name: bossDef.name, isBoss: true, mesh, accent: bossDef.accent,
      x, y, z, vx: 0, vz: 0, radius: bossDef.radius,
      hp: bossDef.hp, maxHp: bossDef.hp, dmg: bossDef.dmg, speed: bossDef.speed,
      coins: bossDef.rewardCoins, xp: bossDef.rewardXp,
      hitFlash: 0, seed: Math.random() * 10, atkCd: 1.0,
      aiTimer: 2.3, telegraph: null, telegraphTimer: 0, chargeAngle: 0, chargeTimer: 0, summonedHalf: false
    });
    return;
  }
  const base = ENEMY_TYPES[type] || ENEMY_TYPES.slime;
  const def = { ...base, type };
  const mesh = buildEnemy3D(def, false);
  mesh.position.set(x, y, z);
  entityGroup.add(mesh);
  state.enemies.push({
    type, name: base.name, isBoss: false, mesh, accent: base.rim,
    x, y, z, vx: 0, vz: 0, radius: base.radius,
    hp: base.hp, maxHp: base.hp, dmg: base.dmg, speed: base.speed,
    coins: base.coins, xp: base.xp, ranged: !!base.ranged,
    hitFlash: 0, seed: Math.random() * 10, atkCd: rand(0.4, 1.1)
  });
}

function spawnPickup3D(kind, x, z, val) {
  const y = getTerrainHeight(state.mode, x, z);
  let mesh;
  if (kind === 'coin') {
    mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 14), toonMat(0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.55 }));
    mesh.rotation.z = Math.PI / 2;
  } else if (kind === 'power') {
    mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.58), toonMat(0x56ccf2, { emissive: 0x0ea5e9, emissiveIntensity: 1.4 }));
  } else {
    mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45), toonMat(0xef4444, { emissive: 0xef4444, emissiveIntensity: 1.0 }));
  }
  mesh.position.set(x, y + 0.9, z);
  entityGroup.add(mesh);
  state.pickups.push({ kind, x, z, val, mesh, bob: Math.random() * 6 });
}

function spawnChest3D(x, z, coins, xp) {
  const y = getTerrainHeight(state.mode, x, z);
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.2), toonMat(0x78350f)); base.position.y = 0.45; base.castShadow = true;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.18, 1.26), toonMat(0xfacc15, { emissive: 0xd97706, emissiveIntensity: 0.4 })); trim.position.y = 0.52;
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.9, -0.6);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.48, 1.2), toonMat(0x92400e)); lid.position.set(0, 0.24, 0.6); lid.castShadow = true;
  lidPivot.add(lid);
  g.add(base, trim, lidPivot);
  g.position.set(x, y, z);
  entityGroup.add(g);
  state.chests.push({ x, z, coins, xp, opened: false, mesh: g, lidPivot });
}

function findSpawnPos(avoidVillage = false) {
  for (let i = 0; i < 24; i++) {
    if (state.mode === 'openworld') {
      const x = rand(-OPEN_WORLD_HALF + 8, OPEN_WORLD_HALF - 8);
      const z = rand(-OPEN_WORLD_HALF + 8, OPEN_WORLD_HALF - 8);
      if (avoidVillage && Math.hypot(x, z) < 25) continue;
      if (dist2(x, z, state.player.x, state.player.z) > 10) return { x, z };
    } else {
      const a = Math.random() * Math.PI * 2, d = rand(10, STAGE_RADIUS - 6);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (dist2(x, z, state.player.x, state.player.z) > 8) return { x, z };
    }
  }
  return { x: 16, z: -12 };
}

function spawnStageWave() {
  const st = STAGES.find(s => s.id === state.stageId) || STAGES[0];
  const wave = st.waves[state.waveIndex];
  if (!wave) return;
  for (let i = 0; i < wave.count; i++) { const p = findSpawnPos(); spawnEnemy3D(wave.type, p.x, p.z); }
  if (wave.type2 && wave.count2) for (let i = 0; i < wave.count2; i++) { const p = findSpawnPos(); spawnEnemy3D(wave.type2, p.x, p.z); }
  showBanner(`⚔️ الموجة ${state.waveIndex + 1} من ${st.waves.length}`, true, 1.6);
}

function enterOpenWorld() {
  AudioFX.unlock();
  state.mode = 'openworld'; state.paused = false;
  clearDynamicScene();
  menuGroup.visible = false;
  const built = buildOpenWorld3D(worldGroup);
  state.obstacles = built.obstacles; state.worldAnims = built.animated;
  setAtmosphere(0x2862a6, 0xf2c98c, 0xc9d7b5, 0.0085, 0xffe9c2, 0xffe6a3);

  const st = getStats();
  Object.assign(state.player, { x: 0, y: 0, z: 8, yaw: Math.PI, maxHp: st.maxHp, hp: st.maxHp, atkCd: 0, dashCd: 0, dashTimer: 0, invuln: 0.8 });
  state.camYaw = 0; state.camPitch = 0.44; state.camDist = 14;
  rebuildPlayerMesh();

  for (let i = 0; i < 20; i++) { const p = findSpawnPos(true); spawnPickup3D('power', p.x, p.z, 18 + Math.floor(Math.random() * 14)); }
  for (let i = 0; i < 24; i++) { const p = findSpawnPos(true); spawnPickup3D('coin', p.x, p.z, 15 + Math.floor(Math.random() * 18)); }
  for (let i = 0; i < 10; i++) { const p = findSpawnPos(true); spawnPickup3D('heart', p.x, p.z, 45); }
  for (let i = 0; i < 8; i++) { const p = findSpawnPos(true); spawnChest3D(p.x, p.z, (p.x > 0 && p.z > 0) ? 140 : 80, (p.x > 0 && p.z > 0) ? 65 : 35); }
  for (let i = 0; i < 22; i++) spawnOpenWorldMonster();
  spawnEnemy3D('ogre', -44, -42, true, { ...STAGES[0].boss, name: 'زعيم الغابة المتجول', hp: 700, rewardCoins: 240, rewardXp: 150 });
  spawnEnemy3D('dragon', 48, 46, true, { ...STAGES[4].boss, name: 'ملك التنانين المتجول', hp: 1600, rewardCoins: 580, rewardXp: 320 });

  switchToGameUI();
  showBanner('🗺️ العالم المفتوح 3D — اسحب الشاشة لتدوير الكاميرا!', true, 2.5);
}

function spawnOpenWorldMonster() {
  const p = findSpawnPos(true);
  let pool = ['slime', 'boar', 'goblin'];
  if (p.x >= 0 && p.z < 0) pool = ['bandit', 'scorpion', 'sandmage'];
  else if (p.x < 0 && p.z >= 0) pool = ['skeleton', 'crow', 'golem'];
  else if (p.x >= 0 && p.z >= 0) pool = ['imp', 'knight', 'lava_beast'];
  spawnEnemy3D(pool[Math.floor(Math.random() * pool.length)], p.x, p.z);
}

function enterStage(stageId) {
  AudioFX.unlock();
  state.stageId = stageId; state.mode = 'stage'; state.paused = false;
  state.waveIndex = 0; state.bossSpawned = false; state.stageRewardDone = false;
  clearDynamicScene();
  menuGroup.visible = false;
  const stDef = STAGES.find(s => s.id === stageId) || STAGES[0];
  state.totalWaves = stDef.waves.length;
  const built = buildStageArena3D(worldGroup, stDef);
  state.obstacles = built.obstacles; state.worldAnims = built.animated;
  setAtmosphere(stDef.skyTop, stDef.skyBot, stDef.fog, 0.01, 0xffecc9, stDef.boss.accent);

  const st = getStats();
  Object.assign(state.player, { x: 0, y: 0, z: 6, yaw: Math.PI, maxHp: st.maxHp, hp: st.maxHp, atkCd: 0, dashCd: 0, dashTimer: 0, invuln: 0.8 });
  state.camYaw = 0; state.camPitch = 0.46; state.camDist = 14.5;
  rebuildPlayerMesh();

  for (let i = 0; i < 4; i++) { const p = findSpawnPos(); spawnPickup3D('power', p.x, p.z, 16); }
  spawnStageWave();
  switchToGameUI();
  showBanner(`${stDef.icon} ${stDef.name}`, true, 2.0);
}

function switchToGameUI() {
  const hero = getHero(save.selectedHeroId);
  ['menuScreen', 'shopModal', 'stageModal', 'pauseModal', 'resultModal'].forEach(id => el(id).classList.add('hidden'));
  el('hud').classList.remove('hidden');
  el('touchControls').classList.remove('hidden');
  el('hudHeroName').textContent = hero.name;
  el('hudAvatar').src = hero.img;
  el('hudWeaponIcon').textContent = getWeapon(save.equippedWeapon).icon;
  updateHud();
}

function goToMenu() {
  state.mode = 'menu'; state.paused = false;
  clearDynamicScene();
  menuGroup.visible = true;
  setAtmosphere(0x2862a6, 0xf2c98c, 0xc9d7b5, 0.015, 0xffe9c2, 0xffe6a3);
  rebuildPlayerMesh();
  input.attackHeld = false; input.joyActive = false; input.joyX = 0; input.joyY = 0;
  ['hud', 'touchControls', 'interactPrompt', 'bannerAlert', 'shopModal', 'stageModal', 'pauseModal', 'resultModal'].forEach(id => el(id).classList.add('hidden'));
  el('menuScreen').classList.remove('hidden');
  updateMenuStats(); renderHeroGrid();
}

// =========================================================
// 6. COMBAT ACTIONS
// =========================================================
function findNearestEnemy(maxR = 22) {
  let best = null, bestD = maxR;
  for (const e of state.enemies) {
    const d = dist2(state.player.x, state.player.z, e.x, e.z);
    if (d < bestD) { bestD = d; best = e; }
  }
  return best;
}

function performAttack() {
  const p = state.player;
  if (p.atkCd > 0) return;
  const w = getWeapon(save.equippedWeapon), st = getStats();
  p.atkCd = w.cd; p.swingDur = Math.min(0.24, w.cd * 0.72); p.swingTimer = p.swingDur;

  const target = findNearestEnemy(w.type === 'ranged' ? w.range + 4 : w.range + 6);
  if (target) p.yaw = Math.atan2(target.x - p.x, target.z - p.z);
  const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  const isCrit = Math.random() < st.crit;
  const dmg = Math.round(st.atk * (isCrit ? 1.75 : 1));

  if (w.type === 'melee') {
    AudioFX.play(w.id === 'battle_axe' ? 'heavy' : 'slash');
    const arcGeo = new THREE.RingGeometry(w.range * 0.45, w.range * 0.96, 20, 1, -w.arc / 2, w.arc);
    const arcMat = new THREE.MeshBasicMaterial({ color: w.color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    const arc = new THREE.Mesh(arcGeo, arcMat);
    arc.rotation.x = -Math.PI / 2;
    arc.rotation.z = -p.yaw + Math.PI / 2;
    arc.position.set(p.x, p.y + 1.2, p.z);
    vfxGroup.add(arc);
    state.slashes.push({ mesh: arc, life: 0.22, maxLife: 0.22 });

    let hits = 0;
    for (const e of state.enemies) {
      const d = dist2(p.x, p.z, e.x, e.z);
      if (d <= w.range + e.radius) {
        const angTo = Math.atan2(e.x - p.x, e.z - p.z);
        const diff = Math.abs(Math.atan2(Math.sin(angTo - p.yaw), Math.cos(angTo - p.yaw)));
        if (w.arc >= Math.PI * 1.9 || diff <= w.arc / 2 + 0.35) {
          damageEnemy(e, dmg, isCrit, angTo, w.knock); hits++;
          if (w.spark && hits <= 2) {
            for (const o of state.enemies) {
              if (o !== e && dist2(e.x, e.z, o.x, o.z) < 7) {
                damageEnemy(o, Math.round(dmg * 0.55), false, Math.atan2(o.x - e.x, o.z - e.z), 4);
                spawnBurst3D(o.x, o.y + 1.2, o.z, 0x38bdf8, 6, 6); break;
              }
            }
          }
        }
      }
    }
    if (hits > 0) state.shake = Math.max(state.shake, isCrit ? 0.55 : 0.28);
  } else {
    AudioFX.play(w.projType === 'arrow' ? 'bow' : (w.projType === 'star' ? 'cannon' : 'magic'));
    const pGeo = w.projType === 'arrow' ? new THREE.ConeGeometry(0.18, 1.1, 6) : new THREE.SphereGeometry(w.projType === 'star' ? 0.48 : 0.36, 10, 10);
    const pMat = new THREE.MeshBasicMaterial({ color: w.color });
    const mesh = new THREE.Mesh(pGeo, pMat);
    mesh.position.set(p.x + fx * 1.2, p.y + 1.35, p.z + fz * 1.2);
    if (w.projType === 'arrow') { mesh.rotation.x = Math.PI / 2; mesh.rotation.z = -p.yaw; }
    vfxGroup.add(mesh);
    state.projectiles.push({
      fromPlayer: true, mesh, x: mesh.position.x, y: mesh.position.y, z: mesh.position.z,
      vx: fx * w.projSpeed, vz: fz * w.projSpeed, dmg, isCrit, knock: w.knock, color: w.color,
      life: w.range / w.projSpeed + 0.15, homing: !!w.homing, explodeRadius: w.explodeRadius || 0, radius: 0.6
    });
  }
}

function performDash() {
  const p = state.player;
  if (p.dashCd > 0) return;
  const st = getStats(), hero = getHero(save.selectedHeroId);
  const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  p.dashVx = fx * (hero.acrobat ? 32 : 26); p.dashVz = fz * (hero.acrobat ? 32 : 26);
  p.dashTimer = hero.acrobat ? 0.26 : 0.21; p.invuln = 0.4; p.dashCd = st.dashCd;
  AudioFX.play('dash');
  spawnBurst3D(p.x, p.y + 1.0, p.z, hero.accent, 10, 8);
  if (hero.id === 'lolita' || hero.id === 'sezen') {
    for (const e of state.enemies) if (dist2(p.x, p.z, e.x, e.z) < 6.0 + e.radius) damageEnemy(e, Math.round(st.atk * 0.85), true, Math.atan2(e.x - p.x, e.z - p.z), 9);
  }
}

function usePotion() {
  if (save.potions <= 0) { showToast('لا تملك جرعات شفاء! اشترها من المتجر'); return; }
  const p = state.player;
  if (p.hp >= p.maxHp) { showToast('صحتك ممتلئة بالفعل!'); return; }
  save.potions -= 1;
  const heal = Math.round(p.maxHp * 0.55);
  p.hp = Math.min(p.maxHp, p.hp + heal);
  AudioFX.play('heal');
  spawnBurst3D(p.x, p.y + 1.2, p.z, 0x34d399, 14, 7);
  spawnFloatNumber(p.x, p.y + 3.0, p.z, `+${heal} ❤️`, '#4ade80', 18);
  persistSave(); updateHud();
}

function damageEnemy(e, dmg, isCrit, ang, knock) {
  e.hp -= dmg; e.hitFlash = 0.14;
  const km = e.isBoss ? 0.15 : 1;
  e.vx += Math.sin(ang) * knock * km; e.vz += Math.cos(ang) * knock * km;
  AudioFX.play(isCrit ? 'crit' : 'hit');
  spawnBurst3D(e.x, e.y + (e.isBoss ? 2.5 : 1.0), e.z, isCrit ? 0xffe6a3 : 0xffffff, isCrit ? 8 : 5, 6);
  spawnFloatNumber(e.x + rand(-0.6, 0.6), e.y + (e.isBoss ? 5.2 : 2.2), e.z, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#ffe6a3' : '#ffffff', isCrit ? 22 : 16);
}

function damagePlayer(amount) {
  const p = state.player;
  if (p.invuln > 0 || state.mode === 'menu' || state.paused) return;
  const st = getStats(), real = Math.max(2, Math.round(amount * (1 - st.dmgReduction)));
  p.hp -= real; p.invuln = 0.68; p.hitFlash = 0.18; state.shake = Math.max(state.shake, 0.6);
  AudioFX.play('hit'); spawnBurst3D(p.x, p.y + 1.2, p.z, 0xef4444, 10, 6);
  spawnFloatNumber(p.x, p.y + 2.8, p.z, `-${real}`, '#fca5a5', 17);
  if (p.hp <= 0) { p.hp = 0; handleDefeat(); }
}

function handleEnemyDeath(e) {
  entityGroup.remove(e.mesh);
  spawnBurst3D(e.x, e.y + 1.5, e.z, e.isBoss ? 0xffe6a3 : e.accent, e.isBoss ? 32 : 12, e.isBoss ? 12 : 7);
  state.shake = Math.max(state.shake, e.isBoss ? 1.1 : 0.3);
  const drops = e.isBoss ? 7 : 1, each = Math.max(1, Math.round(e.coins / drops));
  for (let i = 0; i < drops; i++) spawnPickup3D('coin', e.x + rand(-2, 2), e.z + rand(-2, 2), each);
  if (e.isBoss || Math.random() < 0.28) spawnPickup3D('power', e.x + rand(-1.5, 1.5), e.z + rand(-1.5, 1.5), e.isBoss ? 50 : 14);
  if (e.isBoss || Math.random() < 0.18) spawnPickup3D('heart', e.x + rand(-1.5, 1.5), e.z + rand(-1.5, 1.5), e.isBoss ? 90 : 32);
  gainXp(e.xp);

  if (state.mode === 'stage' && e.isBoss && !state.stageRewardDone) {
    state.stageRewardDone = true; handleStageVictory();
  } else if (state.mode === 'openworld' && e.isBoss) {
    showBanner(`👑 هزمت ${e.name}!`, true, 2.8); save.coins += 120; persistSave(); AudioFX.play('victory');
  }
}

function handleStageVictory() {
  const st = STAGES.find(s => s.id === state.stageId) || STAGES[0];
  save.coins += st.boss.rewardCoins;
  if (state.stageId >= save.unlockedStage && state.stageId < STAGES.length) save.unlockedStage = state.stageId + 1;
  persistSave(); AudioFX.play('victory'); state.paused = true;
  el('resultIcon').textContent = state.stageId === STAGES.length ? '👑' : '🏆';
  el('resultTitle').textContent = state.stageId === STAGES.length ? 'بطل الأساطير! أنهيت كل المراحل!' : `انتصرت في ${st.name}!`;
  el('resultSub').textContent = `هزمت ${st.boss.name} بنجاح`;
  el('resultRewards').innerHTML = `<div class="reward-chip">🪙 +${st.boss.rewardCoins} عملة</div><div class="reward-chip">⚡ مستوى ${save.level}</div>`;
  const btn = el('btnResultPrimary');
  if (state.stageId < STAGES.length) { btn.textContent = `▶️ المرحلة ${state.stageId + 1}`; btn.onclick = () => enterStage(state.stageId + 1); }
  else { btn.textContent = '🔁 إعادة المرحلة الأخيرة'; btn.onclick = () => enterStage(state.stageId); }
  el('resultModal').classList.remove('hidden');
}

function handleDefeat() {
  AudioFX.play('defeat'); state.paused = true; persistSave();
  el('resultIcon').textContent = '💔'; el('resultTitle').textContent = 'انتهت المحاولة!';
  el('resultSub').textContent = state.mode === 'openworld' ? 'تمت إعادتك إلى القرية الآمنة — كل عملاتك وأسلحتك محفوظة!' : 'يمكنك شراء سلاح أقوى أو ترقية درعك والمحاولة مجدداً.';
  el('resultRewards').innerHTML = `<div class="reward-chip">🪙 ${save.coins} عملة</div><div class="reward-chip">⚡ مستوى ${save.level}</div>`;
  const btn = el('btnResultPrimary');
  btn.textContent = state.mode === 'openworld' ? '🏡 العودة للقرية' : '🔁 إعادة المرحلة';
  btn.onclick = () => { if (state.mode === 'openworld') enterOpenWorld(); else enterStage(state.stageId); };
  el('resultModal').classList.remove('hidden');
}

// =========================================================
// 7. UPDATE LOOP
// =========================================================
function clampAndCollide(ent) {
  if (state.mode === 'openworld') {
    ent.x = clamp(ent.x, -OPEN_WORLD_HALF + 4, OPEN_WORLD_HALF - 4);
    ent.z = clamp(ent.z, -OPEN_WORLD_HALF + 4, OPEN_WORLD_HALF - 4);
  } else {
    const r = Math.hypot(ent.x, ent.z), maxR = STAGE_RADIUS - ent.radius - 1;
    if (r > maxR) { ent.x = (ent.x / r) * maxR; ent.z = (ent.z / r) * maxR; }
  }
  for (const o of state.obstacles) {
    const dx = ent.x - o.x, dz = ent.z - o.z, d = Math.hypot(dx, dz), minD = ent.radius + o.r;
    if (d < minD && d > 0.001) { ent.x += (dx / d) * (minD - d); ent.z += (dz / d) * (minD - d); }
  }
  ent.y = getTerrainHeight(state.mode, ent.x, ent.z);
}

function update(dt) {
  state.time += dt;
  const p = state.player;

  // Ambient floating particles follow camera area
  const ap = ambGeo.attributes.position;
  for (let i = 0; i < ambCount; i++) {
    let py = ap.getY(i) + Math.sin(state.time + i) * 0.015;
    if (py > 15) py = 1;
    ap.setY(i, py);
  }
  ap.needsUpdate = true;

  if (state.bannerTimer > 0) { state.bannerTimer -= dt; if (state.bannerTimer <= 0) el('bannerAlert').classList.add('hidden'); }

  if (state.mode === 'menu') {
    state.menuRotY += dt * 0.38;
    if (p.mesh) {
      p.mesh.rotation.y = state.menuRotY;
      const u = p.mesh.userData;
      u.body.position.y = Math.sin(state.time * 2.5) * 0.05;
      u.capePivot.rotation.x = Math.sin(state.time * 3) * 0.08;
    }
    camera.position.set(0, 2.3, 6.2);
    camera.lookAt(0, 1.35, 0);
    return;
  }

  if (state.paused) return;

  for (const fn of state.worldAnims) fn(state.time);

  const st = getStats(), hero = getHero(save.selectedHeroId);
  p.atkCd = Math.max(0, p.atkCd - dt); p.dashCd = Math.max(0, p.dashCd - dt);
  p.invuln = Math.max(0, p.invuln - dt); p.hitFlash = Math.max(0, p.hitFlash - dt);
  if (p.swingTimer > 0) p.swingTimer = Math.max(0, p.swingTimer - dt);
  state.shake = Math.max(0, state.shake - dt * 3.5);

  // Keyboard camera rotate helper (Q/E) optional + joystick camera-relative movement
  let jx = input.joyX, jy = input.joyY;
  if (input.keys['KeyW'] || input.keys['ArrowUp']) jy -= 1;
  if (input.keys['KeyS'] || input.keys['ArrowDown']) jy += 1;
  if (input.keys['KeyA'] || input.keys['ArrowLeft']) jx -= 1;
  if (input.keys['KeyD'] || input.keys['ArrowRight']) jx += 1;
  const mLen = Math.hypot(jx, jy);
  if (mLen > 1) { jx /= mLen; jy /= mLen; }

  // Camera forward/right projected on XZ plane
  const fwdX = -Math.sin(state.camYaw), fwdZ = -Math.cos(state.camYaw);
  const rightX = Math.cos(state.camYaw), rightZ = -Math.sin(state.camYaw);
  const mx = rightX * jx + fwdX * (-jy);
  const mz = rightZ * jx + fwdZ * (-jy);

  if (p.dashTimer > 0) {
    p.dashTimer -= dt;
    p.x += p.dashVx * dt; p.z += p.dashVz * dt;
  } else {
    p.x += mx * st.speed * dt;
    p.z += mz * st.speed * dt;
    p.moving = mLen > 0.08;
    if (p.moving) p.yaw = Math.atan2(mx, mz);
  }
  clampAndCollide(p);
  if (input.attackHeld || input.keys['Space']) performAttack();

  // Animate 3D Hero rig!
  if (p.mesh) {
    p.mesh.position.set(p.x, p.y, p.z);
    p.mesh.rotation.y = p.yaw;
    const u = p.mesh.userData;
    const runT = state.time * 13;
    if (p.dashTimer > 0 && hero.acrobat) {
      u.body.rotation.x = (1 - p.dashTimer / 0.26) * Math.PI * 2;
    } else {
      u.body.rotation.x = p.moving ? 0.14 : 0;
      u.body.position.y = p.moving ? Math.abs(Math.sin(runT)) * 0.18 : Math.sin(state.time * 3) * 0.04;
    }
    const legS = p.moving ? Math.sin(runT) * 0.72 : 0;
    u.leftLegPivot.rotation.x = legS; u.rightLegPivot.rotation.x = -legS;
    if (p.swingTimer > 0) {
      const sp = 1 - p.swingTimer / p.swingDur;
      u.rightArmPivot.rotation.x = -2.2 + sp * 3.1;
      u.rightArmPivot.rotation.z = -0.35 + sp * 0.7;
    } else {
      u.rightArmPivot.rotation.x = -legS * 0.6;
      u.rightArmPivot.rotation.z = 0;
    }
    u.leftArmPivot.rotation.x = legS * 0.6;
    u.capePivot.rotation.x = (p.moving ? 0.45 : 0.08) + Math.sin(state.time * 5) * 0.08;
  }

  // Smooth Third-Person Orbit Camera + Sun Shadow Follow
  const ch = state.camDist * Math.cos(state.camPitch);
  const shX = state.shake > 0 ? rand(-state.shake, state.shake) : 0;
  const shY = state.shake > 0 ? rand(-state.shake, state.shake) : 0;
  const targetCamPos = new THREE.Vector3(
    p.x + Math.sin(state.camYaw) * ch + shX,
    p.y + 2.2 + state.camDist * Math.sin(state.camPitch) + shY,
    p.z + Math.cos(state.camYaw) * ch
  );
  camera.position.lerp(targetCamPos, Math.min(1, dt * 10));
  camera.lookAt(p.x, p.y + 1.85, p.z);

  sunLight.position.set(p.x + 20, p.y + 32, p.z + 16);
  sunLight.target.position.set(p.x, p.y, p.z);
  ambPoints.position.set(p.x, p.y, p.z);

  // Open world dynamic atmosphere shift + village interactions
  state.interactTarget = null;
  if (state.mode === 'openworld') {
    const r = Math.hypot(p.x, p.z);
    if (r < 17 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + 24 * dt);
    if (dist2(p.x, p.z, -11, -7) < 5.5) state.interactTarget = { label: '🛒 فتح متجر الأسلحة', action: openShopModal };
    else if (dist2(p.x, p.z, 11, -7) < 5.5) state.interactTarget = { label: '🏆 دخول بوابة المراحل', action: openStageModal };

    // Smoothly blend atmosphere per biome!
    if (r < 22) setAtmosphere(0x2862a6, 0xf2c98c, 0xc9d7b5, 0.0085, 0xffe9c2, 0xffe6a3);
    else if (p.x >= 0 && p.z < 0) setAtmosphere(0x3b72b5, 0xffd584, 0xe5be7a, 0.009, 0xfff0c4, 0xfde68a);
    else if (p.x < 0 && p.z >= 0) setAtmosphere(0x131e3a, 0x4b79a8, 0x2c466b, 0.011, 0xbad7ff, 0x38bdf8);
    else if (p.x >= 0 && p.z >= 0) setAtmosphere(0x220c14, 0xc24921, 0x5c2218, 0.012, 0xffa066, 0xfb923c);
    else setAtmosphere(0x2a699e, 0xe7cb92, 0xbcd4a2, 0.009, 0xffecc9, 0xa3e635);

    state.respawnTimer += dt;
    if (state.respawnTimer > 3.2) {
      state.respawnTimer = 0;
      if (state.enemies.filter(e => !e.isBoss).length < 22) spawnOpenWorldMonster();
      if (state.pickups.length < 40) { const pos = findSpawnPos(true), rv = Math.random(); spawnPickup3D(rv < 0.48 ? 'coin' : (rv < 0.84 ? 'power' : 'heart'), pos.x, pos.z, rv < 0.48 ? 18 : 22); }
    }
  }
  const pr = el('interactPrompt');
  if (state.interactTarget) { pr.textContent = state.interactTarget.label; pr.classList.remove('hidden'); } else pr.classList.add('hidden');

  // Chests
  for (const c of state.chests) {
    if (!c.opened && dist2(p.x, p.z, c.x, c.z) < 2.8) {
      c.opened = true; save.coins += c.coins; gainXp(c.xp);
      AudioFX.play('chest'); spawnBurst3D(c.x, 1.5, c.z, 0xffe6a3, 18, 9);
      spawnFloatNumber(c.x, 2.5, c.z, `🎁 +${c.coins} عملة`, '#ffe6a3', 19);
      showToast(`فتحت صندوق كنز! +${c.coins} عملة و +${c.xp} قوة`); persistSave();
    }
    if (c.opened && c.lidPivot.rotation.x > -1.7) c.lidPivot.rotation.x = Math.max(-1.7, c.lidPivot.rotation.x - dt * 5);
  }

  // Pickups
  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const pk = state.pickups[i], d = dist2(p.x, p.z, pk.x, pk.z);
    pk.mesh.rotation.y += dt * 2.4;
    pk.mesh.position.y = getTerrainHeight(state.mode, pk.x, pk.z) + 0.9 + Math.sin(state.time * 4 + pk.bob) * 0.22;
    if (d < 6.5) { const pull = 16 * dt; pk.x += ((p.x - pk.x) / Math.max(0.1, d)) * pull; pk.z += ((p.z - pk.z) / Math.max(0.1, d)) * pull; pk.mesh.position.x = pk.x; pk.mesh.position.z = pk.z; }
    if (d < 1.7) {
      if (pk.kind === 'coin') { save.coins += pk.val; AudioFX.play('coin'); spawnFloatNumber(p.x - 0.8, p.y + 2.6, p.z, `+${pk.val}🪙`, '#fde047', 15); }
      else if (pk.kind === 'power') { AudioFX.play('power'); spawnFloatNumber(p.x + 0.8, p.y + 3.2, p.z, `+${pk.val}⚡`, '#56ccf2', 16); gainXp(pk.val); }
      else { p.hp = Math.min(p.maxHp, p.hp + pk.val); AudioFX.play('heal'); spawnFloatNumber(p.x, p.y + 3.6, p.z, `+${pk.val}❤️`, '#4ade80', 15); }
      entityGroup.remove(pk.mesh); state.pickups.splice(i, 1);
    }
  }

  // Enemies AI
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    if (e.hp <= 0) { state.enemies.splice(i, 1); handleEnemyDeath(e); continue; }
    e.hitFlash = Math.max(0, e.hitFlash - dt); e.atkCd = Math.max(0, e.atkCd - dt);
    e.vx *= Math.pow(0.05, dt); e.vz *= Math.pow(0.05, dt);
    const dP = dist2(e.x, e.z, p.x, p.z), ang = Math.atan2(p.x - e.x, p.z - e.z);
    if (state.mode === 'openworld' && Math.hypot(e.x, e.z) < 17.5 && !e.isBoss) {
      const away = Math.atan2(e.x, e.z); e.x += Math.sin(away) * 9 * dt; e.z += Math.cos(away) * 9 * dt;
    }

    if (e.isBoss) {
      const bu = e.mesh.userData;
      bu.wingL.rotation.y = Math.sin(state.time * 4.5) * 0.42;
      bu.wingR.rotation.y = -Math.sin(state.time * 4.5) * 0.42;
      bu.swordPivot.rotation.x = Math.sin(state.time * 2.8) * 0.25;
      bu.aura.rotation.z = state.time * 0.8;
      bu.slamRing.visible = e.telegraph === 'slam';
      bu.chargeLane.visible = e.telegraph === 'charge';

      if (e.telegraph) {
        e.telegraphTimer -= dt;
        if (e.telegraph === 'slam') {
          const s = 0.2 + 0.85 * (1 - Math.max(0, e.telegraphTimer) / 0.9);
          bu.slamRing.scale.setScalar(s);
        }
        if (e.telegraphTimer <= 0) {
          if (e.telegraph === 'charge') { e.chargeTimer = 0.48; AudioFX.play('heavy'); }
          else if (e.telegraph === 'slam') {
            AudioFX.play('cannon'); spawnBurst3D(e.x, e.y + 0.8, e.z, e.accent, 22, 11); state.shake = Math.max(state.shake, 0.9);
            if (dP < 7.8 + p.radius) damagePlayer(e.dmg * 1.25);
          }
          e.telegraph = null;
        }
      } else if (e.chargeTimer > 0) {
        e.chargeTimer -= dt; e.x += Math.sin(e.chargeAngle) * 20 * dt; e.z += Math.cos(e.chargeAngle) * 20 * dt;
      } else {
        const chase = dP < 36 || state.mode === 'stage';
        if (chase && dP > 3.2) { e.x += Math.sin(ang) * e.speed * dt; e.z += Math.cos(ang) * e.speed * dt; }
        e.aiTimer -= dt;
        if (e.aiTimer <= 0 && chase) {
          const rv = Math.random();
          if (rv < 0.36) { e.telegraph = 'charge'; e.telegraphTimer = 0.78; e.chargeAngle = ang; e.aiTimer = 3.2; }
          else if (rv < 0.7) {
            AudioFX.play('magic');
            for (let k = 0; k < 8; k++) {
              const a = ang + (k * Math.PI * 2) / 8;
              const pm = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), new THREE.MeshBasicMaterial({ color: e.accent }));
              pm.position.set(e.x, e.y + 2.0, e.z); vfxGroup.add(pm);
              state.projectiles.push({ fromPlayer: false, mesh: pm, x: e.x, y: e.y + 2.0, z: e.z, vx: Math.sin(a) * 12.5, vz: Math.cos(a) * 12.5, dmg: Math.round(e.dmg * 0.72), life: 2.3, radius: 0.6 });
            }
            e.aiTimer = 3.0;
          } else { e.telegraph = 'slam'; e.telegraphTimer = 0.9; e.aiTimer = 3.4; }
        }
        if (!e.summonedHalf && e.hp < e.maxHp * 0.5 && state.mode === 'stage') {
          e.summonedHalf = true;
          const mt = STAGES[state.stageId - 1].waves[0].type;
          spawnEnemy3D(mt, e.x - 3, e.z); spawnEnemy3D(mt, e.x + 3, e.z);
          showBanner('⚠️ الزعيم استدعى أعوانه!', false, 1.5);
        }
      }
      e.mesh.rotation.y = e.telegraph === 'charge' ? e.chargeAngle : ang;
    } else {
      const aggro = state.mode === 'stage' ? 999 : 22;
      if (dP < aggro) {
        if (e.ranged && dP < 15 && dP > 7) {
          if (e.atkCd <= 0) {
            e.atkCd = 2.0;
            const pm = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ color: e.accent }));
            pm.position.set(e.x, e.y + 1.2, e.z); vfxGroup.add(pm);
            state.projectiles.push({ fromPlayer: false, mesh: pm, x: e.x, y: e.y + 1.2, z: e.z, vx: Math.sin(ang) * 12, vz: Math.cos(ang) * 12, dmg: e.dmg, life: 2.0, radius: 0.45 });
          }
        } else { e.x += Math.sin(ang) * e.speed * dt; e.z += Math.cos(ang) * e.speed * dt; }
      }
      e.mesh.rotation.y = ang;
      if (e.mesh.userData.wingL) { e.mesh.userData.wingL.rotation.z = Math.sin(state.time * 14 + e.seed) * 0.55; e.mesh.userData.wingR.rotation.z = -Math.sin(state.time * 14 + e.seed) * 0.55; }
      e.mesh.userData.body.position.y = Math.abs(Math.sin(state.time * 6 + e.seed)) * 0.22;
    }

    e.x += e.vx * dt; e.z += e.vz * dt;
    clampAndCollide(e);
    e.mesh.position.set(e.x, e.y, e.z);
    if (dP < e.radius + p.radius && e.atkCd <= 0) { e.atkCd = e.isBoss ? 1.0 : 0.95; damagePlayer(e.dmg); }
  }

  // Stage progression
  if (state.mode === 'stage' && state.enemies.length === 0) {
    if (state.waveIndex + 1 < state.totalWaves) { state.waveIndex += 1; spawnStageWave(); }
    else if (!state.bossSpawned) {
      state.bossSpawned = true;
      const stDef = STAGES.find(s => s.id === state.stageId) || STAGES[0];
      const pos = findSpawnPos(); spawnEnemy3D('boss', pos.x, pos.z, true, stDef.boss);
      AudioFX.play('boss'); state.shake = 1.0;
      showBanner(`⚠️ ظهر الزعيم: ${stDef.boss.name}!`, false, 2.8);
    }
  }

  // Projectiles
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i]; pr.life -= dt;
    if (pr.life <= 0) { vfxGroup.remove(pr.mesh); state.projectiles.splice(i, 1); continue; }
    if (pr.homing && pr.fromPlayer) {
      const t = findNearestEnemy(20);
      if (t) {
        const cur = Math.atan2(pr.vx, pr.vz), des = Math.atan2(t.x - pr.x, t.z - pr.z);
        const diff = Math.atan2(Math.sin(des - cur), Math.cos(des - cur)), sp = Math.hypot(pr.vx, pr.vz);
        const na = cur + clamp(diff, -5.5 * dt, 5.5 * dt);
        pr.vx = Math.sin(na) * sp; pr.vz = Math.cos(na) * sp;
      }
    }
    pr.x += pr.vx * dt; pr.z += pr.vz * dt;
    pr.mesh.position.set(pr.x, pr.y, pr.z);
    if (pr.fromPlayer) {
      let hit = false;
      for (const e of state.enemies) {
        if (dist2(pr.x, pr.z, e.x, e.z) < e.radius + pr.radius) {
          if (pr.explodeRadius) {
            AudioFX.play('cannon'); spawnBurst3D(pr.x, pr.y, pr.z, 0xffe6a3, 20, 11); state.shake = Math.max(state.shake, 0.8);
            for (const o of state.enemies) if (dist2(pr.x, pr.z, o.x, o.z) < pr.explodeRadius + o.radius) damageEnemy(o, pr.dmg, pr.isCrit, Math.atan2(o.x - pr.x, o.z - pr.z), pr.knock);
          } else damageEnemy(e, pr.dmg, pr.isCrit, Math.atan2(pr.vx, pr.vz), pr.knock);
          hit = true; break;
        }
      }
      if (hit) { vfxGroup.remove(pr.mesh); state.projectiles.splice(i, 1); }
    } else if (dist2(pr.x, pr.z, p.x, p.z) < p.radius + pr.radius) {
      damagePlayer(pr.dmg); vfxGroup.remove(pr.mesh); state.projectiles.splice(i, 1);
    }
  }

  // Slashes & Particles
  for (let i = state.slashes.length - 1; i >= 0; i--) {
    const s = state.slashes[i]; s.life -= dt;
    if (s.life <= 0) { vfxGroup.remove(s.mesh); state.slashes.splice(i, 1); }
    else { s.mesh.material.opacity = s.life / s.maxLife; s.mesh.scale.setScalar(1 + (1 - s.life / s.maxLife) * 0.16); }
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i]; pt.life -= dt;
    if (pt.life <= 0) { vfxGroup.remove(pt.mesh); state.particles.splice(i, 1); }
    else { pt.vy -= 14 * dt; pt.mesh.position.x += pt.vx * dt; pt.mesh.position.y += pt.vy * dt; pt.mesh.position.z += pt.vz * dt; pt.mesh.scale.setScalar(pt.life / pt.maxLife); }
  }

  // Projected 3D floating damage numbers
  const tmpV = new THREE.Vector3();
  for (let i = state.floatNums.length - 1; i >= 0; i--) {
    const fn = state.floatNums[i]; fn.life -= dt;
    if (fn.life <= 0) { fn.el.remove(); state.floatNums.splice(i, 1); continue; }
    fn.pos.y += 1.9 * dt;
    tmpV.copy(fn.pos).project(camera);
    const sx = (tmpV.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tmpV.y * 0.5 + 0.5) * window.innerHeight;
    fn.el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -50%)`;
    fn.el.style.opacity = Math.min(1, fn.life / (fn.maxLife * 0.6));
  }

  updateHud();
}

// =========================================================
// 8. HUD, MINIMAP, MENU, SHOP & MODALS
// =========================================================
function renderMinimap() {
  const mw = minimapCanvas.width, mh = minimapCanvas.height;
  mctx.clearRect(0, 0, mw, mh);
  if (state.mode === 'openworld') {
    mctx.fillStyle = '#2f6a37'; mctx.fillRect(0, 0, mw / 2, mh / 2);
    mctx.fillStyle = '#c4964c'; mctx.fillRect(mw / 2, 0, mw / 2, mh / 2);
    mctx.fillStyle = '#334a62'; mctx.fillRect(0, mh / 2, mw / 2, mh / 2);
    mctx.fillStyle = '#5c2019'; mctx.fillRect(mw / 2, mh / 2, mw / 2, mh / 2);
    mctx.fillStyle = '#f0ca75'; mctx.beginPath(); mctx.arc(mw / 2, mh / 2, 7, 0, Math.PI * 2); mctx.fill();
  } else {
    mctx.fillStyle = '#182230'; mctx.beginPath(); mctx.arc(mw / 2, mh / 2, mw * 0.45, 0, Math.PI * 2); mctx.fill();
  }
  const mapX = x => state.mode === 'openworld' ? ((x + OPEN_WORLD_HALF) / (OPEN_WORLD_HALF * 2)) * mw : (mw / 2 + (x / STAGE_RADIUS) * (mw * 0.42));
  const mapZ = z => state.mode === 'openworld' ? ((z + OPEN_WORLD_HALF) / (OPEN_WORLD_HALF * 2)) * mh : (mh / 2 + (z / STAGE_RADIUS) * (mh * 0.42));
  mctx.fillStyle = '#fde047'; for (const c of state.chests) if (!c.opened) mctx.fillRect(mapX(c.x) - 1.5, mapZ(c.z) - 1.5, 3, 3);
  mctx.fillStyle = '#56ccf2'; for (const pk of state.pickups) if (pk.kind === 'power') mctx.fillRect(mapX(pk.x) - 1, mapZ(pk.z) - 1, 2, 2);
  for (const e of state.enemies) { mctx.fillStyle = e.isBoss ? '#ef4444' : 'rgba(248,113,113,0.85)'; mctx.beginPath(); mctx.arc(mapX(e.x), mapZ(e.z), e.isBoss ? 4.2 : 2, 0, Math.PI * 2); mctx.fill(); }
  mctx.fillStyle = '#fff'; mctx.beginPath(); mctx.arc(mapX(state.player.x), mapZ(state.player.z), 3.6, 0, Math.PI * 2); mctx.fill();
}

function updateHud() {
  const p = state.player;
  el('hudHpFill').style.width = clamp((p.hp / Math.max(1, p.maxHp)) * 100, 0, 100) + '%';
  el('hudHpText').textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
  el('hudXpFill').style.width = clamp((save.xp / xpNeeded(save.level)) * 100, 0, 100) + '%';
  el('hudLevel').textContent = save.level; el('hudCoins').textContent = save.coins; el('hudPower').textContent = save.powerCollected;
  el('hudWeaponIcon').textContent = getWeapon(save.equippedWeapon).icon; el('healQty').textContent = save.potions;
  const dOv = el('dashCdOverlay');
  if (p.dashCd > 0.05) { dOv.textContent = p.dashCd.toFixed(1); dOv.classList.remove('hidden'); } else dOv.classList.add('hidden');
  if (state.mode === 'openworld') {
    const r = Math.hypot(p.x, p.z);
    const biome = r < 20 ? '🏡 القرية الآمنة' : p.x < 0 && p.z < 0 ? '🌿 الغابة الخضراء' : p.x >= 0 && p.z < 0 ? '🏜️ الصحراء الذهبية' : p.x < 0 && p.z >= 0 ? '🏛️ الأطلال القديمة' : '🌋 أرض البركان';
    el('hudStagePill').textContent = biome;
  } else {
    const st = STAGES.find(s => s.id === state.stageId) || STAGES[0];
    el('hudStagePill').textContent = state.bossSpawned ? `${st.icon} ${st.name} • الزعيم!` : `${st.icon} المرحلة ${st.id} • موجة ${state.waveIndex + 1}/${state.totalWaves}`;
  }
  const boss = state.enemies.find(e => e.isBoss && (state.mode === 'stage' || dist2(e.x, e.z, p.x, p.z) < 32));
  const bWrap = el('bossBarWrap');
  if (boss) {
    bWrap.classList.remove('hidden');
    el('bossNameLabel').textContent = `👑 ${boss.name}`;
    el('bossHpText').textContent = `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`;
    el('bossHpFill').style.width = clamp((boss.hp / boss.maxHp) * 100, 0, 100) + '%';
  } else bWrap.classList.add('hidden');
  renderMinimap();
}

let activeFilter = 'all', activeShopTab = 'weapons';
function updateMenuStats() {
  el('menuCoins').textContent = save.coins; el('menuLevel').textContent = save.level;
  el('menuMuteBtn').textContent = AudioFX.enabled ? '🔊' : '🔇';
  const hero = getHero(save.selectedHeroId), style = STYLES[save.selectedStyleId] || STYLES.rural, st = getStats(hero.id);
  el('previewHeroName').textContent = hero.name; el('previewHeroRole').textContent = hero.role;
  el('previewStyleBadge').textContent = style.badge; el('previewWeaponTag').textContent = `${getWeapon(save.equippedWeapon).icon} ${getWeapon(save.equippedWeapon).name}`;
  el('statAtk').style.width = clamp((st.atk / 145) * 100, 10, 100) + '%'; el('statAtkNum').textContent = st.atk;
  el('statHp').style.width = clamp((st.maxHp / 320) * 100, 12, 100) + '%'; el('statHpNum').textContent = st.maxHp;
  el('statSpd').style.width = clamp(((st.speed - 6) / 10) * 100, 14, 100) + '%'; el('statSpdNum').textContent = Math.round(st.speed * 20);
  document.querySelectorAll('.style-btn').forEach(b => b.classList.toggle('active', b.dataset.style === save.selectedStyleId));
  if (state.mode === 'menu') rebuildPlayerMesh();
}

function renderHeroGrid() {
  const grid = el('heroGrid'); grid.innerHTML = '';
  for (const h of HEROES.filter(x => activeFilter === 'all' || x.gender === activeFilter)) {
    const card = document.createElement('button');
    card.className = 'hero-card' + (h.id === save.selectedHeroId ? ' active' : '');
    card.innerHTML = `<img src="${h.img}" alt="${h.name}" /><span>${h.name}</span>`;
    card.addEventListener('click', () => { AudioFX.unlock(); AudioFX.play('click'); save.selectedHeroId = h.id; persistSave(); updateMenuStats(); renderHeroGrid(); });
    grid.appendChild(card);
  }
}

function openShopModal() { AudioFX.unlock(); AudioFX.play('click'); if (state.mode !== 'menu') state.paused = true; renderShop(); el('shopModal').classList.remove('hidden'); }
function closeShopModal() {
  el('shopModal').classList.add('hidden');
  if (state.mode !== 'menu' && el('pauseModal').classList.contains('hidden') && el('stageModal').classList.contains('hidden') && el('resultModal').classList.contains('hidden')) state.paused = false;
  updateMenuStats(); if (state.mode !== 'menu') rebuildPlayerMesh();
}
function renderShop() {
  el('shopCoins').textContent = save.coins;
  const grid = el('shopGrid'); grid.innerHTML = '';
  if (activeShopTab === 'weapons') {
    for (const w of WEAPONS) {
      const owned = save.ownedWeapons.includes(w.id), eq = save.equippedWeapon === w.id;
      const card = document.createElement('div'); card.className = 'shop-card' + (eq ? ' equipped' : '');
      card.innerHTML = `<div class="shop-card-top"><div class="shop-icon">${w.icon}</div><div><div class="shop-card-title">${w.name}</div><div class="shop-card-sub">${w.desc}</div></div></div><div class="shop-stats"><span class="shop-tag">⚔️ +${w.dmg}</span><span class="shop-tag">${w.type === 'ranged' ? '🎯 بعيد' : '🗡️ قريب'}</span></div>`;
      const btn = document.createElement('button');
      if (eq) { btn.className = 'shop-btn done'; btn.textContent = '✓ مُجهّز حالياً'; btn.disabled = true; }
      else if (owned) { btn.className = 'shop-btn equip'; btn.textContent = 'تجهيز السلاح'; btn.onclick = () => { save.equippedWeapon = w.id; persistSave(); AudioFX.play('click'); renderShop(); updateMenuStats(); }; }
      else { btn.className = 'shop-btn'; btn.textContent = `شراء — ${w.price} 🪙`; btn.disabled = save.coins < w.price; btn.onclick = () => { if (save.coins < w.price) return; save.coins -= w.price; save.ownedWeapons.push(w.id); save.equippedWeapon = w.id; persistSave(); AudioFX.play('buy'); showToast(`اشتريت ${w.name}!`); renderShop(); updateMenuStats(); }; }
      card.appendChild(btn); grid.appendChild(card);
    }
  } else {
    for (const u of UPGRADES) {
      const lv = u.consumable ? save.potions : (save[u.id] || 0), maxed = !u.consumable && lv >= u.max;
      const price = u.consumable ? u.basePrice : u.basePrice + lv * u.step;
      const card = document.createElement('div'); card.className = 'shop-card';
      card.innerHTML = `<div class="shop-card-top"><div class="shop-icon">${u.icon}</div><div><div class="shop-card-title">${u.name}</div><div class="shop-card-sub">${u.desc}</div></div></div><div class="shop-stats"><span class="shop-tag">${u.consumable ? `تملك: ${lv}` : `المستوى: ${lv}/${u.max}`}</span></div>`;
      const btn = document.createElement('button');
      if (maxed) { btn.className = 'shop-btn done'; btn.textContent = '✓ الحد الأقصى'; btn.disabled = true; }
      else { btn.className = 'shop-btn'; btn.textContent = `شراء — ${price} 🪙`; btn.disabled = save.coins < price; btn.onclick = () => { if (save.coins < price) return; save.coins -= price; if (u.consumable) save.potions += 1; else save[u.id] = lv + 1; persistSave(); AudioFX.play('buy'); showToast(`تم شراء ${u.name}!`); renderShop(); updateMenuStats(); }; }
      card.appendChild(btn); grid.appendChild(card);
    }
  }
}

function openStageModal() {
  AudioFX.unlock(); AudioFX.play('click'); if (state.mode !== 'menu') state.paused = true;
  const list = el('stageList'); list.innerHTML = '';
  for (const s of STAGES) {
    const ok = s.id <= save.unlockedStage;
    const card = document.createElement('div'); card.className = 'stage-card' + (ok ? '' : ' locked');
    card.style.backgroundImage = `url('${s.bgImg}')`;
    card.innerHTML = `<div class="stage-info"><h4>${s.icon} المرحلة ${s.id}: ${s.name}</h4><p>الزعيم: <b>${s.boss.name}</b> • مكافأة: ${s.boss.rewardCoins} 🪙</p></div>`;
    const btn = document.createElement('button'); btn.className = ok ? 'btn-primary' : 'btn-secondary'; btn.style.padding = '8px 14px'; btn.style.fontSize = '13px';
    btn.textContent = ok ? 'العب' : '🔒 مقفلة'; btn.disabled = !ok; btn.onclick = () => enterStage(s.id);
    card.appendChild(btn); list.appendChild(card);
  }
  el('stageModal').classList.remove('hidden');
}

// =========================================================
// 9. EVENTS, 3D CAMERA DRAG & TOUCH CONTROLS
// =========================================================
document.querySelectorAll('.style-btn').forEach(b => b.addEventListener('click', () => { AudioFX.unlock(); AudioFX.play('click'); save.selectedStyleId = b.dataset.style; persistSave(); updateMenuStats(); }));
document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => { AudioFX.play('click'); activeFilter = b.dataset.filter; document.querySelectorAll('[data-filter]').forEach(x => x.classList.toggle('active', x === b)); renderHeroGrid(); }));
document.querySelectorAll('[data-shoptab]').forEach(b => b.addEventListener('click', () => { AudioFX.play('click'); activeShopTab = b.dataset.shoptab; document.querySelectorAll('[data-shoptab]').forEach(x => x.classList.toggle('active', x === b)); renderShop(); }));

el('btnStartStages').addEventListener('click', openStageModal);
el('btnStartOpenWorld').addEventListener('click', enterOpenWorld);
el('btnMenuShop').addEventListener('click', openShopModal);
el('closeShopBtn').addEventListener('click', closeShopModal);
el('closeStageBtn').addEventListener('click', () => { el('stageModal').classList.add('hidden'); if (state.mode !== 'menu') state.paused = false; });
el('hudShopBtn').addEventListener('click', openShopModal);
el('hudMenuBtn').addEventListener('click', () => {
  AudioFX.play('click'); state.paused = true;
  el('btnSwitchMode').textContent = state.mode === 'openworld' ? '🏆 اختيار مرحلة' : '🗺️ الانتقال للعالم المفتوح';
  el('btnPauseStages').classList.toggle('hidden', state.mode === 'openworld');
  el('pauseModal').classList.remove('hidden');
});
el('closePauseBtn').addEventListener('click', () => { el('pauseModal').classList.add('hidden'); state.paused = false; });
el('btnResume').addEventListener('click', () => { el('pauseModal').classList.add('hidden'); state.paused = false; });
el('btnPauseShop').addEventListener('click', () => { el('pauseModal').classList.add('hidden'); openShopModal(); });
el('btnPauseStages').addEventListener('click', () => { el('pauseModal').classList.add('hidden'); openStageModal(); });
el('btnSwitchMode').addEventListener('click', () => { el('pauseModal').classList.add('hidden'); if (state.mode === 'openworld') openStageModal(); else enterOpenWorld(); });
el('btnBackHome').addEventListener('click', goToMenu);
el('btnResultOpenWorld').addEventListener('click', enterOpenWorld);
el('btnResultHome').addEventListener('click', goToMenu);
el('interactPrompt').addEventListener('click', () => { if (state.interactTarget) state.interactTarget.action(); });
function toggleMute() { AudioFX.unlock(); AudioFX.enabled = !AudioFX.enabled; save.muted = !AudioFX.enabled; persistSave(); updateMenuStats(); showToast(AudioFX.enabled ? '🔊 تم تشغيل الصوت' : '🔇 تم كتم الصوت'); }
el('menuMuteBtn').addEventListener('click', toggleMute); el('btnPauseMute').addEventListener('click', toggleMute);

// Joystick
const joyZone = el('joystickZone'), joyKnob = el('joyKnob'), JOY_MAX = 42;
function setJoy(cx, cy) {
  const r = joyZone.getBoundingClientRect();
  let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
  const d = Math.hypot(dx, dy); if (d > JOY_MAX) { dx = (dx / d) * JOY_MAX; dy = (dy / d) * JOY_MAX; }
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`; input.joyX = dx / JOY_MAX; input.joyY = dy / JOY_MAX;
}
joyZone.addEventListener('pointerdown', e => { AudioFX.unlock(); e.preventDefault(); joyZone.setPointerCapture(e.pointerId); input.joyActive = true; input.joyId = e.pointerId; setJoy(e.clientX, e.clientY); });
joyZone.addEventListener('pointermove', e => { if (input.joyActive && e.pointerId === input.joyId) { e.preventDefault(); setJoy(e.clientX, e.clientY); } });
const endJoy = e => { if (e.pointerId === input.joyId) { input.joyActive = false; input.joyId = null; input.joyX = 0; input.joyY = 0; joyKnob.style.transform = 'translate(0,0)'; } };
joyZone.addEventListener('pointerup', endJoy); joyZone.addEventListener('pointercancel', endJoy);

// Action buttons
const btnAtk = el('btnAttack');
btnAtk.addEventListener('pointerdown', e => { AudioFX.unlock(); e.preventDefault(); input.attackHeld = true; btnAtk.classList.add('pressed'); performAttack(); });
const stopAtk = () => { input.attackHeld = false; btnAtk.classList.remove('pressed'); };
btnAtk.addEventListener('pointerup', stopAtk); btnAtk.addEventListener('pointercancel', stopAtk); btnAtk.addEventListener('pointerleave', stopAtk);
el('btnDash').addEventListener('pointerdown', e => { AudioFX.unlock(); e.preventDefault(); performDash(); });
el('btnHeal').addEventListener('pointerdown', e => { AudioFX.unlock(); e.preventDefault(); usePotion(); });

// Touch / Mouse 3D Camera Orbit on canvas
canvas.addEventListener('pointerdown', e => {
  AudioFX.unlock();
  input.orbitActive = true; input.orbitId = e.pointerId; input.orbitLastX = e.clientX; input.orbitLastY = e.clientY;
});
canvas.addEventListener('pointermove', e => {
  if (!input.orbitActive || e.pointerId !== input.orbitId) return;
  const dx = e.clientX - input.orbitLastX, dy = e.clientY - input.orbitLastY;
  input.orbitLastX = e.clientX; input.orbitLastY = e.clientY;
  if (state.mode === 'menu') state.menuRotY += dx * 0.012;
  else {
    state.camYaw -= dx * 0.0065;
    state.camPitch = clamp(state.camPitch + dy * 0.005, 0.22, 0.92);
  }
});
const endOrbit = e => { if (e.pointerId === input.orbitId) { input.orbitActive = false; input.orbitId = null; } };
canvas.addEventListener('pointerup', endOrbit); canvas.addEventListener('pointercancel', endOrbit);

// Keyboard
window.addEventListener('keydown', e => {
  input.keys[e.code] = true;
  if (state.mode === 'menu' || state.paused) return;
  if (e.code === 'Space') { e.preventDefault(); AudioFX.unlock(); performAttack(); }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') performDash();
  if (e.code === 'KeyQ') usePotion();
  if (e.code === 'KeyB' || e.code === 'KeyE') { if (state.interactTarget) state.interactTarget.action(); else openShopModal(); }
});
window.addEventListener('keyup', e => { input.keys[e.code] = false; });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Boot
rebuildPlayerMesh();
updateMenuStats();
renderHeroGrid();

let lastTs = performance.now();
function animate(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000); lastTs = ts;
  update(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
