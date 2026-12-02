import * as THREE from "three";
import { MAT } from "./materials.js";
import {
  addBox, addCyl, addRound, sofa, armchair, bed, wardrobe, dresser, nightstand,
  desk, chair, diningChair, tableRound, coffeeTable, sideTable, tvWall, tvConsole,
  rug, art, mirrorRound, mirrorRect, curtain, plant, vase, books, floorLamp,
  tableLamp, bench, shelving, throwBlanket, slatPanel, wallSconce,
} from "./furniture.js";

export function buildFurniture(scene) {
  const G = new THREE.Group();
  G.name = "furniture";
  scene.add(G);

  const colliders = [];
  const solid = (x1, z1, x2, z2) => {
    colliders.push({
      x: (x1 + x2) / 2, z: (z1 + z2) / 2,
      hw: Math.abs(x2 - x1) / 2, hd: Math.abs(z2 - z1) / 2,
    });
  };

  /* ================================================================ */
  /*  ГОСТИНАЯ-КУХНЯ                                                  */
  /* ================================================================ */

  // --- кухонный гарнитур вдоль северной стены ---
  const kx1 = 0.32, kx2 = 3.32;
  addBox(G, kx2 - kx1, 0.1, 0.56, MAT.blackMetal, (kx1 + kx2) / 2, 0.05, 0.32);
  addBox(G, kx2 - kx1, 0.78, 0.6, MAT.creamLacquer, (kx1 + kx2) / 2, 0.49, 0.31);
  // дверцы с зазорами
  const doors = 6;
  const dw = (kx2 - kx1) / doors;
  for (let i = 0; i < doors; i++) {
    const cx = kx1 + dw * (i + 0.5);
    addBox(G, dw - 0.014, 0.7, 0.016, MAT.oakLight, cx, 0.5, 0.616);
    addBox(G, 0.12, 0.016, 0.02, MAT.blackMetal, cx, 0.752, 0.63);
  }
  // столешница
  addBox(G, kx2 - kx1 + 0.06, 0.04, 0.66, MAT.marble, (kx1 + kx2) / 2, 0.9, 0.32);
  // фартук из мрамора
  addBox(G, kx2 - kx1, 0.58, 0.02, MAT.marble, (kx1 + kx2) / 2, 1.22, 0.035);

  // мойка под окном
  addBox(G, 0.52, 0.02, 0.38, MAT.steel, 1.75, 0.912, 0.3);
  addBox(G, 0.44, 0.012, 0.3, new THREE.MeshStandardMaterial({ color: 0x6e6e6a, roughness: 0.3, metalness: 0.6 }), 1.75, 0.905, 0.3);
  addCyl(G, 0.014, 0.014, 0.3, MAT.blackMetal, 1.75, 1.05, 0.12, 10);
  const spout = addCyl(G, 0.012, 0.012, 0.22, MAT.blackMetal, 1.75, 1.2, 0.21, 10);
  spout.rotation.x = Math.PI / 2;

  // варочная панель справа от окна
  addBox(G, 0.58, 0.012, 0.46, new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.25, metalness: 0.2 }), 2.92, 0.928, 0.3);
  for (const [bx, bz] of [[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.1], [0.14, 0.1]]) {
    addCyl(G, 0.055, 0.055, 0.006, new THREE.MeshStandardMaterial({ color: 0x3c3c3c, roughness: 0.4, metalness: 0.5 }), 2.92 + bx, 0.936, 0.3 + bz, 24);
  }

  // верхние шкафы по обе стороны окна
  const upper = (cx, w, n) => {
    addBox(G, w, 0.72, 0.34, MAT.whiteLacquer, cx, 1.86, 0.18);
    const fw = w / n;
    for (let i = 0; i < n; i++) {
      addBox(G, fw - 0.012, 0.66, 0.014, MAT.creamLacquer, cx - w / 2 + fw * (i + 0.5), 1.86, 0.355);
      addBox(G, 0.1, 0.014, 0.018, MAT.blackMetal, cx - w / 2 + fw * (i + 0.5), 1.57, 0.365);
    }
    addBox(G, w - 0.04, 0.012, 0.018, MAT.lightPanel, cx, 1.492, 0.36);
  };
  upper(0.7, 0.76, 2);
  upper(2.88, 0.88, 2);
  // вытяжка
  addBox(G, 0.6, 0.09, 0.44, MAT.steel, 2.92, 1.44, 0.23);

  // декор на столешнице
  const fruit = [[0.46, 0.11, 0xffb15e], [0.56, 0.09, 0xd76b45], [0.68, 0.1, 0x9caf63]];
  for (const [fx, fr, fcol] of fruit) {
    const fm = new THREE.MeshStandardMaterial({ color: fcol, roughness: 0.55 });
    const s = new THREE.Mesh(new THREE.SphereGeometry(fr, 14, 10), fm);
    s.position.set(fx, 1.02, 0.27);
    s.castShadow = true;
    G.add(s);
  }
  addCyl(G, 0.18, 0.22, 0.06, MAT.ceramicMatte, 0.58, 0.955, 0.27, 28); // блюдо
  addBox(G, 0.28, 0.02, 0.2, MAT.oakLight, 2.15, 0.93, 0.22, 0.25); // доска
  addCyl(G, 0.055, 0.07, 0.2, MAT.blackMetal, 1.42, 1.03, 0.22, 16); // чайник
  addCyl(G, 0.03, 0.035, 0.16, MAT.ceramicMatte, 1.58, 1.01, 0.2, 12);

  // банки и специи на столешнице
  for (const [jx, jh, jmat] of [[2.85, 0.2, MAT.ceramicMatte], [3.0, 0.16, MAT.oakLight], [3.14, 0.23, MAT.ceramicMatte]]) {
    addCyl(G, 0.045, 0.05, jh, jmat, jx, 0.92 + jh / 2, 0.2, 14);
    addCyl(G, 0.046, 0.046, 0.025, MAT.blackMetal, jx, 0.92 + jh + 0.012, 0.2, 14);
  }
  // масло и травы
  addCyl(G, 0.028, 0.032, 0.22, MAT.terracotta, 0.28, 1.03, 0.28, 12);
  addCyl(G, 0.07, 0.06, 0.1, MAT.potStone, 2.55, 0.97, 0.24, 16);
  addRound(G, 0.13, 0.09, 0.13, 0.03, MAT.plantLight, 2.55, 1.06, 0.24);

  // высокий шкаф и холодильник на восточной стене
  const tall = new THREE.Group();
  tall.position.set(4.82, 0, 0.5);
  tall.rotation.y = -Math.PI / 2;
  addBox(tall, 0.62, 2.25, 0.62, MAT.oakLight, 0, 1.125, 0);
  addBox(tall, 0.58, 2.1, 0.015, MAT.oak, 0, 1.1, 0.318);
  addBox(tall, 0.012, 2.05, 0.02, MAT.blackMetal, 0, 1.1, 0.33);
  addBox(tall, 0.02, 0.3, 0.03, MAT.brass, 0.05, 1.15, 0.335);
  addBox(tall, 0.02, 0.3, 0.03, MAT.brass, -0.05, 1.15, 0.335);
  G.add(tall);

  const fridge = new THREE.Group();
  fridge.position.set(4.82, 0, 1.16);
  fridge.rotation.y = -Math.PI / 2;
  addBox(fridge, 0.7, 2.02, 0.66, MAT.steelDark, 0, 1.01, 0);
  addBox(fridge, 0.02, 1.72, 0.02, MAT.blackMetal, 0, 1.08, 0.335);
  addBox(fridge, 0.025, 0.55, 0.025, MAT.brass, 0.1, 1.22, 0.345);
  addBox(fridge, 0.025, 0.55, 0.025, MAT.brass, -0.1, 1.22, 0.345);
  addBox(fridge, 0.66, 0.012, 0.02, MAT.blackMetal, 0, 0.78, 0.335);
  G.add(fridge);

  solid(0.3, 0, 3.4, 0.7);
  solid(4.45, 0.15, 5.2, 1.55);

  // --- столовая ---
  tableRound(G, 3.55, 1.78, 0.56, 0.75);
  diningChair(G, 3.55, 0.92, 0, MAT.oak);
  diningChair(G, 3.55, 2.64, Math.PI, MAT.oak);
  diningChair(G, 4.42, 1.78, -Math.PI / 2, MAT.oak);
  diningChair(G, 2.68, 1.78, Math.PI / 2, MAT.oak);
  vase(G, 3.55, 0.775, 1.78, 1.15);
  // сервировка
  for (const [px, pz] of [[3.55, 1.44], [3.55, 2.12], [3.89, 1.78], [3.21, 1.78]]) {
    addCyl(G, 0.135, 0.135, 0.014, MAT.ceramic, px, 0.764, pz, 28);
    addCyl(G, 0.1, 0.1, 0.006, MAT.ceramicMatte, px, 0.773, pz, 24);
  }
  for (const [gx, gz] of [[3.8, 1.55], [3.3, 2.0]]) {
    addCyl(G, 0.028, 0.022, 0.12, MAT.glass, gx, 0.81, gz, 14);
  }
  solid(3.0, 1.25, 4.1, 2.32);

  // --- гостиная зона ---
  rug(G, 1.5, 2.3, 2.55, 1.9, "#d8cdb9");
  sofa(G, 0.62, 2.3, Math.PI / 2, 2.05, MAT.boucle);
  coffeeTable(G, 1.68, 2.3, 1.0, 0.55);
  books(G, 1.5, 0.45, 2.25, 3);
  addCyl(G, 0.09, 0.11, 0.06, MAT.terracotta, 1.85, 0.47, 2.35, 20);

  tvConsole(G, 2.55, 3.28, 0, 2.15, 0.42);
  tvWall(G, 2.55, 1.55, 3.4, Math.PI, 1.55, 0.88);
  floorLamp(G, 0.4, 3.2);
  plant(G, 4.9, 2.08, 1.05);

  // декор на консоли
  vase(G, 1.55, 0.49, 3.28, 1.0);
  books(G, 3.0, 0.49, 3.28, 2);

  // картины и текстиль
  art(G, 0.85, 1.78, 3.44, Math.PI, 0.55, 0.72, 29);
  curtain(G, 0.1, 2.2, Math.PI / 2, 1.9, 2.5, "#ddd5c5");
  curtain(G, 4.0, 0.1, 0, 1.0, 2.35, "#ddd5c5");

  // плед на подлокотнике и акцентная подушка
  throwBlanket(G, 0.62, 0.67, 3.14, 0.5, 0.55, 0, MAT.sage);
  addRound(G, 0.36, 0.34, 0.12, 0.055, MAT.terracotta, 0.55, 0.64, 2.58, 0.18);
  addCyl(G, 0.04, 0.05, 0.13, MAT.brass, 1.42, 0.49, 2.2, 16);
  addCyl(G, 0.03, 0.03, 0.16, MAT.creamLacquer, 1.55, 0.5, 2.35, 16);

  solid(0.16, 1.25, 1.1, 3.35);
  solid(1.18, 2.02, 2.2, 2.6);
  solid(1.45, 3.06, 3.65, 3.5);

  /* ================================================================ */
  /*  САНУЗЕЛ                                                        */
  /* ================================================================ */

  {
    const wc = new THREE.Group();
    wc.position.set(6.78, 0, 0.55);
    wc.rotation.y = -Math.PI / 2;
    // подвесной бачок
    addBox(wc, 0.36, 0.42, 0.14, MAT.ceramic, 0, 0.62, -0.2);
    // чаша
    addRound(wc, 0.36, 0.28, 0.5, 0.1, MAT.ceramic, 0, 0.38, 0.1);
    addRound(wc, 0.38, 0.045, 0.52, 0.08, MAT.ceramic, 0, 0.54, 0.1);
    addBox(wc, 0.3, 0.02, 0.36, new THREE.MeshStandardMaterial({ color: 0x2b2a27, roughness: 0.5 }), 0, 0.57, 0.11);
    addBox(wc, 0.05, 0.02, 0.03, MAT.brass, 0, 0.62, -0.08);
    G.add(wc);
  }

  // тумба с раковиной
  addBox(G, 0.72, 0.48, 0.42, MAT.oak, 5.78, 0.52, 0.22);
  addBox(G, 0.76, 0.035, 0.46, MAT.marble, 5.78, 0.79, 0.22);
  addCyl(G, 0.17, 0.14, 0.13, MAT.ceramic, 5.78, 0.87, 0.22, 24);
  addCyl(G, 0.012, 0.012, 0.22, MAT.blackMetal, 5.78, 1.0, 0.06, 8);
  const wcSpout = addCyl(G, 0.01, 0.01, 0.16, MAT.blackMetal, 5.78, 1.1, 0.13, 8);
  wcSpout.rotation.x = Math.PI / 2;

  mirrorRect(G, 5.78, 1.45, 0.055, 0, 0.6, 0.78);
  // полотенцесушитель
  const rail = new THREE.Group();
  rail.position.set(5.28, 1.2, 1.15);
  for (let i = 0; i < 5; i++) {
    addCyl(rail, 0.012, 0.012, 0.45, MAT.blackMetal, 0, -0.2 + i * 0.1, 0, 8).rotation.x = Math.PI / 2;
  }
  addCyl(rail, 0.015, 0.015, 0.5, MAT.blackMetal, 0, -0.2, 0, 8);
  addCyl(rail, 0.015, 0.015, 0.5, MAT.blackMetal, 0, 0.2, 0, 8);
  G.add(rail);
  // полка над инсталляцией
  addBox(G, 0.16, 0.03, 0.5, MAT.oak, 6.82, 1.45, 0.55);
  addCyl(G, 0.055, 0.065, 0.14, MAT.potStone, 6.8, 1.54, 0.38, 16);
  addRound(G, 0.1, 0.015, 0.05, 0.008, MAT.plant, 6.78, 1.63, 0.32, 0.5);
  addRound(G, 0.09, 0.015, 0.05, 0.008, MAT.plantLight, 6.82, 1.66, 0.42, -0.4);
  // декор
  vase(G, 6.15, 0.81, 0.22, 0.8);
  plant(G, 5.35, 1.4, 0.45);

  solid(6.35, 0.1, 6.9, 0.95);
  solid(5.4, 0, 6.2, 0.45);

  /* ================================================================ */
  /*  ПРИХОЖАЯ                                                       */
  /* ================================================================ */

  wardrobe(G, 8.05, 0.31, 0, 2.2, 2.45, 0.62, MAT.oak);
  dresser(G, 9.76, 0.55, -Math.PI / 2, 0.7, 0.55, 0.4);
  mirrorRound(G, 9.97, 1.62, 0.55, -Math.PI / 2, 0.4);
  rug(G, 8.3, 1.42, 1.7, 0.7, "#cfc3ae");
  vase(G, 9.75, 0.565, 0.55, 0.8);

  // обувь у входа и сумка
  for (const [sz, ang] of [[1.78, 0.08], [1.86, -0.06]]) {
    addRound(G, 0.12, 0.07, 0.27, 0.025, MAT.leather, 9.62, 0.035, sz, ang);
  }
  addRound(G, 0.24, 0.26, 0.1, 0.04, MAT.walnut, 9.7, 0.68, 0.58, 0.1);
  addBox(G, 0.14, 0.025, 0.02, MAT.brass, 9.72, 0.84, 0.57);

  // крючки для одежды на западной стене
  addBox(G, 0.02, 0.55, 0.8, MAT.oak, 6.97, 1.55, 0.85);
  for (let i = 0; i < 3; i++) {
    addCyl(G, 0.01, 0.01, 0.06, MAT.blackMetal, 6.93, 1.6, 0.6 + i * 0.25, 8).rotation.z = Math.PI / 2;
  }
  addRound(G, 0.3, 0.72, 0.13, 0.05, MAT.fabricDark, 7.02, 1.22, 0.85, 0.08);
  addRound(G, 0.23, 0.5, 0.11, 0.04, MAT.sage, 7.0, 1.33, 0.98, -0.05);

  solid(6.9, 0, 9.2, 0.65);
  solid(9.55, 0.15, 10, 0.95);

  /* ================================================================ */
  /*  ХОЛЛ / КОРИДОР 2.3                                             */
  /* ================================================================ */

  rug(G, 6.05, 2.6, 0.78, 1.25, "#cfc3ae");
  // консоль у южной стены
  addBox(G, 0.72, 0.035, 0.24, MAT.walnut, 8.42, 0.78, 3.3);
  for (const sx of [-1, 1]) {
    addBox(G, 0.03, 0.78, 0.03, MAT.blackMetal, 8.42 + sx * 0.3, 0.39, 3.22);
    addBox(G, 0.03, 0.78, 0.03, MAT.blackMetal, 8.42 + sx * 0.3, 0.39, 3.38);
  }
  art(G, 8.42, 1.55, 3.42, Math.PI, 0.75, 0.55, 7);
  vase(G, 8.42, 0.8, 3.3, 0.9);
  art(G, 5.26, 1.5, 2.02, Math.PI / 2, 0.5, 0.7, 14);

  solid(8.05, 3.24, 8.8, 3.5);

  /* ================================================================ */
  /*  ВАННАЯ                                                         */
  /* ================================================================ */

  {
    // мраморная панель за ванной
    addBox(G, 0.02, 2.2, 1.72, MAT.marbleWall, 6.968, 1.32, 4.4);

    const tub = new THREE.Group();
    tub.position.set(6.92, 0, 3.6);
    // внешний корпус
    addRound(tub, 0.7, 0.56, 1.62, 0.16, MAT.ceramic, 0.35, 0.3, 0.81);
    // внутренняя чаша
    addRound(tub, 0.56, 0.34, 1.44, 0.14, MAT.ceramicMatte, 0.35, 0.42, 0.81);
    addBox(tub, 0.5, 0.02, 1.34, new THREE.MeshStandardMaterial({ color: 0xbfd4d4, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.55 }), 0.35, 0.5, 0.81);
    G.add(tub);

    // душ у изголовья ванны
    addCyl(G, 0.014, 0.014, 0.95, MAT.blackMetal, 7.0, 1.52, 3.8, 10);
    const arm = addCyl(G, 0.012, 0.012, 0.32, MAT.blackMetal, 7.16, 1.98, 3.8, 8);
    arm.rotation.z = Math.PI / 2;
    const shower = addCyl(G, 0.105, 0.105, 0.018, MAT.blackMetal, 7.3, 1.97, 3.8, 24);
    shower.rotation.z = 0.2;

    // стеклянная ширма поперёк ванны
    const screen = addBox(G, 0.66, 1.3, 0.012, MAT.glass, 7.28, 1.2, 4.44);
    screen.castShadow = false;
    addBox(G, 0.022, 1.34, 0.03, MAT.blackMetal, 6.96, 1.2, 4.44);
    addBox(G, 0.022, 1.34, 0.03, MAT.blackMetal, 7.6, 1.2, 4.44);
    addBox(G, 0.68, 0.024, 0.03, MAT.blackMetal, 7.28, 1.87, 4.44);

    // смеситель у южного края ванны
    addCyl(G, 0.014, 0.014, 0.26, MAT.blackMetal, 7.3, 0.64, 5.02, 10);
    const tap = addCyl(G, 0.012, 0.012, 0.18, MAT.blackMetal, 7.3, 0.75, 4.93, 8);
    tap.rotation.x = Math.PI / 2;
  }

  // тумба с раковиной у северной стены, справа от входа
  addBox(G, 0.78, 0.48, 0.44, MAT.oak, 8.3, 0.5, 3.76);
  addBox(G, 0.84, 0.035, 0.48, MAT.marble, 8.3, 0.76, 3.76);
  for (const sx of [-1, 1]) {
    addBox(G, 0.03, 0.24, 0.03, MAT.blackMetal, 8.3 + sx * 0.32, 0.14, 3.68);
  }
  addCyl(G, 0.165, 0.135, 0.12, MAT.ceramic, 8.3, 0.84, 3.78, 28);
  addCyl(G, 0.012, 0.012, 0.24, MAT.blackMetal, 8.3, 1.0, 3.57, 8);
  const bathTap = addCyl(G, 0.01, 0.01, 0.14, MAT.blackMetal, 8.3, 1.1, 3.65, 8);
  bathTap.rotation.x = Math.PI / 2;
  addCyl(G, 0.032, 0.032, 0.08, MAT.brass, 8.62, 0.81, 3.62, 12);

  mirrorRect(G, 8.3, 1.56, 3.575, 0, 0.92, 1.02);
  // подсветка зеркала
  addBox(G, 0.94, 0.026, 0.02, MAT.lightPanel, 8.3, 2.1, 3.58);
  addBox(G, 0.02, 0.05, 0.3, MAT.lightPanel, 8.79, 1.98, 3.62);

  // полотенца на восточной стене
  addCyl(G, 0.013, 0.013, 0.62, MAT.brass, 8.84, 1.32, 4.55, 8).rotation.x = Math.PI / 2;
  addBox(G, 0.05, 0.52, 0.4, MAT.linen, 8.8, 1.03, 4.55);
  addBox(G, 0.045, 0.3, 0.18, MAT.sage, 8.79, 1.15, 4.55);
  addBox(G, 0.04, 0.42, 0.3, MAT.linen, 8.81, 1.08, 4.92);

  // коврик и растения
  rug(G, 7.85, 4.62, 0.72, 1.02, "#b9b0a0");
  plant(G, 8.62, 5.02, 0.5);
  addCyl(G, 0.07, 0.08, 0.3, MAT.potStone, 7.38, 0.15, 5.08, 16);
  addRound(G, 0.15, 0.1, 0.15, 0.03, MAT.plantLight, 7.38, 0.34, 5.08);

  // декор у ванны
  addBox(G, 0.6, 0.025, 0.16, MAT.oakLight, 7.26, 0.595, 4.0);
  addCyl(G, 0.035, 0.04, 0.12, MAT.ceramicMatte, 7.14, 0.67, 3.98, 12);
  addCyl(G, 0.03, 0.035, 0.16, MAT.terracotta, 7.38, 0.68, 4.0, 12);
  art(G, 6.995, 1.8, 4.72, Math.PI / 2, 0.52, 0.7, 45);

  solid(6.9, 3.55, 7.68, 5.25);
  solid(7.82, 3.5, 8.78, 4.04);
  solid(8.42, 4.84, 8.8, 5.22);

  /* ================================================================ */
  /*  КОРИДОР 2.4                                                    */
  /* ================================================================ */

  wardrobe(G, 9.82, 4.62, -Math.PI / 2, 1.05, 2.3, 0.34, MAT.oak);
  art(G, 8.96, 1.5, 2.7, Math.PI / 2, 0.55, 0.75, 21);
  rug(G, 9.25, 3.3, 0.6, 1.2, "#cfc3ae");
  solid(9.6, 4.05, 10, 5.15);

  /* ================================================================ */
  /*  СПАЛЬНЯ 1 (10,6)                                               */
  /* ================================================================ */

  bed(G, 1.45, 3.6, 0, 1.6, 1.98, { headboardMat: MAT.linen, throwMat: MAT.sage });
  nightstand(G, 0.35, 3.9, Math.PI / 2);
  const lamp1 = tableLamp(G, 0.35, 3.9, 1);
  lamp1.position.y = 0.53;

  wardrobe(G, 3.18, 3.81, 0, 1.62, 2.4, 0.6, MAT.oak);
  desk(G, 3.8, 5.72, -Math.PI / 2, 1.15, 0.55, 0.74);
  chair(G, 3.3, 5.7, Math.PI / 2, MAT.oak);
  books(G, 3.86, 0.76, 5.55, 3);
  addCyl(G, 0.055, 0.06, 0.1, MAT.ceramicMatte, 3.82, 0.8, 5.95, 16);
  addCyl(G, 0.06, 0.075, 0.22, MAT.brass, 3.82, 0.86, 5.35, 16);

  rug(G, 1.55, 4.72, 2.3, 1.75, "#d3c7b4");
  art(G, 1.45, 1.8, 3.57, 0, 1.0, 0.68, 5);
  wallSconce(G, 0.68, 1.62, 3.58, 0);
  wallSconce(G, 2.22, 1.62, 3.58, 0);
  curtain(G, 0.09, 5.05, Math.PI / 2, 1.7, 2.45, "#ddd5c5");
  plant(G, 0.32, 6.0, 0.7);
  throwBlanket(G, 1.45, 0.62, 4.85, 1.45, 0.42, 0, MAT.sage);

  solid(0.55, 3.55, 2.35, 5.65);
  solid(0.1, 3.65, 0.6, 4.15);
  solid(2.35, 3.5, 4.02, 4.15);
  solid(3.5, 5.12, 4.1, 6.3);
  solid(3.05, 5.48, 3.55, 5.95);

  /* ================================================================ */
  /*  КОРИДОР 3.3                                                    */
  /* ================================================================ */

  rug(G, 4.6, 4.9, 0.6, 2.0, "#cfc3ae");
  art(G, 5.03, 1.5, 5.7, -Math.PI / 2, 0.5, 0.68, 33);

  /* ================================================================ */
  /*  ПОСТИРОЧНАЯ                                                    */
  /* ================================================================ */

  {
    // стиральная и сушильная машины
    for (const [y, label] of [[0.42, "wash"], [1.28, "dry"]]) {
      addRound(G, 0.6, 0.8, 0.6, 0.04, MAT.whiteLacquer, 5.7, y, 3.86);
      addCyl(G, 0.2, 0.2, 0.03, new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.2, metalness: 0.5 }), 5.7, y, 4.17, 28).rotation.x = Math.PI / 2;
      addBox(G, 0.5, 0.06, 0.02, MAT.blackMetal, 5.7, y + 0.32, 4.17);
      addCyl(G, 0.03, 0.03, 0.02, MAT.steel, 5.94, y + 0.32, 4.18, 12);
    }
  }
  shelving(G, 6.68, 4.35, -Math.PI / 2, 1.3, 2.0, 0.32);
  addBox(G, 0.4, 0.34, 0.28, MAT.terracotta, 6.7, 0.36, 3.75);
  addBox(G, 0.36, 0.3, 0.26, MAT.creamLacquer, 6.7, 0.74, 3.75);
  addBox(G, 0.3, 0.24, 0.24, MAT.oak, 6.7, 1.06, 3.75);
  // бытовая химия и корзина
  for (const [z, y, h, mat] of [[4.6, 1.16, 0.22, MAT.ceramicMatte], [4.25, 1.16, 0.2, MAT.terracotta], [3.95, 1.6, 0.18, MAT.creamLacquer]]) {
    addCyl(G, 0.04, 0.05, h, mat, 6.52, y, z, 12);
    addBox(G, 0.03, 0.03, 0.05, MAT.blackMetal, 6.52, y + h / 2 + 0.02, z);
  }
  addCyl(G, 0.26, 0.22, 0.38, MAT.potStone, 6.15, 0.19, 5.02, 24);
  addBox(G, 0.28, 0.12, 0.36, MAT.linen, 6.15, 0.36, 5.02);
  solid(5.3, 3.5, 6.05, 4.25);
  solid(6.45, 3.7, 6.9, 5.2);
  solid(5.88, 4.72, 6.42, 5.28);

  /* ================================================================ */
  /*  ГАРДЕРОБНАЯ                                                    */
  /* ================================================================ */

  {
    // штанга и одежда
    const rod = addCyl(G, 0.015, 0.015, 3.3, MAT.blackMetal, 5.4, 1.78, 7.0, 8);
    rod.rotation.x = Math.PI / 2;
    const clothesMats = [
      new THREE.MeshStandardMaterial({ color: 0x5d6b4e, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0xd8cfc0, roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ color: 0xb98a6a, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0x39423a, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0xa8a294, roughness: 0.95 }),
    ];
    for (let i = 0; i < 16; i++) {
      const z = 5.45 + i * 0.2;
      addBox(G, 0.03, 0.72 + (i % 3) * 0.1, 0.42, clothesMats[i % clothesMats.length], 5.4, 1.38, z);
    }
    // полка сверху
    addBox(G, 0.7, 0.035, 3.2, MAT.oak, 5.45, 2.12, 7.0);
    // обувь
    for (let i = 0; i < 6; i++) {
      addBox(G, 0.22, 0.1, 0.28, i % 2 ? MAT.leather : MAT.fabricDark, 5.4, 0.14, 5.55 + i * 0.45);
    }
  }
  mirrorRect(G, 6.33, 1.55, 7.9, -Math.PI / 2, 0.7, 1.6);
  dresser(G, 5.75, 8.55, Math.PI, 1.0, 0.8, 0.4);
  rug(G, 5.75, 7.0, 0.65, 1.5, "#c9bfae");
  solid(5.1, 5.35, 5.7, 8.85);
  solid(5.3, 8.35, 6.3, 8.85);

  /* ================================================================ */
  /*  ДЕТСКАЯ                                                        */
  /* ================================================================ */

  bed(G, 4.92, 7.9, -Math.PI / 2, 1.15, 1.9, { headboardMat: MAT.sage, throwMat: MAT.terracotta });
  nightstand(G, 4.6, 8.72, 0);
  const kidLamp = tableLamp(G, 4.6, 8.72, 0.9);
  kidLamp.position.y = 0.53;

  desk(G, 1.68, 6.6, 0, 1.25, 0.55, 0.74);
  chair(G, 1.68, 7.2, Math.PI, MAT.oak);
  // ноутбук
  addBox(G, 0.32, 0.02, 0.22, MAT.blackMetal, 1.62, 0.76, 6.57);
  const lid = addBox(G, 0.32, 0.2, 0.012, MAT.blackMetal, 1.62, 0.86, 6.68);
  lid.rotation.x = -0.25;
  // полки над столом
  addBox(G, 1.05, 0.035, 0.22, MAT.oak, 1.68, 1.5, 6.45);
  addBox(G, 1.05, 0.035, 0.22, MAT.oak, 1.68, 1.9, 6.45);
  books(G, 1.45, 1.53, 6.45, 4);
  books(G, 1.95, 1.53, 6.45, 3);
  addCyl(G, 0.07, 0.08, 0.12, MAT.terracotta, 1.72, 1.93, 6.45, 16);
  addBox(G, 0.24, 0.16, 0.2, MAT.boucle, 2.02, 1.99, 6.45);
  // игрушки
  addBox(G, 0.22, 0.14, 0.22, MAT.terracotta, 1.5, 1.59, 6.45, 0.3);
  addBox(G, 0.18, 0.18, 0.18, MAT.sage, 1.9, 1.61, 6.45, -0.4);

  wardrobe(G, 3.35, 6.62, 0, 1.45, 2.25, 0.55, MAT.oak);
  rug(G, 2.8, 7.8, 1.95, 1.55, "#d8cdb9");
  art(G, 1.24, 1.72, 6.75, Math.PI / 2, 0.5, 0.65, 27);
  curtain(G, 2.75, 8.9, Math.PI, 1.75, 2.4, "#e0d8c8");
  plant(G, 1.5, 8.62, 0.6);
  addBox(G, 0.4, 0.3, 0.3, MAT.terracotta, 4.18, 0.16, 8.7);
  addRound(G, 0.24, 0.16, 0.18, 0.05, MAT.creamLacquer, 4.18, 0.28, 8.7, 0.4);
  throwBlanket(G, 4.0, 0.62, 7.1, 1.1, 0.42, 0, MAT.terracotta);

  solid(3.0, 7.3, 5.0, 8.52);
  solid(4.38, 8.5, 4.82, 8.95);
  solid(1.0, 6.3, 2.3, 6.9);
  solid(1.46, 6.96, 1.9, 7.44);
  solid(2.6, 6.32, 4.12, 6.9);
  solid(1.32, 8.42, 1.7, 8.82);
  solid(3.98, 8.5, 4.4, 8.9);

  /* ================================================================ */
  /*  ЛОДЖИЯ                                                         */
  /* ================================================================ */

  armchair(G, 0.58, 7.15, 0.75, MAT.linen);
  sideTable(G, 0.32, 8.02, 0.2, 0.46);
  floorLamp(G, 0.22, 8.6);
  plant(G, 0.28, 6.62, 0.9);
  plant(G, 0.92, 8.62, 0.6);
  rug(G, 0.6, 7.7, 0.95, 1.65, "#c9bfae");
  books(G, 0.32, 0.47, 8.02, 2);

  /* ================================================================ */
  /*  МАСТЕР-СПАЛЬНЯ                                                 */
  /* ================================================================ */

  bed(G, 9.86, 7.05, -Math.PI / 2, 1.8, 2.05, { headboardMat: MAT.boucle, throwMat: MAT.sage });
  nightstand(G, 9.6, 5.82, -Math.PI / 2);
  nightstand(G, 9.6, 8.28, -Math.PI / 2);
  const mLamp1 = tableLamp(G, 9.6, 5.82, 1.05);
  mLamp1.position.y = 0.53;
  const mLamp2 = tableLamp(G, 9.6, 8.28, 1.05);
  mLamp2.position.y = 0.53;

  dresser(G, 6.67, 7.0, Math.PI / 2, 1.0, 0.8, 0.4);
  mirrorRect(G, 6.47, 1.6, 7.0, Math.PI / 2, 0.85, 1.0);
  bench(G, 7.6, 7.05, Math.PI / 2, 1.15);
  armchair(G, 7.5, 8.35, 2.4, MAT.sage);
  sideTable(G, 6.95, 8.42, 0.2, 0.46);
  floorLamp(G, 7.05, 8.62);

  rug(G, 8.45, 7.05, 2.8, 2.35, "#d3c7b4");
  art(G, 9.985, 1.75, 7.05, -Math.PI / 2, 1.35, 0.9, 17);
  wallSconce(G, 9.94, 1.55, 6.05, -Math.PI / 2);
  wallSconce(G, 9.94, 1.55, 8.05, -Math.PI / 2);
  curtain(G, 8.4, 8.9, Math.PI, 2.1, 2.45, "#ddd5c5");
  plant(G, 6.72, 8.6, 1.0);

  // консоль и картина на северной стене
  addBox(G, 1.45, 0.035, 0.28, MAT.walnut, 7.55, 0.74, 5.47);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(G, 0.025, 0.73, 0.025, MAT.blackMetal, 7.55 + sx * 0.62, 0.365, 5.47 + sz * 0.09);
    }
  }
  art(G, 7.55, 1.72, 5.36, 0, 1.2, 0.78, 37);
  vase(G, 7.2, 0.77, 5.46, 0.9);
  books(G, 7.85, 0.78, 5.46, 2);
  addBox(G, 0.24, 0.03, 0.16, MAT.walnut, 7.95, 0.79, 5.46);
  throwBlanket(G, 7.6, 0.47, 7.05, 0.5, 0.48, 0, MAT.sage);

  solid(7.85, 6.1, 9.9, 8.0);
  solid(6.43, 6.45, 6.92, 7.55);
  solid(7.4, 6.42, 7.8, 7.7);
  solid(7.0, 8.0, 8.0, 8.7);
  solid(6.82, 5.32, 8.28, 5.62);

  /* ================================================================ */
  /*  ТЕРРАСА (за окном, для вида)                                   */
  /* ================================================================ */

  {
    const t = new THREE.Group();
    t.position.set(-2.0, 0, 1.9);
    const wood = new THREE.MeshStandardMaterial({ color: 0x8b6b4a, roughness: 0.9 });
    // два шезлонга
    for (const dx of [-0.75, 0.75]) {
      addRound(t, 0.58, 0.12, 1.3, 0.05, MAT.linen, dx, 0.34, 0);
      addRound(t, 0.58, 0.5, 0.12, 0.05, MAT.linen, dx, 0.58, -0.55).rotation.x = -0.5;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          addBox(t, 0.04, 0.3, 0.04, wood, dx + sx * 0.24, 0.15, sz * 0.5);
        }
      }
    }
    addCyl(t, 0.28, 0.3, 0.36, MAT.potStone, 0, 0.18, 0.9, 24);
    plant(t, 0, 0.9, 1.0);
    G.add(t);
  }

  return { group: G, colliders };
}
