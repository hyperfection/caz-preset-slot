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
let _currentVRM = null;
let _materials = { skin: [], hair: [], top: [], bottom: [], iris: [], shoe: [] };
const _modelCache = {};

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
  const gNoseZ = 0.10 * S;  // further out in front of VRM face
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
      const isOutline = n.includes('outline');

      // VRoid naming: F00_000_00_Body_00_SKIN, F00_006_01_Tops_01_CLOTH, etc.
      if (n.includes('_skin') && (n.includes('body') || n.includes('face'))) {
        mats.skin.push(mat);
      } else if (n.includes('_hair') || n.includes('hair')) {
        mats.hair.push(mat);
      } else if (n.includes('tops') && (n.includes('_cloth') || isOutline)) {
        mats.top.push(mat);
      } else if (n.includes('bottoms') && (n.includes('_cloth') || isOutline)) {
        mats.bottom.push(mat);
      } else if (n.includes('shoes') && (n.includes('_cloth') || isOutline)) {
        mats.shoe.push(mat);
      } else if (n.includes('eyeiris')) {
        mats.iris.push(mat);
      }
    });
  });

  console.log('All VRM material names:', allMatNames);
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

// ===== Main API =====

export async function createCharacter(parentGroup, hairStyle = 'bob', gender = 'female') {
  // Dispose old
  parentGroup.traverse(c => {
    if (c.geometry) c.geometry.dispose();
    if (c.material) { (Array.isArray(c.material) ? c.material : [c.material]).forEach(m => m?.dispose?.()); }
  });
  parentGroup.clear();

  // AvatarSample_A = female with clothes, Sakurada_Fumiriya = male with clothes
  const modelPath = gender === 'male'
    ? 'models/vrm-samples-master/vroid/beta/Sakurada_Fumiriya.vrm'
    : 'models/vrm-samples-master/vroid/stable/AvatarSample_A.vrm';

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

        // Collect materials for color changing
        _materials = collectMaterials(vrm);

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
    // Standard PBR color
    if (mat.color) mat.color.copy(isOutline ? dark : c);
    // MToon v1 uniforms
    if (mat.uniforms?.litFactor) mat.uniforms.litFactor.value.copy(c);
    if (mat.uniforms?.shadeColorFactor) mat.uniforms.shadeColorFactor.value.copy(dark);
    if (mat.uniforms?.outlineColorFactor) mat.uniforms.outlineColorFactor.value.copy(dark);
    // MToon v0 (older VRM)
    if (mat.userData?.vrmMToonMaterial) {
      const mtoon = mat.userData.vrmMToonMaterial;
      if (mtoon.shadeColor) mtoon.shadeColor.copy(dark);
    }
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
export function setBodyScale(group, scaleX) {
  group.traverse(c => {
    if (c.isMesh && (c.name === 'torso' || c.name === 'hips' || c.name === 'upper-leg' || c.name === 'lower-leg' || c.name === 'outerwear')) {
      c.scale.set(scaleX, 1, scaleX);
    }
  });
}
