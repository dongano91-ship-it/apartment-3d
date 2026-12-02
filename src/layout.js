/**
 * Планировка квартиры 3+ / 74,8 м² (вдохновлено исходным планом).
 * Координаты: X — вправо (восток), Z — вниз (юг), Y — вверх.
 * Внутренний контур: 10.0 × 9.0 м, высота потолков 2.85 м.
 */

export const W = 10.0;
export const D = 9.0;
export const H = 2.85;

export const ROOMS = [
  { id: "living", name: "Гостиная-кухня", x1: 0, z1: 0, x2: 5.2, z2: 3.5, floor: "wood" },
  { id: "wc", name: "Санузел", x1: 5.2, z1: 0, x2: 6.9, z2: 1.76, floor: "tile" },
  { id: "hall", name: "Прихожая", x1: 6.9, z1: 0, x2: 10.0, z2: 2.15, floor: "wood" },
  { id: "corr2", name: "Холл", x1: 5.2, z1: 1.76, x2: 8.9, z2: 3.5, floor: "wood" },
  { id: "bath", name: "Ванная", x1: 6.9, z1: 3.5, x2: 8.9, z2: 5.3, floor: "tile" },
  { id: "corr24", name: "Коридор", x1: 8.9, z1: 2.15, x2: 10.0, z2: 5.3, floor: "wood" },
  { id: "bed1", name: "Спальня", x1: 0, z1: 3.5, x2: 4.1, z2: 6.3, floor: "wood" },
  { id: "corr3", name: "Коридор", x1: 4.1, z1: 3.5, x2: 5.1, z2: 6.3, floor: "wood" },
  { id: "closet1", name: "Постирочная", x1: 5.1, z1: 3.5, x2: 6.9, z2: 5.3, floor: "tile" },
  { id: "closet2", name: "Гардеробная", x1: 5.1, z1: 5.3, x2: 6.4, z2: 9.0, floor: "wood" },
  { id: "bed2", name: "Детская", x1: 1.2, z1: 6.3, x2: 5.1, z2: 9.0, floor: "wood" },
  { id: "loggia", name: "Лоджия", x1: 0, z1: 6.3, x2: 1.2, z2: 9.0, floor: "stone" },
  { id: "bed3", name: "Мастер-спальня", x1: 6.4, z1: 5.3, x2: 10.0, z2: 9.0, floor: "wood" },
];

/**
 * Стены. Координаты — центральная линия. Проёмы задаются расстоянием
 * от начала стены (start/end) и высотами bottom/top.
 * kind: door | window | opening
 */
export const WALLS = [
  // ---------- наружные ----------
  {
    x1: -0.15, z1: -0.15, x2: 10.15, z2: -0.15, t: 0.3, kind: "ext",
    openings: [
      { start: 1.15, end: 2.35, bottom: 0.95, top: 2.35, kind: "window" },
      { start: 3.55, end: 4.45, bottom: 0.75, top: 2.45, kind: "window" },
      { start: 5.75, end: 6.55, bottom: 1.35, top: 2.2, kind: "window" },
    ],
  },
  {
    x1: -0.15, z1: -0.15, x2: -0.15, z2: 9.15, t: 0.3, kind: "ext",
    openings: [
      { start: 1.25, end: 3.15, bottom: 0.55, top: 2.5, kind: "window" },
      { start: 4.15, end: 5.95, bottom: 0.8, top: 2.4, kind: "window" },
      { start: 6.85, end: 8.95, bottom: 0.15, top: 2.5, kind: "window" },
    ],
  },
  {
    x1: -0.15, z1: 9.15, x2: 10.15, z2: 9.15, t: 0.3, kind: "ext",
    openings: [
      { start: 1.85, end: 3.65, bottom: 0.75, top: 2.4, kind: "window" },
      { start: 7.35, end: 9.45, bottom: 0.55, top: 2.45, kind: "window" },
    ],
  },
  {
    x1: 10.15, z1: -0.15, x2: 10.15, z2: 9.15, t: 0.3, kind: "ext",
    openings: [{ start: 1.1, end: 2.1, bottom: 0, top: 2.15, kind: "door" }], // входная дверь
  },

  // ---------- внутренние ----------
  { x1: 5.2, z1: 0, x2: 5.2, z2: 3.5, t: 0.12, kind: "int",
    openings: [{ start: 2.35, end: 3.3, bottom: 0, top: 2.2, kind: "opening" }] },

  { x1: 0, z1: 3.5, x2: 5.2, z2: 3.5, t: 0.12, kind: "int",
    openings: [{ start: 4.15, end: 4.95, bottom: 0, top: 2.1, kind: "door" }] },

  { x1: 6.9, z1: 0, x2: 6.9, z2: 2.15, t: 0.12, kind: "int", openings: [] },

  { x1: 5.2, z1: 1.76, x2: 6.9, z2: 1.76, t: 0.12, kind: "int",
    openings: [{ start: 0.7, end: 1.5, bottom: 0, top: 2.1, kind: "door" }] },

  { x1: 6.9, z1: 2.15, x2: 10.0, z2: 2.15, t: 0.12, kind: "int",
    openings: [
      { start: 0.3, end: 1.2, bottom: 0, top: 2.2, kind: "opening" },
      { start: 2.1, end: 2.9, bottom: 0, top: 2.1, kind: "door" },
    ] },

  { x1: 8.9, z1: 2.15, x2: 8.9, z2: 5.3, t: 0.12, kind: "int", openings: [] },

  { x1: 6.9, z1: 3.5, x2: 8.9, z2: 3.5, t: 0.12, kind: "int",
    openings: [{ start: 1.15, end: 1.95, bottom: 0, top: 2.1, kind: "door" }] },

  { x1: 6.9, z1: 3.5, x2: 6.9, z2: 5.3, t: 0.12, kind: "int", openings: [] },

  { x1: 6.9, z1: 5.3, x2: 10.0, z2: 5.3, t: 0.12, kind: "int",
    openings: [{ start: 2.1, end: 2.9, bottom: 0, top: 2.1, kind: "door" }] },

  { x1: 4.1, z1: 3.5, x2: 4.1, z2: 6.3, t: 0.12, kind: "int",
    openings: [{ start: 0.9, end: 1.7, bottom: 0, top: 2.1, kind: "door" }] },

  { x1: 0, z1: 6.3, x2: 5.1, z2: 6.3, t: 0.12, kind: "int",
    openings: [{ start: 4.2, end: 5.0, bottom: 0, top: 2.1, kind: "door" }] },

  { x1: 1.2, z1: 6.3, x2: 1.2, z2: 9.0, t: 0.12, kind: "int",
    openings: [{ start: 1.2, end: 2.1, bottom: 0, top: 2.15, kind: "glassdoor" }] },

  { x1: 5.1, z1: 3.5, x2: 5.1, z2: 6.3, t: 0.12, kind: "int",
    openings: [{ start: 0.75, end: 1.55, bottom: 0, top: 2.1, kind: "door" }] },

  { x1: 5.1, z1: 6.3, x2: 5.1, z2: 9.0, t: 0.12, kind: "int", openings: [] },

  { x1: 5.1, z1: 5.3, x2: 6.4, z2: 5.3, t: 0.12, kind: "int", openings: [] },

  { x1: 6.4, z1: 5.3, x2: 6.4, z2: 9.0, t: 0.12, kind: "int",
    openings: [{ start: 1.0, end: 1.9, bottom: 0, top: 2.1, kind: "door" }] },
];

/** Двери-полотна: позиция и поворот (визуал). */
export const DOOR_LEAVES = [
  // входная — приоткрыта внутрь
  { x: 10.0, z: 1.55, w: 0.98, h: 2.1, rotY: Math.PI / 2 + 0.5, color: "dark", entrance: true },
  // санузел
  { x: 6.5, z: 1.76, w: 0.8, h: 2.05, rotY: -0.6, color: "light" },
  // ванная
  { x: 8.45, z: 3.5, w: 0.8, h: 2.05, rotY: 0.5, color: "light" },
  // спальня 1
  { x: 4.1, z: 4.8, w: 0.8, h: 2.05, rotY: -0.55, color: "light" },
  // детская
  { x: 4.7, z: 6.3, w: 0.8, h: 2.05, rotY: 0.55, color: "light" },
  // мастер-спальня
  { x: 9.4, z: 5.3, w: 0.8, h: 2.05, rotY: -0.5, color: "light" },
  // постирочная
  { x: 5.1, z: 4.65, w: 0.8, h: 2.05, rotY: 0.5, color: "light" },
  // гардеробная
  { x: 6.4, z: 6.75, w: 0.8, h: 2.05, rotY: -0.5, color: "light" },
  // коридор 2.4
  { x: 9.4, z: 2.15, w: 0.8, h: 2.05, rotY: 0.5, color: "light" },
];

export function roomAt(x, z) {
  for (const r of ROOMS) {
    if (x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2) return r;
  }
  return null;
}

export function insideApartment(x, z, margin = 0.1) {
  return x > -margin && x < W + margin && z > -margin && z < D + margin;
}
