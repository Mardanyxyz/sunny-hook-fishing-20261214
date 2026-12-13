// world.js — the bright bay itself: sunny sky, hills, lighthouse, wooden
// pier, the angler, turquoise water with light rays, coral and seaweed.
// Everything is drawn with canvas shapes; palette comes from the spot.

export const W = 1280;
export const H = 480;
export const WATER_Y = 292;      // surface line
export const PIER_X = 238;       // angler stands here
export const PIER_Y = 288;       // pier deck height

function cloud(ctx, x, y, s) {
  ctx.fillStyle = "rgba(255,255,255,.95)";
  for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 24], [-36, 8, 22], [8, -14, 24]]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSky(ctx, spot, phaseId, t) {
  const golden = phaseId === "golden";
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  if (golden) { grad.addColorStop(0, "#ffb35c"); grad.addColorStop(1, "#ffe3ae"); }
  else { grad.addColorStop(0, spot.sky[0]); grad.addColorStop(1, spot.sky[1]); }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y + 2);

  // sun with rays
  const sunX = golden ? 1080 : 1130, sunY = golden ? 210 : 86;
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.rotate(t * 0.05);
  ctx.fillStyle = golden ? "rgba(255,150,40,.35)" : "rgba(255,214,64,.4)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, -52); ctx.lineTo(9, -78); ctx.lineTo(-9, -78);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = golden ? "#ff8c1a" : "#ffd60a";
  ctx.beginPath(); ctx.arc(sunX, sunY, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath(); ctx.arc(sunX, sunY, 33, 0, Math.PI * 2); ctx.fill();

  cloud(ctx, 220 + Math.sin(t * 0.05) * 14, 64, 1.0);
  cloud(ctx, 640 + Math.sin(t * 0.04 + 2) * 18, 46, 0.8);
  cloud(ctx, 940 + Math.sin(t * 0.06 + 4) * 12, 96, 0.65);

  // birds
  ctx.strokeStyle = "rgba(20,60,90,.7)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const bx = 420 + i * 90 + Math.sin(t * 0.3 + i) * 16;
    const by = 92 + i * 22 + Math.cos(t * 0.8 + i * 2) * 5;
    const flap = Math.sin(t * 7 + i * 2.1) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 6, bx + 13, by + flap);
    ctx.stroke();
  }

  // green hills + lighthouse on the far shore
  ctx.fillStyle = golden ? "#5da85e" : "#3fbf72";
  ctx.beginPath();
  ctx.moveTo(560, WATER_Y);
  ctx.quadraticCurveTo(760, 168, 980, WATER_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = golden ? "#4c9450" : "#2ea862";
  ctx.beginPath();
  ctx.moveTo(880, WATER_Y);
  ctx.quadraticCurveTo(1090, 196, 1280, WATER_Y);
  ctx.closePath(); ctx.fill();
  // lighthouse
  const lx = 1018, ly = 252;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(lx - 13, ly - 78, 26, 78);
  ctx.fillStyle = "#e63946";
  ctx.fillRect(lx - 13, ly - 62, 26, 15);
  ctx.fillRect(lx - 13, ly - 34, 26, 15);
  ctx.fillRect(lx - 16, ly - 92, 32, 14);
  ctx.fillStyle = "#ffd60a";
  ctx.beginPath(); ctx.arc(lx, ly - 85, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.moveTo(lx - 18, ly - 92); ctx.lineTo(lx, ly - 112); ctx.lineTo(lx + 18, ly - 92);
  ctx.closePath(); ctx.fill();
}

export function drawWater(ctx, spot, phaseId, t) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(1, spot.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // sun glitter path
  ctx.fillStyle = "rgba(255,255,255,.28)";
  for (let i = 0; i < 26; i++) {
    const gx = 1010 + ((i * 53) % 190) - 60 + Math.sin(t * 2.2 + i * 1.9) * 9;
    const gy = WATER_Y + 10 + (i % 6) * 26;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 20 - (i % 4) * 3, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // light rays underwater
  ctx.fillStyle = "rgba(255,255,255,.10)";
  for (let i = 0; i < 5; i++) {
    const rx = 420 + i * 190 + Math.sin(t * 0.4 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(rx, WATER_Y);
    ctx.lineTo(rx + 52, WATER_Y);
    ctx.lineTo(rx + 130, H);
    ctx.lineTo(rx + 40, H);
    ctx.closePath(); ctx.fill();
  }
  // sandy floor, coral, seaweed
  ctx.fillStyle = "#f4d58d";
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.quadraticCurveTo(360, H - 34, 720, H - 16);
  ctx.quadraticCurveTo(1040, H - 30, W, H - 12);
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  const corals = [[520, "#ff6b9d"], [700, "#ff8c42"], [905, "#c084fc"], [1120, "#ff6b9d"], [380, "#fb7185"]];
  for (const [cx, col] of corals) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    for (const [dx, dy] of [[0, -34], [-16, -22], [16, -26], [-7, -44], [9, -40]]) {
      ctx.beginPath();
      ctx.moveTo(cx, H - 14);
      ctx.quadraticCurveTo(cx + dx * 0.4, H - 14 + dy * 0.6, cx + dx, H - 14 + dy);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = "#16a34a";
  ctx.lineWidth = 7;
  for (const wx of [330, 620, 810, 1010, 1210]) {
    ctx.beginPath();
    ctx.moveTo(wx, H - 12);
    ctx.quadraticCurveTo(wx + Math.sin(t * 1.6 + wx) * 12, H - 52, wx + Math.sin(t * 1.6 + wx + 1) * 18, H - 86);
    ctx.stroke();
  }
  // surface wave line
  ctx.strokeStyle = "rgba(255,255,255,.85)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = WATER_Y + Math.sin(x * 0.028 + t * 2.6) * 3.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function drawPierAndAngler(ctx, t, rodBend, holding) {
  // pier deck + posts
  ctx.fillStyle = "#a16207";
  for (const px of [36, 150, 262]) ctx.fillRect(px, PIER_Y, 20, H - PIER_Y - 6);
  ctx.fillStyle = "#b97a2c";
  ctx.fillRect(0, PIER_Y - 14, 330, 16);
  ctx.fillStyle = "#96590f";
  for (let x = 6; x < 330; x += 42) ctx.fillRect(x, PIER_Y - 14, 3, 16);
  ctx.fillStyle = "#8a5a1d";
  ctx.fillRect(0, PIER_Y + 2, 330, 7);
  // bucket + tackle box on the deck
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.moveTo(66, PIER_Y - 14); ctx.lineTo(104, PIER_Y - 14);
  ctx.lineTo(99, PIER_Y - 46); ctx.lineTo(71, PIER_Y - 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7dd3fc";
  ctx.fillRect(70, PIER_Y - 50, 30, 6);
  ctx.fillStyle = "#0ea5e9";
  ctx.fillRect(118, PIER_Y - 38, 46, 24);
  ctx.fillStyle = "#0369a1";
  ctx.fillRect(118, PIER_Y - 38, 46, 7);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(136, PIER_Y - 30, 10, 8);
  // sign
  ctx.fillStyle = "#7c4a12";
  ctx.fillRect(20, PIER_Y - 108, 8, 94);
  ctx.fillStyle = "#fff7db";
  ctx.strokeStyle = "#7c4a12";
  ctx.lineWidth = 3;
  roundRect(ctx, -6, PIER_Y - 150, 158, 46, 9);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#7c2d12";
  ctx.font = "900 21px 'Trebuchet MS', Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("BIG FISH BAY", 73, PIER_Y - 121);

  // ---- angler (big, cheerful, yellow raincoat + red cap) ----
  const ax = PIER_X, ay = PIER_Y - 14; // feet
  const bob = Math.sin(t * 2.1) * 2;
  ctx.lineCap = "round";
  // legs + boots
  ctx.strokeStyle = "#1d4ed8";
  ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 62 + bob); ctx.lineTo(ax - 16, ay - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 12, ay - 62 + bob); ctx.lineTo(ax + 26, ay - 6); ctx.stroke();
  ctx.fillStyle = "#dc2626";
  roundRect(ctx, ax - 34, ay - 12, 34, 13, 5); ctx.fill();
  roundRect(ctx, ax + 10, ay - 12, 36, 13, 5); ctx.fill();
  // coat body
  ctx.fillStyle = "#fbbf24";
  ctx.strokeStyle = "rgba(120,60,0,.5)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(ax - 30, ay - 56 + bob);
  ctx.quadraticCurveTo(ax - 36, ay - 118 + bob, ax - 8, ay - 132 + bob);
  ctx.lineTo(ax + 26, ay - 132 + bob);
  ctx.quadraticCurveTo(ax + 44, ay - 96 + bob, ax + 36, ay - 56 + bob);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(ax - 30, ay - 74 + bob, 66, 9);
  // head
  const hx = ax + 10, hy = ay - 158 + bob;
  ctx.fillStyle = "#ffcf9e";
  ctx.beginPath(); ctx.arc(hx, hy, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(120,60,0,.45)"; ctx.stroke();
  // cap
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.arc(hx, hy - 6, 28, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 30, hy - 8, 20, 6, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(hx, hy - 32, 6, 0, Math.PI * 2); ctx.fill();
  // face: eye, smile, cheek
  ctx.fillStyle = "#10222e";
  ctx.beginPath(); ctx.arc(hx + 13, hy + 1, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#10222e";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(hx + 12, hy + 9, 9, 0.15, 1.7); ctx.stroke();
  ctx.fillStyle = "rgba(255,120,120,.55)";
  ctx.beginPath(); ctx.arc(hx + 2, hy + 11, 6, 0, Math.PI * 2); ctx.fill();

  // arms to the rod grip; rod bends with `rodBend` (0 relaxed .. 1 full fight)
  const gripX = ax + 52, gripY = ay - 104 + bob;
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(ax + 24, ay - 118 + bob); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 18, ay - 96 + bob); ctx.lineTo(gripX - 14, gripY + 16); ctx.stroke();
  ctx.fillStyle = "#ffcf9e";
  ctx.beginPath(); ctx.arc(gripX, gripY, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 14, gripY + 16, 8, 0, Math.PI * 2); ctx.fill();

  const tipX = gripX + 215 - rodBend * 58;
  const tipY = gripY - 128 + rodBend * 74 + (holding ? Math.sin(t * 9) * 2.5 : 0);
  ctx.strokeStyle = "#7c2d12";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(gripX - 34, gripY + 26);
  ctx.quadraticCurveTo(gripX + 96, gripY - 96 + rodBend * 30, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(gripX - 34, gripY + 26);
  ctx.quadraticCurveTo(gripX + 96, gripY - 96 + rodBend * 30, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = "#334155";
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 18, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#facc15";
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 18, 6, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY, gripX, gripY };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
