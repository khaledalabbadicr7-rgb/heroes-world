/* =========================================================
   Shared 3D Hero Looks Module — v12.20.0
   Gives ALL 8 heroes their OWN unique, faithful, gorgeous
   3D hair, accessories, cape/armor colors & signature weapons
   in BOTH the main game (hero_3d_bridge.js) and full 3D (3d.html)!
   ========================================================= */
import * as THREE from './vendor/three.module.min.js';

export const HERO_MODEL_MAP = {
  lucy:     './assets/models/Knight.glb',
  misa:     './assets/models/Knight.glb',
  teoman:   './assets/models/Knight.glb',
  noyan:    './assets/models/Knight.glb',
  sezen:    './assets/models/Knight.glb',
  bousy:    './assets/models/Knight.glb',
  bedromen: './assets/models/Barbarian.glb',
  lolita:   './assets/models/Mage.glb'
};

export const HERO_KEEP_GEAR = {
  lucy:     new Set(['1H_Sword', 'Round_Shield']),
  misa:     new Set(['1H_Sword', 'Badge_Shield']),
  teoman:   new Set(['2H_Sword']),
  noyan:    new Set([]),
  sezen:    new Set(['1H_Sword', '1H_Sword_Offhand']),
  bousy:    new Set([]),
  bedromen: new Set(['2H_Axe']),
  lolita:   new Set(['2H_Staff'])
};

export const ALL_HERO_GEAR = new Set([
  '1H_Sword','1H_Sword_Offhand','2H_Sword','Badge_Shield','Knight_Helmet','Rectangle_Shield','Round_Shield','Spike_Shield',
  '1H_Axe','1H_Axe_Offhand','2H_Axe','Barbarian_Round_Shield','Barbarian_Hat','Mug',
  '1H_Wand','2H_Staff','Spellbook','Spellbook_open','Mage_Hat',
  '1H_Crossbow','2H_Crossbow','Knife','Knife_Offhand'
]);

export function applyUniqueHeroLook3D(model, heroId, bones = {}) {
  let { headBone, handSlotR, handSlotL } = bones;
  // Three.js GLTFLoader strips dots via PropertyBinding.sanitizeNodeName ('handslot.r' -> 'handslotr')!
  // Match normalized names AND fallback directly to 1H_Sword.parent / Round_Shield.parent!
  let swordParent = null, shieldParent = null, handR = null, handL = null;
  model.traverse(o => {
    const raw = (o.name || '').toLowerCase();
    const nm = raw.replace(/[._\-\s]/g, '');
    if (!headBone && nm === 'head') headBone = o;
    if (!handSlotR && nm === 'handslotr') handSlotR = o;
    if (!handSlotL && nm === 'handslotl') handSlotL = o;
    if (!handR && nm === 'handr') handR = o;
    if (!handL && nm === 'handl') handL = o;
    if (!swordParent && (raw === '1h_sword' || raw === '2h_sword') && o.parent) swordParent = o.parent;
    if (!shieldParent && (raw === 'round_shield' || raw === '1h_sword_offhand') && o.parent) shieldParent = o.parent;
  });
  if (!handSlotR) handSlotR = swordParent || handR;
  if (!handSlotL) handSlotL = shieldParent || handL;
  const keepSet = HERO_KEEP_GEAR[heroId] || HERO_KEEP_GEAR.lucy;
  const isKnightBody = nm => nm === 'Knight_Body' || nm === 'Knight_ArmLeft' || nm === 'Knight_ArmRight' || nm === 'Knight_LegLeft' || nm === 'Knight_LegRight';

  model.traverse(o => {
    if (ALL_HERO_GEAR.has(o.name)) {
      o.visible = keepSet.has(o.name);
    }
    if (!o.isMesh || !o.material || !o.material.color) return;

    if (heroId === 'lucy') {
      if (o.name === 'Knight_Cape') {
        o.material = o.material.clone(); o.material.color.setHex(0x15803d); o.material.roughness = 0.72;
      }
    } else if (heroId === 'misa') {
      if (o.name === 'Knight_Cape') {
        o.material = o.material.clone(); o.material.color.setHex(0xca8a04); o.material.roughness = 0.65;
      }
    } else if (heroId === 'teoman') {
      if (o.name === 'Knight_Cape') {
        o.material = o.material.clone(); o.material.color.setHex(0xb91c1c); o.material.roughness = 0.65;
      }
    } else if (heroId === 'noyan') {
      if (o.name === 'Knight_Cape') {
        o.material = o.material.clone(); o.material.color.setHex(0x1d4ed8); o.material.roughness = 0.62;
      } else if (isKnightBody(o.name)) {
        o.material = o.material.clone(); o.material.color.setHex(0x475569); o.material.metalness = 0.35; o.material.roughness = 0.52;
      }
    } else if (heroId === 'sezen') {
      if (o.name === 'Knight_Cape') {
        o.material = o.material.clone(); o.material.color.setHex(0x0d9488); o.material.roughness = 0.56;
      } else if (isKnightBody(o.name)) {
        o.material = o.material.clone(); o.material.color.setHex(0x3f4f4c); o.material.roughness = 0.60;
      } else if (o.name === '1H_Sword' || o.name === '1H_Sword_Offhand') {
        o.material = o.material.clone(); o.material.color.setHex(0xfacc15); o.material.metalness = 0.85; o.material.roughness = 0.20;
        o.material.emissive = new THREE.Color(0x854d0e); o.material.emissiveIntensity = 0.38;
        o.scale.set(0.74, 0.74, 0.74);
      }
    } else if (heroId === 'bousy') {
      if (o.name === 'Knight_Cape') {
        o.material = o.material.clone(); o.material.color.setHex(0x16a34a); o.material.roughness = 0.68;
      } else if (isKnightBody(o.name)) {
        o.material = o.material.clone(); o.material.color.setHex(0x9a6434); o.material.roughness = 0.72;
      }
    } else if (heroId === 'bedromen') {
      if (o.name === 'Barbarian_Cape') {
        o.material = o.material.clone(); o.material.color.setHex(0xc2410c); o.material.roughness = 0.68;
      } else if (o.name === '2H_Axe') {
        o.material = o.material.clone(); o.material.emissive = new THREE.Color(0x9a3412); o.material.emissiveIntensity = 0.32;
      }
    } else if (heroId === 'lolita') {
      if (o.name === 'Mage_Cape') {
        o.material = o.material.clone(); o.material.color.setHex(0x7e22ce); o.material.roughness = 0.58;
      } else if (o.name === 'Mage_Body') {
        o.material = o.material.clone(); o.material.color.setHex(0x6b21a8); o.material.roughness = 0.58;
      } else if (o.name === '2H_Staff') {
        o.material = o.material.clone(); o.material.emissive = new THREE.Color(0x9333ea); o.material.emissiveIntensity = 0.45;
      }
    }
  });

  if (!headBone) return;

  // 1) LUCY — Copper-red ponytail + gold tiara + orange gem
  // 2) MISA — Golden-blonde long cascade + gold tiara + yellow gem
  if (heroId === 'lucy' || heroId === 'misa') {
    const isLucy = heroId === 'lucy';
    const hairMat = new THREE.MeshStandardMaterial({ color: isLucy ? 0x9e3f22 : 0xeab84d, roughness: 0.45, metalness: 0.08 });
    const hairMat2 = new THREE.MeshStandardMaterial({ color: isLucy ? 0x6f2814 : 0xb88628, roughness: 0.52, metalness: 0.06 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85, emissive: isLucy ? 0x9a3412 : 0x713f12, emissiveIntensity: 0.28 });
    const gemMat = new THREE.MeshStandardMaterial({ color: isLucy ? 0xf97316 : 0xfef08a, emissive: isLucy ? 0xea580c : 0xfacc15, emissiveIntensity: 0.9, roughness: 0.12 });
    const hGrp = new THREE.Group();
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.61, 18, 14), hairMat);
    cap.scale.set(1.03, 0.84, 1.02); cap.position.set(0, 0.80, -0.06); hGrp.add(cap);
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 12), hairMat2);
    back.scale.set(1.0, 1.02, 0.68); back.position.set(0, 0.44, -0.26); hGrp.add(back);
    [-1, 1].forEach(side => {
      const lock = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), hairMat);
      lock.scale.set(0.75, 2.05, 0.95); lock.position.set(side * 0.48, 0.34, 0.22); lock.rotation.z = side * -0.14; hGrp.add(lock);
      const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), hairMat);
      fringe.scale.set(1.16, 0.54, 0.70); fringe.position.set(side * 0.22, 0.88, 0.44); fringe.rotation.z = side * 0.22; hGrp.add(fringe);
    });
    if (isLucy) {
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.055, 10, 16), goldMat);
      tie.position.set(0, 0.86, -0.58); tie.rotation.x = 0.55; hGrp.add(tie);
      const pony1 = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 12), hairMat);
      pony1.scale.set(0.88, 1.65, 0.85); pony1.position.set(0, 0.58, -0.84); pony1.rotation.x = 0.48; hGrp.add(pony1);
      const ponyTip = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.65, 12), hairMat2);
      ponyTip.position.set(0, 0.14, -1.04); ponyTip.rotation.x = Math.PI + 0.35; hGrp.add(ponyTip);
    } else {
      const mane = new THREE.Mesh(new THREE.SphereGeometry(0.50, 14, 12), hairMat);
      mane.scale.set(1.06, 1.42, 0.55); mane.position.set(0, 0.18, -0.44); hGrp.add(mane);
    }
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.032, 8, 28), goldMat);
    band.rotation.x = Math.PI / 2 - 0.12; band.position.set(0, 0.91, 0.02); hGrp.add(band);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), gemMat);
    gem.scale.set(0.85, 1.25, 0.7); gem.position.set(0, 0.96, 0.55); hGrp.add(gem);
    headBone.add(hGrp);
  }

  // 3) TEOMAN — Jet-black spiky hair + crimson warrior headband + gold crest
  if (heroId === 'teoman') {
    const tHair = new THREE.MeshStandardMaterial({ color: 0x1e222e, roughness: 0.48, metalness: 0.08 });
    const tHair2 = new THREE.MeshStandardMaterial({ color: 0x12151f, roughness: 0.56, metalness: 0.05 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85, emissive: 0x78350f, emissiveIntensity: 0.25 });
    const tGrp = new THREE.Group();
    const tCap = new THREE.Mesh(new THREE.SphereGeometry(0.59, 20, 16), tHair);
    tCap.scale.set(1.03, 0.78, 1.02); tCap.position.set(0, 0.81, -0.06); tGrp.add(tCap);
    [[-0.24, 0.92, 0.44, 0.30], [0.0, 0.96, 0.46, 0.0], [0.24, 0.92, 0.44, -0.30]].forEach(([x, y, z, rz]) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.40, 12), tHair);
      sp.position.set(x, y, z); sp.rotation.x = 0.50; sp.rotation.z = rz; tGrp.add(sp);
    });
    [[-0.28, 0.58, -0.46], [0.0, 0.62, -0.52], [0.28, 0.58, -0.46]].forEach(([x, y, z]) => {
      const bk = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.50, 12), tHair2);
      bk.position.set(x, y, z); bk.rotation.x = -2.25; tGrp.add(bk);
    });
    const hBand = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.044, 12, 30), bandMat);
    hBand.rotation.x = Math.PI / 2 - 0.10; hBand.position.set(0, 0.91, 0.01); tGrp.add(hBand);
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldMat);
    crest.scale.set(0.95, 1.15, 0.65); crest.position.set(0, 0.94, 0.55); tGrp.add(crest);
    headBone.add(tGrp);
  }

  // 4) NOYAN — Dark navy swept hair + electric-blue pin + GLOWING 3D LIGHTNING SPEAR!
  if (heroId === 'noyan') {
    const nHair = new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.44, metalness: 0.14 });
    const nHair2 = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52, metalness: 0.10 });
    const nGlow = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const nGrp = new THREE.Group();
    const nCap = new THREE.Mesh(new THREE.SphereGeometry(0.59, 18, 14), nHair);
    nCap.scale.set(1.03, 0.80, 1.02); nCap.position.set(0, 0.80, -0.05); nGrp.add(nCap);
    [[-0.30, 0.86, 0.42, 0.38], [0.22, 0.90, 0.44, -0.28], [0.0, 0.92, 0.45, 0.08]].forEach(([x, y, z, rz]) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 10), nHair);
      sp.position.set(x, y, z); sp.rotation.x = 0.55; sp.rotation.z = rz; nGrp.add(sp);
    });
    const nBack = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 12), nHair2);
    nBack.scale.set(1.0, 1.08, 0.62); nBack.position.set(0, 0.46, -0.32); nGrp.add(nBack);
    const nPin = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), nGlow);
    nPin.position.set(0.42, 0.84, 0.36); nGrp.add(nPin);
    headBone.add(nGrp);

    if (handSlotR) {
      const spGrp = new THREE.Group();
      const shaftMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.78, roughness: 0.25 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.22 });
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x0ea5e9, emissiveIntensity: 1.45, metalness: 0.45, roughness: 0.12 });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.040, 2.35, 10), shaftMat);
      shaft.rotation.x = Math.PI / 2; shaft.position.set(0, 0, 0.68); spGrp.add(shaft);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.062, 0.18, 10), goldMat);
      collar.rotation.x = Math.PI / 2; collar.position.set(0, 0, 1.72); spGrp.add(collar);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.145, 0.70, 8), bladeMat);
      tip.rotation.x = Math.PI / 2; tip.position.set(0, 0, 2.12); spGrp.add(tip);
      const prongL = new THREE.Mesh(new THREE.ConeGeometry(0.054, 0.28, 6), goldMat);
      prongL.position.set(-0.13, 0, 1.84); prongL.rotation.set(Math.PI / 2, 0, 0.48); spGrp.add(prongL);
      const prongR = new THREE.Mesh(new THREE.ConeGeometry(0.054, 0.28, 6), goldMat);
      prongR.position.set(0.13, 0, 1.84); prongR.rotation.set(Math.PI / 2, 0, -0.48); spGrp.add(prongR);
      // handSlotR measured world axes: X=(0,-1,0) DOWN, Y=(-0.15,0,0.99) FORWARD, Z=(-0.99,0,-0.15) RIGHT
      const zAxis = new THREE.Vector3(-0.22, 0.975, 0).normalize();
      const yAxis = new THREE.Vector3(-0.975, -0.22, 0).normalize();
      const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
      const mat = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
      spGrp.quaternion.setFromRotationMatrix(mat);
      spGrp.position.set(-0.04, 0.08, 0.06);
      handSlotR.add(spGrp);
    }
  }

  // 5) SEZEN ACROBAT — Golden-blonde spiky hair + amber-gold headband + trailing ribbons + twin golden daggers!
  if (heroId === 'sezen') {
    const sHair = new THREE.MeshStandardMaterial({ color: 0xd99b43, roughness: 0.45, metalness: 0.10 });
    const sHair2 = new THREE.MeshStandardMaterial({ color: 0xb4792a, roughness: 0.52, metalness: 0.06 });
    const sBand = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.35, emissive: 0x92400e, emissiveIntensity: 0.22 });
    const sGrp = new THREE.Group();
    const sCap = new THREE.Mesh(new THREE.SphereGeometry(0.60, 18, 14), sHair);
    sCap.scale.set(1.04, 0.80, 1.03); sCap.position.set(0, 0.80, -0.05); sGrp.add(sCap);
    [[-0.28, 0.94, 0.38, 0.42], [0.0, 1.00, 0.42, 0.0], [0.28, 0.94, 0.38, -0.42], [-0.42, 0.78, 0.0, 0.75], [0.42, 0.78, 0.0, -0.75]].forEach(([x, y, z, rz]) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.44, 10), sHair);
      sp.position.set(x, y, z); sp.rotation.x = 0.42; sp.rotation.z = rz; sGrp.add(sp);
    });
    const sBack = new THREE.Mesh(new THREE.SphereGeometry(0.50, 14, 12), sHair2);
    sBack.scale.set(0.95, 0.82, 0.65); sBack.position.set(0, 0.54, -0.38); sGrp.add(sBack);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.058, 10, 28), sBand);
    band.rotation.x = Math.PI / 2 - 0.10; band.position.set(0, 0.90, 0.02); sGrp.add(band);
    [-0.14, 0.14].forEach((ox, i) => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.035, 0.62), sBand);
      rib.position.set(ox, 0.64 - i * 0.06, -0.68); rib.rotation.x = -0.95 - i * 0.08; rib.rotation.y = ox * 1.1; sGrp.add(rib);
    });
    headBone.add(sGrp);
  }

  // 6) BOUSY — Adorable honey-blonde bob hair + twin braided locks + emerald leaf ribbon + 3D GOLDEN BOW & GLOWING WIND ARROW!
  if (heroId === 'bousy') {
    const bHair = new THREE.MeshStandardMaterial({ color: 0xdfb15b, roughness: 0.46, metalness: 0.06 });
    const bHair2 = new THREE.MeshStandardMaterial({ color: 0xb68634, roughness: 0.54, metalness: 0.04 });
    const bRib = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.50, emissive: 0x14532d, emissiveIntensity: 0.18 });
    const bGrp = new THREE.Group();
    const bCap = new THREE.Mesh(new THREE.SphereGeometry(0.60, 18, 14), bHair);
    bCap.scale.set(1.06, 0.82, 1.04); bCap.position.set(0, 0.79, -0.05); bGrp.add(bCap);
    // Cute rounded bob back + twin braids framing cheeks
    const bBack = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 12), bHair2);
    bBack.scale.set(1.08, 0.90, 0.72); bBack.position.set(0, 0.44, -0.22); bGrp.add(bBack);
    [-1, 1].forEach(side => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), bHair);
      puff.scale.set(0.85, 1.68, 0.92); puff.position.set(side * 0.50, 0.38, 0.16); puff.rotation.z = side * -0.10; bGrp.add(puff);
      const braid = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 8), bHair2);
      braid.position.set(side * 0.46, 0.02, 0.24); braid.rotation.x = Math.PI - 0.12; bGrp.add(braid);
      const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), bHair);
      fringe.scale.set(1.12, 0.52, 0.68); fringe.position.set(side * 0.22, 0.88, 0.44); fringe.rotation.z = side * 0.20; bGrp.add(fringe);
    });
    // Emerald forest ribbon band + leaf brooch
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.040, 10, 28), bRib);
    rib.rotation.x = Math.PI / 2 - 0.12; rib.position.set(0, 0.90, 0.02); bGrp.add(rib);
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.28, 6), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
    leaf.position.set(0.40, 0.94, 0.38); leaf.rotation.set(0.3, 0.3, -0.8); bGrp.add(leaf);
    headBone.add(bGrp);

    const bowSlot = handSlotL || handSlotR;
    if (bowSlot) {
      const bowGrp = new THREE.Group();
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d1e, roughness: 0.56 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.82, roughness: 0.26 });
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.052, 10, 24, Math.PI * 0.92), woodMat);
      arc.rotation.z = -Math.PI * 0.46; arc.rotation.y = Math.PI / 2; bowGrp.add(arc);
      const tip1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), goldMat); tip1.position.set(0, 0.67, -0.05); bowGrp.add(tip1);
      const tip2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), goldMat); tip2.position.set(0, -0.67, -0.05); bowGrp.add(tip2);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.32, 6), new THREE.MeshBasicMaterial({ color: 0xdcfce7 }));
      str.position.set(0, 0, -0.09); bowGrp.add(str);
      // Glowing emerald wind arrow nocked forward!
      const arr = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 1.08, 6), new THREE.MeshBasicMaterial({ color: 0x86efac }));
      arr.rotation.x = Math.PI / 2; arr.position.set(0, 0, 0.40); bowGrp.add(arr);
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.080, 0.24, 6), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
      head.rotation.x = Math.PI / 2; head.position.set(0, 0, 1.00); bowGrp.add(head);
      // handSlotL measured world axes: X=(0,+1,0) UP, Y=(0.26,0,0.96) FORWARD, Z=(0.96,0,-0.26) LEFT
      // Map bowGrp: +Y (upright bow) -> local +X (world UP), +Z (arrow) -> local +Y (world FORWARD), +X -> local +Z
      const bowMat = new THREE.Matrix4().makeBasis(
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(1, 0, 0),
        new THREE.Vector3(0, 1, 0)
      );
      bowGrp.quaternion.setFromRotationMatrix(bowMat);
      bowGrp.position.set(0.14, 0.22, 0.06);
      bowGrp.scale.setScalar(1.04);
      bowSlot.add(bowGrp);
    }
  }

  // 7) BEDROMEN — Warm chestnut warrior hair + forged bronze brow band
  if (heroId === 'bedromen') {
    const bdHair = new THREE.MeshStandardMaterial({ color: 0x6f4324, roughness: 0.58 });
    const bdHair2 = new THREE.MeshStandardMaterial({ color: 0x4e2d16, roughness: 0.64 });
    const bronze = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.72, roughness: 0.34 });
    const bdGrp = new THREE.Group();
    const bdCap = new THREE.Mesh(new THREE.SphereGeometry(0.60, 16, 14), bdHair);
    bdCap.scale.set(1.04, 0.78, 1.02); bdCap.position.set(0, 0.80, -0.05); bdGrp.add(bdCap);
    const bdBack = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 12), bdHair2);
    bdBack.scale.set(0.96, 1.04, 0.64); bdBack.position.set(0, 0.46, -0.26); bdGrp.add(bdBack);
    [[-0.25, 0.90, -0.45], [0, 0.95, -0.48], [0.25, 0.90, -0.45]].forEach(([x, y, z]) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.38, 8), bdHair);
      sp.position.set(x, y, z); sp.rotation.x = -1.9; bdGrp.add(sp);
    });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.046, 10, 26), bronze);
    band.rotation.x = Math.PI / 2 - 0.10; band.position.set(0, 0.90, 0.02); bdGrp.add(band);
    headBone.add(bdGrp);
  }

  // 8) LOLITA — Royal violet hair + twin flowing lavender pigtails + glowing golden star clip!
  if (heroId === 'lolita') {
    const lHair = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.44, metalness: 0.12 });
    const lHair2 = new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: 0.50, metalness: 0.10 });
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const lGrp = new THREE.Group();
    const lCap = new THREE.Mesh(new THREE.SphereGeometry(0.60, 18, 14), lHair);
    lCap.scale.set(1.04, 0.82, 1.02); lCap.position.set(0, 0.80, -0.05); lGrp.add(lCap);
    // Soft violet back hair panel covering dark Mage nape in TPP back view!
    const lBack = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 12), lHair2);
    lBack.scale.set(1.02, 1.08, 0.68); lBack.position.set(0, 0.44, -0.26); lGrp.add(lBack);
    [-1, 1].forEach(side => {
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), lHair);
      tail.scale.set(0.82, 1.95, 0.82); tail.position.set(side * 0.58, 0.42, -0.22); tail.rotation.z = side * 0.28; lGrp.add(tail);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.58, 10), lHair2);
      tip.position.set(side * 0.72, -0.08, -0.28); tip.rotation.set(Math.PI, 0, side * 0.25); lGrp.add(tip);
      const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), lHair);
      fringe.scale.set(1.14, 0.52, 0.68); fringe.position.set(side * 0.22, 0.88, 0.44); fringe.rotation.z = side * 0.22; lGrp.add(fringe);
    });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), starMat);
    star.position.set(0.42, 0.96, 0.40); lGrp.add(star);
    headBone.add(lGrp);
  }
}
