// fish-art.js — procedural cartoon fish, drawn BIG and bold so a screenshot
// reads at a glance: fat body, huge tail, white belly, one giant eye,
// species pattern, glossy highlight. No image assets anywhere.

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

// Draws one fish centred on (x, y), `len` px nose-to-tail, facing `dir`
// (+1 right, -1 left). `wiggle` bends the tail for swimming / fighting.
export function drawFish(ctx, sp, x, y, len, dir = 1, wiggle = 0) {
  const h = len * 0.46;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.lineJoin = "round";

  const tailSwing = Math.sin(wiggle) * len * 0.10;
  // tail fin (behind body)
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.34, 0);
  ctx.quadraticCurveTo(-len * 0.62, -h * 0.85 + tailSwing, -len * 0.58, -h * 0.15 + tailSwing);
  ctx.quadraticCurveTo(-len * 0.52, tailSwing * 0.6, -len * 0.58, h * 0.55 + tailSwing);
  ctx.quadraticCurveTo(-len * 0.60, h * 0.95 + tailSwing, -len * 0.34, h * 0.18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(6,40,60,.55)";
  ctx.lineWidth = Math.max(2, len * 0.016);
  ctx.stroke();

  // dorsal fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.95, len * 0.22, -h * 0.40);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.30, -len * 0.18, -h * 0.42);
  ctx.fill();
  ctx.stroke();

  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, shade(sp.body, 1.18));
  grad.addColorStop(0.55, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.30, -h * 0.62, -len * 0.05, -h * 0.52);
  ctx.quadraticCurveTo(-len * 0.40, -h * 0.40, -len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.40, h * 0.42, -len * 0.02, h * 0.54);
  ctx.quadraticCurveTo(len * 0.32, h * 0.60, len * 0.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(6,40,60,.65)";
  ctx.lineWidth = Math.max(2.5, len * 0.02);
  ctx.stroke();

  // pattern, clipped to the body
  ctx.save();
  ctx.clip();
  ctx.fillStyle = shade(sp.fin, 0.92);
  ctx.globalAlpha = 0.75;
  if (sp.pattern === "stripes") {
    for (let i = 0; i < 4; i++) {
      const sx = len * (0.22 - i * 0.17);
      ctx.beginPath();
      ctx.moveTo(sx, -h * 0.7);
      ctx.quadraticCurveTo(sx - len * 0.07, 0, sx, h * 0.7);
      ctx.lineTo(sx - len * 0.075, h * 0.7);
      ctx.quadraticCurveTo(sx - len * 0.14, 0, sx - len * 0.075, -h * 0.7);
      ctx.fill();
    }
  } else if (sp.pattern === "bands") {
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(len * (0.16 - i * 0.24), -h * 0.7, len * 0.10, h * 1.4);
    }
  } else if (sp.pattern === "spots" || sp.pattern === "crown") {
    const spots = [[0.18, -0.18], [0.0, 0.08], [-0.18, -0.14], [0.3, 0.12], [-0.3, 0.16], [0.08, -0.3]];
    for (const [px, py] of spots) {
      ctx.beginPath();
      ctx.arc(len * px, h * py, len * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // glossy highlight
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(len * 0.10, -h * 0.30, len * 0.30, h * 0.13, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;

  // pectoral fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.10, h * 0.16);
  ctx.quadraticCurveTo(-len * 0.06, h * 0.62, len * 0.16, h * 0.44);
  ctx.quadraticCurveTo(len * 0.22, h * 0.28, len * 0.10, h * 0.16);
  ctx.fill();
  ctx.strokeStyle = "rgba(6,40,60,.5)";
  ctx.lineWidth = Math.max(2, len * 0.014);
  ctx.stroke();

  // gill curve + smile + giant eye
  ctx.strokeStyle = "rgba(6,40,60,.45)";
  ctx.lineWidth = Math.max(2, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.24, 0, h * 0.40, -1.1, 1.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(len * 0.44, h * 0.10, len * 0.055, 0.25, 1.9);
  ctx.stroke();
  const eyeR = Math.max(4, len * 0.062);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(len * 0.33, -h * 0.16, eyeR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(6,40,60,.6)"; ctx.stroke();
  ctx.fillStyle = "#10222e";
  ctx.beginPath(); ctx.arc(len * 0.35, -h * 0.16, eyeR * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(len * 0.37, -h * 0.22, eyeR * 0.2, 0, Math.PI * 2); ctx.fill();

  if (sp.pattern === "crown") {
    ctx.fillStyle = "#ffd60a";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = Math.max(2, len * 0.014);
    const cx = len * 0.26, cy = -h * 0.52, cw = len * 0.20;
    ctx.beginPath();
    ctx.moveTo(cx - cw / 2, cy);
    ctx.lineTo(cx - cw / 2, cy - cw * 0.45);
    ctx.lineTo(cx - cw * 0.18, cy - cw * 0.18);
    ctx.lineTo(cx, cy - cw * 0.62);
    ctx.lineTo(cx + cw * 0.18, cy - cw * 0.18);
    ctx.lineTo(cx + cw / 2, cy - cw * 0.45);
    ctx.lineTo(cx + cw / 2, cy);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// Splash burst: white droplets + foam ring at the water surface.
export function drawSplash(ctx, x, y, strength, t) {
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const r = (14 + i * 16) * strength * (0.7 + 0.3 * Math.sin(t * 6 + i));
    ctx.globalAlpha = 0.85 - i * 0.25;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.7, r * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI - Math.PI;
    const d = (26 + (i % 5) * 13) * strength;
    const px = x + Math.cos(a) * d * 1.5;
    const py = y + Math.sin(a) * d - Math.abs(Math.sin(t * 7 + i * 1.7)) * 22 * strength;
    ctx.beginPath();
    ctx.arc(px, py, 3.5 + (i % 3) * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
