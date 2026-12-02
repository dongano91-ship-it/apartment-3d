import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildApartment, buildExterior } from "./apartment.js";
import { buildFurniture } from "./populate.js";
import { LightingRig } from "./lighting.js";
import { WalkControls } from "./controls.js";
import { Minimap } from "./minimap.js";
import { roomAt } from "./layout.js";

const canvas = document.getElementById("scene");
const loader = document.getElementById("loader");
const loaderFill = document.getElementById("loader-fill");
const loaderText = document.getElementById("loader-text");
const intro = document.getElementById("intro");
const hud = document.getElementById("hud");
const pause = document.getElementById("pause");
const roomLabel = document.getElementById("room-label");
const btnEnter = document.getElementById("btn-enter");
const btnOrbit = document.getElementById("btn-orbit");
const btnResume = document.getElementById("btn-resume");
const btnDayNight = document.getElementById("btn-daynight");
const btnFurniture = document.getElementById("btn-furniture");
const btnMode = document.getElementById("btn-mode");
const btnHelp = document.getElementById("btn-help");
const hint = document.getElementById("hint");
const touchHint = document.getElementById("touch-hint");

const isTouch =
  new URLSearchParams(location.search).has("touch") ||
  window.matchMedia?.("(pointer: coarse)")?.matches ||
  "ontouchstart" in window ||
  (navigator.maxTouchPoints || 0) > 0;

let renderer, scene, camera, rig, walk, orbit, furniture, minmap, ceilingMesh;
let staticColliders = [];
let furnitureColliders = [];
let mode = "walk";
let started = false;
let furnitureOn = true;
let night = false;
let currentRoomId = null;
let labelTimer = 0;
let savedWalk = null;

const setLoad = (pct, text) => {
  loaderFill.style.width = `${pct}%`;
  if (text) loaderText.textContent = text;
};
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

function init() {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f0e0c);

  camera = new THREE.PerspectiveCamera(
    62,
    window.innerWidth / window.innerHeight,
    0.05,
    200
  );
  camera.position.set(4.55, 1.62, 3.02);

  // окружение для отражений
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  if ("environmentIntensity" in scene) scene.environmentIntensity = 0.12;

  const apt = buildApartment(scene);
  apt.ceiling.visible = true;
  ceilingMesh = apt.ceiling;
  staticColliders = apt.colliders.concat([
    { x: 9.99, z: 1.6, hw: 0.05, hd: 0.52 }, // входная дверь
  ]);

  buildExterior(scene);

  furniture = buildFurniture(scene);
  furnitureColliders = furniture.colliders;

  rig = new LightingRig(scene, renderer);
  rig.update(1);

  walk = new WalkControls(
    camera,
    canvas,
    staticColliders.concat(furnitureColliders)
  );
  walk.enable();

  orbit = new OrbitControls(camera, canvas);
  orbit.enabled = false;
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.07;
  orbit.minDistance = 6;
  orbit.maxDistance = 22;
  orbit.maxPolarAngle = Math.PI * 0.47;
  orbit.target.set(5, 0.6, 4.4);

  minmap = new Minimap(document.getElementById("minimap"));

  if (isTouch) {
    document.body.classList.add("touch");
    walk.setTouch(true);
  }

  let lockWorked = false;
  walk.onLockChange = (locked) => {
    // на сенсорных устройствах pointer lock не используется
    if (isTouch) return;
    if (!started || mode !== "walk") return;
    if (locked) {
      lockWorked = true;
      pause.classList.remove("visible");
      hud.classList.add("walking");
    } else {
      hud.classList.remove("walking");
      // паузу показываем только если захват реально работал (Esc),
      // а не потому что браузер запретил pointer lock
      if (lockWorked) pause.classList.add("visible");
    }
  };

  walk.onLockUnavailable = () => {
    lockWorked = false;
    pause.classList.remove("visible");
    hud.classList.remove("walking");
  };

  bindUI();
  if (isTouch) bindTouch();
  animate();

  window.__apt = { walk, orbit, camera, scene, renderer, rig, furniture, touch: isTouch, get mode() { return mode; }, setMode, toggleNight, toggleFurniture };
}

/* ------------------------------------------------------------------ */
/*  UI                                                                */
/* ------------------------------------------------------------------ */

function enterWalk() {
  intro.classList.remove("visible");
  hud.classList.remove("hidden");
  started = true;
  pause.classList.remove("visible");
  setMode("walk");
  requestAnimationFrame(() => {
    minmap.resize();
    if (!isTouch) walk.lock();
  });
}

function enterOrbit() {
  intro.classList.remove("visible");
  hud.classList.remove("hidden");
  started = true;
  setMode("orbit");
  requestAnimationFrame(() => minmap.resize());
}

function setMode(next) {
  if (next === "orbit") {
    if (mode === "walk") {
      savedWalk = {
        x: walk.pos.x,
        z: walk.pos.z,
        yaw: walk.yaw,
        pitch: walk.pitch,
      };
    }
    mode = "orbit";
    document.body.classList.add("orbit");
    walk.disable();
    pause.classList.remove("visible");
    hud.classList.remove("walking");
    if (ceilingMesh) ceilingMesh.visible = false;
    orbit.enabled = true;
    camera.position.set(5.1, 10.8, 13.6);
    orbit.target.set(5, 0.5, 4.4);
    orbit.update();
    btnMode.textContent = "⌂ Прогулка";
    hint.style.opacity = "0";
    hud.classList.remove("walking");
    if (isTouch && touchHint) {
      touchHint.innerHTML = "✥ свайп — вращение &nbsp;·&nbsp; ⇱ щипок — масштаб";
    }
    roomLabel.classList.remove("show");
  } else {
    mode = "walk";
    document.body.classList.remove("orbit");
    orbit.enabled = false;
    if (ceilingMesh) ceilingMesh.visible = true;
    walk.enable();
    if (savedWalk) {
      walk.pos.set(savedWalk.x, 1.62, savedWalk.z);
      walk.yaw = savedWalk.yaw;
      walk.pitch = savedWalk.pitch;
    }
    btnMode.textContent = "◉ Обзор";
    hint.style.opacity = "";
    if (!isTouch) hud.classList.add("walking");
    if (isTouch && touchHint) {
      touchHint.innerHTML = '◐ джойстик &nbsp;·&nbsp; ↔ свайп — обзор';
    }
    if (started && !isTouch) requestAnimationFrame(() => walk.lock());
  }
}

function toggleNight() {
  night = !night;
  rig.setMode(night ? "night" : "day");
  btnDayNight.textContent = night ? "☀︎ День" : "☾ Вечер";
  btnDayNight.classList.toggle("active", night);
}

function toggleFurniture() {
  furnitureOn = !furnitureOn;
  furniture.group.visible = furnitureOn;
  walk.setColliders(
    staticColliders.concat(furnitureOn ? furnitureColliders : [])
  );
  btnFurniture.classList.toggle("active", !furnitureOn);
}

function bindUI() {
  btnEnter.addEventListener("click", enterWalk);
  btnOrbit.addEventListener("click", enterOrbit);
  btnResume.addEventListener("click", () => {
    pause.classList.remove("visible");
    if (!isTouch) walk.lock();
  });

  btnDayNight.addEventListener("click", toggleNight);
  btnFurniture.addEventListener("click", toggleFurniture);
  btnMode.addEventListener("click", () =>
    setMode(mode === "walk" ? "orbit" : "walk")
  );
  btnHelp.addEventListener("click", () => {
    document.exitPointerLock?.();
    intro.classList.add("visible");
  });

  canvas.addEventListener("click", () => {
    if (isTouch) return;
    if (started && mode === "walk" && !walk.locked) walk.lock();
  });

  window.addEventListener("keydown", (e) => {
    if (!started) return;
    if (e.code === "KeyO") {
      e.preventDefault();
      setMode(mode === "walk" ? "orbit" : "walk");
    } else if (e.code === "KeyN") {
      toggleNight();
    } else if (e.code === "KeyF") {
      toggleFurniture();
    } else if (e.code === "Escape" && mode === "orbit") {
      setMode("walk");
    }
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    minmap.resize();
  });

  new ResizeObserver(() => minmap.resize()).observe(
    document.getElementById("minimap")
  );
}

/* ------------------------------------------------------------------ */
/*  touch controls                                                     */
/* ------------------------------------------------------------------ */

function bindTouch() {
  const stick = document.getElementById("joystick");
  const knob = document.getElementById("joystick-knob");

  let stickId = null;
  let cx = 0;
  let cy = 0;

  const moveKnob = (x, y) => {
    const R = stick.clientWidth * 0.33;
    let dx = x - cx;
    let dy = y - cy;
    const len = Math.hypot(dx, dy);
    if (len > R) {
      dx = (dx / len) * R;
      dy = (dy / len) * R;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    let nx = dx / R;
    let ny = dy / R;
    if (Math.hypot(nx, ny) < 0.12) {
      nx = 0;
      ny = 0;
    }
    // вперёд — это вверх по экрану (отрицательный dy)
    walk.setTouchMove(nx, -ny);
  };

  const release = (e) => {
    if (e && e.pointerId !== stickId) return;
    stickId = null;
    knob.style.transform = "translate(0px, 0px)";
    walk.setTouchMove(0, 0);
  };

  stick.addEventListener("pointerdown", (e) => {
    if (mode !== "walk") return;
    e.preventDefault();
    stickId = e.pointerId;
    try {
      stick.setPointerCapture?.(stickId);
    } catch {}
    const r = stick.getBoundingClientRect();
    cx = r.left + r.width / 2;
    cy = r.top + r.height / 2;
    moveKnob(e.clientX, e.clientY);
  });

  stick.addEventListener("pointermove", (e) => {
    if (e.pointerId !== stickId) return;
    e.preventDefault();
    moveKnob(e.clientX, e.clientY);
  });

  stick.addEventListener("pointerup", release);
  stick.addEventListener("pointercancel", release);
  stick.addEventListener("lostpointercapture", release);

  // обзор свайпом по сцене
  let lookId = null;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "walk" || e.pointerType === "mouse") return;
    e.preventDefault();
    lookId = e.pointerId;
    lastX = e.clientX;
    lastY = e.clientY;
    try {
      canvas.setPointerCapture?.(lookId);
    } catch {}
  });

  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerId !== lookId) return;
    e.preventDefault();
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    walk.look(dx, dy);
  });

  const endLook = (e) => {
    if (e.pointerId === lookId) lookId = null;
  };
  canvas.addEventListener("pointerup", endLook);
  canvas.addEventListener("pointercancel", endLook);
}

/* ------------------------------------------------------------------ */
/*  loop                                                              */
/* ------------------------------------------------------------------ */

const clock = new THREE.Clock();
let elapsed = 0;
const dir = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  if (mode === "walk") {
    walk.update(dt);
  } else {
    orbit.update();
  }
  rig.update(dt);

  // подпись комнаты
  if (started && mode === "walk") {
    const room = roomAt(camera.position.x, camera.position.z);
    if (room && room.id !== currentRoomId) {
      currentRoomId = room.id;
      roomLabel.textContent = room.name;
      roomLabel.classList.add("show");
      labelTimer = 2.4;
    }
  }
  if (labelTimer > 0) {
    labelTimer -= dt;
    if (labelTimer <= 0) roomLabel.classList.remove("show");
  }

  // мини-карта
  if (minmap) {
    camera.getWorldDirection(dir);
    const yaw = Math.atan2(-dir.x, -dir.z);
    const active = roomAt(camera.position.x, camera.position.z);
    minmap.draw(
      mode === "walk" ? camera.position : camera.position,
      yaw,
      active ? active.id : null,
      mode === "orbit"
    );
  }

  renderer.render(scene, camera);
}

/* ------------------------------------------------------------------ */
/*  boot                                                              */
/* ------------------------------------------------------------------ */

async function boot() {
  try {
    setLoad(8, "Готовим сцену…");
    await nextFrame();
    setLoad(22, "Возводим стены…");
    await nextFrame();

    init();

    setLoad(100, "Готово");
    await new Promise((r) => setTimeout(r, 350));
    loader.classList.remove("visible");
    intro.classList.add("visible");
  } catch (err) {
    console.error(err);
    loaderText.textContent = "Ошибка: " + (err?.message || err);
  }
}

boot();
