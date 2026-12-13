// main.js — SUNNY HOOK! Big Fish Bay: a bright, complete fishing game.
// Hold to charge a cast, release to throw, read the bobber, hook on the
// bite, then fight the fish on a tension meter — reel in the green, ease
// off when it surges or the line snaps. Three spots, four times of day,
// ten species, a catch log, a dock shop and a daily quota.

import { SPOTS, DAY_PHASES, SPECIES, UPGRADES, speciesFor, rollWeight, coinValue } from "./species.js";
import { drawFish, drawSplash } from "./fish-art.js";
import { W, H, WATER_Y, drawSky, drawWater, drawPierAndAngler, roundRect } from "./world.js";
import { drawTopBar, drawPrompt, drawChargeBar, drawTension, drawBiteAlert, drawCatchCard, drawShopLog, drawDaySummary, text } from "./hud.js";
import { ensureAudio, toggleMute, isMuted, sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

// Deterministic RNG for screenshot states; live play reseeds from the clock.
let seed = Number(params.get("seed") || 7) >>> 0;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
if (!SHOT) seed = (Date.now() % 2147483647) >>> 0;

const state = {
  mode: "aim", // aim | charge | fly | wait | bite | fight | card | shop | summary
  day: 1, castsToday: 0, caughtToday: 0, dayKg: 0, dayCoins: 0,
  coins: 25, totalCaught: 0,
  spotIndex: 0, log: [], best: null,
  gear: { rod: 0, line: 0, lure: 0, bucket: 0 },
  aimX: 880, power: 0, powerDir: 1,
  bobber: null, flyT: 0, flyFrom: null, flyTo: null,
  waitT: 0, biteAt: 0, nibbleAt: 0, biteWindow: 0,
  hooked: null, tension: 0, distance: 0, surgeT: 0, surging: false,
  card: null, message: "", messageT: 0, shake: 0, holding: false,
  quotaMet: false, bonus: 0, reelTickT: 0,
};

const spot = () => SPOTS[state.spotIndex];
const phase = () => DAY_PHASES[Math.min(3, Math.floor(state.castsToday / 3))];
const quota = () => 6 + state.gear.bucket * 2;

// Ambient fish cruising under the surface so the water always looks alive.
const ambient = Array.from({ length: 7 }, (_, i) => ({
  species: SPECIES[i % SPECIES.length],
  x: 380 + rand() * 820, y: WATER_Y + 46 + rand() * 105,
  dir: rand() > 0.5 ? 1 : -1, speed: 14 + rand() * 26,
  len: 74 + rand() * 66, phase: rand() * 9,
}));

function say(msg, seconds = 2.4) { state.message = msg; state.messageT = seconds; }

function startCharge() {
  if (state.mode !== "aim") return;
  state.mode = "charge";
  state.power = 0;
  state.powerDir = 1;
}

function releaseCast(tip) {
  if (state.mode !== "charge") return;
  const reach = 430 + state.power * 560;
  const targetX = Math.max(430, Math.min(1225, 330 + reach * ((state.aimX - 330) / 900 + 0.35)));
  state.flyFrom = { x: tip.x, y: tip.y };
  state.flyTo = { x: targetX, y: WATER_Y + 4 };
  state.flyT = 0;
  state.mode = "fly";
  sfx.cast();
}

function landBobber() {
  state.bobber = { x: state.flyTo.x, y: WATER_Y + 4, dip: 0 };
  state.mode = "wait";
  state.waitT = 0;
  state.biteAt = 1.6 + rand() * 3.2;
  state.nibbleAt = state.biteAt * (0.45 + rand() * 0.3);
  state.castsToday++;
  sfx.plop();
  say("Watch the bobber…", 1.6);
}

function hookFish() {
  const sp = speciesFor(spot().id, phase().id, state.gear.lure, rand);
  const kg = rollWeight(sp, rand);
  state.hooked = { species: sp, kg, coins: coinValue(sp, kg), x: state.bobber.x, leap: 0 };
  state.distance = 0.55 + Math.min(0.4, (state.bobber.x - 430) / 1600);
  state.tension = 0.3;
  state.surgeT = 1.2 + rand() * 1.6;
  state.surging = false;
  state.mode = "fight";
  state.shake = 0.45;
  sfx.hook();
  say(`Hooked something ${kg > 6 ? "HUGE" : kg > 2.5 ? "heavy" : "lively"}!`, 1.8);
}

function landFish() {
  const h = state.hooked;
  state.caughtToday++;
  state.totalCaught++;
  state.dayKg += h.kg;
  state.dayCoins += h.coins;
  state.coins += h.coins;
  const entry = { species: h.species, kg: h.kg, coins: h.coins };
  state.log.push(entry);
  if (!state.best || h.kg > state.best.kg) state.best = entry;
  state.card = {
    species: h.species, kg: h.kg, coins: h.coins, age: 0,
    count: state.caughtToday,
    quotaText: `${Math.min(state.caughtToday, quota())}/${quota()}`,
  };
  state.hooked = null;
  state.bobber = null;
  state.mode = "card";
  sfx.caught();
  setTimeout(() => sfx.coin(), 380);
}

function loseFish(reason) {
  state.hooked = null;
  state.bobber = null;
  state.mode = "aim";
  state.shake = 0.3;
  if (reason === "snap") { sfx.snap(); say("💥 Line snapped! Ease off during surges.", 2.8); }
  else say("It slipped the hook… cast again!", 2.4);
  maybeEndDay();
}

function maybeEndDay() {
  if (state.castsToday >= 12 && state.mode === "aim") endDay();
}

function endDay() {
  state.quotaMet = state.caughtToday >= quota();
  state.bonus = state.quotaMet ? 30 + state.day * 5 : 0;
  state.coins += state.bonus;
  state.mode = "summary";
  sfx.dayEnd();
}

function nextDay() {
  state.day++;
  state.castsToday = 0;
  state.caughtToday = 0;
  state.dayKg = 0;
  state.dayCoins = 0;
  state.log = [];
  state.best = null;
  state.mode = "aim";
  say(`Day ${state.day} — quota ${quota()} fish. Good luck!`, 2.6);
}

function buy(index) {
  const up = UPGRADES[index];
  const level = state.gear[up.id];
  if (level >= up.prices.length) { sfx.denied(); return; }
  const price = up.prices[level];
  if (state.coins < price) { sfx.denied(); say("Not enough coins yet — catch more fish!", 2); return; }
  state.coins -= price;
  state.gear[up.id]++;
  sfx.buy();
  say(`${up.icon} ${up.name} upgraded to ★${state.gear[up.id]}!`, 2.2);
}

// ---------- input: mouse + keyboard ----------
let lastTip = { x: 505, y: 62 };
function press() {
  ensureAudio();
  state.holding = true;
  if (state.mode === "aim") startCharge();
  else if (state.mode === "bite") hookFish();
  else if (state.mode === "card" && state.card.age > 0.5) { state.mode = "aim"; state.card = null; maybeEndDay(); }
  else if (state.mode === "summary") nextDay();
}
function release() {
  state.holding = false;
  if (state.mode === "charge") releaseCast(lastTip);
}
canvas.addEventListener("pointerdown", (e) => { canvas.setPointerCapture(e.pointerId); press(); });
canvas.addEventListener("pointerup", release);
canvas.addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  state.aimX = Math.max(430, Math.min(1240, ((e.clientX - r.left) / r.width) * W));
});
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  ensureAudio();
  const k = e.key.toLowerCase();
  if (k === " " || k === "enter") { e.preventDefault(); press(); }
  else if (k === "b") state.mode = state.mode === "shop" ? "aim" : (state.mode === "aim" ? "shop" : state.mode);
  else if (k === "escape" && state.mode === "shop") state.mode = "aim";
  else if (k === "m") say(toggleMute() ? "🔇 Sound off" : "🔊 Sound on", 1.4);
  else if (["1", "2", "3"].includes(k) && (state.mode === "aim" || state.mode === "shop")) {
    state.spotIndex = Number(k) - 1;
    say(`📍 ${spot().name} — ${spot().blurb}`, 2.2);
  } else if (["4", "5", "6", "7"].includes(k) && state.mode === "shop") buy(Number(k) - 4);
  else if (k === "arrowleft") state.aimX = Math.max(430, state.aimX - 40);
  else if (k === "arrowright") state.aimX = Math.min(1240, state.aimX + 40);
});
window.addEventListener("keyup", (e) => {
  if (e.key === " " || e.key === "Enter") release();
});

// ---------- simulation ----------
function update(dt, t) {
  state.messageT = Math.max(0, state.messageT - dt);
  state.shake = Math.max(0, state.shake - dt * 1.6);
  for (const f of ambient) {
    f.x += f.dir * f.speed * dt;
    if (f.x > 1330) { f.x = 1330; f.dir = -1; }
    if (f.x < 350) { f.x = 350; f.dir = 1; }
  }

  if (state.mode === "charge") {
    state.power += state.powerDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.mode === "fly") {
    state.flyT += dt * 1.7;
    if (state.flyT >= 1) landBobber();
  } else if (state.mode === "wait") {
    state.waitT += dt;
    state.bobber.dip = Math.sin(t * 3.2) * 2.5;
    if (state.waitT >= state.nibbleAt && state.nibbleAt > 0) {
      state.nibbleAt = -1;
      state.bobber.dip = 9;
      sfx.nibble();
      say("…a nibble. Wait for the BITE!", 1.4);
    }
    if (state.waitT >= state.biteAt) {
      state.mode = "bite";
      state.biteWindow = 0.95;
      sfx.bite();
    }
  } else if (state.mode === "bite") {
    state.biteWindow -= dt;
    state.bobber.dip = 16 + Math.sin(t * 26) * 5;
    if (state.biteWindow <= 0) { state.bobber = null; state.mode = "aim"; say("Too slow — it stole the bait!", 2.2); maybeEndDay(); }
  } else if (state.mode === "fight") {
    const h = state.hooked;
    const fight = h.species.fight;
    state.surgeT -= dt;
    if (state.surgeT <= 0) {
      state.surging = !state.surging;
      state.surgeT = state.surging ? 0.9 + rand() * 0.8 : 1.4 + rand() * 1.8;
      if (state.surging) { sfx.surge(); state.shake = Math.max(state.shake, 0.35); }
    }
    const reeling = state.holding;
    const reelRate = 0.16 + state.gear.rod * 0.035;
    if (reeling) {
      state.distance -= reelRate * dt * (state.surging ? 0.25 : 1);
      state.tension += dt * (state.surging ? 0.62 * fight : 0.20 * fight);
      state.reelTickT -= dt;
      if (state.reelTickT <= 0) { sfx.reelTick(); state.reelTickT = 0.09; }
    } else {
      state.tension -= dt * 0.55;
      state.distance += dt * (state.surging ? 0.10 * fight : 0.018);
    }
    state.tension = Math.max(0.04, state.tension);
    state.distance = Math.min(1.05, state.distance);
    h.x = 400 + state.distance * 760;
    h.leap = Math.max(0, Math.sin(t * (state.surging ? 5.2 : 3.1))) * (state.surging ? 1 : 0.45);
    const snapAt = 1 + state.gear.line * 0.16;
    if (state.tension >= snapAt) loseFish("snap");
    else if (state.distance <= 0.02) landFish();
    else if (state.distance >= 1.04) loseFish("escape");
  } else if (state.mode === "card") {
    state.card.age += dt;
  }
}

// ---------- drawing ----------
function drawLine(tip, toX, toY, sag, color = "rgba(255,255,255,.95)") {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + toX) / 2, Math.max(tip.y, toY) + sag, toX, toY);
  ctx.stroke();
}

function draw(t) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate(Math.sin(t * 71) * state.shake * 9, Math.cos(t * 83) * state.shake * 6);
  }
  drawSky(ctx, spot(), phase().id, t);
  drawWater(ctx, spot(), phase().id, t);

  // ambient fish under the surface
  for (const f of ambient) {
    ctx.globalAlpha = 0.88;
    drawFish(ctx, f.species, f.x, f.y + Math.sin(t * 1.8 + f.phase) * 6, f.len, f.dir, t * 5 + f.phase);
  }
  ctx.globalAlpha = 1;

  const fighting = state.mode === "fight";
  const rodBend = fighting ? 0.35 + Math.min(0.65, state.tension * 0.7) : state.mode === "charge" ? 0.25 + state.power * 0.4 : 0.08;
  const rod = drawPierAndAngler(ctx, t, rodBend, state.holding);
  lastTip = { x: rod.tipX, y: rod.tipY };

  if (state.mode === "aim" || state.mode === "charge") {
    // aim marker + dotted arc preview
    const targetX = state.mode === "charge"
      ? Math.max(430, Math.min(1225, 330 + (430 + state.power * 560) * ((state.aimX - 330) / 900 + 0.35)))
      : state.aimX;
    ctx.fillStyle = "rgba(255,255,255,.9)";
    for (let i = 1; i < 12; i++) {
      const u = i / 12;
      const px = rod.tipX + (targetX - rod.tipX) * u;
      const py = rod.tipY + (WATER_Y - rod.tipY) * u - Math.sin(u * Math.PI) * 120;
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(targetX, WATER_Y + 5, 34, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#e63946";
    ctx.beginPath(); ctx.ellipse(targetX, WATER_Y + 5, 18, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    drawLine(rod, rod.tipX + 26, rod.tipY + 96, 26);
  } else if (state.mode === "fly") {
    const u = state.flyT;
    const bx = state.flyFrom.x + (state.flyTo.x - state.flyFrom.x) * u;
    const by = state.flyFrom.y + (state.flyTo.y - state.flyFrom.y) * u - Math.sin(u * Math.PI) * 150;
    drawLine(rod, bx, by, 10);
    drawBobber(bx, by);
  } else if ((state.mode === "wait" || state.mode === "bite") && state.bobber) {
    const bx = state.bobber.x, by = WATER_Y + 3 + state.bobber.dip;
    drawLine(rod, bx, by, 34);
    if (state.mode === "bite") drawSplash(ctx, bx, WATER_Y + 6, 1.15, t);
    else drawSplash(ctx, bx, WATER_Y + 6, 0.4, t);
    drawBobber(bx, by);
    // shadow of the curious fish circling the bait
    const shadow = SPECIES[(state.castsToday * 3) % SPECIES.length];
    ctx.globalAlpha = 0.75;
    drawFish(ctx, shadow, bx + Math.sin(t * 1.4) * 90, WATER_Y + 62, 150, Math.cos(t * 1.4) > 0 ? 1 : -1, t * 6);
    ctx.globalAlpha = 1;
  } else if (fighting && state.hooked) {
    const h = state.hooked;
    const fishLen = 185 + Math.min(165, h.kg * 11);
    const fx = h.x;
    const fy = WATER_Y - 2 - h.leap * 66;
    drawSplash(ctx, fx, WATER_Y + 8, 1.5, t);
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(-0.32 + h.leap * 0.18 + Math.sin(t * 7) * 0.05);
    ctx.translate(-fx, -fy);
    drawFish(ctx, h.species, fx, fy, fishLen, -1, t * 11);
    ctx.restore();
    // taut line to the fish's mouth
    drawLine(rod, fx - fishLen * 0.48, fy + 8, 4, state.tension > 0.85 ? "#fecaca" : "rgba(255,255,255,.98)");
    ctx.fillStyle = "#ffd60a";
    ctx.beginPath(); ctx.arc(fx - fishLen * 0.48, fy + 8, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2.5; ctx.stroke();
  }

  ctx.restore();

  // ---- HUD (never shaken) ----
  drawTopBar(ctx, {
    caughtToday: state.caughtToday, coins: state.coins, day: state.day,
    phase: phase(), spot: spot(), quota: quota(),
  });

  if (state.mode === "aim") {
    drawPrompt(ctx, "HOLD SPACE / MOUSE to charge your cast", "Move mouse or ← → to aim · 1/2/3 spots · B shop · M sound", t);
  } else if (state.mode === "charge") {
    drawChargeBar(ctx, state.power);
    drawPrompt(ctx, "RELEASE to cast!", "Farther casts reach bigger fish", t);
  } else if (state.mode === "wait") {
    drawPrompt(ctx, "…wait for the BITE…", "A nibble is not a bite — patience!", t);
  } else if (state.mode === "bite") {
    drawBiteAlert(ctx, t);
  } else if (fighting && state.hooked) {
    drawTension(ctx, state.tension, state.distance, state.hooked.species.name.toUpperCase(), state.surging, t);
    drawPrompt(ctx, state.surging ? "LET GO — let it run!" : "HOLD to reel it in!", "Keep tension out of the red or the line snaps", t);
  } else if (state.mode === "card" && state.card) {
    drawCatchCard(ctx, state.card, drawFish, t);
    drawPrompt(ctx, "SPACE / CLICK — cast again", "", t);
  } else if (state.mode === "shop") {
    drawShopLog(ctx, {
      coins: state.coins, gear: state.gear, day: state.day,
      caughtToday: state.caughtToday, dayKg: state.dayKg, dayCoins: state.dayCoins, log: state.log,
    });
  } else if (state.mode === "summary") {
    drawDaySummary(ctx, {
      quotaMet: state.quotaMet, caughtToday: state.caughtToday, dayKg: state.dayKg,
      dayCoins: state.dayCoins, best: state.best, quota: quota(), bonus: state.bonus,
    });
  }

  if (state.messageT > 0 && state.mode !== "card" && state.mode !== "shop") {
    text(ctx, state.message, W / 2, 150, 26, "#fef08a", "center");
  }
  if (isMuted()) text(ctx, "🔇", W - 34, H - 18, 24, "#ffffff", "center");
}

function drawBobber(x, y) {
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.arc(x, y, 13, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = "rgba(4,47,76,.8)";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x, y - 26); ctx.stroke();
  ctx.fillStyle = "#ffd60a";
  ctx.beginPath(); ctx.arc(x, y - 29, 5, 0, Math.PI * 2); ctx.fill();
}

// ---------- screenshot states (real game states, seeded) ----------
function setupShot(name) {
  const byId = (id) => SPECIES.find((s) => s.id === id);
  state.day = 2;
  state.gear = { rod: 1, line: 1, lure: 1, bucket: 1 };
  if (name === "cover") {
    state.mode = "fight";
    state.spotIndex = 2;
    state.castsToday = 7; // afternoon
    state.caughtToday = 7;
    state.coins = 186;
    state.hooked = { species: byId("sailfin"), kg: 12.4, coins: 96, x: 905, leap: 0.85 };
    state.tension = 0.62;
    state.distance = 0.62;
    state.surging = false;
    state.holding = true;
  } else if (name === "cast") {
    state.mode = "charge";
    state.spotIndex = 1;
    state.castsToday = 2; // morning
    state.caughtToday = 3;
    state.coins = 74;
    state.aimX = 1010;
    state.power = 0.78;
    state.holding = true;
  } else if (name === "catch") {
    state.mode = "card";
    state.spotIndex = 1;
    state.castsToday = 10; // golden hour
    state.caughtToday = 8;
    state.coins = 259;
    state.card = { species: byId("goldgrouper"), kg: 8.4, coins: 73, age: 1, count: 8, quotaText: "8/8" };
  } else if (name === "shop") {
    state.mode = "shop";
    state.spotIndex = 0;
    state.castsToday = 8;
    state.caughtToday = 8;
    state.coins = 214;
    state.gear = { rod: 2, line: 1, lure: 1, bucket: 1 };
    state.log = [
      { species: byId("sunperch"), kg: 1.2, coins: 10 },
      { species: byId("bubblekoi"), kg: 2.1, coins: 19 },
      { species: byId("coralparrot"), kg: 3.4, coins: 29 },
      { species: byId("rainbowtuna"), kg: 5.6, coins: 52 },
      { species: byId("goldgrouper"), kg: 8.4, coins: 73 },
      { species: byId("sailfin"), kg: 12.4, coins: 96 },
    ];
    state.dayKg = 33.1;
    state.dayCoins = 279;
  }
}
if (SHOT) setupShot(SHOT);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!SHOT) update(dt, t);
  else if (state.mode === "card") state.card.age = 1;
  draw(SHOT ? 12.35 : t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
