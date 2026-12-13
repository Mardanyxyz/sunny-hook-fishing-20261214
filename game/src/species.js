// species.js — the Sunny Hook fish table: every catchable species, where it
// lives, when it bites, how hard it fights and what the shop pays for it.
// Original names and art parameters; nothing here is copied from any game.

export const SPOTS = [
  { id: "pier", name: "Sunny Pier", key: "1", blurb: "Easy water, friendly fish.", sky: ["#7ed6ff", "#d8f6ff"], water: ["#19b8d6", "#0877a8"] },
  { id: "reef", name: "Coral Reef", key: "2", blurb: "Bright reef, bolder bites.", sky: ["#6fd3ff", "#e2fbff"], water: ["#12c2b2", "#066e8f"] },
  { id: "deep", name: "Deep Drop", key: "3", blurb: "Dark blue, giants below.", sky: ["#5fb8f2", "#cfeeff"], water: ["#0e8fc4", "#044a7d"] },
];

export const DAY_PHASES = [
  { id: "morning", label: "Morning", icon: "☀" },
  { id: "midday", label: "Midday", icon: "☀" },
  { id: "afternoon", label: "Afternoon", icon: "⛅" },
  { id: "golden", label: "Golden Hour", icon: "🌇" },
];

// body/belly/fin are the procedural-art palette; pattern picks the markings.
export const SPECIES = [
  { id: "sunperch", name: "Sun Perch", spots: ["pier", "reef"], phases: ["morning", "midday", "afternoon"], rarity: 30, kg: [0.4, 1.6], coins: 6, fight: 0.25, body: "#ffb020", belly: "#ffe9a8", fin: "#f2760a", pattern: "stripes" },
  { id: "bubblekoi", name: "Bubble Koi", spots: ["pier"], phases: ["morning", "golden"], rarity: 16, kg: [0.8, 2.4], coins: 11, fight: 0.35, body: "#ff7d9c", belly: "#fff0f3", fin: "#e63e6d", pattern: "spots" },
  { id: "mintmackerel", name: "Mint Mackerel", spots: ["pier", "deep"], phases: ["midday", "afternoon"], rarity: 24, kg: [0.6, 2.0], coins: 8, fight: 0.45, body: "#2fd68f", belly: "#e6fff2", fin: "#0d9e63", pattern: "stripes" },
  { id: "coralparrot", name: "Coral Parrotfish", spots: ["reef"], phases: ["morning", "midday", "afternoon", "golden"], rarity: 18, kg: [1.2, 3.8], coins: 16, fight: 0.5, body: "#ff5a3c", belly: "#ffd166", fin: "#7b2ff7", pattern: "bands" },
  { id: "lagoonray", name: "Lagoon Ray", spots: ["reef", "deep"], phases: ["afternoon", "golden"], rarity: 8, kg: [3.0, 8.5], coins: 30, fight: 0.7, body: "#8b5cf6", belly: "#ede9fe", fin: "#5b21b6", pattern: "spots" },
  { id: "goldgrouper", name: "Golden Grouper", spots: ["reef", "deep"], phases: ["golden"], rarity: 6, kg: [4.0, 11.0], coins: 46, fight: 0.8, body: "#f5b301", belly: "#fff3c4", fin: "#b45309", pattern: "spots" },
  { id: "sailfin", name: "Sailfin Marlin", spots: ["deep"], phases: ["midday", "afternoon", "golden"], rarity: 7, kg: [6.0, 18.0], coins: 58, fight: 0.95, body: "#2563eb", belly: "#dbeafe", fin: "#f43f5e", pattern: "bands" },
  { id: "rainbowtuna", name: "Rainbow Tuna", spots: ["deep", "reef"], phases: ["morning", "midday"], rarity: 10, kg: [2.5, 7.5], coins: 34, fight: 0.75, body: "#06b6d4", belly: "#fef9c3", fin: "#db2777", pattern: "stripes" },
  { id: "pumpkinpuffer", name: "Pumpkin Puffer", spots: ["pier", "reef"], phases: ["afternoon", "golden"], rarity: 9, kg: [0.9, 2.8], coins: 19, fight: 0.4, body: "#fb923c", belly: "#ffedd5", fin: "#9a3412", pattern: "spots" },
  { id: "kingofbay", name: "King of the Bay", spots: ["deep"], phases: ["golden"], rarity: 2, kg: [14.0, 26.0], coins: 140, fight: 1.25, body: "#eab308", belly: "#fefce8", fin: "#dc2626", pattern: "crown" },
];

export const UPGRADES = [
  { id: "rod", name: "Power Rod", icon: "🎣", desc: "+reel speed, wider sweet spot", prices: [40, 90, 180] },
  { id: "line", name: "Strong Line", icon: "🧵", desc: "line snaps much later", prices: [35, 80, 160] },
  { id: "lure", name: "Shiny Lure", icon: "✨", desc: "rarer fish bite more often", prices: [45, 100, 200] },
  { id: "bucket", name: "Big Bucket", icon: "🪣", desc: "+2 quota fish per day", prices: [30, 70, 140] },
];

export function speciesFor(spotId, phaseId, lureLevel, rand) {
  const pool = SPECIES.filter((s) => s.spots.includes(spotId) && s.phases.includes(phaseId));
  const list = pool.length ? pool : SPECIES.filter((s) => s.spots.includes(spotId));
  let total = 0;
  const weights = list.map((s) => {
    const rareBoost = s.rarity <= 10 ? 1 + lureLevel * 0.55 : 1;
    const w = s.rarity * rareBoost;
    total += w;
    return w;
  });
  let roll = rand() * total;
  for (let i = 0; i < list.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return list[i];
  }
  return list[list.length - 1];
}

export function rollWeight(species, rand) {
  const [lo, hi] = species.kg;
  const t = Math.pow(rand(), 1.6); // most fish mid-size, trophies are rare
  return Math.round((lo + (hi - lo) * t) * 10) / 10;
}

export function coinValue(species, kg) {
  const sizeBonus = Math.round(species.coins * (kg / species.kg[1]) * 0.9);
  return species.coins + sizeBonus;
}
