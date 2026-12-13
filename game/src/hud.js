// hud.js — big, high-contrast UI: title banner, catch counter, coin purse,
// day quota bar, tension meter, catch card, shop + catch log panels.
// Sized so every number reads in a downscaled screenshot.

import { W, H, roundRect } from "./world.js";
import { UPGRADES } from "./species.js";

const FONT = "'Trebuchet MS', Verdana, sans-serif";

export function text(ctx, str, x, y, size, color = "#ffffff", align = "left", weight = 900) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = "rgba(4,47,76,.85)";
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = "rgba(4,47,76,.9)";
  ctx.lineWidth = 3.5;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.stroke();
}

export function drawTopBar(ctx, s) {
  // title banner
  pill(ctx, 14, 12, 392, 58, "#e63946");
  text(ctx, "🎣 SUNNY HOOK!", 34, 53, 34, "#ffffff");
  // catch counter — the number the brief asks to SEE
  pill(ctx, 420, 12, 252, 58, "#ffffff");
  text(ctx, `🐟 CAUGHT  ${s.caughtToday}`, 438, 53, 30, "#075985");
  // coins
  pill(ctx, 686, 12, 196, 58, "#ffd60a");
  text(ctx, `🪙 ${s.coins}`, 704, 53, 32, "#7c2d12");
  // day + phase + spot
  pill(ctx, 896, 12, 370, 58, "#075985");
  text(ctx, `DAY ${s.day} · ${s.phase.icon} ${s.phase.label}`, 1078, 38, 21, "#ffffff", "center");
  text(ctx, `📍 ${s.spot.name}`, 1078, 62, 19, "#bae6fd", "center");
  // quota progress
  const qx = 420, qy = 78, qw = 462;
  pill(ctx, qx, qy, qw, 30, "rgba(255,255,255,.92)");
  const frac = Math.min(1, s.caughtToday / s.quota);
  ctx.fillStyle = frac >= 1 ? "#22c55e" : "#f59e0b";
  if (frac > 0) { roundRect(ctx, qx + 4, qy + 4, (qw - 8) * frac, 22, 11); ctx.fill(); }
  text(ctx, `DAY QUOTA  ${Math.min(s.caughtToday, s.quota)} / ${s.quota} FISH`, qx + qw / 2, qy + 22, 18, "#075985", "center");
}

export function drawPrompt(ctx, main, sub, t) {
  const bounce = Math.sin(t * 5) * 3;
  pill(ctx, W / 2 - 330, H - 74 + bounce * 0.3, 660, 58, "rgba(4,47,76,.92)");
  text(ctx, main, W / 2, H - 40 + bounce * 0.3, 27, "#ffffff", "center");
  if (sub) text(ctx, sub, W / 2, H - 84, 19, "#fef08a", "center");
}

export function drawChargeBar(ctx, power) {
  const x = W / 2 - 220, y = 162, w = 440, h = 34;
  pill(ctx, x, y, w, h, "rgba(255,255,255,.95)");
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#22c55e"); grad.addColorStop(0.65, "#facc15"); grad.addColorStop(1, "#ef4444");
  ctx.fillStyle = grad;
  if (power > 0.01) { roundRect(ctx, x + 4, y + 4, (w - 8) * power, h - 8, 13); ctx.fill(); }
  text(ctx, "CAST POWER — RELEASE!", W / 2, y - 10, 22, "#ffffff", "center");
}

export function drawTension(ctx, tension, distanceFrac, fishName, surging, t) {
  const x = 330, y = 148, w = 620, h = 40;
  text(ctx, surging ? `⚠ ${fishName} SURGES — EASE OFF!` : `REELING IN: ${fishName}`, W / 2, y - 12, 26,
    surging ? "#fecaca" : "#ffffff", "center");
  pill(ctx, x, y, w, h, "rgba(255,255,255,.95)");
  // sweet spot + danger zone
  ctx.fillStyle = "#bbf7d0";
  ctx.fillRect(x + w * 0.35, y + 5, w * 0.4, h - 10);
  ctx.fillStyle = "#fecaca";
  ctx.fillRect(x + w * 0.85, y + 5, w * 0.13, h - 10);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#38bdf8"); grad.addColorStop(0.7, "#f59e0b"); grad.addColorStop(1, "#dc2626");
  ctx.fillStyle = grad;
  if (tension > 0.01) { roundRect(ctx, x + 4, y + 4, (w - 8) * Math.min(1, tension), h - 8, 16); ctx.fill(); }
  text(ctx, tension > 0.85 ? "LINE ABOUT TO SNAP!" : "LINE TENSION", W / 2, y + 29, 21,
    tension > 0.85 ? "#7f1d1d" : "#075985", "center");
  // distance-to-dock bar
  const dy = y + h + 12;
  pill(ctx, x, dy, w, 26, "rgba(4,47,76,.85)");
  ctx.fillStyle = "#4ade80";
  if (distanceFrac > 0.01) { roundRect(ctx, x + 3, dy + 3, (w - 6) * (1 - distanceFrac), 20, 10); ctx.fill(); }
  text(ctx, "🐟 → 🪝 DOCK", W / 2, dy + 20, 17, "#ffffff", "center");
}

export function drawBiteAlert(ctx, t) {
  const scale = 1 + Math.sin(t * 18) * 0.08;
  ctx.save();
  ctx.translate(W / 2, 168);
  ctx.scale(scale, scale);
  pill(ctx, -250, -42, 500, 84, "#dc2626");
  text(ctx, "❗ BITE! PRESS SPACE ❗", 0, 14, 40, "#ffffff", "center");
  ctx.restore();
}

// The catch card: giant fish portrait + counted catch + coin value.
export function drawCatchCard(ctx, card, drawFishFn, t) {
  const pop = Math.min(1, card.age * 4);
  const ease = 1 - Math.pow(1 - pop, 3);
  const cw = 640, ch = 330;
  const x = W / 2 - cw / 2, y = 96 + (1 - ease) * 40;
  ctx.save();
  ctx.globalAlpha = ease;
  ctx.fillStyle = "rgba(4,47,76,.45)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#fffbeb";
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 6;
  roundRect(ctx, x, y, cw, ch, 26);
  ctx.fill(); ctx.stroke();
  pill(ctx, x + cw / 2 - 210, y - 26, 420, 54, "#22c55e");
  text(ctx, `🎉 CAUGHT!  #${card.count}`, x + cw / 2, y + 12, 34, "#ffffff", "center");
  // portrait pool
  ctx.fillStyle = "#7dd3fc";
  roundRect(ctx, x + 36, y + 48, cw - 72, 150, 20);
  ctx.fill();
  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 4;
  roundRect(ctx, x + 36, y + 48, cw - 72, 150, 20);
  ctx.stroke();
  drawFishFn(ctx, card.species, x + cw / 2, y + 124, 322, 1, t * 6);
  text(ctx, card.species.name.toUpperCase(), x + cw / 2, y + 244, 42, "#7c2d12", "center");
  text(ctx, `⚖ ${card.kg.toFixed(1)} kg      🪙 +${card.coins} coins      quota ${card.quotaText}`,
    x + cw / 2, y + 288, 26, "#075985", "center");
  ctx.restore();
}

// Shop + log: what the day was worth, in numbers big enough to read.
export function drawShopLog(ctx, s) {
  ctx.fillStyle = "rgba(4,47,76,.55)";
  ctx.fillRect(0, 0, W, H);
  const x = 90, y = 84, w = 1100, h = 372;
  ctx.fillStyle = "#fffbeb";
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 6;
  roundRect(ctx, x, y, w, h, 24);
  ctx.fill(); ctx.stroke();
  pill(ctx, x + 30, y - 28, 470, 56, "#e63946");
  text(ctx, "🛒 DOCK SHOP", x + 56, y + 11, 34, "#ffffff");
  pill(ctx, x + w - 430, y - 28, 400, 56, "#ffd60a");
  text(ctx, `🪙 ${s.coins} COINS`, x + w - 230, y + 11, 32, "#7c2d12", "center");

  UPGRADES.forEach((up, i) => {
    const ux = x + 36 + i * 262, uy = y + 52;
    const level = s.gear[up.id];
    const maxed = level >= up.prices.length;
    const price = maxed ? null : up.prices[level];
    const afford = !maxed && s.coins >= price;
    ctx.fillStyle = afford ? "#ecfdf5" : "#f1f5f9";
    ctx.strokeStyle = afford ? "#22c55e" : "#94a3b8";
    ctx.lineWidth = 4;
    roundRect(ctx, ux, uy, 244, 158, 18);
    ctx.fill(); ctx.stroke();
    text(ctx, `${up.icon} ${up.name}`, ux + 122, uy + 40, 25, "#7c2d12", "center");
    text(ctx, "★".repeat(level) + "☆".repeat(3 - level), ux + 122, uy + 74, 28, "#f59e0b", "center");
    text(ctx, up.desc, ux + 122, uy + 104, 16.5, "#475569", "center", 700);
    pill(ctx, ux + 42, uy + 114, 160, 36, maxed ? "#94a3b8" : afford ? "#22c55e" : "#cbd5e1");
    text(ctx, maxed ? "MAXED" : `BUY  🪙${price}`, ux + 122, uy + 140, 21, "#ffffff", "center");
    text(ctx, `[${i + 4}]`, ux + 24, uy + 30, 18, "#64748b", "center");
  });

  // catch log strip: the day's worth
  const ly = y + 228;
  ctx.fillStyle = "#075985";
  roundRect(ctx, x + 36, ly, w - 72, 118, 18);
  ctx.fill();
  text(ctx, `📒 CATCH LOG — DAY ${s.day}:  ${s.caughtToday} FISH  ·  ${s.dayKg.toFixed(1)} kg  ·  WORTH 🪙${s.dayCoins}`,
    x + 60, ly + 38, 27, "#ffffff");
  const recent = s.log.slice(-6);
  if (!recent.length) {
    text(ctx, "No fish yet today — cast a line!", x + 60, ly + 82, 22, "#bae6fd");
  } else {
    recent.forEach((entry, i) => {
      const ex = x + 60 + i * 172;
      text(ctx, entry.species.name, ex, ly + 76, 18, "#fef08a", "left", 800);
      text(ctx, `${entry.kg.toFixed(1)}kg · 🪙${entry.coins}`, ex, ly + 102, 18, "#ffffff", "left", 700);
    });
  }
  text(ctx, "Keys 4-7 buy · B / Esc close · 1/2/3 change spot", W / 2, y + h + 30 > H - 8 ? H - 10 : y + h + 30, 19, "#ffffff", "center");
}

export function drawDaySummary(ctx, s) {
  ctx.fillStyle = "rgba(4,47,76,.6)";
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 380, y = 78, w = 760, h = 340;
  ctx.fillStyle = "#fffbeb";
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 6;
  roundRect(ctx, x, y, w, h, 26);
  ctx.fill(); ctx.stroke();
  pill(ctx, x + w / 2 - 250, y - 28, 500, 58, s.quotaMet ? "#22c55e" : "#f59e0b");
  text(ctx, s.quotaMet ? "🌅 DAY COMPLETE!" : "🌅 DAY OVER", x + w / 2, y + 13, 36, "#ffffff", "center");
  text(ctx, `🐟 ${s.caughtToday} fish caught`, x + w / 2, y + 96, 40, "#075985", "center");
  text(ctx, `⚖ ${s.dayKg.toFixed(1)} kg total      🪙 ${s.dayCoins} coins earned`, x + w / 2, y + 150, 30, "#7c2d12", "center");
  text(ctx, s.best ? `🏆 Best: ${s.best.species.name} — ${s.best.kg.toFixed(1)} kg` : "🏆 Best: —", x + w / 2, y + 202, 28, "#b45309", "center");
  text(ctx, s.quotaMet ? `Quota ${s.quota} met — bonus 🪙${s.bonus} paid!` : `Quota was ${s.quota} — the bay believes in you.`,
    x + w / 2, y + 252, 25, "#475569", "center", 800);
  pill(ctx, x + w / 2 - 230, y + 272, 460, 50, "#e63946");
  text(ctx, "SPACE — START NEXT DAY", x + w / 2, y + 307, 26, "#ffffff", "center");
}
