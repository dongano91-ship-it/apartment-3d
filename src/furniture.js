import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MAT } from "./materials.js";
import { artwork, rug as rugTex } from "./textures.js";

/* ------------------------------------------------------------------ */
/*  primitives                                                        */
/* ------------------------------------------------------------------ */

export function addBox(g, w, h, d, mat, x = 0, y = 0, z = 0, ry = 0) {
  const bevel = Math.min(0.0045, Math.min(w, h, d) * 0.16);
  const geo =
    bevel > 0.0006
      ? new RoundedBoxGeometry(w, h, d, 1, bevel)
      : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

export function addCyl(g, rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

export function addRound(g, w, h, d, r, mat, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

function addPlane(g, w, h, mat, x, y, z, ry = 0, rx = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  m.receiveShadow = true;
  g.add(m);
  return m;
}

/* ------------------------------------------------------------------ */
/*  soft furniture                                                    */
/* ------------------------------------------------------------------ */

export function sofa(g, x, z, rot, width = 2.1, mat = MAT.boucle) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  const depth = 0.92;
  const seatH = 0.42;

  // base
  addRound(gg, width, 0.24, depth, 0.04, mat, 0, 0.26, 0);
  // legs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addCyl(gg, 0.022, 0.018, 0.14, MAT.blackMetal, sx * (width / 2 - 0.08), 0.07, sz * (depth / 2 - 0.08), 8);
    }
  }
  // seat cushions
  const cw = width / 2 - 0.06;
  for (const sx of [-1, 1]) {
    addRound(gg, cw, 0.16, depth - 0.34, 0.075, mat, sx * (cw / 2 + 0.02), seatH + 0.02, 0.06);
  }
  // back
  addRound(gg, width, 0.7, 0.22, 0.09, mat, 0, 0.6, -depth / 2 + 0.11);
  // back cushions
  for (const sx of [-1, 1]) {
    addRound(gg, cw - 0.04, 0.42, 0.15, 0.06, mat, sx * (cw / 2 + 0.02), 0.56, -depth / 2 + 0.25);
  }
  // arms
  for (const sx of [-1, 1]) {
    addRound(gg, 0.2, 0.55, depth - 0.06, 0.07, mat, sx * (width / 2 - 0.1), 0.42, 0);
  }
  // throw pillows
  addRound(gg, 0.42, 0.42, 0.13, 0.06, MAT.sage, -width / 2 + 0.48, 0.62, -0.12, 0.25);
  addRound(gg, 0.38, 0.38, 0.12, 0.06, MAT.creamLacquer, width / 2 - 0.52, 0.6, -0.1, -0.2);
  g.add(gg);
  return gg;
}

export function armchair(g, x, z, rot, mat = MAT.linen) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  const w = 0.78;
  const d = 0.8;
  addRound(gg, w, 0.2, d, 0.05, mat, 0, 0.28, 0);
  addRound(gg, w - 0.18, 0.14, d - 0.24, 0.06, mat, 0, 0.42, 0.06);
  addRound(gg, w, 0.62, 0.18, 0.08, mat, 0, 0.6, -d / 2 + 0.1);
  addRound(gg, 0.16, 0.5, d, 0.06, mat, -w / 2 + 0.08, 0.42, 0);
  addRound(gg, 0.16, 0.5, d, 0.06, mat, w / 2 - 0.08, 0.42, 0);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addCyl(gg, 0.02, 0.016, 0.18, MAT.walnut, sx * (w / 2 - 0.07), 0.09, sz * (d / 2 - 0.07), 8);
    }
  }
  g.add(gg);
  return gg;
}

export function bed(g, x, z, rot, width = 1.6, length = 2.05, { headboardMat = MAT.linen, throwMat = MAT.sage } = {}) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;

  // headboard
  addRound(gg, width + 0.14, 1.02, 0.1, 0.04, headboardMat, 0, 0.55, 0.03);
  // frame
  addBox(gg, width + 0.06, 0.22, length, MAT.oak, 0, 0.19, length / 2);
  // legs
  for (const sx of [-1, 1]) {
    addCyl(gg, 0.025, 0.02, 0.12, MAT.blackMetal, sx * (width / 2 - 0.05), 0.06, length - 0.15, 8);
    addCyl(gg, 0.025, 0.02, 0.12, MAT.blackMetal, sx * (width / 2 - 0.05), 0.06, 0.25, 8);
  }
  // mattress
  addRound(gg, width, 0.24, length - 0.12, 0.06, MAT.creamLacquer, 0, 0.42, length / 2);
  // duvet
  addRound(gg, width - 0.04, 0.1, length - 0.55, 0.05, MAT.linen, 0, 0.55, length / 2 + 0.18);
  // folded throw at foot
  addRound(gg, width - 0.02, 0.08, 0.5, 0.04, throwMat, 0, 0.6, length - 0.32);
  // pillows
  for (const sx of [-1, 1]) {
    addRound(gg, width / 2 - 0.14, 0.16, 0.34, 0.07, MAT.creamLacquer, sx * (width / 4), 0.62, 0.37, sx * 0.05);
  }
  addRound(gg, width * 0.62, 0.14, 0.3, 0.06, MAT.boucle, 0, 0.68, 0.3);
  g.add(gg);
  return gg;
}

export function wardrobe(g, x, z, rot, width, height = 2.4, depth = 0.62, mat = MAT.oak) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;

  addBox(gg, width, height, depth, mat, 0, height / 2, 0);
  // door seams + handles
  const doors = Math.max(2, Math.round(width / 0.55));
  const dw = width / doors;
  for (let i = 0; i < doors; i++) {
    const dx = -width / 2 + dw * (i + 0.5);
    addBox(gg, dw - 0.018, height - 0.06, 0.016, mat, dx, height / 2, depth / 2 + 0.012);
    addBox(gg, 0.012, 0.32, 0.03, MAT.blackMetal, dx + dw / 2 - 0.05, height / 2, depth / 2 + 0.03);
  }
  // top shadow line
  addBox(gg, width + 0.02, 0.02, depth + 0.02, MAT.blackMetal, 0, height + 0.01, 0);
  g.add(gg);
  return gg;
}

export function dresser(g, x, z, rot, width = 1.0, height = 0.78, depth = 0.45) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  addBox(gg, width, height - 0.12, depth, MAT.walnut, 0, (height - 0.12) / 2 + 0.12, 0);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addCyl(gg, 0.018, 0.014, 0.12, MAT.blackMetal, sx * (width / 2 - 0.05), 0.06, sz * (depth / 2 - 0.05), 8);
    }
  }
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    addBox(gg, width - 0.04, (height - 0.18) / rows - 0.012, 0.014, MAT.oakLight, 0, 0.18 + ((height - 0.18) / rows) * (r + 0.5), depth / 2 + 0.01);
    addBox(gg, 0.16, 0.018, 0.02, MAT.blackMetal, 0, 0.18 + ((height - 0.18) / rows) * (r + 0.5), depth / 2 + 0.03);
  }
  g.add(gg);
  return gg;
}

export function nightstand(g, x, z, rot = 0) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  addRound(gg, 0.46, 0.42, 0.4, 0.03, MAT.walnut, 0, 0.32, 0);
  addBox(gg, 0.4, 0.14, 0.34, MAT.oakLight, 0, 0.32, 0.01);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addCyl(gg, 0.016, 0.012, 0.2, MAT.blackMetal, sx * 0.18, 0.1, sz * 0.15, 8);
    }
  }
  g.add(gg);
  return gg;
}

export function desk(g, x, z, rot, width = 1.4, depth = 0.55, height = 0.74) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  addBox(gg, width, 0.04, depth, MAT.oak, 0, height, 0);
  for (const sx of [-1, 1]) {
    addBox(gg, 0.035, height, 0.035, MAT.blackMetal, sx * (width / 2 - 0.05), height / 2, -depth / 2 + 0.06);
    addBox(gg, 0.035, height, 0.035, MAT.blackMetal, sx * (width / 2 - 0.05), height / 2, depth / 2 - 0.06);
  }
  addBox(gg, width - 0.16, 0.06, 0.04, MAT.blackMetal, 0, height - 0.06, depth / 2 - 0.05);
  g.add(gg);
  return gg;
}

export function chair(g, x, z, rot, mat = MAT.oak) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  addRound(gg, 0.44, 0.05, 0.44, 0.02, mat, 0, 0.45, 0);
  addBox(gg, 0.4, 0.4, 0.05, mat, 0, 0.68, -0.2);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(gg, 0.03, 0.45, 0.03, MAT.blackMetal, sx * 0.18, 0.225, sz * 0.18);
    }
  }
  g.add(gg);
  return gg;
}

export function diningChair(g, x, z, rot, mat = MAT.oak) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  addRound(gg, 0.42, 0.055, 0.42, 0.03, MAT.boucle, 0, 0.44, 0);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addCyl(gg, 0.016, 0.013, 0.44, mat, sx * 0.17, 0.22, sz * 0.17, 8);
    }
  }
  // backrest
  addRound(gg, 0.4, 0.42, 0.045, 0.02, mat, 0, 0.68, -0.19);
  g.add(gg);
  return gg;
}

export function tableRound(g, x, z, radius = 0.56, height = 0.75) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  addCyl(gg, radius, radius, 0.045, MAT.walnut, 0, height, 0, 40);
  addCyl(gg, 0.055, 0.055, height - 0.06, MAT.blackMetal, 0, (height - 0.06) / 2, 0, 16);
  addCyl(gg, 0.26, 0.3, 0.035, MAT.blackMetal, 0, 0.02, 0, 28);
  g.add(gg);
  return gg;
}

export function coffeeTable(g, x, z, w = 1.0, d = 0.55) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  addRound(gg, w, 0.045, d, 0.03, MAT.walnut, 0, 0.4, 0);
  addRound(gg, w - 0.28, 0.03, d - 0.22, 0.02, MAT.oakLight, 0, 0.18, 0);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(gg, 0.03, 0.38, 0.03, MAT.blackMetal, sx * (w / 2 - 0.07), 0.19, sz * (d / 2 - 0.06));
    }
  }
  g.add(gg);
  return gg;
}

export function sideTable(g, x, z, r = 0.24, h = 0.5) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  addCyl(gg, r, r, 0.035, MAT.walnut, 0, h, 0, 24);
  addCyl(gg, 0.02, 0.02, h - 0.02, MAT.blackMetal, 0, (h - 0.02) / 2, 0, 8);
  addCyl(gg, 0.16, 0.18, 0.02, MAT.blackMetal, 0, 0.01, 0, 20);
  g.add(gg);
  return gg;
}

export function tvWall(g, x, y, z, rot, w = 1.5, h = 0.86) {
  const gg = new THREE.Group();
  gg.position.set(x, y, z);
  gg.rotation.y = rot;
  addBox(gg, w, h, 0.035, MAT.blackMetal, 0, 0, 0);
  addPlane(gg, w - 0.03, h - 0.03, MAT.tvScreen, 0, 0, 0.02);
  g.add(gg);
  return gg;
}

export function tvConsole(g, x, z, rot, w = 2.2, h = 0.42) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  addBox(gg, w, h, 0.38, MAT.oak, 0, h / 2 + 0.06, 0);
  for (const sx of [-1, 1]) {
    addBox(gg, 0.04, 0.06, 0.34, MAT.blackMetal, sx * (w / 2 - 0.08), 0.03, 0);
  }
  addBox(gg, w - 0.04, 0.012, 0.34, MAT.blackMetal, 0, h + 0.065, 0);
  g.add(gg);
  return gg;
}

/* ------------------------------------------------------------------ */
/*  decor                                                             */
/* ------------------------------------------------------------------ */

export function rug(g, x, z, w, d, color = "#d8cdb9", rot = 0) {
  const canvasTex = rugTex();
  const mat = new THREE.MeshStandardMaterial({ map: canvasTex, roughness: 0.98 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), mat);
  m.position.set(x, 0.014, z);
  m.rotation.y = rot;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

export function art(g, x, y, z, rot, w = 0.8, h = 1.1, seed = 3) {
  const gg = new THREE.Group();
  gg.position.set(x, y, z);
  gg.rotation.y = rot;
  addBox(gg, w + 0.1, h + 0.1, 0.035, MAT.artFrame, 0, 0, 0);
  addBox(gg, w + 0.04, h + 0.04, 0.012, MAT.paper, 0, 0, 0.022);
  const tex = artwork(seed, ["#5d6b4e", "#b98a6a", "#221f1a", "#efe7d8"]);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.84 });
  addPlane(gg, w, h, mat, 0, 0, 0.032);
  g.add(gg);
  return gg;
}

/* vertical oak fins — accent wall behind a bed or console */
export function slatPanel(g, x, y, z, rot, w = 1.8, h = 2.5, gap = 0.055, mat = MAT.oak) {
  const gg = new THREE.Group();
  gg.position.set(x, y, z);
  gg.rotation.y = rot;
  const n = Math.max(3, Math.round(w / gap));
  const fin = gap * 0.42;
  addBox(gg, w, h, 0.018, MAT.blackMetal, 0, 0, -0.012);
  for (let i = 0; i < n; i++) {
    const px = -w / 2 + gap * (i + 0.5);
    addBox(gg, fin, h, 0.045, mat, px, 0, 0.012);
  }
  g.add(gg);
  return gg;
}

/* folded throw draped over a sofa arm or bed foot */
export function throwBlanket(g, x, y, z, w = 1.1, d = 0.5, ry = 0, mat = MAT.sage) {
  const gg = new THREE.Group();
  gg.position.set(x, y, z);
  gg.rotation.y = ry;
  addRound(gg, w, 0.045, d, 0.02, mat, 0, 0.025, 0);
  addRound(gg, w * 0.985, 0.04, d * 0.8, 0.02, mat, 0, 0.062, 0.02);
  const drape = addRound(gg, w, 0.055, d * 0.22, 0.02, mat, 0, -0.005, d / 2 + 0.02);
  drape.rotation.x = 0.28;
  g.add(gg);
  return gg;
}

export function wallSconce(g, x, y, z, rot, mat = MAT.brass) {
  const gg = new THREE.Group();
  gg.position.set(x, y, z);
  gg.rotation.y = rot;
  addRound(gg, 0.1, 0.2, 0.08, 0.02, MAT.blackMetal, 0, -0.02, 0.02);
  addCyl(gg, 0.008, 0.008, 0.24, mat, 0, 0.08, 0.1, 8);
  addCyl(gg, 0.075, 0.11, 0.18, MAT.lampShade, 0, 0.2, 0.16, 20);
  addCyl(gg, 0.03, 0.03, 0.01, MAT.lightPanel, 0, 0.12, 0.16, 12);
  g.add(gg);
  return gg;
}

export function mirrorRound(g, x, y, z, rot, r = 0.42) {
  const gg = new THREE.Group();
  gg.position.set(x, y, z);
  gg.rotation.y = rot;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 12, 48), MAT.blackMetal);
  ring.castShadow = true;
  gg.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r - 0.01, 48), MAT.mirror);
  glass.position.z = 0.005;
  gg.add(glass);
  g.add(gg);
  return gg;
}

export function mirrorRect(g, x, y, z, rot, w = 0.9, h = 1.1) {
  const gg = new THREE.Group();
  gg.position.set(x, y, z);
  gg.rotation.y = rot;
  addBox(gg, w + 0.04, h + 0.04, 0.02, MAT.blackMetal, 0, 0, 0);
  addPlane(gg, w, h, MAT.mirror, 0, 0, 0.015);
  g.add(gg);
  return gg;
}

export function curtain(g, x, z, rot, width = 1.9, height = 2.55, color = "#d9d2c3") {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;

  // rod
  addCyl(gg, 0.018, 0.018, width + 0.5, MAT.blackMetal, 0, height + 0.08, 0, 8).rotation.z = Math.PI / 2;

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color), roughness: 0.96, side: THREE.DoubleSide,
  });

  const panel = (px, pw) => {
    const geo = new THREE.PlaneGeometry(pw, height, 24, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px0 = pos.getX(i);
      pos.setZ(i, Math.sin((px0 / pw) * Math.PI * 7) * 0.035);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(px, height / 2 + 0.02, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    gg.add(mesh);
  };

  panel(-width / 2 - 0.16, 0.42);
  panel(width / 2 + 0.16, 0.42);
  g.add(gg);
  return gg;
}

export function plant(g, x, z, s = 1, potMat = MAT.potStone) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.scale.setScalar(s);

  addCyl(gg, 0.19, 0.15, 0.34, potMat, 0, 0.17, 0, 20);
  addCyl(gg, 0.165, 0.165, 0.02, MAT.soil, 0, 0.335, 0, 20);

  const rand = (a, b) => a + Math.random() * (b - a);
  const stems = 7 + Math.floor(Math.random() * 5);
  for (let i = 0; i < stems; i++) {
    const h = rand(0.5, 1.25);
    const angle = rand(0, Math.PI * 2);
    const lean = rand(0.05, 0.28) * h;
    const sx = Math.cos(angle) * lean;
    const sz = Math.sin(angle) * lean;

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.011, h, 5),
      MAT.plant
    );
    stem.position.set(sx * 0.5, 0.34 + h / 2, sz * 0.5);
    stem.rotation.z = -sx * 0.5;
    stem.rotation.x = sz * 0.5;
    gg.add(stem);

    const leafGeo = new THREE.SphereGeometry(rand(0.09, 0.16), 8, 6);
    const leaf = new THREE.Mesh(leafGeo, Math.random() > 0.4 ? MAT.plant : MAT.plantLight);
    leaf.scale.set(1, rand(0.35, 0.6), rand(0.16, 0.28));
    leaf.position.set(sx + rand(-0.06, 0.06), 0.34 + h * rand(0.6, 1), sz + rand(-0.06, 0.06));
    leaf.rotation.set(rand(-0.6, 0.6), rand(0, Math.PI * 2), rand(-0.6, 0.6));
    leaf.castShadow = true;
    gg.add(leaf);
  }
  g.add(gg);
  return gg;
}

export function vase(g, x, y, z, s = 1) {
  const gg = new THREE.Group();
  gg.position.set(x, y, z);
  gg.scale.setScalar(s);
  addCyl(gg, 0.045, 0.06, 0.16, MAT.ceramicMatte, 0, 0.08, 0, 16);
  addCyl(gg, 0.025, 0.035, 0.08, MAT.ceramicMatte, 0, 0.19, 0, 16);
  g.add(gg);
  return gg;
}

export function books(g, x, y, z, n = 3) {
  const gg = new THREE.Group();
  gg.position.set(x, y, z);
  const mats = [MAT.book1, MAT.book2, MAT.book3];
  for (let i = 0; i < n; i++) {
    addBox(gg, 0.22, 0.028, 0.16, mats[i % 3], 0, i * 0.03, 0);
  }
  g.add(gg);
  return gg;
}

export function floorLamp(g, x, z) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  addCyl(gg, 0.15, 0.17, 0.025, MAT.blackMetal, 0, 0.012, 0, 24);
  addCyl(gg, 0.012, 0.012, 1.55, MAT.blackMetal, 0, 0.79, 0, 8);
  addCyl(gg, 0.13, 0.19, 0.26, MAT.lampShade, 0, 1.55, 0, 24);
  addCyl(gg, 0.035, 0.035, 0.02, MAT.lightPanel, 0, 1.44, 0, 16);
  g.add(gg);
  return gg;
}

export function tableLamp(g, x, z, s = 1) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.scale.setScalar(s);
  addCyl(gg, 0.07, 0.09, 0.02, MAT.blackMetal, 0, 0.01, 0, 16);
  addCyl(gg, 0.012, 0.012, 0.3, MAT.brass, 0, 0.16, 0, 8);
  addCyl(gg, 0.1, 0.14, 0.16, MAT.lampShade, 0, 0.38, 0, 20);
  g.add(gg);
  return gg;
}

export function bench(g, x, z, rot, w = 1.1) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  addRound(gg, w, 0.06, 0.36, 0.02, MAT.linen, 0, 0.42, 0);
  for (const sx of [-1, 1]) {
    addBox(gg, 0.04, 0.4, 0.3, MAT.blackMetal, sx * (w / 2 - 0.06), 0.2, 0);
  }
  g.add(gg);
  return gg;
}

export function shelving(g, x, z, rot, w = 0.9, h = 1.9, d = 0.3) {
  const gg = new THREE.Group();
  gg.position.set(x, 0, z);
  gg.rotation.y = rot;
  addBox(gg, 0.03, h, d, MAT.oak, -w / 2, h / 2, 0);
  addBox(gg, 0.03, h, d, MAT.oak, w / 2, h / 2, 0);
  const rows = 5;
  for (let i = 0; i < rows; i++) {
    addBox(gg, w, 0.025, d, MAT.oak, 0, 0.18 + (i * (h - 0.2)) / (rows - 1), 0);
  }
  g.add(gg);
  return gg;
}
