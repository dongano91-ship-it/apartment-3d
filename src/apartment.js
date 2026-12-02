import * as THREE from "three";
import { WALLS, ROOMS, W, D, H } from "./layout.js";
import { MAT, tex } from "./materials.js";
import { grass } from "./textures.js";

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

function box(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function floorMaterial(room) {
  const w = room.x2 - room.x1;
  const d = room.z2 - room.z1;
  let base = MAT.floorWood;
  if (room.floor === "tile") base = MAT.floorTile;
  if (room.floor === "stone") base = MAT.floorStone;

  const mat = base.clone();
  if (mat.map) {
    mat.map = base.map.clone();
    const s = room.floor === "tile" ? 1.6 : 2.0;
    mat.map.repeat.set(w / s, d / s);
    mat.map.needsUpdate = true;
  }
  return mat;
}

/* ------------------------------------------------------------------ */
/*  apartment                                                         */
/* ------------------------------------------------------------------ */

export function buildApartment(scene) {
  const root = new THREE.Group();
  root.name = "apartment";
  scene.add(root);

  const colliders = [];

  /* ---------- floors & ceilings ---------- */

  for (const room of ROOMS) {
    const w = room.x2 - room.x1;
    const d = room.z2 - room.z1;
    const geo = new THREE.PlaneGeometry(w, d);
    const mesh = new THREE.Mesh(geo, floorMaterial(room));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((room.x1 + room.x2) / 2, 0.001, (room.z1 + room.z2) / 2);
    mesh.receiveShadow = true;
    root.add(mesh);
  }

  // потолок
  const ceil = box(W + 0.3, 0.12, D + 0.3, MAT.ceiling, W / 2, H + 0.06, D / 2);
  ceil.castShadow = false;
  ceil.name = "ceiling";
  root.add(ceil);

  /* ---------- walls ---------- */

  for (const wall of WALLS) buildWall(root, wall, colliders);

  /* ---------- door leaves ---------- */

  addDoors(root);

  /* ---------- ceiling fixtures ---------- */

  addCeilingFixtures(root);

  return { root, colliders, ceiling: ceil };
}

/* ------------------------------------------------------------------ */
/*  wall builder                                                      */
/* ------------------------------------------------------------------ */

function buildWall(root, wall, colliders) {
  const horizontal = Math.abs(wall.z2 - wall.z1) < 1e-6;
  const len = horizontal ? wall.x2 - wall.x1 : wall.z2 - wall.z1;
  const t = wall.t;
  const wallMat = MAT.wall;

  const openings = [...(wall.openings || [])].sort((a, b) => a.start - b.start);

  // solid spans between openings
  const spans = [];
  let cursor = 0;
  for (const op of openings) {
    if (op.start > cursor) spans.push([cursor, op.start]);
    cursor = Math.max(cursor, op.end);
  }
  if (cursor < len) spans.push([cursor, len]);

  const place = (mesh, along, y) => {
    if (horizontal) mesh.position.set(wall.x1 + along, y, wall.z1);
    else mesh.position.set(wall.x1, y, wall.z1 + along);
  };

  for (const [a, b] of spans) {
    const L = b - a;
    const mesh = horizontal
      ? box(L, H, t, wallMat, wall.x1 + a + L / 2, H / 2, wall.z1)
      : box(t, H, L, wallMat, wall.x1, H / 2, wall.z1 + a + L / 2);
    root.add(mesh);

    // baseboard on both faces
    addBaseboard(root, wall, horizontal, a, b);

    // collider
    const cx = horizontal ? wall.x1 + a + L / 2 : wall.x1;
    const cz = horizontal ? wall.z1 : wall.z1 + a + L / 2;
    const cw = horizontal ? L : t;
    const cd = horizontal ? t : L;
    colliders.push({ x: cx, z: cz, hw: cw / 2, hd: cd / 2 });
  }

  // openings: sill below + lintel above + window/door parts
  for (const op of openings) {
    const L = op.end - op.start;
    const centerAlong = op.start + L / 2;

    if (op.bottom > 0.001) {
      const sill = horizontal
        ? box(L, op.bottom, t, wallMat, wall.x1 + centerAlong, op.bottom / 2, wall.z1)
        : box(t, op.bottom, L, wallMat, wall.x1, op.bottom / 2, wall.z1 + centerAlong);
      root.add(sill);
      // collider under window
      const cx = horizontal ? wall.x1 + centerAlong : wall.x1;
      const cz = horizontal ? wall.z1 : wall.z1 + centerAlong;
      colliders.push({
        x: cx, z: cz,
        hw: horizontal ? L / 2 : t / 2,
        hd: horizontal ? t / 2 : L / 2,
      });
    }

    if (op.top < H - 0.001) {
      const lintel = horizontal
        ? box(L, H - op.top, t, wallMat, wall.x1 + centerAlong, (H + op.top) / 2, wall.z1)
        : box(t, H - op.top, L, wallMat, wall.x1, (H + op.top) / 2, wall.z1 + centerAlong);
      root.add(lintel);
    }

    const group = new THREE.Group();
    if (horizontal) {
      group.position.set(wall.x1 + centerAlong, 0, wall.z1);
    } else {
      group.position.set(wall.x1, 0, wall.z1 + centerAlong);
      group.rotation.y = -Math.PI / 2;
    }
    root.add(group);

    if (op.kind === "window") {
      buildWindow(group, L, op, t, wall.kind === "ext");
      addSillBoard(root, wall, horizontal, op, t);
    } else if (op.kind === "door" || op.kind === "glassdoor") {
      buildDoorFrame(group, L, op, t);
    } else if (op.kind === "opening") {
      buildOpeningTrim(group, L, op, t);
    }
  }
}

function addBaseboard(root, wall, horizontal, a, b) {
  const L = b - a;
  const h = 0.09;
  const th = 0.016;
  const mat = MAT.baseboard;
  const offset = wall.t / 2 + th / 2;

  for (const side of [-1, 1]) {
    const mesh = horizontal
      ? box(L, h, th, mat, wall.x1 + a + L / 2, h / 2, wall.z1 + side * offset)
      : box(th, h, L, mat, wall.x1 + side * offset, h / 2, wall.z1 + a + L / 2);
    mesh.castShadow = false;
    root.add(mesh);
  }
}

function addSillBoard(root, wall, horizontal, op, t) {
  const L = op.end - op.start;
  const centerAlong = op.start + L / 2;
  const mesh = horizontal
    ? box(L + 0.12, 0.035, t + 0.16, MAT.oakLight, wall.x1 + centerAlong, op.bottom - 0.02, wall.z1)
    : box(t + 0.16, 0.035, L + 0.12, MAT.oakLight, wall.x1, op.bottom - 0.02, wall.z1 + centerAlong);
  mesh.castShadow = false;
  root.add(mesh);
}

function buildWindow(group, L, op, t, exterior) {
  const h = op.top - op.bottom;
  const y = op.bottom + h / 2;
  const frameMat = MAT.windowFrame;
  const fw = 0.055;
  const depth = t + 0.02;

  // glass
  const glass = box(L - 0.06, h - 0.06, 0.018, MAT.glass, 0, y, 0);
  glass.castShadow = false;
  group.add(glass);

  // frame: sides, top, bottom
  group.add(box(fw, h, depth, frameMat, -L / 2 + fw / 2, y, 0));
  group.add(box(fw, h, depth, frameMat, L / 2 - fw / 2, y, 0));
  group.add(box(L, fw, depth, frameMat, 0, op.top - fw / 2, 0));
  group.add(box(L, fw, depth, frameMat, 0, op.bottom + fw / 2, 0));

  // mullion
  if (L > 1.35) {
    group.add(box(0.04, h, depth, frameMat, 0, y, 0));
  }

  if (exterior) {
    // тонкий внешний откос
    group.add(box(L + 0.1, 0.03, 0.08, MAT.wall, 0, op.top + 0.02, 0));
  }
}

function buildDoorFrame(group, L, op, t) {
  const h = op.top;
  const casing = 0.07;
  const depth = t + 0.035;
  const mat = MAT.baseboard;

  group.add(box(casing, h + casing, depth, mat, -L / 2 - casing / 2, (h + casing) / 2, 0));
  group.add(box(casing, h + casing, depth, mat, L / 2 + casing / 2, (h + casing) / 2, 0));
  group.add(box(L + casing * 2, casing, depth, mat, 0, h + casing / 2, 0));
}

function buildOpeningTrim(group, L, op, t) {
  const h = op.top;
  const casing = 0.06;
  const depth = t + 0.03;
  group.add(box(casing, h, depth, MAT.baseboard, -L / 2 + casing / 2, h / 2, 0));
  group.add(box(casing, h, depth, MAT.baseboard, L / 2 - casing / 2, h / 2, 0));
  group.add(box(L, casing, depth, MAT.baseboard, 0, h - casing / 2, 0));
}

/* ------------------------------------------------------------------ */
/*  doors                                                             */
/* ------------------------------------------------------------------ */

function doorLeaf(width, height, mat, { dark = false, handle = true } = {}) {
  const g = new THREE.Group();
  const leaf = box(width, height, 0.045, mat, width / 2, height / 2, 0);
  g.add(leaf);

  // subtle inset panels
  const insetMat = dark ? MAT.walnut : MAT.creamLacquer;
  const panel = box(width - 0.18, height - 0.5, 0.012, insetMat, width / 2, height / 2 + 0.05, 0.026);
  panel.castShadow = false;
  g.add(panel);
  const panel2 = box(width - 0.18, height * 0.34, 0.012, insetMat, width / 2, height * 0.22, 0.026);
  panel2.castShadow = false;
  g.add(panel2);

  if (handle) {
    const hx = dark ? width - 0.12 : width - 0.1;
    const hy = 1.02;
    g.add(box(0.035, 0.035, 0.11, MAT.blackMetal, hx, hy + 0.06, 0.06));
    g.add(box(0.11, 0.035, 0.035, MAT.blackMetal, hx - 0.05, hy + 0.06, 0.11));
  }
  return g;
}

function addDoors(root) {
  const light = MAT.oakLight;
  const dark = MAT.walnut;

  const place = (leaf, x, z, rotY) => {
    leaf.position.set(x, 0, z);
    leaf.rotation.y = rotY;
    root.add(leaf);
  };

  // входная — закрыта, тёмное дерево
  {
    const leaf = doorLeaf(1.0, 2.13, dark, { dark: true });
    // лист вдоль Z: поворачиваем и ставим у восточной стены
    place(leaf, 9.985, 2.1, Math.PI / 2);
    leaf.position.x = 9.96;
  }

  // санузел: шарнир x=5.9, открывается в коридор (+Z)
  place(doorLeaf(0.78, 2.03, light), 5.9, 1.82, -0.55);
  // ванная: шарнир x=7.85, открывается наружу в коридор (-Z)
  place(doorLeaf(0.78, 2.03, light), 8.82, 3.56, Math.PI - 0.55);
  // спальня 1: вертикальная стена x=4.1, шарнир z=4.4, в спальню (-X)
  place(doorLeaf(0.78, 2.03, light), 4.04, 4.4, -Math.PI / 2 - 0.55);
  // детская: шарнир x=4.2, внутрь (+Z)
  place(doorLeaf(0.78, 2.03, light), 4.2, 6.36, -0.6);
  // мастер-спальня: шарнир x=9.0, внутрь (+Z)
  place(doorLeaf(0.78, 2.03, light), 9.0, 5.36, -0.55);
  // постирочная: вертикальная x=5.1, шарнир z=4.25, внутрь (+X)
  place(doorLeaf(0.78, 2.03, light), 5.04, 4.25, -Math.PI / 2 + 0.55);
  // гардеробная: вертикальная x=6.4, шарнир z=6.3, внутрь (-X)
  place(doorLeaf(0.78, 2.03, light), 6.34, 6.3, -Math.PI / 2 - 0.55);
  // коридор 2.4: шарнир x=9.0, внутрь коридора (+Z)
  place(doorLeaf(0.78, 2.03, light), 9.0, 2.21, -0.6);

  // лоджия: раздвижная стеклянная дверь
  {
    const g = new THREE.Group();
    g.position.set(1.2, 0, 8.0);
    g.rotation.y = -Math.PI / 2;
    const frame = MAT.windowFrame;
    g.add(box(0.94, 2.12, 0.05, frame, 0, 1.06, 0));
    const glass = box(0.82, 2.0, 0.02, MAT.glass, 0, 1.06, 0);
    glass.castShadow = false;
    g.add(glass);
    g.add(box(0.05, 2.1, 0.07, frame, 0, 1.05, 0.03));
    root.add(g);
  }
}

/* ------------------------------------------------------------------ */
/*  ceiling lights (fixtures only)                                    */
/* ------------------------------------------------------------------ */

function addCeilingFixtures(root) {
  const fixture = (x, z, r = 0.075, y = H - 0.012) => {
    const trim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 28), MAT.blackMetal);
    trim.rotation.x = Math.PI / 2;
    trim.position.set(x, y, z);
    trim.castShadow = false;
    root.add(trim);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(r - 0.004, 28), MAT.lightPanel);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(x, y - 0.008, z);
    disc.castShadow = false;
    root.add(disc);
    return disc;
  };

  // гостиная: трек + подвес над столом
  const track = box(2.9, 0.045, 0.06, MAT.blackMetal, 2.4, H - 0.026, 1.0);
  track.castShadow = false;
  root.add(track);
  fixture(1.2, 1.0, 0.07, H - 0.05);
  fixture(2.4, 1.0, 0.07, H - 0.05);
  fixture(3.6, 1.0, 0.07, H - 0.05);

  const pendant = (x, z, drop, r = 0.19) => {
    const g = new THREE.Group();
    g.position.set(x, H, z);
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, drop, 6),
      MAT.blackMetal
    );
    cord.position.y = -drop / 2;
    g.add(cord);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.75, r, 0.28, 28, 1, true),
      MAT.lampShade
    );
    shade.position.y = -drop - 0.12;
    shade.castShadow = false;
    g.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), MAT.lightPanel);
    bulb.position.y = -drop - 0.1;
    g.add(bulb);
    root.add(g);
  };

  pendant(3.6, 1.75, 0.55, 0.2);
  pendant(8.4, 1.0, 0.55, 0.2); // прихожая
  pendant(2.75, 7.4, 0.55, 0.18); // детская

  fixture(6.05, 2.6, 0.065);
  fixture(7.9, 3.05, 0.06);
  fixture(1.45, 4.5, 0.065);
  fixture(8.9, 7.0, 0.07);
  fixture(5.7, 4.4, 0.06);
  fixture(5.8, 7.0, 0.055);
  fixture(6.1, 0.9, 0.05);
  fixture(9.5, 4.5, 0.055);
  fixture(4.6, 4.9, 0.05);
  fixture(7.6, 8.2, 0.055);
  // ванная — LED-панель
  const panel = box(1.0, 0.02, 0.38, MAT.lightPanelCool, 7.7, H - 0.02, 4.55);
  panel.castShadow = false;
  root.add(panel);
  // лоджия
  fixture(0.6, 7.9, 0.06);
}

/* ------------------------------------------------------------------ */
/*  exterior / yard                                                   */
/* ------------------------------------------------------------------ */

export function buildExterior(scene) {
  const root = new THREE.Group();
  root.name = "exterior";
  scene.add(root);

  // земля
  const groundMat = new THREE.MeshStandardMaterial({ map: grass(), roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(W / 2, -0.06, D / 2);
  ground.receiveShadow = true;
  root.add(ground);

  // терраса перед гостиной (северо-запад)
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x9a7a55, roughness: 0.85 });
  const deck = box(3.4, 0.12, 3.6, deckMat, -1.9, 0.02, 1.7);
  root.add(deck);
  // доски
  for (let i = 0; i < 10; i++) {
    const line = box(3.3, 0.005, 0.02, MAT.walnut, -1.9, 0.085, 0.05 + i * 0.36);
    line.castShadow = false;
    root.add(line);
  }

  // дорожка
  const pathMat = new THREE.MeshStandardMaterial({ color: 0xb9b2a4, roughness: 0.9 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 6.5), pathMat);
  path.rotation.x = -Math.PI / 2;
  path.position.set(9.6, -0.045, 5.4);
  path.receiveShadow = true;
  root.add(path);

  // деревья
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6a513a, roughness: 1 });
  const leafMats = [
    new THREE.MeshStandardMaterial({ color: 0x5d7547, roughness: 0.96 }),
    new THREE.MeshStandardMaterial({ color: 0x6d8452, roughness: 0.96 }),
    new THREE.MeshStandardMaterial({ color: 0x4f6840, roughness: 0.96 }),
  ];
  const tree = (x, z, s = 1) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.17 * s, 2.5 * s, 9), trunkMat);
    trunk.position.y = 1.25 * s;
    trunk.castShadow = true;
    g.add(trunk);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + i * 0.7;
      const r = (0.72 + (i % 3) * 0.18) * s;
      const f = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), leafMats[i % 3]);
      f.scale.set(r, r * (0.82 + (i % 2) * 0.14), r);
      f.position.set(
        Math.cos(a) * 0.55 * s,
        (2.45 + (i % 3) * 0.42) * s,
        Math.sin(a) * 0.55 * s
      );
      f.castShadow = true;
      f.receiveShadow = true;
      g.add(f);
    }
    root.add(g);
  };

  tree(-8.6, -0.8, 1.25);
  tree(-6.4, 6.4, 1.5);
  tree(-3.2, -6.2, 1.15);
  tree(4.2, -7.4, 1.35);
  tree(13.4, 0.4, 1.25);
  tree(12.4, 10.8, 1.1);
  tree(-8.0, 12.5, 1.3);

  // хвойные для силуэта
  const coniferMat = new THREE.MeshStandardMaterial({ color: 0x3f573c, roughness: 0.98 });
  const conifer = (x, z, s = 1) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.14 * s, 1.4 * s, 7), trunkMat);
    t.position.y = 0.7 * s;
    g.add(t);
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry((1.15 - i * 0.22) * s, 1.5 * s, 9), coniferMat);
      c.position.y = (1.4 + i * 0.8) * s;
      c.castShadow = true;
      g.add(c);
    }
    root.add(g);
  };
  conifer(-10.5, 5.5, 1.3);
  conifer(9.0, -8.5, 1.15);
  conifer(15.5, 7.0, 1.4);

  // кусты
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x647d4f, roughness: 1 });
  const bush = (x, z, s = 0.6) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), bushMat);
    b.scale.set(s, s * 0.75, s);
    b.position.set(x, s * 0.62, z);
    b.castShadow = true;
    b.receiveShadow = true;
    root.add(b);
  };
  bush(-3.6, 4.4, 0.55);
  bush(-3.3, 5.1, 0.42);
  bush(3.6, -3.6, 0.5);
  bush(11.6, 3.6, 0.55);
  bush(-4.2, 8.4, 0.7);
  bush(12.0, 8.0, 0.45);

  // живая изгородь из мягких кустарников — дальше от окон
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x566e45, roughness: 1 });
  const hedge = (x, z, w, d, h = 0.85) => {
    const n = Math.max(2, Math.round(w / 0.6));
    for (let i = 0; i < n; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(1, 9, 7), hedgeMat);
      b.scale.set(0.42, h * 0.55, d * 0.55);
      b.position.set(x - w / 2 + 0.3 + i * (w - 0.6) / Math.max(1, n - 1), h * 0.42, z);
      b.castShadow = true;
      root.add(b);
    }
  };
  hedge(2.2, -5.4, 5.4, 0.9, 0.9);
  hedge(-6.2, 2.2, 0.9, 4.6, 1.0);
  hedge(12.6, 7.2, 0.9, 4.4, 0.85);

  // гравийная отсыпка у террасы
  const gravelMat = new THREE.MeshStandardMaterial({ color: 0xa9a294, roughness: 1 });
  const gravel = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.9), gravelMat);
  gravel.rotation.x = -Math.PI / 2;
  gravel.position.set(-1.9, -0.04, 1.8);
  gravel.receiveShadow = true;
  root.add(gravel);

  // забор
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x8b7c66, roughness: 0.9 });
  for (let i = 0; i < 16; i++) {
    const p = box(0.06, 1.05, 0.06, fenceMat, -6.5 + i * 0.66, 0.52, -5.5);
    root.add(p);
  }
  for (let i = 0; i < 10; i++) {
    const p = box(0.06, 1.05, 0.06, fenceMat, -6.5, 0.52, -5.5 + i * 0.66);
    root.add(p);
  }
  root.add(box(10.2, 0.05, 0.05, fenceMat, -1.5, 0.95, -5.5));
  root.add(box(0.05, 0.05, 6.4, fenceMat, -6.5, 0.95, -2.3));

  // кашпо у входа
  const potMat = new THREE.MeshStandardMaterial({ color: 0x3a3a36, roughness: 0.8 });
  for (const z of [2.5, 6.8]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.42, 16), potMat);
    pot.position.set(10.7, 0.21, z);
    pot.castShadow = true;
    root.add(pot);
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), bushMat);
    bush.position.set(10.7, 0.66, z);
    bush.castShadow = true;
    root.add(bush);
  }

  return root;
}
