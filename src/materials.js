import * as THREE from "three";
import {
  woodFloor,
  woodVeneer,
  plaster,
  microcement,
  stoneTile,
  fabric,
  marble,
  mirrorSurface,
} from "./textures.js";

const tex = {
  floor: woodFloor(),
  walnut: woodVeneer("#6b432c", "#371f13", "#8f5c3b", 307),
  oak: woodVeneer("#b1855b", "#744a2e", "#ceA275", 211),
  oakLight: woodVeneer("#c9a67e", "#8f6a49", "#e0c09b", 223),
  plaster: plaster(),
  micro: microcement(),
  tile: stoneTile(),
  linen: fabric("#c9bca6"),
  boucle: fabric("#d3c6b1", 1.4),
  sage: fabric("#8f9a7c", 1.2),
  marble: marble(),
  mirror: mirrorSurface(),
};

const marbleWallTex = tex.marble.clone();
marbleWallTex.repeat.set(2, 2);
marbleWallTex.needsUpdate = true;

const fabricMaterial = (map, extra = {}) =>
  new THREE.MeshPhysicalMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.012,
    roughness: 0.93,
    metalness: 0,
    sheen: 0.5,
    sheenRoughness: 0.85,
    sheenColor: new THREE.Color(0xfff6e8),
    ...extra,
  });

export const MAT = {
  wall: new THREE.MeshStandardMaterial({ map: tex.plaster, bumpMap: tex.plaster, bumpScale: 0.01, roughness: 0.96, metalness: 0 }),
  wallBath: new THREE.MeshStandardMaterial({ map: tex.micro, bumpMap: tex.micro, bumpScale: 0.006, roughness: 0.5, metalness: 0.02 }),
  ceiling: new THREE.MeshStandardMaterial({ color: 0xf8f5ee, roughness: 0.97 }),
  floorWood: new THREE.MeshStandardMaterial({ map: tex.floor, roughness: 0.36, metalness: 0.02 }),
  floorTile: new THREE.MeshStandardMaterial({ map: tex.tile, roughness: 0.26, metalness: 0.03 }),
  floorStone: new THREE.MeshStandardMaterial({ map: tex.micro, color: 0xc3b8a8, roughness: 0.62 }),
  baseboard: new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.55 }),

  oak: new THREE.MeshStandardMaterial({ map: tex.oak, bumpMap: tex.oak, bumpScale: 0.0015, roughness: 0.5, metalness: 0.02 }),
  walnut: new THREE.MeshStandardMaterial({ map: tex.walnut, bumpMap: tex.walnut, bumpScale: 0.0015, roughness: 0.42, metalness: 0.02 }),
  oakLight: new THREE.MeshStandardMaterial({ map: tex.oakLight, bumpMap: tex.oakLight, bumpScale: 0.0015, roughness: 0.55 }),
  whiteLacquer: new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.38 }),
  creamLacquer: new THREE.MeshStandardMaterial({ color: 0xe9e1d2, roughness: 0.46 }),
  blackMetal: new THREE.MeshStandardMaterial({ color: 0x24211d, roughness: 0.3, metalness: 0.78 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.22, metalness: 0.92 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xbdbab4, roughness: 0.2, metalness: 0.9 }),
  steelDark: new THREE.MeshStandardMaterial({ color: 0x55565a, roughness: 0.3, metalness: 0.82 }),
  steelDark: new THREE.MeshStandardMaterial({ color: 0x55565a, roughness: 0.3, metalness: 0.82 }),
  ceramic: new THREE.MeshStandardMaterial({ color: 0xf8f6f1, roughness: 0.12 }),
  ceramicMatte: new THREE.MeshStandardMaterial({ color: 0xece8e0, roughness: 0.48 }),
  mirror: new THREE.MeshPhysicalMaterial({
    map: tex.mirror,
    color: 0xffffff,
    roughness: 0.06,
    metalness: 0.22,
    envMapIntensity: 1.4,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
  }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0xd4e4e3, transparent: true, opacity: 0.14, roughness: 0.03,
    metalness: 0, side: THREE.DoubleSide, depthWrite: false,
  }),
  glassDark: new THREE.MeshPhysicalMaterial({
    color: 0x2c3433, transparent: true, opacity: 0.42, roughness: 0.08,
    metalness: 0.1, side: THREE.DoubleSide, depthWrite: false,
  }),
  frame: new THREE.MeshStandardMaterial({ color: 0x2b2a27, roughness: 0.4, metalness: 0.55 }),
  windowFrame: new THREE.MeshStandardMaterial({ color: 0x33322e, roughness: 0.45, metalness: 0.4 }),

  linen: fabricMaterial(tex.linen),
  boucle: fabricMaterial(tex.boucle, { sheen: 0.7, sheenRoughness: 0.95, bumpScale: 0.02 }),
  sage: fabricMaterial(tex.sage, { sheen: 0.45 }),
  fabricDark: fabricMaterial(null, { color: 0x4c4a43, map: null, bumpMap: null }),
  leather: new THREE.MeshPhysicalMaterial({ color: 0x8a6547, roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.6 }),
  marble: new THREE.MeshStandardMaterial({ map: tex.marble, roughness: 0.18, metalness: 0.02 }),
  marbleWall: new THREE.MeshStandardMaterial({ map: marbleWallTex, color: 0xf1ede6, roughness: 0.34, metalness: 0.015 }),

  plant: new THREE.MeshStandardMaterial({ color: 0x3f5a37, roughness: 0.82, side: THREE.DoubleSide }),
  plantLight: new THREE.MeshStandardMaterial({ color: 0x5e7a4b, roughness: 0.82, side: THREE.DoubleSide }),
  soil: new THREE.MeshStandardMaterial({ color: 0x2e241b, roughness: 1 }),
  terracotta: new THREE.MeshStandardMaterial({ color: 0xa97150, roughness: 0.78 }),
  potStone: new THREE.MeshStandardMaterial({ color: 0xd2cabb, roughness: 0.72 }),

  lampShade: new THREE.MeshStandardMaterial({
    color: 0xf7ecd9, emissive: 0xffcf8e, emissiveIntensity: 0.22,
    roughness: 0.92, side: THREE.DoubleSide,
  }),
  lightPanel: new THREE.MeshStandardMaterial({ color: 0xfff6e6, emissive: 0xffd9a0, emissiveIntensity: 1.5 }),
  lightPanelCool: new THREE.MeshStandardMaterial({ color: 0xf2f8ff, emissive: 0xdfeeff, emissiveIntensity: 1.2 }),
  tvScreen: new THREE.MeshStandardMaterial({ color: 0x0b0d0e, roughness: 0.08, metalness: 0.5 }),
  artFrame: new THREE.MeshStandardMaterial({ color: 0x2c2a25, roughness: 0.5 }),
  paper: new THREE.MeshStandardMaterial({ color: 0xf3eee3, roughness: 0.9 }),
  book1: new THREE.MeshStandardMaterial({ color: 0x6d775e, roughness: 0.8 }),
  book2: new THREE.MeshStandardMaterial({ color: 0xa7856a, roughness: 0.8 }),
  book3: new THREE.MeshStandardMaterial({ color: 0x39423a, roughness: 0.8 }),
};

export { tex };
