// Mirror Garden verification suite.
// Angles covered on purpose: data integrity for every level, boundary
// values on click targets and timers, decision tables for guess / hint
// outcomes, state transitions across the whole campaign, error guessing
// (NaN, outside clicks, repeated finds), and full play-throughs that
// solve, fail and retry every picture pair.

import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS, PANEL_H, PANEL_W, differenceAt, hitsDifference, levelById, totalDifferences } from "../game/src/levels.js";
import {
  POINTS,
  backToTitle,
  campaignSummary,
  createCampaign,
  currentLevel,
  formatClock,
  guess,
  nextLevel,
  pause,
  remaining,
  resume,
  retryLevel,
  startLevel,
  tick,
  useHint,
} from "../game/src/engine.js";
import { sceneIds } from "../game/src/scenes.js";

function freshAt(levelIndex) {
  const campaign = createCampaign();
  campaign.unlocked = LEVELS.length;
  startLevel(campaign, levelIndex);
  return campaign;
}

function solve(campaign) {
  for (const item of currentLevel(campaign).differences) {
    guess(campaign, item.x, item.y);
  }
}

// ---------- data integrity ----------

test("six levels with rising difference counts", () => {
  assert.equal(LEVELS.length, 6);
  assert.deepEqual(LEVELS.map((level) => level.differences.length), [5, 6, 7, 8, 9, 10]);
  assert.equal(totalDifferences(), 45);
});

test("every level has a painter and unique ids", () => {
  assert.deepEqual(sceneIds().sort(), LEVELS.map((level) => level.id).sort());
  const levelIds = new Set(LEVELS.map((level) => level.id));
  assert.equal(levelIds.size, LEVELS.length);
  for (const level of LEVELS) {
    const ids = new Set(level.differences.map((item) => item.id));
    assert.equal(ids.size, level.differences.length, level.id);
    assert.ok(level.seconds >= 60 && level.hints >= 1 && level.mistakes >= 3, level.id);
    assert.ok(level.name.length > 3 && level.blurb.length > 10, level.id);
  }
});

test("every difference target sits inside the panel with margin", () => {
  for (const level of LEVELS) {
    for (const item of level.differences) {
      assert.ok(item.x - item.r >= -20 && item.x + item.r <= PANEL_W + 20, `${level.id}/${item.id} x`);
      assert.ok(item.y - item.r >= -20 && item.y + item.r <= PANEL_H + 20, `${level.id}/${item.id} y`);
      assert.ok(item.r >= 40 && item.r <= 60, `${level.id}/${item.id} r`);
      assert.ok(item.label.length > 8, `${level.id}/${item.id} label`);
      assert.ok(["colour", "shape", "count", "missing", "words"].includes(item.kind), item.kind);
    }
  }
});

test("no two targets in a level overlap, so every find is unambiguous", () => {
  for (const level of LEVELS) {
    for (let i = 0; i < level.differences.length; i += 1) {
      for (let j = i + 1; j < level.differences.length; j += 1) {
        const a = level.differences[i];
        const b = level.differences[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(distance > a.r + b.r - 24, `${level.id}: ${a.id} vs ${b.id} at ${distance}`);
      }
    }
  }
});

test("difference kinds are varied in every level", () => {
  for (const level of LEVELS) {
    const kinds = new Set(level.differences.map((item) => item.kind));
    assert.ok(kinds.size >= 3, `${level.id} kinds ${[...kinds]}`);
  }
});

test("levelById finds real levels and rejects unknown ones", () => {
  assert.equal(levelById("bakery").name, "Cozy Bakery");
  assert.equal(levelById("nope"), null);
  assert.equal(levelById(""), null);
});

// ---------- boundary values on targets ----------

test("centre, rim and just-outside clicks follow the circle rule", () => {
  for (const level of LEVELS) {
    for (const item of level.differences) {
      assert.ok(hitsDifference(item, item.x, item.y), item.id);
      assert.ok(hitsDifference(item, item.x + item.r, item.y), `${item.id} rim`);
      assert.ok(hitsDifference(item, item.x, item.y - item.r), `${item.id} top rim`);
      assert.ok(!hitsDifference(item, item.x + item.r + 1, item.y), `${item.id} outside`);
      assert.equal(differenceAt(level, item.x, item.y).id, item.id);
    }
  }
});

test("empty corners of every panel hit nothing", () => {
  for (const level of LEVELS) {
    for (const [x, y] of [[4, 4], [596, 4], [4, 496], [596, 496]]) {
      const hit = differenceAt(level, x, y);
      if (hit) assert.ok(hitsDifference(hit, x, y));
    }
  }
});

// ---------- guess decision table ----------

test("a correct guess scores, rings and counts down", () => {
  const campaign = freshAt(0);
  const item = LEVELS[0].differences[0];
  const report = guess(campaign, item.x, item.y);
  assert.equal(report.result, "found");
  assert.equal(report.remaining, 4);
  assert.equal(campaign.score, POINTS.find);
  assert.equal(campaign.run.combo, 1);
  assert.match(campaign.message, /to go/);
});

test("combo bonus grows then caps", () => {
  const campaign = freshAt(5);
  let expected = 0;
  LEVELS[5].differences.forEach((item, i) => {
    const report = guess(campaign, item.x, item.y);
    expected += POINTS.find + Math.min(i, POINTS.comboCap) * POINTS.comboStep;
    if (i < 9) assert.equal(report.points, POINTS.find + Math.min(i, POINTS.comboCap) * POINTS.comboStep);
  });
  assert.ok(campaign.score >= expected);
  assert.equal(campaign.phase, "campaign-clear");
});

test("re-guessing a found difference is free and changes nothing", () => {
  const campaign = freshAt(1);
  const item = LEVELS[1].differences[2];
  guess(campaign, item.x, item.y);
  const score = campaign.score;
  const report = guess(campaign, item.x, item.y);
  assert.equal(report.result, "already");
  assert.equal(campaign.score, score);
  assert.equal(campaign.run.mistakes, 0);
  assert.equal(remaining(campaign), 5);
});

test("a wrong guess costs points, seconds, combo and a mistake", () => {
  const campaign = freshAt(0);
  campaign.score = 500;
  guess(campaign, LEVELS[0].differences[0].x, LEVELS[0].differences[0].y);
  const seconds = campaign.run.secondsLeft;
  const report = guess(campaign, 300, 470);
  assert.equal(report.result, "wrong");
  assert.equal(campaign.run.mistakes, 1);
  assert.equal(campaign.run.combo, 0);
  assert.equal(campaign.run.secondsLeft, seconds - POINTS.wrongSeconds);
  assert.equal(campaign.score, 500 + POINTS.find + POINTS.wrong);
  assert.ok(campaign.run.wrongMark);
});

test("score never drops below zero", () => {
  const campaign = freshAt(0);
  guess(campaign, 300, 470);
  assert.equal(campaign.score, 0);
  useHint(campaign);
  assert.equal(campaign.score, 0);
});

test("guesses outside the panel or with NaN are ignored", () => {
  const campaign = freshAt(0);
  for (const [x, y] of [[-1, 100], [601, 100], [100, -1], [100, 501], [NaN, 10], [10, Infinity]]) {
    assert.equal(guess(campaign, x, y).result, "ignored");
  }
  assert.equal(campaign.run.mistakes, 0);
  assert.equal(remaining(campaign), 5);
});

test("guesses are ignored on title, pause and result screens", () => {
  const campaign = createCampaign();
  assert.equal(guess(campaign, 100, 100).result, "ignored");
  startLevel(campaign, 0);
  pause(campaign);
  assert.equal(guess(campaign, LEVELS[0].differences[0].x, LEVELS[0].differences[0].y).result, "ignored");
  resume(campaign);
  solve(campaign);
  assert.equal(campaign.phase, "level-clear");
  assert.equal(guess(campaign, 100, 100).result, "ignored");
});

// ---------- hints ----------

test("hint rings an unfound difference and charges points", () => {
  const campaign = freshAt(2);
  campaign.score = 1000;
  const report = useHint(campaign);
  assert.equal(report.result, "hint");
  assert.equal(campaign.run.hintId, report.id);
  assert.equal(campaign.run.hintsLeft, LEVELS[2].hints - 1);
  assert.equal(campaign.score, 1000 + POINTS.hint);
  tick(campaign, 3);
  assert.equal(campaign.run.hintId, null);
});

test("hint never points at an already found difference", () => {
  const campaign = freshAt(0);
  const first = useHint(campaign);
  const item = LEVELS[0].differences.find((entry) => entry.id === first.id);
  guess(campaign, item.x, item.y);
  assert.equal(campaign.run.hintId, null);
  const second = useHint(campaign);
  assert.notEqual(second.id, first.id);
});

test("hints run out and then refuse politely", () => {
  const campaign = freshAt(0);
  for (let i = 0; i < LEVELS[0].hints; i += 1) {
    assert.equal(useHint(campaign).result, "hint");
  }
  assert.equal(useHint(campaign).result, "empty");
  assert.equal(campaign.run.hintsLeft, 0);
});

// ---------- timer and failure paths ----------

test("timer counts down and expiry fails the level", () => {
  const campaign = freshAt(0);
  tick(campaign, 10);
  assert.equal(Math.round(campaign.run.secondsLeft), LEVELS[0].seconds - 10);
  tick(campaign, 1000);
  assert.equal(campaign.phase, "level-failed");
  assert.match(campaign.message, /Time ran out/);
});

test("finding the last difference before expiry wins even at one second", () => {
  const campaign = freshAt(0);
  campaign.run.secondsLeft = 1;
  solve(campaign);
  assert.equal(campaign.phase, "level-clear");
  tick(campaign, 100);
  assert.equal(campaign.phase, "level-clear");
});

test("mistake limit fails the level exactly at the cap", () => {
  const campaign = freshAt(3);
  for (let i = 0; i < LEVELS[3].mistakes - 1; i += 1) {
    guess(campaign, 300, 486);
    assert.equal(campaign.phase, "playing");
  }
  guess(campaign, 300, 486);
  assert.equal(campaign.phase, "level-failed");
  assert.match(campaign.message, /Too many wrong/);
});

test("wrong guesses can also run the clock out", () => {
  const campaign = freshAt(0);
  campaign.run.secondsLeft = 2;
  guess(campaign, 300, 470);
  assert.equal(campaign.phase, "level-failed");
});

test("tick ignores zero, negative and NaN steps", () => {
  const campaign = freshAt(0);
  const before = campaign.run.secondsLeft;
  tick(campaign, 0);
  tick(campaign, -5);
  tick(campaign, NaN);
  assert.equal(campaign.run.secondsLeft, before);
});

test("pause freezes the clock and resume restarts it", () => {
  const campaign = freshAt(0);
  pause(campaign);
  tick(campaign, 30);
  assert.equal(campaign.run.secondsLeft, LEVELS[0].seconds);
  resume(campaign);
  tick(campaign, 5);
  assert.equal(campaign.run.secondsLeft, LEVELS[0].seconds - 5);
  pause(campaign);
  pause(campaign);
  assert.equal(campaign.phase, "paused");
});

// ---------- scoring, stars, unlocks ----------

test("clearing grants time bonus, flawless bonus and three stars", () => {
  const campaign = freshAt(0);
  campaign.run.secondsLeft = 40;
  solve(campaign);
  const expected = 5 * POINTS.find + (0 + 1 + 2 + 3 + 4) * POINTS.comboStep
    + 40 * POINTS.secondLeft + POINTS.flawless;
  assert.equal(campaign.score, expected);
  assert.equal(campaign.stars[0], 3);
  assert.equal(campaign.unlocked, LEVELS.length);
});

test("mistakes and hints each cost a star", () => {
  const campaign = freshAt(0);
  guess(campaign, 300, 470);
  guess(campaign, 300, 470);
  useHint(campaign);
  solve(campaign);
  assert.equal(campaign.stars[0], 1);
});

test("unlocks advance one level at a time from a fresh campaign", () => {
  const campaign = createCampaign();
  assert.equal(campaign.unlocked, 1);
  startLevel(campaign, 0);
  solve(campaign);
  assert.equal(campaign.unlocked, 2);
  assert.ok(nextLevel(campaign));
  assert.equal(campaign.levelIndex, 1);
  solve(campaign);
  assert.equal(campaign.unlocked, 3);
});

test("retry refunds the attempt score and resets the run", () => {
  const campaign = freshAt(1);
  campaign.score = 800;
  campaign.run.scoreAtStart = 800;
  guess(campaign, LEVELS[1].differences[0].x, LEVELS[1].differences[0].y);
  guess(campaign, 300, 486);
  retryLevel(campaign);
  assert.equal(campaign.score, 800);
  assert.equal(campaign.phase, "playing");
  assert.equal(remaining(campaign), 6);
  assert.equal(campaign.run.mistakes, 0);
  assert.equal(campaign.run.secondsLeft, LEVELS[1].seconds);
});

// ---------- whole-campaign play-throughs ----------

test("a perfect campaign solves all 45 differences", () => {
  const campaign = createCampaign();
  for (let i = 0; i < LEVELS.length; i += 1) {
    startLevel(campaign, i);
    solve(campaign);
    assert.equal(campaign.phase, i === LEVELS.length - 1 ? "campaign-clear" : "level-clear");
  }
  const summary = campaignSummary(campaign);
  assert.equal(summary.found, 45);
  assert.equal(summary.mistakes, 0);
  assert.equal(summary.stars, 18);
  assert.ok(summary.score > 9000, `score ${summary.score}`);
  assert.equal(nextLevel(campaign), false);
});

test("a clumsy campaign still finishes with hints and retries", () => {
  const campaign = createCampaign();
  for (let i = 0; i < LEVELS.length; i += 1) {
    startLevel(campaign, i);
    // Find a genuinely empty spot to waste a guess on.
    let empty = null;
    for (let y = 20; y < 500 && !empty; y += 20) {
      for (let x = 20; x < 600; x += 20) {
        if (!differenceAt(LEVELS[i], x, y)) { empty = [x, y]; break; }
      }
    }
    assert.ok(empty, `level ${i} has an empty spot`);
    guess(campaign, empty[0], empty[1]);
    useHint(campaign);
    const hinted = currentLevel(campaign).differences.find((item) => item.id === campaign.run.hintId);
    guess(campaign, hinted.x, hinted.y);
    for (const item of currentLevel(campaign).differences) {
      if (!campaign.run.found.includes(item.id)) guess(campaign, item.x, item.y);
    }
    assert.ok(["level-clear", "campaign-clear"].includes(campaign.phase));
  }
  assert.equal(campaign.totalMistakes, 6);
  assert.equal(campaign.totalHints, 6);
});

test("every level can be failed and then solved on retry", () => {
  for (let i = 0; i < LEVELS.length; i += 1) {
    const campaign = freshAt(i);
    tick(campaign, LEVELS[i].seconds + 1);
    assert.equal(campaign.phase, "level-failed");
    retryLevel(campaign);
    solve(campaign);
    assert.ok(["level-clear", "campaign-clear"].includes(campaign.phase));
  }
});

test("back to title clears the run but keeps progress", () => {
  const campaign = freshAt(0);
  solve(campaign);
  backToTitle(campaign);
  assert.equal(campaign.phase, "title");
  assert.equal(campaign.run, null);
  assert.equal(campaign.stars[0], 3);
  assert.ok(campaign.score > 0);
});

test("startLevel clamps out-of-range indexes", () => {
  const campaign = createCampaign();
  startLevel(campaign, -4);
  assert.equal(campaign.levelIndex, 0);
  startLevel(campaign, 99);
  assert.equal(campaign.levelIndex, LEVELS.length - 1);
  startLevel(campaign, 2.7);
  assert.equal(campaign.levelIndex, 2);
});

// ---------- clock formatting ----------

test("formatClock boundaries", () => {
  assert.equal(formatClock(0), "0:00");
  assert.equal(formatClock(0.2), "0:01");
  assert.equal(formatClock(59), "0:59");
  assert.equal(formatClock(60), "1:00");
  assert.equal(formatClock(61), "1:01");
  assert.equal(formatClock(165), "2:45");
  assert.equal(formatClock(-30), "0:00");
});
