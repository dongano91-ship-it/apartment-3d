import * as THREE from "three";

const EYE = 1.62;
const RADIUS = 0.26;
const SPEED = 2.1;
const RUN = 3.9;

export class WalkControls {
  constructor(camera, canvas, colliders = []) {
    this.camera = camera;
    this.canvas = canvas;
    this.colliders = colliders;
    this.enabled = false;
    this.locked = false;
    this.yaw = 0.72;
    this.pitch = -0.03;
    this.pos = new THREE.Vector3(4.55, EYE, 3.02);
    this.vel = new THREE.Vector3();
    this.keys = new Set();
    this.bobT = 0;
    this.onLockChange = null;
    this.onLockUnavailable = null;
    this.lockFailed = false;
    this.dragging = false;
    this._lastX = 0;
    this._lastY = 0;
    this.touch = false;
    this.touchMove = { right: 0, forward: 0 };

    camera.rotation.order = "YXZ";

    this._onMouseMove = this._onMouseMove.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onLockChange = this._onLockChange.bind(this);
    this._onLockError = this._onLockError.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);

    document.addEventListener("mousemove", this._onMouseMove);
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    document.addEventListener("pointerlockchange", this._onLockChange);
    document.addEventListener("pointerlockerror", this._onLockError);
    this.canvas.addEventListener("pointerdown", this._onPointerDown);
    window.addEventListener("pointermove", this._onPointerMove);
    window.addEventListener("pointerup", this._onPointerUp);
  }

  setColliders(list) {
    this.colliders = list;
  }

  /* --- сенсорное управление --- */

  setTouch(enabled) {
    this.touch = enabled;
    if (!enabled) this.touchMove.right = this.touchMove.forward = 0;
  }

  // right: +1 вправо, forward: +1 вперёд (значения в диапазоне -1..1)
  setTouchMove(right, forward) {
    this.touchMove.right = right;
    this.touchMove.forward = forward;
  }

  // поворот взгляда от свайпа (в пикселях)
  look(dx, dy) {
    if (!this.enabled) return;
    const s = 0.0042;
    this.yaw -= dx * s;
    this.pitch -= dy * s;
    this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch));
  }

  reset() {
    this.pos.set(4.55, EYE, 3.02);
    this.yaw = 0.72;
    this.pitch = -0.03;
    this.vel.set(0, 0, 0);
    this.touchMove.right = this.touchMove.forward = 0;
  }

  enable() {
    this.enabled = true;
    this._apply();
  }

  disable() {
    this.enabled = false;
    this.dragging = false;
    this.touchMove.right = this.touchMove.forward = 0;
    if (this.locked) document.exitPointerLock();
  }

  lock() {
    if (!this.enabled || this.touch || this.lockFailed) return;
    try {
      const p = this.canvas.requestPointerLock?.();
      if (p && typeof p.catch === "function") {
        p.catch(() => this._onLockError());
      }
    } catch {
      this._onLockError();
    }
  }

  _onLockChange() {
    this.locked = document.pointerLockElement === this.canvas;
    if (!this.locked) this.keys.clear();
    this.onLockChange?.(this.locked);
  }

  _onLockError() {
    // окружение не разрешает захват мыши — переходим на обзор перетаскиванием
    this.lockFailed = true;
    this.locked = false;
    this.onLockUnavailable?.();
  }

  _onMouseMove(e) {
    if (!this.enabled || !this.locked) return;
    const s = 0.00215;
    this.yaw -= e.movementX * s;
    this.pitch -= e.movementY * s;
    this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch));
  }

  /* --- обзор перетаскиванием (когда pointer lock недоступен) --- */

  _onPointerDown(e) {
    if (!this.enabled || this.locked) return;
    if (e.pointerType && e.pointerType !== "mouse") return;
    if (e.button !== 0) return;
    this.dragging = true;
    this._lastX = e.clientX;
    this._lastY = e.clientY;
    try {
      this.canvas.setPointerCapture?.(e.pointerId);
    } catch {}
  }

  _onPointerMove(e) {
    if (!this.dragging) return;
    const dx = e.clientX - this._lastX;
    const dy = e.clientY - this._lastY;
    this._lastX = e.clientX;
    this._lastY = e.clientY;
    const s = 0.0032;
    this.yaw -= dx * s;
    this.pitch -= dy * s;
    this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch));
  }

  _onPointerUp() {
    this.dragging = false;
  }

  _onKeyDown(e) {
    if (!this.enabled) return;
    const k = e.code;
    if (["KeyW", "KeyA", "KeyS", "KeyD", "ShiftLeft", "ShiftRight", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k)) {
      this.keys.add(k);
      e.preventDefault();
    }
  }

  _onKeyUp(e) {
    this.keys.delete(e.code);
  }

  _blocked(x, z) {
    for (const c of this.colliders) {
      const dx = Math.max(Math.abs(x - c.x) - c.hw, 0);
      const dz = Math.max(Math.abs(z - c.z) - c.hd, 0);
      if (dx * dx + dz * dz < RADIUS * RADIUS) return true;
    }
    // не выходим за пределы квартиры
    if (x < 0.24 || x > 9.76 || z < 0.24 || z > 8.76) return true;
    return false;
  }

  update(dt) {
    if (!this.enabled) return;

    const keys = this.keys;
    let f = 0;
    let r = 0;
    let run = false;

    // клавиатура работает всегда — в том числе на устройствах с тачскрином
    if (keys.has("KeyW") || keys.has("ArrowUp")) f += 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) f -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) r += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) r -= 1;
    run = keys.has("ShiftLeft") || keys.has("ShiftRight");

    // джойстик добавляется поверх клавиатуры
    if (this.touch) {
      f += this.touchMove.forward;
      r += this.touchMove.right;
      const mag = Math.hypot(this.touchMove.forward, this.touchMove.right);
      if (mag > 0.92) run = true; // сильно увести джойстик — бег
    }

    const len = Math.hypot(f, r) || 1;
    f /= len;
    r /= len;

    const speed = run ? RUN : SPEED;

    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    // forward = (-sin, 0, -cos), right = (cos, 0, -sin)
    const tx = (-sin * f + cos * r) * speed;
    const tz = (-cos * f - sin * r) * speed;

    const smooth = 1 - Math.exp(-dt * 12);
    this.vel.x += (tx - this.vel.x) * smooth;
    this.vel.z += (tz - this.vel.z) * smooth;

    const nx = this.pos.x + this.vel.x * dt;
    if (!this._blocked(nx, this.pos.z)) this.pos.x = nx;
    else this.vel.x = 0;

    const nz = this.pos.z + this.vel.z * dt;
    if (!this._blocked(this.pos.x, nz)) this.pos.z = nz;
    else this.vel.z = 0;

    const moving = Math.hypot(this.vel.x, this.vel.z);
    if (moving > 0.25) this.bobT += dt * (run ? 11 : 7.5);
    const bob = Math.min(moving / SPEED, 1) * 0.016 * Math.sin(this.bobT);

    this.pos.y = EYE + bob;
    this._apply();
  }

  _apply() {
    this.camera.position.copy(this.pos);
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = 0;
  }

  dispose() {
    document.removeEventListener("mousemove", this._onMouseMove);
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    document.removeEventListener("pointerlockchange", this._onLockChange);
    document.removeEventListener("pointerlockerror", this._onLockError);
    this.canvas.removeEventListener("pointerdown", this._onPointerDown);
    window.removeEventListener("pointermove", this._onPointerMove);
    window.removeEventListener("pointerup", this._onPointerUp);
  }
}
