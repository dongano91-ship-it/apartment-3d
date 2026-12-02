import { ROOMS, W, D } from "./layout.js";

const LABELS = {
  living: "Гостиная",
  wc: "С/у",
  hall: "Прихожая",
  bath: "Ванная",
  bed1: "Спальня",
  closet1: "Постир.",
  closet2: "Гардероб",
  bed2: "Детская",
  loggia: "Лоджия",
  bed3: "Мастер",
};

export class Minimap {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    this.w = rect.width;
    this.h = rect.height;
    this.canvas.width = Math.max(1, Math.round(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.round(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  draw(pos, yaw, currentRoomId, orbiting = false) {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    if (!w || !h) return;

    ctx.clearRect(0, 0, w, h);

    const pad = 14;
    const s = Math.min((w - pad * 2) / W, (h - pad * 2 - 12) / D);
    const ox = (w - W * s) / 2;
    const oz = (h - D * s) / 2 + 2;
    const X = (x) => ox + x * s;
    const Z = (z) => oz + z * s;

    // rooms
    for (const room of ROOMS) {
      const active = room.id === currentRoomId;
      ctx.fillStyle = active ? "rgba(201, 158, 112, 0.82)" : "rgba(245, 239, 228, 0.16)";
      ctx.strokeStyle = active ? "rgba(255, 252, 244, 0.95)" : "rgba(245, 239, 228, 0.38)";
      ctx.lineWidth = active ? 1.4 : 0.8;
      const rw = (room.x2 - room.x1) * s;
      const rh = (room.z2 - room.z1) * s;
      ctx.fillRect(X(room.x1), Z(room.z1), rw, rh);
      ctx.strokeRect(X(room.x1) + 0.5, Z(room.z1) + 0.5, rw - 1, rh - 1);

      const label = LABELS[room.id];
      if (label) {
        const fontSize = active ? 7.5 : 7;
        ctx.font = `500 ${fontSize}px Inter, sans-serif`;
        const fits = ctx.measureText(label).width < rw - 5;
        if (fits) {
          ctx.fillStyle = active ? "rgba(30, 26, 21, 0.8)" : "rgba(245, 239, 228, 0.58)";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, X((room.x1 + room.x2) / 2), Z((room.z1 + room.z2) / 2));
        }
      }
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    // camera
    if (pos) {
      const cx = X(pos.x);
      const cz = Z(pos.z);
      const fx = -Math.sin(yaw);
      const fz = -Math.cos(yaw);

      ctx.save();
      ctx.translate(cx, cz);
      ctx.rotate(Math.atan2(fz, fx));
      ctx.fillStyle = "rgba(255, 247, 232, 0.22)";
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-5, 5.4);
      ctx.lineTo(-5, -5.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = orbiting ? "#d9b48a" : "#fffaf0";
      ctx.beginPath();
      ctx.arc(cx, cz, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(28, 24, 19, 0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // title
    ctx.fillStyle = "rgba(245, 239, 228, 0.72)";
    ctx.font = "600 7.5px Inter, sans-serif";
    ctx.letterSpacing = "1.6px";
    ctx.fillText("ПЛАН", 10, 15);

    // north
    const nx = w - 20;
    const ny = 16;
    ctx.strokeStyle = "rgba(245, 239, 228, 0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(nx, ny + 6);
    ctx.lineTo(nx, ny - 5);
    ctx.moveTo(nx - 3, ny - 2);
    ctx.lineTo(nx, ny - 5);
    ctx.lineTo(nx + 3, ny - 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(245, 239, 228, 0.62)";
    ctx.font = "600 6.5px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("С", nx, ny + 14);
    ctx.textAlign = "left";

    // scale
    const scale = s * 2;
    const sx = 10;
    const sy = h - 10;
    ctx.strokeStyle = "rgba(245, 239, 228, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + scale, sy);
    ctx.moveTo(sx, sy - 2);
    ctx.lineTo(sx, sy + 2);
    ctx.moveTo(sx + scale, sy - 2);
    ctx.lineTo(sx + scale, sy + 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(245, 239, 228, 0.55)";
    ctx.font = "500 6.5px Inter, sans-serif";
    ctx.fillText("2 м", sx + scale + 6, sy + 2);
  }
}
