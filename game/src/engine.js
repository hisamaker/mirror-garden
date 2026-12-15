// Pure game rules for Mirror Garden. No canvas, no clock, no sound:
// the browser layer feeds guesses and seconds in, and reads state out.
// That split is what lets the test suite play whole campaigns headlessly.

import { LEVELS, PANEL_H, PANEL_W, differenceAt } from "./levels.js";

export const POINTS = {
  find: 200,
  comboStep: 25,
  comboCap: 8,
  wrong: -50,
  wrongSeconds: 3,
  hint: -75,
  secondLeft: 10,
  flawless: 300,
};

export const PHASES = ["title", "playing", "paused", "level-clear", "level-failed", "campaign-clear"];

export function createCampaign() {
  return {
    phase: "title",
    levelIndex: 0,
    unlocked: 1,
    score: 0,
    bestScore: 0,
    totalFound: 0,
    totalMistakes: 0,
    totalHints: 0,
    stars: LEVELS.map(() => 0),
    run: null,
    message: "Pick a picture pair and hunt for the changes.",
    lastEvent: null,
  };
}

export function startLevel(campaign, levelIndex) {
  const index = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(levelIndex)));
  const level = LEVELS[index];
  campaign.levelIndex = index;
  campaign.phase = "playing";
  campaign.run = {
    levelId: level.id,
    found: [],
    mistakes: 0,
    hintsLeft: level.hints,
    hintsUsed: 0,
    secondsLeft: level.seconds,
    combo: 0,
    bestCombo: 0,
    scoreAtStart: campaign.score,
    hintId: null,
    hintSeconds: 0,
    wrongMark: null,
    wrongSeconds: 0,
    elapsed: 0,
  };
  campaign.message = level.blurb;
  campaign.lastEvent = { type: "start", levelId: level.id };
  return campaign.run;
}

export function currentLevel(campaign) {
  return LEVELS[campaign.levelIndex];
}

export function remaining(campaign) {
  if (!campaign.run) return currentLevel(campaign).differences.length;
  return currentLevel(campaign).differences.length - campaign.run.found.length;
}

export function isFound(campaign, id) {
  return Boolean(campaign.run && campaign.run.found.includes(id));
}

function clampScore(campaign) {
  if (campaign.score < 0) campaign.score = 0;
}

function finishLevel(campaign, cleared) {
  const run = campaign.run;
  const level = currentLevel(campaign);
  run.hintId = null;
  run.wrongMark = null;
  if (cleared) {
    const timeBonus = Math.floor(run.secondsLeft) * POINTS.secondLeft;
    const flawlessBonus = run.mistakes === 0 ? POINTS.flawless : 0;
    campaign.score += timeBonus + flawlessBonus;
    const stars = 1 + (run.mistakes <= 1 ? 1 : 0) + (run.hintsUsed === 0 ? 1 : 0);
    campaign.stars[campaign.levelIndex] = Math.max(campaign.stars[campaign.levelIndex], stars);
    campaign.unlocked = Math.max(campaign.unlocked, Math.min(LEVELS.length, campaign.levelIndex + 2));
    const last = campaign.levelIndex === LEVELS.length - 1;
    campaign.phase = last ? "campaign-clear" : "level-clear";
    campaign.message = last
      ? "Every picture pair solved. The garden is yours."
      : `${level.name} solved with ${Math.ceil(run.secondsLeft)} seconds to spare.`;
    campaign.lastEvent = { type: "clear", timeBonus, flawlessBonus, stars, last };
  } else {
    campaign.phase = "level-failed";
    campaign.message = run.mistakes >= level.mistakes
      ? "Too many wrong guesses. The picture resets - try again."
      : "Time ran out. The picture resets - try again.";
    campaign.lastEvent = { type: "failed", found: run.found.length, total: level.differences.length };
  }
  campaign.bestScore = Math.max(campaign.bestScore, campaign.score);
  clampScore(campaign);
}

// One guess in panel coordinates. Returns a small report the UI can
// turn into rings, sounds and floating score text.
export function guess(campaign, x, y) {
  if (campaign.phase !== "playing" || !campaign.run) {
    return { result: "ignored", reason: campaign.phase };
  }
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x > PANEL_W || y > PANEL_H) {
    return { result: "ignored", reason: "outside" };
  }
  const level = currentLevel(campaign);
  const run = campaign.run;
  const hit = differenceAt(level, x, y);
  if (hit && !run.found.includes(hit.id)) {
    run.found.push(hit.id);
    run.combo += 1;
    run.bestCombo = Math.max(run.bestCombo, run.combo);
    const comboBonus = Math.min(run.combo - 1, POINTS.comboCap) * POINTS.comboStep;
    const points = POINTS.find + comboBonus;
    campaign.score += points;
    campaign.totalFound += 1;
    if (run.hintId === hit.id) run.hintId = null;
    campaign.message = `${hit.label}. ${remaining(campaign)} to go.`;
    campaign.lastEvent = { type: "found", id: hit.id, points, combo: run.combo };
    if (remaining(campaign) === 0) finishLevel(campaign, true);
    return { result: "found", id: hit.id, points, combo: run.combo, remaining: remaining(campaign) };
  }
  if (hit && run.found.includes(hit.id)) {
    campaign.message = "Already found - that ring is yours.";
    campaign.lastEvent = { type: "already", id: hit.id };
    return { result: "already", id: hit.id, remaining: remaining(campaign) };
  }
  run.mistakes += 1;
  run.combo = 0;
  campaign.totalMistakes += 1;
  campaign.score += POINTS.wrong;
  clampScore(campaign);
  run.secondsLeft = Math.max(0, run.secondsLeft - POINTS.wrongSeconds);
  run.wrongMark = { x, y };
  run.wrongSeconds = 0.9;
  campaign.message = `Not there. ${level.mistakes - run.mistakes} mistakes left, minus ${POINTS.wrongSeconds} seconds.`;
  campaign.lastEvent = { type: "wrong", mistakes: run.mistakes };
  if (run.mistakes >= level.mistakes || run.secondsLeft <= 0) finishLevel(campaign, false);
  return { result: "wrong", mistakes: run.mistakes, remaining: remaining(campaign) };
}

// A hint rings one unfound difference for a few seconds. It picks the
// unfound change nearest the top-left first, which keeps the choice
// deterministic for tests and screenshots.
export function useHint(campaign) {
  if (campaign.phase !== "playing" || !campaign.run) return { result: "ignored" };
  const run = campaign.run;
  if (run.hintsLeft <= 0) {
    campaign.message = "No hints left in this picture.";
    return { result: "empty" };
  }
  const level = currentLevel(campaign);
  const open = level.differences.filter((item) => !run.found.includes(item.id));
  if (open.length === 0) return { result: "ignored" };
  const pick = open.slice().sort((a, b) => (a.y - b.y) || (a.x - b.x))[0];
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  campaign.totalHints += 1;
  campaign.score += POINTS.hint;
  clampScore(campaign);
  run.hintId = pick.id;
  run.hintSeconds = 2.6;
  campaign.message = "A hint ring pulses on both pictures.";
  campaign.lastEvent = { type: "hint", id: pick.id };
  return { result: "hint", id: pick.id, hintsLeft: run.hintsLeft };
}

// Advance timers. dt is seconds, fractional values welcome.
export function tick(campaign, dt) {
  if (campaign.phase !== "playing" || !campaign.run) return campaign.phase;
  if (!Number.isFinite(dt) || dt <= 0) return campaign.phase;
  const run = campaign.run;
  run.elapsed += dt;
  run.secondsLeft = Math.max(0, run.secondsLeft - dt);
  if (run.hintSeconds > 0) {
    run.hintSeconds -= dt;
    if (run.hintSeconds <= 0) run.hintId = null;
  }
  if (run.wrongSeconds > 0) {
    run.wrongSeconds -= dt;
    if (run.wrongSeconds <= 0) run.wrongMark = null;
  }
  if (run.secondsLeft <= 0 && remaining(campaign) > 0) finishLevel(campaign, false);
  return campaign.phase;
}

export function pause(campaign) {
  if (campaign.phase === "playing") {
    campaign.phase = "paused";
    campaign.message = "Paused. The pictures wait for you.";
    campaign.lastEvent = { type: "pause" };
  }
  return campaign.phase;
}

export function resume(campaign) {
  if (campaign.phase === "paused") {
    campaign.phase = "playing";
    campaign.message = "Back to the hunt.";
    campaign.lastEvent = { type: "resume" };
  }
  return campaign.phase;
}

export function nextLevel(campaign) {
  if (campaign.phase === "campaign-clear") return false;
  if (campaign.levelIndex >= LEVELS.length - 1) return false;
  startLevel(campaign, campaign.levelIndex + 1);
  return true;
}

export function retryLevel(campaign) {
  // Replaying a picture refunds the points that attempt earned, so the
  // campaign score cannot be farmed by solving one easy scene forever.
  if (campaign.run) campaign.score = campaign.run.scoreAtStart;
  startLevel(campaign, campaign.levelIndex);
  return true;
}

export function backToTitle(campaign) {
  campaign.phase = "title";
  campaign.run = null;
  campaign.message = "Pick a picture pair and hunt for the changes.";
  campaign.lastEvent = { type: "title" };
  return campaign.phase;
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function starsEarned(campaign) {
  return campaign.stars.reduce((sum, value) => sum + value, 0);
}

export function campaignSummary(campaign) {
  return {
    score: campaign.score,
    bestScore: campaign.bestScore,
    found: campaign.totalFound,
    mistakes: campaign.totalMistakes,
    hints: campaign.totalHints,
    stars: starsEarned(campaign),
    maxStars: LEVELS.length * 3,
    unlocked: campaign.unlocked,
  };
}
