import * as THREE from 'three';

// ===== Helpers =====
function smoothProfile(controlPts, numSamples = 24) {
  const pts = [];
  for (let i = 0; i < numSamples; i++) {
    const t = i / (numSamples - 1);
    const totalLen = controlPts.length - 1;
    const idx = t * totalLen;
    const lo = Math.floor(idx);
    const hi = Math.min(lo + 1, totalLen);
    const frac = idx - lo;
    const r = controlPts[lo][0] + (controlPts[hi][0] - controlPts[lo][0]) * frac;
    const y = controlPts[lo][1] + (controlPts[hi][1] - controlPts[lo][1]) * frac;
    pts.push(new THREE.Vector2(Math.max(0, r), y));
  }
  return pts;
}

function lathe(controlPts, segments = 32, samples = 24, phiStart, phiLen) {
  return new THREE.LatheGeometry(smoothProfile(controlPts, samples), segments, phiStart, phiLen);
}

/** Add mesh to parent with position/rotation/scale/name/castShadow */
function addMesh(parent, geo, mat, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (opts.pos) m.position.set(...opts.pos);
  if (opts.rot) m.rotation.set(...opts.rot);
  if (opts.scl) m.scale.set(...opts.scl);
  if (opts.name) m.name = opts.name;
  if (opts.shadow) m.castShadow = true;
  parent.add(m);
  return m;
}

// ===== Materials =====
function createMaterials() {
  return {
    skin: new THREE.MeshStandardMaterial({ color: 0xf5d0b8, roughness: 0.5, metalness: 0.01 }),
    skinSoft: new THREE.MeshStandardMaterial({ color: 0xf0c8ae, roughness: 0.45, metalness: 0.01 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x1c1318, roughness: 0.32, metalness: 0.05 }),
    eyeWhite: new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.2 }),
    iris: new THREE.MeshStandardMaterial({ color: 0x4a2a15, roughness: 0.15, metalness: 0.05 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.05 }),
    lip: new THREE.MeshStandardMaterial({ color: 0xd08888, roughness: 0.35, metalness: 0.01 }),
    brow: new THREE.MeshStandardMaterial({ color: 0x221520, roughness: 0.45 }),
    lash: new THREE.MeshStandardMaterial({ color: 0x15101a, roughness: 0.4 }),
    topCloth: new THREE.MeshStandardMaterial({ color: 0xf5f0eb, roughness: 0.6, side: THREE.DoubleSide }),
    bottomCloth: new THREE.MeshStandardMaterial({ color: 0x48443e, roughness: 0.65, side: THREE.DoubleSide }),
    shoe: new THREE.MeshStandardMaterial({ color: 0xeee8e2, roughness: 0.55 }),
    sole: new THREE.MeshStandardMaterial({ color: 0xccc5be, roughness: 0.8 }),
  };
}

// Head center Y - all face/hair positions relative to this
const HY = 1.50;

// ===== HEAD =====
function createHead(group, mats) {
  const geo = new THREE.SphereGeometry(1, 64, 64);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    y *= 1.08;
    if (y < 0) { const t = Math.pow(Math.abs(y), 0.7); x *= 1 - t * 0.28; z *= 1 - t * 0.12; }
    if (y < -0.65) { const t = (Math.abs(y) - 0.65) / 0.43; x *= 1 - t * 0.35; z *= 1 - t * 0.15; }
    if (z < -0.4) z *= 0.94;
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  addMesh(group, geo, mats.skin, { pos: [0, HY, 0], scl: [0.105, 0.108, 0.10], name: 'head', shadow: true });
  createFace(group, mats);
}

function createFace(group, mats) {
  const ey = HY + 0.01, ez = 0.098; // pushed forward so eyes aren't buried

  for (const s of [-1, 1]) {
    const x = s * 0.036;
    const wg = new THREE.SphereGeometry(0.014, 20, 14); wg.scale(1.6, 0.85, 0.35);
    addMesh(group, wg, mats.eyeWhite, { pos: [x, ey, ez], name: `eye-white-${s > 0 ? 'r' : 'l'}` });
    addMesh(group, new THREE.CircleGeometry(0.010, 20), mats.iris, { pos: [x, ey, ez + 0.006], name: `iris-${s > 0 ? 'r' : 'l'}` });
    addMesh(group, new THREE.CircleGeometry(0.0045, 16), mats.pupil, { pos: [x, ey, ez + 0.0065] });
    const hm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0 });
    addMesh(group, new THREE.CircleGeometry(0.002, 10), hm, { pos: [x + s * 0.003, ey + 0.003, ez + 0.007] });
    const lg = new THREE.TorusGeometry(0.018, 0.0015, 4, 24, Math.PI);
    const lid = addMesh(group, lg, mats.lash, { pos: [x, ey + 0.005, ez + 0.002] });
    lid.rotation.z = Math.PI; lid.scale.set(1.25, 0.55, 0.25);
    const cg = new THREE.TorusGeometry(0.020, 0.0008, 4, 20, Math.PI);
    const cr = addMesh(group, cg, mats.skinSoft, { pos: [x, ey + 0.012, ez] });
    cr.rotation.z = Math.PI; cr.scale.set(1.1, 0.35, 0.15);
  }

  for (const s of [-1, 1]) {
    const bg = new THREE.CylinderGeometry(0.003, 0.001, 0.030, 8); bg.rotateZ(Math.PI / 2);
    const b = addMesh(group, bg, mats.brow, { pos: [s * 0.036, HY + 0.032, 0.085], name: `eyebrow-${s > 0 ? 'r' : 'l'}` });
    b.rotation.y = s * 0.1; b.rotation.z = s * -0.12;
  }

  const ng = new THREE.SphereGeometry(0.009, 12, 12); ng.scale(1, 0.65, 0.7);
  addMesh(group, ng, mats.skin, { pos: [0, HY - 0.025, 0.105] });
  const nbg = new THREE.CylinderGeometry(0.004, 0.006, 0.02, 8);
  const nb = addMesh(group, nbg, mats.skin, { pos: [0, HY - 0.012, 0.098] });
  nb.rotation.x = 0.25;

  const ulg = new THREE.SphereGeometry(0.012, 16, 10); ulg.scale(1.4, 0.35, 0.3);
  addMesh(group, ulg, mats.lip, { pos: [0, HY - 0.043, 0.098], name: 'upper-lip' });
  const llg = new THREE.SphereGeometry(0.010, 16, 10); llg.scale(1.3, 0.38, 0.28);
  addMesh(group, llg, mats.lip, { pos: [0, HY - 0.049, 0.097], name: 'lower-lip' });

  for (const s of [-1, 1]) {
    const eg = new THREE.SphereGeometry(0.014, 10, 10); eg.scale(0.4, 1, 0.55);
    addMesh(group, eg, mats.skin, { pos: [s * 0.108, HY - 0.005, -0.005], name: `ear-${s > 0 ? 'r' : 'l'}` });
  }
}

// ===== NECK =====
function createNeck(group, mats) {
  // Short neck: height 0.07, bridging head bottom (~HY-0.108=1.392) to torso top (1.42)
  const neckGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.07, 20);
  addMesh(group, neckGeo, mats.skin, { pos: [0, 1.40, 0], name: 'neck', shadow: true });
}

// ===== HAIR STYLE SYSTEM =====
// Each style is a builder function that populates a hair group

function hairCap(hg, mat) {
  const geo = new THREE.SphereGeometry(0.118, 48, 48);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    x *= 1.06; z *= 1.04; y *= 1.02;
    if (y < 0.02 && z > 0) { const pull = Math.max(0, 1 - y / 0.02); z *= Math.max(0, 1 - pull * 0.95); x *= Math.max(0.2, 1 - pull * 0.5); }
    if (y < -0.03 && z > -0.02) z = Math.min(z, -0.02);
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  addMesh(hg, geo, mat, { pos: [0, HY + 0.03, -0.005], shadow: true });
}

function hairBack(hg, mat, stretch = 1.8) {
  const geo = new THREE.SphereGeometry(0.13, 32, 32);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (z > 0.02) { z = 0.02; x *= 0.3; }
    if (y < 0) { y *= stretch; x *= 1 - Math.abs(y) * 0.15; }
    if (y < -0.15) { const t = (Math.abs(y) - 0.15) / 0.1; x *= Math.max(0.5, 1 - t * 0.4); z *= Math.max(0.5, 1 - t * 0.3); }
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  addMesh(hg, geo, mat, { pos: [0, HY - 0.02, -0.02], shadow: true });
}

function hairSides(hg, mat, len = 0.19, spread = 0.04) {
  for (const s of [-1, 1]) {
    const geo = new THREE.CylinderGeometry(0.025, 0.015, len, 12);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (y < 0) { x += Math.abs(y) * spread * s; z += Math.abs(y) * 0.03; }
      z *= 1.6; x *= 0.8;
      p.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    addMesh(hg, geo, mat, { pos: [s * 0.10, HY - 0.06, 0.01], shadow: true });
  }
}

function hairBangs(hg, mat, arc = 0.84) {
  const geo = new THREE.CylinderGeometry(0.09, 0.09, 0.018, 32, 1, true, -Math.PI * arc / 2, Math.PI * arc);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { if (p.getZ(i) < 0.04) p.setZ(i, 0.04); }
  geo.computeVertexNormals();
  addMesh(hg, geo, mat, { pos: [0, HY + 0.035, 0.02], shadow: true });
}

// --- Style: Bob (default female) ---
function buildHairBob(hg, mat) {
  hairCap(hg, mat);
  hairBack(hg, mat, 1.8);
  hairSides(hg, mat, 0.19, 0.04);
  hairBangs(hg, mat, 0.84);
}

// --- Style: Long straight ---
function buildHairLong(hg, mat) {
  hairCap(hg, mat);
  hairBack(hg, mat, 3.0); // longer back
  hairSides(hg, mat, 0.28, 0.03); // longer sides
  hairBangs(hg, mat, 0.84);
}

// --- Style: Ponytail ---
function buildHairPonytail(hg, mat) {
  hairCap(hg, mat);
  // Short back (gathered)
  hairBack(hg, mat, 0.8);
  // Ponytail tail
  const tailGeo = new THREE.CylinderGeometry(0.025, 0.012, 0.22, 10);
  const tp = tailGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    let x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i);
    if (y < 0) { z -= Math.abs(y) * 0.15; } // curve backward
    tp.setXYZ(i, x, y, z);
  }
  tailGeo.computeVertexNormals();
  const tail = addMesh(hg, tailGeo, mat, { pos: [0, HY - 0.08, -0.10], shadow: true });
  tail.rotation.x = 0.4;
  // Hair tie
  addMesh(hg, new THREE.TorusGeometry(0.02, 0.004, 6, 16), mat, { pos: [0, HY - 0.04, -0.09] });
  hairBangs(hg, mat, 0.84);
}

// --- Style: Wavy ---
function buildHairWavy(hg, mat) {
  hairCap(hg, mat);
  hairBack(hg, mat, 2.2);
  // Wavy side strands (wider, more spread)
  for (const s of [-1, 1]) {
    const geo = new THREE.CylinderGeometry(0.028, 0.018, 0.22, 12);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (y < 0) {
        x += Math.abs(y) * 0.06 * s;
        z += Math.sin(y * 20) * 0.008; // wave
        z += Math.abs(y) * 0.04;
      }
      z *= 1.5; x *= 0.85;
      p.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    addMesh(hg, geo, mat, { pos: [s * 0.10, HY - 0.05, 0.015], shadow: true });
  }
  hairBangs(hg, mat, 0.7);
}

// --- Style: Short crop (male) ---
function buildHairShortCrop(hg, mat) {
  const geo = new THREE.SphereGeometry(0.115, 40, 40);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    x *= 1.04; z *= 1.02; y *= 1.01;
    // Remove front below forehead (face area)
    if (y < 0.03 && z > 0) {
      const pull = Math.max(0, 1 - y / 0.03);
      z *= Math.max(0, 1 - pull * 0.95);
      x *= Math.max(0.15, 1 - pull * 0.6);
    }
    // Trim below ears
    if (y < -0.04) { y = -0.04; }
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  addMesh(hg, geo, mat, { pos: [0, HY + 0.02, -0.003], shadow: true });
}

// --- Style: Buzz cut (male) ---
function buildHairBuzz(hg, mat) {
  const geo = new THREE.SphereGeometry(0.112, 40, 40);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    x *= 1.02; z *= 1.01;
    // Remove front below forehead
    if (y < 0.03 && z > 0) {
      const pull = Math.max(0, 1 - y / 0.03);
      z *= Math.max(0, 1 - pull * 0.95);
      x *= Math.max(0.15, 1 - pull * 0.6);
    }
    if (y < -0.03) y = -0.03;
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  addMesh(hg, geo, mat, { pos: [0, HY + 0.02, -0.002], shadow: true });
}

// --- Style: Side part (male) ---
function buildHairSidePart(hg, mat) {
  hairCap(hg, mat);
  // Short back
  hairBack(hg, mat, 0.6);
  // Short side strands
  hairSides(hg, mat, 0.08, 0.02);
  // Side-swept bangs
  const geo = new THREE.CylinderGeometry(0.08, 0.08, 0.016, 24, 1, true, -Math.PI * 0.35, Math.PI * 0.7);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), z = p.getZ(i);
    if (z < 0.04) p.setZ(i, 0.04);
    // Sweep to one side
    p.setX(i, x + 0.015);
  }
  geo.computeVertexNormals();
  addMesh(hg, geo, mat, { pos: [0, HY + 0.035, 0.02], shadow: true });
}

// --- Style: Textured short (unisex) ---
function buildHairTexturedShort(hg, mat) {
  hairCap(hg, mat);
  hairBack(hg, mat, 0.9);
  hairSides(hg, mat, 0.10, 0.03);
  hairBangs(hg, mat, 0.6);
}

// Style registry
const HAIR_STYLES = {
  'bob':           buildHairBob,
  'long':          buildHairLong,
  'ponytail':      buildHairPonytail,
  'wavy':          buildHairWavy,
  'short-crop':    buildHairShortCrop,
  'buzz':          buildHairBuzz,
  'side-part':     buildHairSidePart,
  'textured':      buildHairTexturedShort,
};

function createHair(group, mats, styleName = 'bob') {
  const hg = new THREE.Group(); hg.name = 'hair-group';
  const builder = HAIR_STYLES[styleName] || HAIR_STYLES['bob'];
  builder(hg, mats.hair);
  group.add(hg);
}

// ===== BODY =====
function createBody(group, mats, gender = 'female') {
  const isMale = gender === 'male';

  // Female: narrow waist, wider hips, bust
  // Male: broader shoulders, straighter waist, no bust
  const profile = isMale ? [
    [0,    0],
    [0.04, 0.005],
    [0.08, 0.02],
    [0.10, 0.04],
    [0.105,0.07],     // hip (narrower than female)
    [0.105,0.10],
    [0.103,0.14],
    [0.10, 0.18],     // straighter waist
    [0.098,0.22],
    [0.096,0.24],     // less narrow waist
    [0.098,0.26],
    [0.102,0.30],
    [0.110,0.34],     // broader chest
    [0.118,0.37],     // wider shoulders
    [0.115,0.40],
    [0.098,0.44],
    [0.058,0.48],
    [0,    0.50],
  ] : [
    [0,    0],
    [0.04, 0.005],
    [0.08, 0.02],
    [0.10, 0.04],
    [0.108,0.07],
    [0.112,0.10],     // wider hips
    [0.108,0.14],
    [0.098,0.18],
    [0.085,0.22],
    [0.080,0.24],     // narrow waist
    [0.085,0.26],
    [0.095,0.30],
    [0.105,0.34],
    [0.108,0.37],
    [0.105,0.40],
    [0.09, 0.44],
    [0.055,0.48],
    [0,    0.50],
  ];

  const torsoGeo = lathe(profile, 32, 30);

  if (!isMale) {
    // Subtle bust shape on front (female only)
    const tp = torsoGeo.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      let x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i);
      if (y > 0.28 && y < 0.38 && z > 0) {
        const t = 1 - Math.abs(y - 0.33) / 0.05;
        if (t > 0) z += t * 0.008;
      }
      tp.setXYZ(i, x, y, z);
    }
  }
  torsoGeo.computeVertexNormals();
  addMesh(group, torsoGeo, mats.topCloth, { pos: [0, 0.92, 0], name: 'torso', shadow: true });

  // Collar
  addMesh(group, new THREE.TorusGeometry(0.050, 0.004, 6, 28), mats.topCloth, { pos: [0, 1.39, 0.005], name: 'collar' }).rotation.x = Math.PI / 2 + 0.05;
}

// ===== ARMS =====
function createArms(group, mats, gender = 'female') {
  const isMale = gender === 'male';
  const armScale = isMale ? 1.2 : 1.0; // male arms thicker
  const shoulderX = isMale ? 0.125 : 0.115;

  for (const s of [-1, 1]) {
    const ag = new THREE.Group(); ag.name = `arm-${s > 0 ? 'r' : 'l'}`;
    addMesh(ag, new THREE.SphereGeometry(0.035 * armScale, 14, 14), mats.topCloth, { pos: [0, 0, 0] });
    addMesh(ag, new THREE.CylinderGeometry(0.033 * armScale, 0.027 * armScale, 0.16, 14), mats.topCloth, { pos: [0, -0.10, 0], name: 'upper-arm-sleeve' });
    addMesh(ag, new THREE.SphereGeometry(0.025 * armScale, 10, 10), mats.skin, { pos: [0, -0.20, 0] });
    addMesh(ag, new THREE.CylinderGeometry(0.024 * armScale, 0.018 * armScale, 0.18, 14), mats.skin, { pos: [0, -0.31, 0], shadow: true });
    addMesh(ag, new THREE.SphereGeometry(0.016 * armScale, 10, 10), mats.skin, { pos: [0, -0.42, 0] });
    const hg = new THREE.SphereGeometry(0.016 * armScale, 10, 10); hg.scale(0.9, 1.3, 0.5);
    addMesh(ag, hg, mats.skin, { pos: [0, -0.45, 0.003] });
    ag.position.set(s * shoulderX, 1.33, 0); ag.rotation.z = s * 0.08; ag.rotation.x = 0.02;
    group.add(ag);
  }
}

// ===== LEGS =====
// Torso now includes hips. Legs start at crotch level (y=0.92)
function createLegs(group, mats) {
  // Hips/waist band (overlaps torso bottom for seamless transition)
  const hipGeo = lathe([
    [0, 0], [0.108, 0.005], [0.112, 0.03], [0.108, 0.06],
    [0.10, 0.09], [0.04, 0.11], [0, 0.115],
  ], 24, 16);
  addMesh(group, hipGeo, mats.bottomCloth, { pos: [0, 0.92, 0], name: 'hips', shadow: true });

  for (const s of [-1, 1]) {
    const lg = new THREE.Group(); lg.name = `leg-${s > 0 ? 'r' : 'l'}`;

    // Thigh
    addMesh(lg, new THREE.CylinderGeometry(0.055, 0.042, 0.30, 16), mats.bottomCloth, { pos: [0, -0.15, 0], name: 'upper-leg', shadow: true });
    // Knee
    const kg = new THREE.SphereGeometry(0.040, 12, 12); kg.scale(1, 0.6, 0.95);
    addMesh(lg, kg, mats.bottomCloth, { pos: [0, -0.30, 0] });
    // Calf
    addMesh(lg, new THREE.CylinderGeometry(0.042, 0.035, 0.30, 16), mats.bottomCloth, { pos: [0, -0.47, 0], name: 'lower-leg', shadow: true });
    // Ankle
    addMesh(lg, new THREE.CylinderGeometry(0.030, 0.028, 0.04, 12), mats.bottomCloth, { pos: [0, -0.64, 0] });

    // Shoe
    const shoeGeo = new THREE.SphereGeometry(0.038, 16, 12); shoeGeo.scale(0.9, 0.4, 1.5);
    const sp = shoeGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) { if (sp.getY(i) < -0.008) sp.setY(i, -0.008); }
    shoeGeo.computeVertexNormals();
    addMesh(lg, shoeGeo, mats.shoe, { pos: [0, -0.68, 0.015], name: 'shoe', shadow: true });

    // Sole
    const slg = new THREE.SphereGeometry(0.040, 14, 8); slg.scale(0.9, 0.15, 1.5);
    const slp = slg.attributes.position;
    for (let i = 0; i < slp.count; i++) { if (slp.getY(i) > 0) slp.setY(i, 0); }
    slg.computeVertexNormals();
    addMesh(lg, slg, mats.sole, { pos: [0, -0.688, 0.015] });

    lg.position.set(s * 0.048, 0.92, 0);
    group.add(lg);
  }
}

// ===== OUTERWEAR (open-front jacket layered over torso) =====
function createOuterwear(group, mats) {
  const outerMat = new THREE.MeshStandardMaterial({ color: 0xd2b48c, roughness: 0.6, side: THREE.DoubleSide });

  // Jacket body - lathe with front cut open
  // Use phiStart/phiLength to only cover sides+back (skip front ~100°)
  const outerGeo = lathe([
    [0.005,0],[0.08,0.02],[0.108,0.05],[0.115,0.08],[0.118,0.12],
    [0.115,0.16],[0.105,0.20],[0.095,0.24],[0.090,0.26],[0.093,0.28],
    [0.100,0.32],[0.112,0.34],[0.118,0.37],[0.115,0.40],[0.100,0.44],
    [0.065,0.48],[0.005,0.50],
  ], 28, 24, Math.PI * 0.15, Math.PI * 1.7); // skip front ~54° (0.15π to 1.85π)

  const outer = addMesh(group, outerGeo, outerMat, { pos: [0, 0.92, 0], name: 'outerwear', shadow: true });
  outer.visible = false;

  // Front lapel edges (two vertical strips on each side of the opening)
  for (const s of [-1, 1]) {
    const lapelGeo = new THREE.BoxGeometry(0.015, 0.35, 0.01);
    const lapel = addMesh(group, lapelGeo, outerMat, { pos: [s * 0.06, 1.18, 0.09], name: 'outerwear-lapel' });
    lapel.visible = false;
  }

  // Sleeves
  for (const s of [-1, 1]) {
    const sleeveGeo = new THREE.CylinderGeometry(0.040, 0.033, 0.22, 14);
    const sleeve = addMesh(group, sleeveGeo, outerMat, { pos: [s * 0.12, 1.23, 0], name: 'outerwear-sleeve' });
    sleeve.rotation.z = s * 0.08;
    sleeve.visible = false;
  }
}

// ===== GLASSES =====
function createGlasses(group) {
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3, metalness: 0.5 });
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.6 });

  const gg = new THREE.Group(); gg.name = 'glasses-group';

  // Lenses - pushed forward (z=0.115)
  const gz = 0.115;
  for (const s of [-1, 1]) {
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.002, 6, 20), glassMat);
    frame.position.set(s * 0.032, HY + 0.01, gz);
    frame.name = 'glasses-frame';
    gg.add(frame);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.017, 20), lensMat);
    lens.position.set(s * 0.032, HY + 0.01, gz + 0.001);
    lens.name = 'glasses-lens';
    gg.add(lens);
  }
  // Bridge
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.02, 6), glassMat);
  bridge.position.set(0, HY + 0.015, gz);
  bridge.rotation.z = Math.PI / 2;
  bridge.name = 'glasses-bridge';
  gg.add(bridge);
  // Arms (temples)
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.10, 5), glassMat);
    arm.position.set(s * 0.05, HY + 0.01, gz - 0.05);
    arm.rotation.x = Math.PI / 2 - 0.15;
    arm.name = 'glasses-arm';
    gg.add(arm);
  }

  gg.visible = false;
  group.add(gg);
}

// ===== HEADSET =====
function createHeadset(group) {
  const hsMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.4, metalness: 0.1 });

  const hg = new THREE.Group(); hg.name = 'headset-group';

  // Headband (arc over head)
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.006, 8, 32, Math.PI), hsMat);
  band.position.set(0, HY + 0.05, 0);
  band.rotation.z = Math.PI;
  band.name = 'headset-band';
  hg.add(band);

  // Ear cups
  for (const s of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.015, 16), hsMat);
    cup.position.set(s * 0.112, HY - 0.01, 0);
    cup.rotation.z = Math.PI / 2;
    cup.name = 'headset-cup';
    hg.add(cup);
    // Pad
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 16),
      new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.7 }));
    pad.position.set(s * 0.105, HY - 0.01, 0);
    pad.rotation.z = Math.PI / 2;
    pad.name = 'headset-pad';
    hg.add(pad);
  }

  hg.visible = false;
  group.add(hg);

  // --- Ribbon / Bow (separate group) ---
  const rg = new THREE.Group(); rg.name = 'ribbon-group';
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xf0a0b0, roughness: 0.5 });

  // Headband
  const rband = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.004, 6, 32, Math.PI), ribbonMat);
  rband.position.set(0, HY + 0.04, 0);
  rband.rotation.z = Math.PI;
  rband.name = 'ribbon-band';
  rg.add(rband);

  // Bow loops (two rounded triangular shapes)
  for (const s of [-1, 1]) {
    const loopGeo = new THREE.SphereGeometry(0.02, 12, 12);
    loopGeo.scale(1.2, 0.7, 0.5);
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    loop.position.set(s * 0.03 + 0.10, HY + 0.04, 0.01);
    loop.rotation.z = s * 0.3;
    loop.name = 'ribbon-loop';
    rg.add(loop);
  }
  // Bow center knot
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), ribbonMat);
  knot.position.set(0.10, HY + 0.04, 0.015);
  knot.name = 'ribbon-knot';
  rg.add(knot);

  rg.visible = false;
  group.add(rg);
}

// ===== EXPORT =====
let _currentMats = null;

export function createCharacter(parentGroup, hairStyle = 'bob', gender = 'female') {
  parentGroup.traverse(c => {
    if (c.geometry) c.geometry.dispose();
    if (c.material) { (Array.isArray(c.material) ? c.material : [c.material]).forEach(m => m?.dispose?.()); }
  });
  parentGroup.clear();
  const mats = createMaterials();
  _currentMats = mats;
  createHead(parentGroup, mats);
  createNeck(parentGroup, mats);
  createHair(parentGroup, mats, hairStyle);
  createBody(parentGroup, mats, gender);
  createArms(parentGroup, mats, gender);
  createOuterwear(parentGroup, mats);
  createGlasses(parentGroup);
  createHeadset(parentGroup);
  createLegs(parentGroup, mats);
  return { mats };
}

export function setHairStyle(group, styleName, color) {
  // Remove existing hair group
  const oldHair = group.getObjectByName('hair-group');
  if (oldHair) {
    oldHair.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose?.(); });
    group.remove(oldHair);
  }
  // Build new
  const mat = _currentMats?.hair || new THREE.MeshStandardMaterial({ color: 0x1c1318, roughness: 0.32, metalness: 0.05 });
  const hg = new THREE.Group(); hg.name = 'hair-group';
  const builder = HAIR_STYLES[styleName] || HAIR_STYLES['bob'];
  builder(hg, mat);
  group.add(hg);
  // Apply color if provided
  if (color !== undefined) changeHairColor(group, color);
}

// ===== CUSTOMIZATION API =====
export function changeHairColor(group, color) {
  group.traverse(c => { if (c.isMesh && (c.parent?.name === 'hair-group' || c.name?.startsWith('hair-') || c.name === 'bangs')) { c.material = c.material.clone(); c.material.color.setHex(color); } });
}
export function changeTopColor(group, color) {
  group.traverse(c => { if (c.isMesh && (c.name === 'torso' || c.name === 'collar' || c.name === 'upper-arm-sleeve')) { c.material = c.material.clone(); c.material.color.setHex(color); } });
}
export function changeBottomColor(group, color) {
  group.traverse(c => { if (c.isMesh && (c.name === 'hips' || c.name === 'upper-leg' || c.name === 'lower-leg')) { c.material = c.material.clone(); c.material.color.setHex(color); } });
}
export function changeShoeColor(group, color) {
  group.traverse(c => { if (c.isMesh && c.name === 'shoe') { c.material = c.material.clone(); c.material.color.setHex(color); } });
}
export function changeSkinColor(group, color) {
  group.traverse(c => { if (c.isMesh && (c.name === 'head' || c.name === 'neck' || c.name?.startsWith('ear'))) { c.material = c.material.clone(); c.material.color.setHex(color); } });
}
export function changeIrisColor(group, color) {
  group.traverse(c => { if (c.isMesh && c.name?.startsWith('iris-')) { c.material = c.material.clone(); c.material.color.setHex(color); } });
}
export function changeOuterwearColor(group, color) {
  group.traverse(c => {
    if (c.isMesh && (c.name === 'outerwear' || c.name === 'outerwear-sleeve' || c.name === 'outerwear-lapel')) {
      c.material = c.material.clone();
      c.material.color.setHex(color);
      c.visible = true;
    }
  });
}
export function hideOuterwear(group) {
  group.traverse(c => {
    if (c.isMesh && (c.name === 'outerwear' || c.name === 'outerwear-sleeve' || c.name === 'outerwear-lapel')) c.visible = false;
  });
}
export function showGlasses(group, color) {
  group.traverse(c => {
    if (c.name === 'glasses-group') c.visible = true;
    if (c.isMesh && (c.name === 'glasses-frame' || c.name === 'glasses-bridge' || c.name === 'glasses-arm')) {
      c.material = c.material.clone(); c.material.color.setHex(color);
    }
    if (c.isMesh && c.name === 'glasses-lens') {
      c.material = c.material.clone();
      // Darken lens based on frame color
      c.material.color.setHex(0x222222);
    }
  });
}
export function hideGlasses(group) {
  group.traverse(c => { if (c.name === 'glasses-group') c.visible = false; });
}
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
export function setBodyScale(group, scaleX) {
  // Scale torso, hips, legs horizontally (X and Z) - Y stays the same
  group.traverse(c => {
    if (c.isMesh && (c.name === 'torso' || c.name === 'hips' || c.name === 'upper-leg' || c.name === 'lower-leg' || c.name === 'outerwear')) {
      c.scale.set(scaleX, 1, scaleX);
    }
  });
}
