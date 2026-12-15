// Mirror Garden level catalogue.
// Every scene is drawn twice from the same painter: once plain, and once
// with the level's difference ids switched on. A difference therefore has
// a real visual cause in scenes.js, and its click target lives here, so
// the tests can prove that each listed change is findable and that no two
// targets overlap. Coordinates are in panel space: 600 wide, 500 tall.

export const PANEL_W = 600;
export const PANEL_H = 500;

function diff(id, x, y, r, kind, label) {
  return { id, x, y, r, kind, label };
}

export const LEVELS = [
  {
    id: "orchard",
    name: "Sunny Orchard",
    place: "Level 1 - a gentle first look",
    seconds: 90,
    hints: 3,
    mistakes: 5,
    blurb: "Five changes hide among the apple trees.",
    differences: [
      diff("sun-hue", 512, 74, 52, "colour", "The sun changed colour"),
      diff("cloud-puff", 196, 82, 54, "shape", "A cloud lost a puff"),
      diff("sky-bird", 348, 104, 44, "missing", "A bird flew away"),
      diff("apple-cluster", 138, 224, 52, "count", "Apples are missing"),
      diff("gate-flower", 96, 438, 46, "colour", "The gate flowers changed colour"),
    ],
  },
  {
    id: "harbor",
    name: "Harbor Morning",
    place: "Level 2 - boats, gulls and one lighthouse",
    seconds: 105,
    hints: 3,
    mistakes: 5,
    blurb: "Six changes ride the morning tide.",
    differences: [
      diff("tower-stripe", 84, 196, 50, "colour", "A lighthouse stripe changed"),
      diff("gull-pair", 196, 92, 48, "count", "An extra gull arrived"),
      diff("mast-flag", 322, 108, 44, "missing", "The mast flag is gone"),
      diff("main-sail", 318, 232, 58, "colour", "The big sail changed colour"),
      diff("small-hull", 478, 368, 56, "colour", "The small boat changed colour"),
      diff("round-buoy", 528, 452, 44, "missing", "A buoy sank from sight"),
    ],
  },
  {
    id: "bakery",
    name: "Cozy Bakery",
    place: "Level 3 - warm bread and a sleeping cat",
    seconds: 120,
    hints: 3,
    mistakes: 5,
    blurb: "Seven changes sweeten the shop window.",
    differences: [
      diff("shop-sign", 300, 66, 56, "words", "The shop sign says something else"),
      diff("jam-jars", 92, 176, 48, "colour", "The jam jars changed colour"),
      diff("wall-clock", 492, 118, 48, "shape", "The clock shows another time"),
      diff("window-curtain", 430, 238, 52, "colour", "The curtain changed colour"),
      diff("cake-cherries", 168, 318, 52, "count", "Cherries left the cake"),
      diff("bread-row", 330, 382, 56, "count", "A loaf is missing"),
      diff("sleeping-cat", 512, 440, 50, "missing", "The cat slipped away"),
    ],
  },
  {
    id: "observatory",
    name: "Night Observatory",
    place: "Level 4 - stars, a dome and a ringed planet",
    seconds: 135,
    hints: 3,
    mistakes: 4,
    blurb: "Eight changes glitter after dark.",
    differences: [
      diff("comet-tail", 150, 76, 52, "missing", "The comet faded out"),
      diff("moon-shape", 512, 82, 52, "shape", "The moon changed shape"),
      diff("ringed-planet", 368, 142, 52, "shape", "The planet lost its ring"),
      diff("dome-flag", 176, 150, 44, "colour", "The dome flag changed colour"),
      diff("dome-window", 176, 262, 50, "colour", "A dome window went dark"),
      diff("telescope-tube", 348, 348, 58, "colour", "The telescope changed colour"),
      diff("path-lamp", 92, 438, 46, "colour", "The path lamp changed colour"),
      diff("star-cluster", 520, 250, 48, "count", "Extra stars appeared"),
    ],
  },
  {
    id: "market",
    name: "Rainy Market",
    place: "Level 5 - umbrellas, crates and puddles",
    seconds: 150,
    hints: 3,
    mistakes: 4,
    blurb: "Nine changes splash through the market.",
    differences: [
      diff("stall-sign", 104, 104, 50, "shape", "The stall sign changed shape"),
      diff("paper-lantern", 520, 128, 46, "missing", "A lantern went out"),
      diff("awning-stripes", 336, 196, 58, "colour", "The awning stripes changed"),
      diff("red-umbrella", 140, 282, 56, "colour", "The umbrella changed colour"),
      diff("balloon-bunch", 452, 252, 50, "count", "A balloon is missing"),
      diff("orange-crate", 500, 412, 54, "count", "Oranges are missing"),
      diff("market-dog", 232, 434, 50, "missing", "The little dog wandered off"),
      diff("wide-puddle", 356, 458, 52, "shape", "A puddle grew wider"),
      diff("lit-window", 36, 204, 42, "colour", "A window went dark"),
    ],
  },
  {
    id: "festival",
    name: "Snowy Village Festival",
    place: "Level 6 - the grand winter finale",
    seconds: 165,
    hints: 3,
    mistakes: 4,
    blurb: "Ten changes sparkle in the snow.",
    differences: [
      diff("chimney-smoke", 108, 92, 50, "count", "Chimney smoke puffs vanished"),
      diff("tree-star", 308, 84, 48, "colour", "The tree star changed colour"),
      diff("banner-flag", 452, 128, 48, "missing", "A banner flag is missing"),
      diff("garland-bulbs", 308, 216, 58, "colour", "Garland bulbs changed colour"),
      diff("house-window", 104, 238, 50, "colour", "A house window went dark"),
      diff("snowman-hat", 128, 360, 50, "colour", "The snowman hat changed colour"),
      diff("wooden-sled", 512, 368, 54, "missing", "The sled slid away"),
      diff("gift-ribbon", 452, 452, 50, "colour", "A gift ribbon changed colour"),
      diff("skater-scarf", 316, 446, 50, "colour", "The skater scarf changed colour"),
      diff("wreath-bow", 212, 330, 46, "missing", "The wreath bow is gone"),
    ],
  },
];

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) || null;
}

export function differenceById(level, id) {
  return level.differences.find((item) => item.id === id) || null;
}

// True when the point lands inside a difference target. The rim counts,
// so a careful click exactly on the edge still finds the change.
export function hitsDifference(item, x, y) {
  const dx = x - item.x;
  const dy = y - item.y;
  return dx * dx + dy * dy <= item.r * item.r;
}

export function differenceAt(level, x, y) {
  // Nearest centre wins if targets ever touch, keeping the answer stable.
  let best = null;
  let bestDistance = Infinity;
  for (const item of level.differences) {
    if (!hitsDifference(item, x, y)) continue;
    const dx = x - item.x;
    const dy = y - item.y;
    const distance = dx * dx + dy * dy;
    if (distance < bestDistance) {
      best = item;
      bestDistance = distance;
    }
  }
  return best;
}

export function totalDifferences() {
  return LEVELS.reduce((sum, level) => sum + level.differences.length, 0);
}
