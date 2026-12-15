// Browser wiring for Mirror Garden: mouse and keyboard input, the
// animation loop, sound cues and the deterministic screenshot poses
// (?shot=cover and friends) used to capture the entry's pictures.

import {
  backToTitle,
  createCampaign,
  currentLevel,
  guess,
  nextLevel,
  pause,
  resume,
  retryLevel,
  startLevel,
  tick,
  useHint,
} from "./engine.js";
import { PANEL_LEFT, PANEL_RIGHT, VIEW_H, VIEW_W, buttonsFor, render } from "./render.js";
import { SoundKit } from "./audio-synth.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const campaign = createCampaign();
const sound = new SoundKit();
const ui = {
  time: 0,
  muted: false,
  cursor: { panel: 1, x: 300, y: 250, visible: false },
  floaters: [],
};
let lastTickSecond = -1;

function addFloater(label, panelIndex, x, y, colour) {
  const panel = panelIndex === 0 ? PANEL_LEFT : PANEL_RIGHT;
  ui.floaters.push({ label, x: panel.x + x, y: panel.y + y - 34, colour, age: 0 });
}

function applyGuess(panelIndex, x, y) {
  const before = campaign.phase;
  const report = guess(campaign, x, y);
  if (report.result === "found") {
    sound.found(report.combo);
    addFloater(`+${report.points}`, panelIndex, x, y, "#16a34a");
  } else if (report.result === "wrong") {
    sound.wrong();
    addFloater("-50", panelIndex, x, y, "#e63946");
  } else if (report.result === "already") {
    sound.already();
  }
  if (before === "playing" && campaign.phase === "level-clear") sound.clear();
  if (before === "playing" && campaign.phase === "campaign-clear") sound.clear();
  if (before === "playing" && campaign.phase === "level-failed") sound.failed();
  return report;
}

function pressButton(id) {
  sound.ensure();
  if (id.startsWith("level-")) {
    const index = Number(id.split("-")[1]);
    if (index < campaign.unlocked) {
      sound.click();
      startLevel(campaign, index);
    } else {
      sound.wrong();
    }
    return;
  }
  switch (id) {
    case "hint": {
      const report = useHint(campaign);
      if (report.result === "hint") {
        sound.hint();
        const item = currentLevel(campaign).differences.find((entry) => entry.id === report.id);
        if (item) addFloater("-75 HINT", 1, item.x, item.y, "#f59e0b");
      } else {
        sound.already();
      }
      break;
    }
    case "pause":
      if (campaign.phase === "paused") resume(campaign); else pause(campaign);
      sound.click();
      break;
    case "resume":
      resume(campaign);
      sound.click();
      break;
    case "restart":
    case "retry":
      retryLevel(campaign);
      sound.click();
      break;
    case "next":
      nextLevel(campaign);
      sound.click();
      break;
    case "again":
      campaign.score = 0;
      campaign.totalFound = 0;
      campaign.totalMistakes = 0;
      campaign.totalHints = 0;
      startLevel(campaign, 0);
      sound.click();
      break;
    case "title":
      backToTitle(campaign);
      sound.click();
      break;
    case "mute":
      ui.muted = sound.toggleMute();
      break;
    default:
      break;
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener("pointerdown", (event) => {
  sound.ensure();
  const point = canvasPoint(event);
  for (const button of buttonsFor(campaign)) {
    if (point.x >= button.x && point.x <= button.x + button.w
      && point.y >= button.y && point.y <= button.y + button.h) {
      pressButton(button.id);
      return;
    }
  }
  if (campaign.phase !== "playing") return;
  for (const [index, panel] of [PANEL_LEFT, PANEL_RIGHT].entries()) {
    if (point.x >= panel.x && point.x <= panel.x + panel.w
      && point.y >= panel.y && point.y <= panel.y + panel.h) {
      ui.cursor = { panel: index, x: point.x - panel.x, y: point.y - panel.y, visible: true };
      applyGuess(index, point.x - panel.x, point.y - panel.y);
      return;
    }
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(key)) {
    event.preventDefault();
  }
  sound.ensure();
  if (campaign.phase === "title") {
    const index = Number(key) - 1;
    if (index >= 0 && index < campaign.unlocked) {
      startLevel(campaign, index);
      sound.click();
    }
    return;
  }
  const step = event.shiftKey ? 42 : 18;
  if (key === "arrowleft" || key === "a") ui.cursor.x = Math.max(8, ui.cursor.x - step);
  else if (key === "arrowright" || key === "d") ui.cursor.x = Math.min(592, ui.cursor.x + step);
  else if (key === "arrowup" || key === "w") ui.cursor.y = Math.max(8, ui.cursor.y - step);
  else if (key === "arrowdown" || key === "s") ui.cursor.y = Math.min(492, ui.cursor.y + step);
  else if (key === "tab") ui.cursor.panel = ui.cursor.panel === 0 ? 1 : 0;
  else if (key === "enter" || key === " ") {
    if (campaign.phase === "playing") applyGuess(ui.cursor.panel, ui.cursor.x, ui.cursor.y);
    else if (campaign.phase === "level-clear") pressButton("next");
    else if (campaign.phase === "level-failed") pressButton("retry");
    else if (campaign.phase === "campaign-clear") pressButton("again");
    else if (campaign.phase === "paused") pressButton("resume");
    return;
  } else if (key === "h") pressButton("hint");
  else if (key === "p") pressButton("pause");
  else if (key === "r") pressButton("restart");
  else if (key === "m") pressButton("mute");
  else if (key === "escape") pressButton("title");
  else return;
  if (key.startsWith("arrow") || key === "tab" || "wasd".includes(key)) {
    ui.cursor.visible = true;
  }
});

// Deterministic poses for screenshots. Each one plays real guesses
// through the engine, so the rings and counters are honest game state.
function poseForShot(name) {
  if (name === "title") {
    campaign.unlocked = 4;
    campaign.bestScore = 2450;
    campaign.stars = [3, 2, 0, 0, 0, 0];
    return;
  }
  if (name === "cover") {
    campaign.unlocked = 4;
    campaign.score = 1250;
    startLevel(campaign, 2);
    campaign.run.secondsLeft = 74;
    for (const id of ["cake-cherries", "wall-clock", "sleeping-cat"]) {
      const item = currentLevel(campaign).differences.find((entry) => entry.id === id);
      guess(campaign, item.x, item.y);
    }
    campaign.message = "The cat slipped away. 4 differences left to find.";
    ui.cursor = { panel: 1, x: 430, y: 238, visible: true };
    return;
  }
  if (name === "harbor") {
    campaign.unlocked = 3;
    campaign.score = 640;
    startLevel(campaign, 1);
    campaign.run.secondsLeft = 63;
    for (const id of ["main-sail", "tower-stripe"]) {
      const item = currentLevel(campaign).differences.find((entry) => entry.id === id);
      guess(campaign, item.x, item.y);
    }
    useHint(campaign);
    campaign.run.hintSeconds = 2.6;
    campaign.message = "A hint ring pulses on both pictures. 4 differences left.";
    ui.cursor = { panel: 0, x: 478, y: 368, visible: true };
    return;
  }
  if (name === "festival") {
    campaign.unlocked = 6;
    campaign.score = 3980;
    startLevel(campaign, 5);
    campaign.run.secondsLeft = 96;
    for (const id of ["tree-star", "snowman-hat", "gift-ribbon", "garland-bulbs"]) {
      const item = currentLevel(campaign).differences.find((entry) => entry.id === id);
      guess(campaign, item.x, item.y);
    }
    campaign.message = "Garland bulbs changed colour. 6 differences left.";
    ui.cursor = { panel: 1, x: 512, y: 368, visible: true };
    return;
  }
  if (name === "result") {
    campaign.unlocked = 6;
    campaign.score = 5120;
    campaign.totalFound = 45;
    campaign.totalMistakes = 4;
    campaign.totalHints = 2;
    campaign.stars = [3, 3, 2, 3, 2, 3];
    startLevel(campaign, 5);
    for (const item of currentLevel(campaign).differences) {
      guess(campaign, item.x, item.y);
    }
    campaign.run.secondsLeft = 41;
    return;
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
if (shot) poseForShot(shot);

let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;
  ui.time += dt;
  if (!shot) {
    const before = campaign.phase;
    tick(campaign, dt);
    if (campaign.phase === "playing" && campaign.run) {
      const whole = Math.ceil(campaign.run.secondsLeft);
      if (whole <= 10 && whole !== lastTickSecond) {
        lastTickSecond = whole;
        sound.tick();
      }
    }
    if (before === "playing" && campaign.phase === "level-failed") sound.failed();
  }
  for (const floater of ui.floaters) floater.age += dt;
  ui.floaters = ui.floaters.filter((floater) => floater.age < 1.4);
  render(ctx, campaign, ui);
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);

// A small handle for automated play-testing in a headless browser.
window.mirrorGarden = { campaign, guess: applyGuess, pressButton, startLevel, ui };
