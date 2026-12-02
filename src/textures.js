import * as THREE from "three";

/* ---------- helpers ---------- */

function rng(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(size = 1024) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return c;
}

function finish(canvas, repeatX = 1, repeatY = 1, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function noise(ctx, w, h, alpha, rand, light = 255, dark = 0) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() * 2 - 1) * alpha;
    d[i] = Math.max(dark, Math.min(light, d[i] + n));
    d[i + 1] = Math.max(dark, Math.min(light, d[i + 1] + n));
    d[i + 2] = Math.max(dark, Math.min(light, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

/* ---------- fine furniture veneer ---------- */

export function woodVeneer(base = "#a97c52", dark = "#6d4830", light = "#c69a6d", seed = 201) {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(seed);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // broad tonal bands
  for (let i = 0; i < 9; i++) {
    const x = rand() * size;
    const w = 18 + rand() * 70;
    ctx.fillStyle = `rgba(${rand() > 0.5 ? "255,236,210" : "60,36,22"},${0.03 + rand() * 0.05})`;
    ctx.fillRect(x, 0, w, size);
  }

  // long vertical grain
  for (let i = 0; i < 320; i++) {
    const x = rand() * size;
    const w = 0.4 + rand() * 1.9;
    ctx.strokeStyle = `rgba(${rand() > 0.72 ? "228,196,160" : "74,46,29"},${0.03 + rand() * 0.11})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    const drift = (rand() - 0.5) * 10;
    for (let y = -8; y <= size + 8; y += 10) {
      const xx = x + Math.sin(y * 0.014 + i) * (2 + rand() * 2.5) + (y / size) * drift;
      if (y === -8) ctx.moveTo(xx, y);
      else ctx.lineTo(xx, y);
    }
    ctx.stroke();
  }

  // fine pores
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = `rgba(58,34,20,${0.02 + rand() * 0.05})`;
    ctx.fillRect(x, y, 0.6 + rand() * 1.2, 2 + rand() * 5);
  }

  // rare knot
  for (let k = 0; k < 2; k++) {
    const kx = rand() * size;
    const ky = rand() * size;
    const r = 4 + rand() * 7;
    const grad = ctx.createRadialGradient(kx, ky, 0, kx, ky, r * 3);
    grad.addColorStop(0, "rgba(48,27,15,0.5)");
    grad.addColorStop(0.35, "rgba(84,52,33,0.28)");
    grad.addColorStop(1, "rgba(84,52,33,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(kx, ky, r * 3, r * 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  noise(ctx, size, size, 4, rand, 255, 0);
  return finish(canvas, 1, 1);
}

/* ---------- oak floor ---------- */


export function woodFloor() {
  const size = 1024;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(11);

  ctx.fillStyle = "#c7a179";
  ctx.fillRect(0, 0, size, size);

  const plankH = size / 8;
  const plankW = size / 2.2;

  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const offset = (row % 3) * plankW * 0.5;
    for (let col = -1; col < 4; col++) {
      const x = col * plankW + offset;
      const tone = 0.85 + rand() * 0.3;
      const r = Math.round(186 * tone);
      const g = Math.round(148 * tone);
      const b = Math.round(108 * tone);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, plankW, plankH);

      // grain
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, plankW, plankH);
      ctx.clip();
      for (let i = 0; i < 26; i++) {
        const gy = y + rand() * plankH;
        ctx.strokeStyle = `rgba(96,64,40,${0.04 + rand() * 0.09})`;
        ctx.lineWidth = 0.6 + rand() * 1.4;
        ctx.beginPath();
        const amp = 2 + rand() * 5;
        for (let px = x; px <= x + plankW + 2; px += 6) {
          const yy = gy + Math.sin((px / plankW) * Math.PI * (1 + rand() * 0.2)) * amp;
          if (px === x) ctx.moveTo(px, yy);
          else ctx.lineTo(px, yy);
        }
        ctx.stroke();
      }
      // knots
      if (rand() > 0.6) {
        const kx = x + rand() * plankW;
        const ky = y + rand() * plankH;
        const kr = 2 + rand() * 4;
        const grad = ctx.createRadialGradient(kx, ky, 0, kx, ky, kr * 2.4);
        grad.addColorStop(0, "rgba(78,50,28,0.55)");
        grad.addColorStop(1, "rgba(78,50,28,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(kx - kr * 3, ky - kr * 3, kr * 6, kr * 6);
      }
      ctx.restore();
    }
    // plank seam
    ctx.fillStyle = "rgba(60,38,22,0.28)";
    ctx.fillRect(0, y, size, 1.6);
  }

  noise(ctx, size, size, 5, rand);
  return finish(canvas, 3, 3);
}

/* ---------- dark walnut ---------- */

export function darkWood() {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(31);
  ctx.fillStyle = "#4a3120";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 220; i++) {
    const y = rand() * size;
    ctx.strokeStyle = `rgba(${90 + rand() * 40},${58 + rand() * 26},${34 + rand() * 16},${0.08 + rand() * 0.18})`;
    ctx.lineWidth = 0.5 + rand() * 2.2;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 8) {
      const yy = y + Math.sin(x * 0.012 + i) * (4 + rand() * 3);
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  noise(ctx, size, size, 6, rand);
  return finish(canvas, 2, 2);
}

/* ---------- warm plaster ---------- */

export function plaster() {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(77);
  ctx.fillStyle = "#e9e2d6";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 9000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = rand() * 1.5;
    const tone = rand() > 0.5 ? 255 : 205;
    ctx.fillStyle = `rgba(${tone},${tone - 4},${tone - 10},0.05)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  noise(ctx, size, size, 3, rand);
  return finish(canvas, 2, 2);
}

/* ---------- microcement / stone tile ---------- */

export function microcement() {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(101);
  ctx.fillStyle = "#cfc7bb";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 40; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 40 + rand() * 140;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tone = rand() > 0.5 ? "255,252,246" : "160,150,138";
    grad.addColorStop(0, `rgba(${tone},0.10)`);
    grad.addColorStop(1, `rgba(${tone},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  noise(ctx, size, size, 7, rand);
  return finish(canvas, 2, 2);
}

/* ---------- large-format bathroom tile ---------- */

export function stoneTile() {
  const size = 1024;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(131);
  ctx.fillStyle = "#d9d2c7";
  ctx.fillRect(0, 0, size, size);

  const tiles = 2;
  const t = size / tiles;
  for (let i = 0; i < tiles; i++) {
    for (let j = 0; j < tiles; j++) {
      const tone = 0.96 + rand() * 0.08;
      ctx.fillStyle = `rgb(${Math.round(214 * tone)},${Math.round(206 * tone)},${Math.round(194 * tone)})`;
      ctx.fillRect(i * t + 3, j * t + 3, t - 6, t - 6);

      // subtle veining
      for (let k = 0; k < 14; k++) {
        ctx.strokeStyle = `rgba(150,140,126,${0.05 + rand() * 0.08})`;
        ctx.lineWidth = 1 + rand() * 2;
        ctx.beginPath();
        const sx = i * t + rand() * t;
        const sy = j * t + rand() * t;
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(
          sx + (rand() - 0.5) * 240,
          sy + (rand() - 0.5) * 240,
          sx + (rand() - 0.5) * 240,
          sy + (rand() - 0.5) * 240,
          sx + (rand() - 0.5) * 300,
          sy + (rand() - 0.5) * 300
        );
        ctx.stroke();
      }
    }
  }
  // grout
  ctx.strokeStyle = "rgba(120,112,101,0.45)";
  ctx.lineWidth = 5;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * t, 0);
    ctx.lineTo(i * t, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * t);
    ctx.lineTo(size, i * t);
    ctx.stroke();
  }
  noise(ctx, size, size, 4, rand);
  return finish(canvas, 2, 2);
}

/* ---------- fabric ---------- */

export function fabric(color = "#cbbfa9", scale = 1) {
  const size = 256;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(53);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = `rgba(${rand() > 0.5 ? 255 : 0},${rand() > 0.5 ? 250 : 0},${rand() > 0.5 ? 240 : 0},${0.02 + rand() * 0.035})`;
    ctx.fillRect(x, y, 1 + rand() * 2, 1);
  }

  // boucle loops
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.strokeStyle = `rgba(90,78,62,${0.04 + rand() * 0.05})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + rand() * 1.6, 0, Math.PI * 2);
    ctx.stroke();
  }

  noise(ctx, size, size, 3, rand);
  return finish(canvas, 2 * scale, 2 * scale);
}

/* ---------- rug ---------- */

export function rug(base = "#d8cdb9", accent = "#a79b83") {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(89);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, size - 48, size - 48);
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, size - 88, size - 88);

  // woven texture
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const v = rand() > 0.5 ? 0.06 : -0.06;
      ctx.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) * 0.5})`;
      ctx.fillRect(x, y, 3, 3);
    }
  }
  // subtle pattern of crosses
  ctx.strokeStyle = "rgba(120,108,88,0.12)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      const cx = 40 + (i * (size - 80)) / 8;
      const cy = 40 + (j * (size - 80)) / 8;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy);
      ctx.lineTo(cx + 5, cy);
      ctx.moveTo(cx, cy - 5);
      ctx.lineTo(cx, cy + 5);
      ctx.stroke();
    }
  }
  noise(ctx, size, size, 5, rand);
  return finish(canvas, 1, 1);
}

/* ---------- marble / quartz ---------- */

export function marble() {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(191);
  ctx.fillStyle = "#efece5";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 22; i++) {
    ctx.strokeStyle = `rgba(120,116,108,${0.06 + rand() * 0.12})`;
    ctx.lineWidth = 0.6 + rand() * 2.4;
    ctx.beginPath();
    let x = rand() * size;
    let y = -20;
    ctx.moveTo(x, y);
    while (y < size + 20) {
      x += (rand() - 0.5) * 60;
      y += 10 + rand() * 22;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  noise(ctx, size, size, 3, rand);
  return finish(canvas, 1, 1);
}

/* ---------- mirror & ground ---------- */

export function mirrorSurface() {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(311);

  const g = ctx.createLinearGradient(0, 0, size * 0.5, size);
  g.addColorStop(0, "#eef3f4");
  g.addColorStop(0.45, "#d7e0e2");
  g.addColorStop(1, "#bcc8cb");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // отражение окна — светлая диагональная полоса
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = "#fbfdfd";
  ctx.beginPath();
  ctx.moveTo(70, 0);
  ctx.lineTo(220, 0);
  ctx.lineTo(140, size);
  ctx.lineTo(0, size);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(250, 0);
  ctx.lineTo(330, 0);
  ctx.lineTo(250, size);
  ctx.lineTo(190, size);
  ctx.closePath();
  ctx.fill();

  // мягкая линия стены и тень
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = "#7f8e92";
  ctx.fillRect(0, size * 0.63, size, 3);
  ctx.globalAlpha = 0.14;
  ctx.fillRect(size * 0.78, 0, size * 0.22, size);
  ctx.globalAlpha = 1;

  noise(ctx, size, size, 1.6, rand);
  return finish(canvas, 1, 1);
}

export function grass() {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(451);

  ctx.fillStyle = "#7d8f60";
  ctx.fillRect(0, 0, size, size);

  // пятна травы
  for (let i = 0; i < 90; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 12 + rand() * 52;
    ctx.fillStyle = `rgba(${rand() > 0.5 ? "96,116,70" : "132,146,98"},${0.06 + rand() * 0.1})`;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.5 + rand() * 0.5), rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // травинки
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const h = 2 + rand() * 5;
    const light = rand() > 0.6;
    ctx.strokeStyle = `rgba(${light ? "180,192,142" : "70,88,52"},${0.16 + rand() * 0.22})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 2, y - h);
    ctx.stroke();
  }

  noise(ctx, size, size, 6, rand);
  return finish(canvas, 16, 16);
}

/* ---------- abstract art ---------- */

export function artwork(seed = 1, palette = ["#5d6b4e", "#b98a6a", "#221f1a", "#efe7d8"]) {
  const size = 512;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d");
  const rand = rng(seed * 97 + 13);
  const paper = palette[3] || "#efe7d8";
  const ink = palette[2] || "#221f1a";

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, size, size);

  // subtle paper wash
  const wash = ctx.createLinearGradient(0, 0, size, size);
  wash.addColorStop(0, "rgba(255,255,255,0.28)");
  wash.addColorStop(0.55, "rgba(255,255,255,0)");
  wash.addColorStop(1, "rgba(120,100,74,0.08)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, size, size);

  const style = seed % 5;

  if (style === 0) {
    // arch
    const x = 100 + rand() * 40;
    const w = 250 + rand() * 60;
    const h = 300 + rand() * 50;
    const y = size - h + 36;
    ctx.fillStyle = palette[0];
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = palette[1];
    ctx.beginPath();
    ctx.arc(x + w * 0.72, y + h * 0.3, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(25,22,18,0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(66, y + h);
    ctx.lineTo(size - 60, y + h);
    ctx.stroke();
  } else if (style === 1) {
    // overlapping blocks and circle
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = palette[1];
    ctx.fillRect(54, 86, 230, 300);
    ctx.fillStyle = palette[0];
    ctx.beginPath();
    ctx.arc(330, 210, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 424);
    ctx.lineTo(456, 424);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.fillRect(56, 88, 3, 336);
  } else if (style === 2) {
    // quiet vertical composition
    const cols = [palette[0], palette[1], "rgba(34,31,26,0.18)", palette[0]];
    let x = 62;
    for (let i = 0; i < cols.length; i++) {
      const w = 52 + rand() * 54;
      ctx.fillStyle = cols[i];
      ctx.globalAlpha = 0.55 + rand() * 0.4;
      ctx.fillRect(x, 66 + rand() * 20, w, 360 - rand() * 90);
      x += w + 14;
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(30,26,21,0.7)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(352, 148, 46, 0, Math.PI * 2);
    ctx.stroke();
  } else if (style === 3) {
    // organic pebble forms
    ctx.fillStyle = palette[0];
    ctx.beginPath();
    ctx.ellipse(206, 256, 142, 178, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette[1];
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(318, 300, 92, 112, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(28,24,20,0.7)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(72, 408);
    ctx.bezierCurveTo(160, 392, 330, 430, 448, 400);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,250,240,0.55)";
    ctx.beginPath();
    ctx.arc(214, 196, 28, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // horizon / sun study
    ctx.fillStyle = palette[0];
    ctx.fillRect(0, 300, size, 176);
    ctx.fillStyle = palette[1];
    ctx.beginPath();
    ctx.arc(322, 300, 104, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = "rgba(26,22,18,0.7)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(40, 300);
    ctx.lineTo(472, 300);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,248,236,0.5)";
    ctx.beginPath();
    ctx.arc(322, 300, 72, Math.PI, 0);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(35,31,26,${0.12 + rand() * 0.22})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(64, 356 + i * 18);
      ctx.lineTo(210 + rand() * 80, 352 + i * 18);
      ctx.stroke();
    }
  }

  // canvas grain
  noise(ctx, size, size, 4, rand);

  // soft vignette
  const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.32, size / 2, size / 2, size * 0.76);
  vig.addColorStop(0, "rgba(255,255,255,0)");
  vig.addColorStop(1, "rgba(70,54,38,0.13)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  return finish(canvas, 1, 1);
}
