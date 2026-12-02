import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { H } from "./layout.js";

const DAY = {
  skyTop: new THREE.Color(0x8fb0cb),
  skyBottom: new THREE.Color(0xf4ecdf),
  sunColor: new THREE.Color(0xffe6c8),
  sunIntensity: 4.8,
  sunPos: new THREE.Vector3(-12, 10, 13),
  hemiSky: new THREE.Color(0xbfd2e1),
  hemiGround: new THREE.Color(0x7a6851),
  hemiIntensity: 0.18,
  interior: 1.4,
  window: 1.4,
  exposure: 0.92,
  fog: new THREE.Color(0xdfe4e1),
  fogNear: 34,
  fogFar: 95,
  emissive: 0.5,
};

const NIGHT = {
  skyTop: new THREE.Color(0x0a1220),
  skyBottom: new THREE.Color(0x24344a),
  sunColor: new THREE.Color(0x9db6d8),
  sunIntensity: 0.16,
  sunPos: new THREE.Vector3(12, 13, 16),
  hemiSky: new THREE.Color(0x33455e),
  hemiGround: new THREE.Color(0x1b1712),
  hemiIntensity: 0.12,
  interior: 10.5,
  window: 0.16,
  exposure: 0.98,
  fog: new THREE.Color(0x1a2434),
  fogNear: 24,
  fogFar: 75,
  emissive: 1.8,
};

const skyVert = /* glsl */ `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFrag = /* glsl */ `
  uniform vec3 topColor;
  uniform vec3 bottomColor;
  varying vec3 vPos;
  void main() {
    float h = clamp(normalize(vPos).y * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(bottomColor, topColor, smoothstep(0.02, 0.85, h));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export class LightingRig {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;

    // sky dome
    this.skyUniforms = {
      topColor: { value: DAY.skyTop.clone() },
      bottomColor: { value: DAY.skyBottom.clone() },
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), skyMat);
    sky.name = "sky";
    scene.add(sky);

    scene.fog = new THREE.Fog(DAY.fog.clone(), DAY.fogNear, DAY.fogFar);

    // sun
    this.sun = new THREE.DirectionalLight(DAY.sunColor.clone(), DAY.sunIntensity);
    this.sun.position.copy(DAY.sunPos);
    this.sun.target.position.set(5, 0, 4.5);
    scene.add(this.sun.target);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const cam = this.sun.shadow.camera;
    cam.left = -9.5;
    cam.right = 9.5;
    cam.top = 9.5;
    cam.bottom = -9.5;
    cam.near = 1;
    cam.far = 48;
    this.sun.shadow.bias = -0.00035;
    this.sun.shadow.normalBias = 0.02;
    scene.add(this.sun);

    // fill
    this.hemi = new THREE.HemisphereLight(DAY.hemiSky.clone(), DAY.hemiGround.clone(), DAY.hemiIntensity);
    scene.add(this.hemi);

    // soft window light
    RectAreaLightUniformsLib.init();
    this.windowLights = [];
    const addWindowLight = (x, y, z, tx, ty, tz, width, height, base = 1) => {
      const l = new THREE.RectAreaLight(0xdfeaf5, DAY.window * base, width, height);
      l.position.set(x, y, z);
      l.lookAt(tx, ty, tz);
      scene.add(l);
      this.windowLights.push({ light: l, base });
      return l;
    };

    addWindowLight(4.25, 1.55, 0.18, 4.25, 1.5, 3.2, 1.35, 1.6);
    addWindowLight(0.18, 1.5, 2.2, 3.2, 1.45, 2.2, 1.85, 1.95);
    addWindowLight(0.18, 1.55, 5.05, 2.8, 1.5, 5.05, 1.75, 1.6, 0.85);
    addWindowLight(8.4, 1.5, 8.82, 8.4, 1.45, 6.2, 2.0, 1.85, 0.9);
    addWindowLight(2.75, 1.5, 8.82, 2.75, 1.45, 6.6, 1.75, 1.6, 0.8);

    // interior lights
    this.interiorLights = [];
    const addLight = (x, z, intensity = 1, color = 0xffcf9a, y = H - 0.35, distance = 8.5) => {
      const l = new THREE.PointLight(color, DAY.interior * intensity, distance, 2);
      l.position.set(x, y, z);
      l.castShadow = false;
      scene.add(l);
      this.interiorLights.push({ light: l, base: intensity });
      return l;
    };

    addLight(1.6, 1.7, 1.1);
    addLight(3.7, 1.9, 0.9);
    addLight(2.3, 2.7, 0.6);
    addLight(8.45, 1.0, 1.0);
    addLight(6.0, 2.6, 0.9);
    addLight(8.0, 3.0, 0.7);
    addLight(7.95, 4.4, 1.0, 0xffd2a4, H - 0.25, 6);
    addLight(6.05, 0.9, 0.6, 0xffd2a4, H - 0.35, 5);
    addLight(9.4, 3.6, 0.7);
    addLight(1.9, 4.85, 1.0);
    addLight(2.7, 7.6, 1.0);
    addLight(0.6, 7.6, 0.7, 0xffc98a, H - 0.4, 5);
    addLight(8.6, 7.1, 1.15);
    addLight(5.7, 7.2, 0.7, 0xffcf9a, H - 0.35, 5);
    addLight(5.85, 4.35, 0.6, 0xffd2a4, H - 0.35, 4.5);
    addLight(4.62, 5.55, 0.55, 0xffd2a4, H - 0.35, 4.5);
    addLight(7.32, 4.45, 1.1, 0xffe4c4, H - 0.28, 4.8);

    this.mode = "day";
    this.current = {
      sunIntensity: DAY.sunIntensity,
      hemiIntensity: DAY.hemiIntensity,
      interior: DAY.interior,
      window: DAY.window,
      exposure: DAY.exposure,
      emissive: DAY.emissive,
    };
    this.target = { ...this.current };
    this.currentSkyTop = DAY.skyTop.clone();
    this.currentSkyBottom = DAY.skyBottom.clone();
    this.currentSunColor = DAY.sunColor.clone();
    this.currentHemiSky = DAY.hemiSky.clone();
    this.currentHemiGround = DAY.hemiGround.clone();
    this.currentFog = DAY.fog.clone();
    this.currentSunPos = DAY.sunPos.clone();

    this.dayNightTargets = { top: DAY.skyTop.clone(), bottom: DAY.skyBottom.clone() };
  }

  setMode(mode) {
    const P = mode === "night" ? NIGHT : DAY;
    this.mode = mode;
    this.target.sunIntensity = P.sunIntensity;
    this.target.hemiIntensity = P.hemiIntensity;
    this.target.interior = P.interior;
    this.target.window = P.window;
    this.target.exposure = P.exposure;
    this.target.emissive = P.emissive;
    this.dayNightTargets.top.copy(P.skyTop);
    this.dayNightTargets.bottom.copy(P.skyBottom);
    this.targetSunColor = P.sunColor.clone();
    this.targetHemiSky = P.hemiSky.clone();
    this.targetHemiGround = P.hemiGround.clone();
    this.targetFog = P.fog.clone();
    this.targetFogNear = P.fogNear;
    this.targetFogFar = P.fogFar;
    this.targetSunPos = P.sunPos.clone();
  }

  update(dt) {
    const k = 1 - Math.exp(-dt * 2.2);
    const t = this.target;

    this.current.sunIntensity += (t.sunIntensity - this.current.sunIntensity) * k;
    this.current.hemiIntensity += (t.hemiIntensity - this.current.hemiIntensity) * k;
    this.current.interior += (t.interior - this.current.interior) * k;
    this.current.window += (t.window - this.current.window) * k;
    this.current.exposure += (t.exposure - this.current.exposure) * k;
    this.current.emissive += (t.emissive - this.current.emissive) * k;

    this.sun.intensity = this.current.sunIntensity;
    this.hemi.intensity = this.current.hemiIntensity;
    this.renderer.toneMappingExposure = this.current.exposure;

    if (this.targetSunColor) {
      this.currentSunColor.lerp(this.targetSunColor, k);
      this.sun.color.copy(this.currentSunColor);
    }
    if (this.targetHemiSky) {
      this.currentHemiSky.lerp(this.targetHemiSky, k);
      this.currentHemiGround.lerp(this.targetHemiGround, k);
      this.hemi.color.copy(this.currentHemiSky);
      this.hemi.groundColor.copy(this.currentHemiGround);
    }
    if (this.targetFog) {
      this.currentFog.lerp(this.targetFog, k);
      this.scene.fog.color.copy(this.currentFog);
      this.scene.fog.near += (this.targetFogNear - this.scene.fog.near) * k;
      this.scene.fog.far += (this.targetFogFar - this.scene.fog.far) * k;
    }
    if (this.targetSunPos) {
      this.currentSunPos.lerp(this.targetSunPos, k);
      this.sun.position.copy(this.currentSunPos);
    }

    this.currentSkyTop.lerp(this.dayNightTargets.top, k);
    this.currentSkyBottom.lerp(this.dayNightTargets.bottom, k);
    this.skyUniforms.topColor.value.copy(this.currentSkyTop);
    this.skyUniforms.bottomColor.value.copy(this.currentSkyBottom);

    for (const item of this.interiorLights) {
      item.light.intensity = this.current.interior * item.base;
    }

    for (const item of this.windowLights) {
      item.light.intensity = this.current.window * item.base;
    }
  }
}
