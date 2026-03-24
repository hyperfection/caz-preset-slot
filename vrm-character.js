import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Try to import VRM - if CDN fails, we'll fallback to procedural
let VRMLoaderPlugin, VRMUtils;
try {
  const vrm = await import('@pixiv/three-vrm');
  VRMLoaderPlugin = vrm.VRMLoaderPlugin;
  VRMUtils = vrm.VRMUtils;
} catch (e) {
  console.warn('three-vrm not available, will use procedural fallback');
}

// ===== State =====
let nhScale = 1.43;
let nhOffsetX = 0;
let nhOffsetY = 0;
let nhOffsetZ = 0;
let eyeOffsetX = 0;
let eyeOffsetY = 0.013;
let eyeOffsetZ = -0.061;
let eyeScale = 1.41;
let _currentVRM = null;
let _materials = { skin: [], hair: [], top: [], bottom: [], iris: [], shoe: [] };

// ===== Loader =====
const loader = new GLTFLoader();
if (VRMLoaderPlugin) {
  loader.register((parser) => new VRMLoaderPlugin(parser));
}

// ===== Procedural fallback (simplified version of old character.js) =====
function addMesh(parent, geo, mat, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (opts.pos) m.position.set(...opts.pos);
  if (opts.name) m.name = opts.name;
  if (opts.shadow) m.castShadow = true;
  parent.add(m);
  return m;
}

function createProceduralFallback(group, gender) {
  const skin = new THREE.MeshStandardMaterial({ color: 0xf5d0b8, roughness: 0.5 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x1c1318, roughness: 0.32, metalness: 0.05 });
  const topCloth = new THREE.MeshStandardMaterial({ color: 0xf5f0eb, roughness: 0.6 });
  const bottomCloth = new THREE.MeshStandardMaterial({ color: 0x48443e, roughness: 0.65 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xeee8e2, roughness: 0.55 });

  // Head
  const headGeo = new THREE.SphereGeometry(0.105, 32, 32);
  addMesh(group, headGeo, skin, { pos: [0, 1.50, 0], name: 'head', shadow: true });

  // Hair cap
  const hairGeo = new THREE.SphereGeometry(0.115, 32, 32);
  const hp = hairGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let y = hp.getY(i), z = hp.getZ(i), x = hp.getX(i);
    if (y < 0.02 && z > 0) { z *= Math.max(0, 1 - Math.max(0, 1 - y/0.02) * 0.9); x *= Math.max(0.2, 1 - Math.max(0, 1 - y/0.02) * 0.5); }
    if (y < -0.03 && z > -0.02) z = Math.min(z, -0.02);
    hp.setXYZ(i, x, y, z);
  }
  hairGeo.computeVertexNormals();
  addMesh(group, hairGeo, hair, { pos: [0, 1.53, -0.005], name: 'hair-cap', shadow: true });

  // Eyes
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.2 });
  const iris = new THREE.MeshStandardMaterial({ color: 0x4a2a15, roughness: 0.15 });
  for (const s of [-1, 1]) {
    const wg = new THREE.SphereGeometry(0.014, 16, 12); wg.scale(1.5, 0.8, 0.3);
    addMesh(group, wg, eyeWhite, { pos: [s*0.036, 1.51, 0.098] });
    addMesh(group, new THREE.CircleGeometry(0.01, 16), iris, { pos: [s*0.036, 1.51, 0.104], name: `iris-${s>0?'r':'l'}` });
  }

  // Lips
  const lipGeo = new THREE.SphereGeometry(0.012, 12, 8); lipGeo.scale(1.3, 0.35, 0.3);
  addMesh(group, lipGeo, new THREE.MeshStandardMaterial({ color: 0xd08888 }), { pos: [0, 1.455, 0.098] });

  // Neck
  addMesh(group, new THREE.CylinderGeometry(0.035, 0.045, 0.07, 16), skin, { pos: [0, 1.40, 0], name: 'neck' });

  // Body
  const isMale = gender === 'male';
  const bodyGeo = new THREE.CylinderGeometry(isMale ? 0.11 : 0.10, isMale ? 0.10 : 0.11, 0.45, 16);
  addMesh(group, bodyGeo, topCloth, { pos: [0, 1.16, 0], name: 'torso', shadow: true });

  // Arms
  for (const s of [-1, 1]) {
    addMesh(group, new THREE.CylinderGeometry(0.03, 0.025, 0.35, 10), topCloth, { pos: [s*(isMale?0.14:0.13), 1.14, 0], name: 'upper-arm-sleeve' });
    addMesh(group, new THREE.CylinderGeometry(0.022, 0.016, 0.20, 10), skin, { pos: [s*(isMale?0.14:0.13), 0.87, 0] });
  }

  // Hips + legs
  addMesh(group, new THREE.CylinderGeometry(isMale?0.10:0.11, 0.05, 0.12, 16), bottomCloth, { pos: [0, 0.88, 0], name: 'hips' });
  for (const s of [-1, 1]) {
    addMesh(group, new THREE.CylinderGeometry(0.05, 0.04, 0.35, 12), bottomCloth, { pos: [s*0.045, 0.64, 0], name: 'upper-leg' });
    addMesh(group, new THREE.CylinderGeometry(0.04, 0.035, 0.30, 12), bottomCloth, { pos: [s*0.045, 0.36, 0], name: 'lower-leg' });
    // Shoes
    const shoeGeo = new THREE.SphereGeometry(0.035, 12, 8); shoeGeo.scale(0.9, 0.4, 1.4);
    const sp = shoeGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) { if (sp.getY(i) < -0.006) sp.setY(i, -0.006); }
    shoeGeo.computeVertexNormals();
    addMesh(group, shoeGeo, shoeMat, { pos: [s*0.045, 0.19, 0.012], name: 'shoe' });
  }

  // Collar
  addMesh(group, new THREE.TorusGeometry(0.045, 0.004, 6, 24), topCloth, { pos: [0, 1.37, 0.005], name: 'collar' }).rotation.x = Math.PI/2 + 0.05;

  _materials = {
    skin: [skin], hair: [hair], top: [topCloth], bottom: [bottomCloth], iris: [iris], shoe: [shoeMat],
  };
}

// ===== Accessories =====
// All positions relative to headY. VRM head bone is at eye level,
// so headY ≈ 1.12 for this model. Accessories use offsets from headY.
function createAccessories(parent, headY = 1.50, torsoY = 1.16, torsoH = 0.45, shoulderX = 0.12) {
  // VRM head bone is at neck/jaw level. Shift up by head radius to reach eye level.
  headY += 0.08;
  const S = 1.3; // scale factor - VRM head is larger than procedural
  // Glasses - sits on nose, in front of eyes
  const gg = new THREE.Group(); gg.name = 'glasses-group';
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3, metalness: 0.5 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.1, transparent: true, opacity: 0.6 });
  const gEyeY = headY - 0.018 * S; // lower by one lens diameter
  const isFemaleBody = LOOT_BASE.includes('female');
  const gNoseZ = (isFemaleBody ? 0.16 : 0.10) * S;  // female face protrudes more
  const gLensSpacing = 0.025 * S;
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.TorusGeometry(0.014 * S, 0.002 * S, 6, 20), glassMat);
    f.position.set(s * gLensSpacing, gEyeY, gNoseZ); f.name = 'glasses-frame'; gg.add(f);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.013 * S, 20), lensMat);
    l.position.set(s * gLensSpacing, gEyeY, gNoseZ + 0.001); l.name = 'glasses-lens'; gg.add(l);
  }
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.001 * S, 0.001 * S, 0.018 * S, 6), glassMat);
  br.position.set(0, gEyeY + 0.005 * S, gNoseZ); br.rotation.z = Math.PI / 2; br.name = 'glasses-bridge'; gg.add(br);
  for (const s of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.001 * S, 0.001 * S, 0.08 * S, 5), glassMat);
    a.position.set(s * 0.04 * S, gEyeY, gNoseZ - 0.04 * S); a.rotation.x = Math.PI / 2 - 0.1; a.name = 'glasses-arm'; gg.add(a);
  }
  gg.visible = false; parent.add(gg);

  // Headset - band over head, cups on ears
  const hg = new THREE.Group(); hg.name = 'headset-group';
  const hsMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.4, metalness: 0.1 });
  const headRadius = 0.085 * S;
  const band = new THREE.Mesh(new THREE.TorusGeometry(headRadius, 0.006 * S, 8, 32, Math.PI), hsMat);
  band.position.set(0, headY + 0.06 * S, 0); band.name = 'headset-band'; hg.add(band);
  for (const s of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.022 * S, 0.022 * S, 0.014 * S, 16), hsMat);
    cup.position.set(s * (headRadius + 0.005 * S), headY, 0); cup.rotation.z = Math.PI / 2; cup.name = 'headset-cup'; hg.add(cup);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.019 * S, 0.019 * S, 0.007 * S, 16),
      new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.7 }));
    pad.position.set(s * headRadius, headY, 0); pad.rotation.z = Math.PI / 2; pad.name = 'headset-pad'; hg.add(pad);
  }
  hg.visible = false; parent.add(hg);

  // Ribbon - headband with bow on the side
  const rg = new THREE.Group(); rg.name = 'ribbon-group';
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xf0a0b0, roughness: 0.5 });
  const rband = new THREE.Mesh(new THREE.TorusGeometry(headRadius - 0.005 * S, 0.004 * S, 6, 32, Math.PI), ribbonMat);
  rband.position.set(0, headY + 0.05 * S, 0); rband.name = 'ribbon-band'; rg.add(rband);
  for (const s of [-1, 1]) {
    const loopGeo = new THREE.SphereGeometry(0.018 * S, 12, 12); loopGeo.scale(1.2, 0.7, 0.5);
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    loop.position.set(s * 0.02 * S + headRadius, headY + 0.05 * S, 0.01 * S); loop.rotation.z = s * 0.3; loop.name = 'ribbon-loop'; rg.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.007 * S, 8, 8), ribbonMat);
  knot.position.set(headRadius, headY + 0.05 * S, 0.014 * S); knot.name = 'ribbon-knot'; rg.add(knot);
  rg.visible = false; parent.add(rg);

  // Outerwear - positioned relative to torso center
  const outerMat = new THREE.MeshStandardMaterial({ color: 0xd2b48c, roughness: 0.6, side: THREE.DoubleSide });
  const outerGeo = new THREE.CylinderGeometry(shoulderX + 0.02, shoulderX, torsoH, 16, 1, true, Math.PI*0.15, Math.PI*1.7);
  const outer = new THREE.Mesh(outerGeo, outerMat);
  outer.position.set(0, torsoY + torsoH, 0); outer.name = 'outerwear'; outer.visible = false; parent.add(outer);
  for (const s of [-1, 1]) {
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.033, torsoH * 0.5, 12), outerMat);
    sl.position.set(s * shoulderX, torsoY + torsoH - torsoH * 0.12, 0); sl.rotation.z = s*0.08; sl.name = 'outerwear-sleeve'; sl.visible = false; parent.add(sl);
  }
  for (const s of [-1, 1]) {
    const lp = new THREE.Mesh(new THREE.BoxGeometry(0.015, torsoH * 0.8, 0.01), outerMat);
    lp.position.set(s * (shoulderX * 0.5), torsoY + torsoH, shoulderX * 0.75); lp.name = 'outerwear-lapel'; lp.visible = false; parent.add(lp);
  }
}

// ===== VRM Material Collection =====
function collectMaterials(vrm) {
  const mats = { skin: [], hair: [], top: [], bottom: [], iris: [], shoe: [] };
  const allMatNames = [];

  vrm.scene.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material];

    materials.forEach((mat) => {
      const n = (mat.name || '').toLowerCase();
      allMatNames.push(mat.name || '(unnamed)');
      // Include outline materials too (they also need color changes)
      // include outline materials in matching

      // Match patterns: VRoid + Anata + neurohacker
      // Anata body mat is just "Feminine" or "Masculine" - catch these first
      const nTrimmed = n.replace(/\s*\(instance\)\s*/g, '').trim();
      let matched = false;
      if (n.includes('hair')) {
        mats.hair.push(mat); matched = true;
      } else if (n.includes('eyeiris') || n.includes('iris')) {
        mats.iris.push(mat); matched = true;
      } else if (n.includes('eye')) {
        mats.iris.push(mat); matched = true;
      } else if (n.includes('tops') || n.includes('shirt') || n.includes('chest') || n.includes('robe') || n.includes('armor') || n.includes('mail') || n.includes('vest') || n.includes('jacket') || n.includes('sweater') || n.includes('tee') || n.includes('suit')) {
        mats.top.push(mat); matched = true;
      } else if (n.includes('bottoms') || n.includes('belt') || n.includes('sash') || n.includes('waist') || n.includes('pants') || n.includes('legs') || n.includes('jean') || n.includes('cargo') || n.includes('short')) {
        mats.bottom.push(mat); matched = true;
      } else if (n.includes('shoes') || n.includes('boot') || n.includes('slipper') || n.includes('greave') || n.includes('foot')) {
        mats.shoe.push(mat); matched = true;
      } else if (n.includes('_skin') || n.includes('body') || n.includes('face') || n.includes('skin') || nTrimmed === 'feminine' || nTrimmed === 'masculine') {
        mats.skin.push(mat); matched = true;
      }
      // Fallback: single-word material names from anata body → skin
      if (!matched && !n.includes('outline') && nTrimmed.length > 0 && !nTrimmed.includes('_')) {
        mats.skin.push(mat);
      }
    });
  });

  console.log('VRM materials:', allMatNames, '→', Object.entries(mats).map(([k,v]) => `${k}:${v.length}`).join(', '));
  return mats;
}

// ===== Procedural Hair Overlays (added on top of VRM hair) =====
// These attach to parentGroup at headY position, using VRM hair color.
// They ADD to the existing VRM hair, not replace it.

function addMeshToGroup(parent, geo, mat, pos, name) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  if (name) m.name = name;
  m.castShadow = true;
  parent.add(m);
  return m;
}

function buildOverlayHair(parent, headY, styleName, hairMat) {
  const hg = new THREE.Group();
  hg.name = 'hair-overlay';
  const S = 1.3; // match VRM head scale
  const hy = headY + 0.08; // eye-level offset

  switch (styleName) {
    case 'ponytail': {
      // Ponytail tail hanging from back of head
      const tailGeo = new THREE.CylinderGeometry(0.02 * S, 0.008 * S, 0.22 * S, 10);
      const tp = tailGeo.attributes.position;
      for (let i = 0; i < tp.count; i++) {
        let y = tp.getY(i), z = tp.getZ(i);
        if (y < 0) z -= Math.abs(y) * 0.2;
        tp.setZ(i, z);
      }
      tailGeo.computeVertexNormals();
      const tail = addMeshToGroup(hg, tailGeo, hairMat, [0, hy - 0.06 * S, -0.09 * S], 'hair-overlay-tail');
      tail.rotation.x = 0.5;
      // Hair tie
      addMeshToGroup(hg, new THREE.TorusGeometry(0.015 * S, 0.003 * S, 6, 16), hairMat, [0, hy - 0.03 * S, -0.085 * S], 'hair-overlay-tie');
      break;
    }
    case 'long': {
      // Long straight extensions behind and to sides
      for (const s of [-1, 0, 1]) {
        const extGeo = new THREE.CylinderGeometry(0.02 * S, 0.01 * S, 0.28 * S, 10);
        const ep = extGeo.attributes.position;
        for (let i = 0; i < ep.count; i++) {
          let x = ep.getX(i), y = ep.getY(i), z = ep.getZ(i);
          if (y < 0) { x += Math.abs(y) * 0.02 * s; z -= Math.abs(y) * 0.05; }
          z *= 1.4; x *= 0.7;
          ep.setXYZ(i, x, y, z);
        }
        extGeo.computeVertexNormals();
        addMeshToGroup(hg, extGeo, hairMat, [s * 0.04 * S, hy - 0.12 * S, -0.04 * S], 'hair-overlay-long');
      }
      break;
    }
    case 'wavy': {
      // Wavy side extensions
      for (const s of [-1, 1]) {
        const waveGeo = new THREE.CylinderGeometry(0.022 * S, 0.012 * S, 0.24 * S, 10);
        const wp = waveGeo.attributes.position;
        for (let i = 0; i < wp.count; i++) {
          let x = wp.getX(i), y = wp.getY(i), z = wp.getZ(i);
          if (y < 0) {
            x += Math.abs(y) * 0.05 * s;
            z += Math.sin(y * 18) * 0.008 * S;
            z += Math.abs(y) * 0.04;
          }
          z *= 1.3; x *= 0.8;
          wp.setXYZ(i, x, y, z);
        }
        waveGeo.computeVertexNormals();
        addMeshToGroup(hg, waveGeo, hairMat, [s * 0.06 * S, hy - 0.08 * S, 0.01 * S], 'hair-overlay-wavy');
      }
      break;
    }
    case 'twin-tails': {
      // Two ponytails on each side
      for (const s of [-1, 1]) {
        const ttGeo = new THREE.CylinderGeometry(0.018 * S, 0.008 * S, 0.22 * S, 10);
        const ttp = ttGeo.attributes.position;
        for (let i = 0; i < ttp.count; i++) {
          let x = ttp.getX(i), y = ttp.getY(i), z = ttp.getZ(i);
          if (y < 0) { x += Math.abs(y) * 0.03 * s; z -= Math.abs(y) * 0.1; }
          ttp.setXYZ(i, x, y, z);
        }
        ttGeo.computeVertexNormals();
        addMeshToGroup(hg, ttGeo, hairMat, [s * 0.07 * S, hy - 0.02 * S, -0.05 * S], 'hair-overlay-twin');
        // Ties
        addMeshToGroup(hg, new THREE.TorusGeometry(0.012 * S, 0.003 * S, 6, 12), hairMat, [s * 0.07 * S, hy + 0.01 * S, -0.05 * S], 'hair-overlay-tie');
      }
      break;
    }
    case 'bun': {
      // Round bun on top-back of head
      const bunGeo = new THREE.SphereGeometry(0.035 * S, 16, 16);
      addMeshToGroup(hg, bunGeo, hairMat, [0, hy + 0.06 * S, -0.05 * S], 'hair-overlay-bun');
      break;
    }
    case 'short-messy': {
      // Spiky tufts on top
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const r = 0.04 * S;
        const spikeGeo = new THREE.ConeGeometry(0.008 * S, 0.03 * S, 5);
        const spike = addMeshToGroup(hg, spikeGeo, hairMat,
          [Math.cos(angle) * r, hy + 0.07 * S, Math.sin(angle) * r], 'hair-overlay-spike');
        spike.rotation.x = Math.sin(angle) * 0.4;
        spike.rotation.z = -Math.cos(angle) * 0.4;
      }
      break;
    }
    // 'bob', 'short-crop', 'buzz', 'side-part', 'textured' => no overlay needed (VRM hair is sufficient)
    default:
      break;
  }

  if (hg.children.length > 0) {
    parent.add(hg);
  }
  return hg;
}

// ===== Loot-Assets Paths =====
let LOOT_BASE = 'models/loot-assets/anata/female/';
const DEFAULT_PARTS = {
  body:  'Body/female.vrm',
  chest: 'Chest/shirt.vrm',
  shoes: 'Shoes/shoes.vrm',
  eyes:  { path: 'models/character-assets/neurohacker/eyes/regulareyes.vrm', abs: true },
  waist: null,
  hands: null,
  head:  null,
  neck:  null,
};

// Track loaded part scenes for swapping
const _loadedParts = {};

async function loadVRMPart(url) {
  try {
    const gltf = await loader.loadAsync(url);
    const vrm = gltf.userData.vrm;
    if (vrm) {
      if (VRMUtils?.rotateVRM0) VRMUtils.rotateVRM0(vrm);
      return vrm;
    }
  } catch (e) {
    console.warn('Failed to load VRM part:', url, e.message);
  }
  return null;
}

// ===== Main API =====

export async function createCharacter(parentGroup, _hairStyle = 'bob', gender = 'female') {
  // Dispose old
  parentGroup.traverse(c => {
    if (c.geometry) c.geometry.dispose();
    if (c.material) { (Array.isArray(c.material) ? c.material : [c.material]).forEach(m => m?.dispose?.()); }
  });
  parentGroup.clear();
  Object.keys(_loadedParts).forEach(k => delete _loadedParts[k]);

  // Switch asset base by gender
  LOOT_BASE = gender === 'male'
    ? 'models/loot-assets/anata/male/'
    : 'models/loot-assets/anata/female/';
  const bodyFile = gender === 'male' ? 'Body/male.vrm' : 'Body/female.vrm';
  const modelPath = LOOT_BASE + bodyFile;

  // Try to load VRM
  let loaded = false;
  if (VRMLoaderPlugin) {
    try {
      // Always load fresh to avoid shared state issues
      const gltf = await loader.loadAsync(modelPath);

      const vrm = gltf.userData.vrm;
      if (vrm) {
        if (VRMUtils.rotateVRM0) VRMUtils.rotateVRM0(vrm);

        _currentVRM = vrm;
        parentGroup.add(vrm.scene);

        // Load default clothing parts (loot-assets modular system)
        const partsToLoad = Object.entries(DEFAULT_PARTS).filter(([k, v]) => v && k !== 'body');
        await Promise.all(partsToLoad.map(async ([partKey, partVal]) => {
          // partVal can be string (relative) or { path, abs } object
          const isObj = typeof partVal === 'object';
          const fullPath = isObj ? partVal.path : LOOT_BASE + partVal;
          const isAbsPath = isObj ? !!partVal.abs : false;
          const isNH = fullPath.includes('character-assets/neurohacker');
          const partVRM = await loadVRMPart(fullPath);
          if (partVRM) {
            // Apply eye transform defaults
            if (partKey === 'eyes') {
              partVRM.scene.userData.isEyePart = true;
              partVRM.scene.scale.set(eyeScale, eyeScale, eyeScale);
              partVRM.scene.position.set(eyeOffsetX, eyeOffsetY, eyeOffsetZ);
            }
            if (isNH && partKey !== 'eyes') {
              partVRM.scene.userData.isNeurohacker = true;
              partVRM.scene.scale.set(nhScale, nhScale, nhScale);
              const isFemale = LOOT_BASE.includes('female');
              partVRM.scene.position.set(nhOffsetX, nhOffsetY, isFemale ? nhOffsetZ + 0.152 : nhOffsetZ);
            }
            partVRM.scene.name = `part-${partKey}`;
            parentGroup.add(partVRM.scene);
            _loadedParts[partKey] = partVRM;
            console.log(`Loaded part: ${partKey} (${fullPath})`);
          }
        }));

        // Collect materials from body + all parts
        _materials = collectMaterials(vrm);
        Object.values(_loadedParts).forEach(partVrm => {
          const partMats = collectMaterials(partVrm);
          Object.keys(partMats).forEach(k => {
            _materials[k] = [...(_materials[k] || []), ...partMats[k]];
          });
        });

        // Force scene matrix update so bone world positions are correct
        vrm.scene.updateWorldMatrix(true, true);

        // Get bone positions
        let headY = 1.50, torsoY = 1.0, torsoH = 0.45, shoulderX = 0.12;
        const getBonePos = (name) => {
          const bone = vrm.humanoid?.getNormalizedBoneNode?.(name);
          if (!bone) return null;
          bone.updateWorldMatrix(true, false);
          const wp = new THREE.Vector3();
          bone.getWorldPosition(wp);
          return wp;
        };
        const headPos = getBonePos('head');
        const chestPos = getBonePos('chest') || getBonePos('upperChest');
        const hipsPos = getBonePos('hips');
        const armPos = getBonePos('leftUpperArm');

        if (headPos) headY = headPos.y;
        if (chestPos && hipsPos) {
          torsoY = (chestPos.y + hipsPos.y) / 2;
          torsoH = chestPos.y - hipsPos.y + 0.1;
        }
        if (armPos) shoulderX = Math.abs(armPos.x) + 0.02;

        console.log('VRM bone positions:', { headY, torsoY, torsoH, shoulderX });

        // Adjust to ground FIRST (before adding accessories)
        const box = new THREE.Box3().setFromObject(vrm.scene);
        const groundOffset = -box.min.y;
        parentGroup.position.y = groundOffset;

        // Bone Y values are in world space before offset.
        // Since parentGroup moves everything by groundOffset,
        // accessories inside parentGroup need original bone coords (they'll move together).
        // But we need to re-read bone positions AFTER setting parentGroup.position.
        // Actually: bones are children of vrm.scene which is child of parentGroup.
        // getWorldPosition includes parentGroup offset. So re-read now:
        vrm.scene.updateWorldMatrix(true, true);
        const getBonePosFixed = (name) => {
          const bone = vrm.humanoid?.getNormalizedBoneNode?.(name);
          if (!bone) return null;
          bone.updateWorldMatrix(true, false);
          const wp = new THREE.Vector3();
          bone.getWorldPosition(wp);
          // Convert world pos back to parentGroup local space
          parentGroup.worldToLocal(wp);
          return wp;
        };
        const headLocal = getBonePosFixed('head');
        const chestLocal = getBonePosFixed('chest') || getBonePosFixed('upperChest');
        const hipsLocal = getBonePosFixed('hips');
        const armLocal = getBonePosFixed('leftUpperArm');

        if (headLocal) headY = headLocal.y;
        if (chestLocal && hipsLocal) {
          torsoY = (chestLocal.y + hipsLocal.y) / 2;
          torsoH = chestLocal.y - hipsLocal.y + 0.1;
        }
        if (armLocal) shoulderX = Math.abs(armLocal.x) + 0.02;

        console.log('VRM bone positions (local, after ground offset):', { headY, torsoY, torsoH, shoulderX, groundOffset });

        // Add accessories using corrected local positions
        createAccessories(parentGroup, headY, torsoY, torsoH, shoulderX);

        loaded = true;
        console.log('VRM model loaded successfully:', modelPath);
        console.log('Materials found:', Object.entries(_materials).map(([k,v]) => `${k}:${v.length}`).join(', '));
      }
    } catch (e) {
      console.warn('VRM load failed, using procedural fallback:', e.message);
    }
  }

  // Fallback to procedural
  if (!loaded) {
    createProceduralFallback(parentGroup, gender);
    createAccessories(parentGroup, 1.50);
    parentGroup.position.y = -0.184;
  }

  return { mats: _materials };
}

// ===== Color Change API (same signatures as old character.js) =====

function setColor(matArray, color) {
  const c = new THREE.Color(color);
  const dark = c.clone().multiplyScalar(0.6);
  const seen = new Set();
  matArray.forEach(mat => {
    if (seen.has(mat.uuid)) return;
    seen.add(mat.uuid);
    const isOutline = (mat.name || '').toLowerCase().includes('outline');
    const target = isOutline ? dark : c;

    // Standard PBR color
    if (mat.color) mat.color.copy(target);

    // MToon v1 (three-vrm v3) - uses ShaderMaterial with uniforms
    if (mat.uniforms) {
      if (mat.uniforms.litFactor) mat.uniforms.litFactor.value.copy(c);
      if (mat.uniforms.shadeColorFactor) mat.uniforms.shadeColorFactor.value.copy(dark);
      if (mat.uniforms.outlineColorFactor) mat.uniforms.outlineColorFactor.value.copy(dark);
      if (mat.uniforms.diffuse) mat.uniforms.diffuse.value.copy(target);
      if (mat.uniforms.color) mat.uniforms.color.value.copy(target);
    }

    // MToon material wrapper (three-vrm)
    if (mat.userData?.vrmMToonMaterial) {
      const mtoon = mat.userData.vrmMToonMaterial;
      if (mtoon.shadeColor) mtoon.shadeColor.copy(dark);
      if (mtoon.color) mtoon.color.copy(target);
    }

    // Force material update
    mat.needsUpdate = true;
  });
}

export function changeHairColor(group, color) {
  if (_materials.hair.length > 0) {
    setColor(_materials.hair, color);
  } else {
    // Procedural fallback
    group.traverse(c => {
      if (c.isMesh && (c.parent?.name === 'hair-group' || c.name?.startsWith('hair-') || c.name === 'bangs')) {
        c.material = c.material.clone(); c.material.color.setHex(color);
      }
    });
  }
}

export function changeTopColor(group, color) {
  if (_materials.top.length > 0) {
    setColor(_materials.top, color);
  } else {
    group.traverse(c => {
      if (c.isMesh && (c.name === 'torso' || c.name === 'collar' || c.name === 'upper-arm-sleeve')) {
        c.material = c.material.clone(); c.material.color.setHex(color);
      }
    });
  }
}

export function changeBottomColor(group, color) {
  if (_materials.bottom.length > 0) {
    setColor(_materials.bottom, color);
  } else {
    group.traverse(c => {
      if (c.isMesh && (c.name === 'hips' || c.name === 'upper-leg' || c.name === 'lower-leg')) {
        c.material = c.material.clone(); c.material.color.setHex(color);
      }
    });
  }
}

export function changeSkinColor(group, color) {
  if (_materials.skin.length > 0) {
    setColor(_materials.skin, color);
  } else {
    group.traverse(c => {
      if (c.isMesh && (c.name === 'head' || c.name === 'neck' || c.name?.startsWith('ear'))) {
        c.material = c.material.clone(); c.material.color.setHex(color);
      }
    });
  }
}

export function changeIrisColor(group, color) {
  if (_materials.iris.length > 0) {
    setColor(_materials.iris, color);
  } else {
    group.traverse(c => {
      if (c.isMesh && c.name?.startsWith('iris-')) { c.material = c.material.clone(); c.material.color.setHex(color); }
    });
  }
}

export function changeShoeColor(group, color) {
  if (_materials.shoe.length > 0) {
    setColor(_materials.shoe, color);
  } else {
    group.traverse(c => {
      if (c.isMesh && c.name === 'shoe') { c.material = c.material.clone(); c.material.color.setHex(color); }
    });
  }
}

// ===== Outerwear =====
export function changeOuterwearColor(group, color) {
  group.traverse(c => {
    if (c.isMesh && (c.name === 'outerwear' || c.name === 'outerwear-sleeve' || c.name === 'outerwear-lapel')) {
      c.material = c.material.clone(); c.material.color.setHex(color); c.visible = true;
    }
  });
}
export function hideOuterwear(group) {
  group.traverse(c => {
    if (c.isMesh && (c.name === 'outerwear' || c.name === 'outerwear-sleeve' || c.name === 'outerwear-lapel')) c.visible = false;
  });
}

// ===== Glasses =====
export function showGlasses(group, color) {
  group.traverse(c => {
    if (c.name === 'glasses-group') c.visible = true;
    if (c.isMesh && (c.name === 'glasses-frame' || c.name === 'glasses-bridge' || c.name === 'glasses-arm')) {
      c.material = c.material.clone(); c.material.color.setHex(color);
    }
  });
}
export function hideGlasses(group) {
  group.traverse(c => { if (c.name === 'glasses-group') c.visible = false; });
}

// ===== Headset =====
export function showHeadset(group, color) {
  group.traverse(c => {
    if (c.name === 'headset-group') c.visible = true;
    if (c.isMesh && (c.name === 'headset-band' || c.name === 'headset-cup')) {
      c.material = c.material.clone(); c.material.color.setHex(color);
    }
  });
}
export function hideHeadset(group) {
  group.traverse(c => { if (c.name === 'headset-group') c.visible = false; });
}

// ===== Ribbon =====
export function showRibbon(group, color) {
  group.traverse(c => {
    if (c.name === 'ribbon-group') c.visible = true;
    if (c.isMesh && (c.name === 'ribbon-band' || c.name === 'ribbon-loop' || c.name === 'ribbon-knot')) {
      c.material = c.material.clone(); c.material.color.setHex(color);
    }
  });
}
export function hideRibbon(group) {
  group.traverse(c => { if (c.name === 'ribbon-group') c.visible = false; });
}

// ===== Hair Style =====
export function setHairStyle(group, styleName, color) {
  // Remove existing overlay
  const old = group.getObjectByName('hair-overlay');
  if (old) {
    old.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose?.(); });
    group.remove(old);
  }

  // Change VRM hair color
  if (color !== undefined) changeHairColor(group, color);

  // Build procedural overlay for styles that need extra geometry
  // Get headY from existing accessories (glasses group position as reference)
  let headY = 1.2; // fallback
  group.traverse(c => { if (c.name === 'glasses-group') headY = c.children[0]?.position.y || headY; });

  const hairMat = new THREE.MeshStandardMaterial({ color: color || 0x1c1318, roughness: 0.35, metalness: 0.05 });
  buildOverlayHair(group, headY - 0.08, styleName, hairMat); // -0.08 to undo the offset in createAccessories
}

// ===== Body Scale =====
export function setEyeTransform(group, scale, offX, offY, offZ) {
  eyeScale = scale;
  eyeOffsetX = offX;
  eyeOffsetY = offY;
  eyeOffsetZ = offZ;
  group.traverse(c => {
    if (c.userData?.isEyePart) {
      c.scale.set(scale, scale, scale);
      c.position.set(offX, offY, offZ);
    }
  });
}

export function setNHScale(group, scale, offX, offY, offZ) {
  nhScale = scale;
  nhOffsetX = offX;
  nhOffsetY = offY;
  nhOffsetZ = offZ;
  const isFemale = LOOT_BASE.includes('female');
  group.traverse(c => {
    if (c.userData?.isNeurohacker) {
      c.scale.set(scale, scale, scale);
      c.position.set(offX, offY, isFemale ? offZ + 0.152 : offZ);
    }
  });
}

export function setBodyScale(group, scaleX) {
  // Scale the entire character group horizontally (X and Z)
  // Keep Y at 1 so height doesn't change
  group.scale.set(scaleX, 1, scaleX);
}

// ===== Swap Modular Part (loot-assets system) =====
// partKey: 'chest', 'waist', 'shoes', 'hands', 'head', 'neck'
// vrmPath: relative path like 'Chest/silk_robe.vrm'
export async function swapPart(group, partKey, vrmPath, isAbsolute = false) {
  // Remove old part
  const oldScene = group.getObjectByName(`part-${partKey}`);
  if (oldScene) {
    oldScene.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material?.dispose?.(); });
    group.remove(oldScene);
  }
  delete _loadedParts[partKey];

  if (!vrmPath) return; // just remove

  const fullPath = isAbsolute ? vrmPath : LOOT_BASE + vrmPath;
  const isNeurohacker = fullPath.includes('character-assets/neurohacker');
  const partVRM = await loadVRMPart(fullPath);
  if (partVRM) {
    // Neurohacker parts need scaling + offset to fit anata body
    // Anata height ~1.77, Neurohacker ~1.65 → scale up ~1.07
    // Also neurohacker origin is different, shift up slightly
    // Eye parts get their own offset
    if (partKey === 'eyes') {
      partVRM.scene.userData.isEyePart = true;
      partVRM.scene.scale.set(eyeScale, eyeScale, eyeScale);
      partVRM.scene.position.set(eyeOffsetX, eyeOffsetY, eyeOffsetZ);
    }
    if (isNeurohacker) {
      partVRM.scene.userData.isNeurohacker = true;
      partVRM.scene.scale.set(nhScale, nhScale, nhScale);
      const isFemale = LOOT_BASE.includes('female');
      partVRM.scene.position.set(nhOffsetX, nhOffsetY, isFemale ? nhOffsetZ + 0.152 : nhOffsetZ);
    }
    partVRM.scene.name = `part-${partKey}`;
    group.add(partVRM.scene);
    _loadedParts[partKey] = partVRM;

    // Re-collect all materials
    _materials = _currentVRM ? collectMaterials(_currentVRM) : { skin: [], hair: [], top: [], bottom: [], iris: [], shoe: [] };
    Object.values(_loadedParts).forEach(pv => {
      const pm = collectMaterials(pv);
      Object.keys(pm).forEach(k => { _materials[k] = [...(_materials[k] || []), ...pm[k]]; });
    });

    console.log(`Swapped part: ${partKey} -> ${vrmPath}`);
  }
}

// Get available parts list
export function getAvailableParts() {
  return {
    chest: [
      { id: 'shirt', label: 'Shirt', path: 'Chest/shirt.vrm' },
      { id: 'robe', label: 'Robe', path: 'Chest/robe.vrm' },
      { id: 'linen_robe', label: 'Linen Robe', path: 'Chest/linen_robe.vrm' },
      { id: 'silk_robe', label: 'Silk Robe', path: 'Chest/silk_robe.vrm' },
      { id: 'leather_armor', label: 'Leather Armor', path: 'Chest/leather_armor.vrm' },
      { id: 'chain_mail', label: 'Chain Mail', path: 'Chest/chain_mail.vrm' },
      { id: 'plate_mail', label: 'Plate Mail', path: 'Chest/plate_mail.vrm' },
      { id: 'divine_robe', label: 'Divine Robe', path: 'Chest/divine_robe.vrm' },
      { id: 'ring_mail', label: 'Ring Mail', path: 'Chest/ring_mail.vrm' },
      { id: 'hard_leather_armor', label: 'Hard Leather', path: 'Chest/hard_leather_armor.vrm' },
      { id: 'studded_leather', label: 'Studded Leather', path: 'Chest/studded_leather_armor.vrm' },
      { id: 'holy_chestplate', label: 'Holy Chestplate', path: 'Chest/holy_chestplate.vrm' },
      { id: 'ornate_chestplate', label: 'Ornate Chestplate', path: 'Chest/ornate_chestplate.vrm' },
      { id: 'demon_husk', label: 'Demon Husk', path: 'Chest/demon_husk.vrm' },
      { id: 'dragonskin', label: 'Dragonskin Armor', path: 'Chest/dragonskin_armor.vrm' },
    ],
    waist: [
      { id: 'leather_belt', label: 'Leather Belt', path: 'Waist/leather_belt.vrm' },
      { id: 'sash', label: 'Sash', path: 'Waist/sash.vrm' },
      { id: 'linen_sash', label: 'Linen Sash', path: 'Waist/linen_sash.vrm' },
      { id: 'silk_sash', label: 'Silk Sash', path: 'Waist/silk_sash.vrm' },
      { id: 'wool_sash', label: 'Wool Sash', path: 'Waist/wool_sash.vrm' },
      { id: 'heavy_belt', label: 'Heavy Belt', path: 'Waist/heavy_belt.vrm' },
      { id: 'hard_leather_belt', label: 'Hard Leather Belt', path: 'Waist/hard_leather_belt.vrm' },
      { id: 'studded_leather_belt', label: 'Studded Belt', path: 'Waist/studded_leather_belt.vrm' },
      { id: 'mesh_belt', label: 'Mesh Belt', path: 'Waist/mesh_belt.vrm' },
      { id: 'ornate_belt', label: 'Ornate Belt', path: 'Waist/ornate_belt.vrm' },
      { id: 'war_belt', label: 'War Belt', path: 'Waist/war_belt.vrm' },
      { id: 'plated_belt', label: 'Plated Belt', path: 'Waist/plated_blet.vrm' },
      { id: 'demonhide_belt', label: 'Demonhide Belt', path: 'Waist/demonhide_belt.vrm' },
      { id: 'dragonskin_belt', label: 'Dragonskin Belt', path: 'Waist/dragonskin_belt.vrm' },
      { id: 'brightsilk_sash', label: 'Brightsilk Sash', path: 'Waist/brightsilk_sash.vrm' },
    ],
    shoes: [
      { id: 'shoes', label: 'Shoes', path: 'Shoes/shoes.vrm' },
      { id: 'linen_shoes', label: 'Linen Shoes', path: 'Shoes/linen_shoes.vrm' },
      { id: 'wool_shoes', label: 'Wool Shoes', path: 'Shoes/wool_shoes.vrm' },
      { id: 'leather_boots', label: 'Leather Boots', path: 'Shoes/leather_boots.vrm' },
      { id: 'hard_leather_boots', label: 'Hard Leather Boots', path: 'Shoes/hard_leather_boots.vrm' },
      { id: 'heavy_boots', label: 'Heavy Boots', path: 'Shoes/heavy_boots.vrm' },
      { id: 'chain_boots', label: 'Chain Boots', path: 'Shoes/chain_boots.vrm' },
      { id: 'greaves', label: 'Greaves', path: 'Shoes/greaves.vrm' },
      { id: 'silk_slippers', label: 'Silk Slippers', path: 'Shoes/silk_slippers.vrm' },
      { id: 'divine_slippers', label: 'Divine Slippers', path: 'Shoes/divine_slippers.vrm' },
      { id: 'studded_leather_boots', label: 'Studded Boots', path: 'Shoes/studded_leather_boots.vrm' },
      { id: 'ornate_greaves', label: 'Ornate Greaves', path: 'Shoes/ornate_greaves.vrm' },
      { id: 'holy_greaves', label: 'Holy Greaves', path: 'Shoes/holy_greaves.vrm' },
      { id: 'demonhide_boots', label: 'Demonhide Boots', path: 'Shoes/demonhide_boots.vrm' },
      { id: 'dragonskin_boots', label: 'Dragonskin Boots', path: 'Shoes/dragonskin_boots.vrm' },
    ],
    head: [
      { id: 'cap', label: 'Cap', path: 'Head/cap.vrm' },
      { id: 'leather_cap', label: 'Leather Cap', path: 'Head/leather_cap.vrm' },
      { id: 'war_cap', label: 'War Cap', path: 'Head/war_cap.vrm' },
      { id: 'hood', label: 'Hood', path: 'Head/hood.vrm' },
      { id: 'linen_hood', label: 'Linen Hood', path: 'Head/linen_hood.vrm' },
      { id: 'silk_hood', label: 'Silk Hood', path: 'Head/silk_hood.vrm' },
      { id: 'divine_hood', label: 'Divine Hood', path: 'Head/divine_hood.vrm' },
      { id: 'helm', label: 'Helm', path: 'Head/helm.vrm' },
      { id: 'full_helm', label: 'Full Helm', path: 'Head/full_helm.vrm' },
      { id: 'great_helm', label: 'Great Helm', path: 'Head/great_helm.vrm' },
      { id: 'ornate_helm', label: 'Ornate Helm', path: 'Head/ornate_helm.vrm' },
      { id: 'ancient_helm', label: 'Ancient Helm', path: 'Head/ancient_helm.vrm' },
      { id: 'crown', label: 'Crown', path: 'Head/crown.vrm' },
      { id: 'dragons_crown', label: "Dragon's Crown", path: 'Head/dragons_crown.vrm' },
      { id: 'demon_crown', label: 'Demon Crown', path: 'Head/demon_crown.vrm' },
    ],
    hands: [
      { id: 'gloves', label: 'Gloves', path: 'Hands/gloves.vrm' },
      { id: 'linen_gloves', label: 'Linen Gloves', path: 'Hands/linen_gloves.vrm' },
      { id: 'leather_gloves', label: 'Leather Gloves', path: 'Hands/leather_gloves.vrm' },
      { id: 'silk_gloves', label: 'Silk Gloves', path: 'Hands/silk_gloves.vrm' },
      { id: 'wool_gloves', label: 'Wool Gloves', path: 'Hands/wool_gloves.vrm' },
      { id: 'heavy_gloves', label: 'Heavy Gloves', path: 'Hands/heavy_gloves.vrm' },
      { id: 'chain_gloves', label: 'Chain Gloves', path: 'Hands/chain_gloves.vrm' },
      { id: 'gauntlets', label: 'Gauntlets', path: 'Hands/gauntlets.vrm' },
      { id: 'hard_leather_glove', label: 'Hard Leather', path: 'Hands/hard_leather_glove.vrm' },
      { id: 'studded_leather', label: 'Studded Leather', path: 'Hands/studded_leather_gloves.vrm' },
      { id: 'ornate_gloves', label: 'Ornate Gloves', path: 'Hands/ornate_gloves.vrm' },
      { id: 'holy_gauntlets', label: 'Holy Gauntlets', path: 'Hands/holy_gauntlets.vrm' },
      { id: 'divine_gloves', label: 'Divine Gloves', path: 'Hands/divine_gloves.vrm' },
      { id: 'demon_hands', label: 'Demon Hands', path: 'Hands/demon_hands.vrm' },
      { id: 'dragonscale', label: 'Dragonscale', path: 'Hands/dragonscale_gloves.vrm' },
    ],
    neck: [
      { id: 'necklace', label: 'Necklace', path: 'Neck/necklace.vrm' },
      { id: 'amulet', label: 'Amulet', path: 'Neck/amulet.vrm' },
      { id: 'pendant', label: 'Pendant', path: 'Neck/pendant.vrm' },
    ],
  };
}
