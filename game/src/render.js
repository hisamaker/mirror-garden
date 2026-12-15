// Canvas presentation for Mirror Garden: the framed picture pair, the
// heads-up counters the hunt is judged by, found rings, hint pulses and
// the title / result screens. Layout constants live here so mouse and
// keyboard handling in main.js aim at exactly what is drawn.

import { LEVELS } from "./levels.js";
import { currentLevel, formatClock, remaining, starsEarned } from "./engine.js";
import { paintScene } from "./scenes.js";

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_LEFT = { x: 24, y: 168, w: 600, h: 500 };
export const PANEL_RIGHT = { x: 656, y: 168, w: 600, h: 500 };

const INK = "#17324a";
const PAPER = "#fffaf0";
const TEAL = "#0f766e";
const GOLD = "#f59e0b";
const CORAL = "#e63946";
const GREEN = "#16a34a";

function roundBox(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function text(ctx, value, x, y, size, colour, align, weight) {
  ctx.fillStyle = colour;
  ctx.font = `${weight || "bold"} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

function pill(ctx, x, y, w, label, value, accent) {
  roundBox(ctx, x, y, w, 62, 14, "rgba(255,250,240,0.96)");
  boxAccent(ctx, x, y, w, accent);
  text(ctx, label, x + w / 2, y + 17, 13, "#5b7186", "center");
  text(ctx, value, x + w / 2, y + 42, 27, INK, "center");
}

function boxAccent(ctx, x, y, w, accent) {
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 8, 4);
  ctx.fill();
}

export function buttonsFor(campaign) {
  if (campaign.phase === "title") {
    return LEVELS.map((level, i) => ({
      id: `level-${i}`,
      x: 52 + i * 200,
      y: 596,
      w: 176,
      h: 128,
      label: level.name,
      disabled: i >= campaign.unlocked,
    }));
  }
  const base = [
    { id: "hint", x: 24, y: 716, w: 170, h: 56, label: "HINT (H)" },
    { id: "pause", x: 210, y: 716, w: 170, h: 56, label: campaign.phase === "paused" ? "RESUME (P)" : "PAUSE (P)" },
    { id: "restart", x: 396, y: 716, w: 190, h: 56, label: "RESTART (R)" },
    { id: "title", x: 602, y: 716, w: 190, h: 56, label: "LEVELS (Esc)" },
    { id: "mute", x: 808, y: 716, w: 170, h: 56, label: "SOUND (M)" },
  ];
  if (campaign.phase === "level-clear") {
    base.push({ id: "next", x: 470, y: 520, w: 340, h: 64, label: "NEXT PICTURE  >" });
  }
  if (campaign.phase === "level-failed") {
    base.push({ id: "retry", x: 470, y: 520, w: 340, h: 64, label: "TRY AGAIN" });
  }
  if (campaign.phase === "campaign-clear") {
    base.push({ id: "again", x: 470, y: 560, w: 340, h: 64, label: "PLAY AGAIN" });
  }
  if (campaign.phase === "paused") {
    base.push({ id: "resume", x: 470, y: 470, w: 340, h: 64, label: "RESUME" });
  }
  return base;
}

function drawButton(ctx, button, primary) {
  const fill = button.disabled ? "#94a3b8" : primary ? GOLD : TEAL;
  roundBox(ctx, button.x, button.y, button.w, button.h, 16, fill);
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(button.x + 2, button.y + 2, button.w - 4, button.h - 4, 14);
  ctx.stroke();
  text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2, button.h > 60 ? 25 : 20, "#ffffff", "center");
}

function drawPanel(ctx, campaign, panel, changed, label, ui) {
  const level = currentLevel(campaign);
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundBox(ctx, panel.x - 6, panel.y - 6, panel.w + 12, panel.h + 12, 18, "#ffffff");
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 12);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  paintScene(ctx, level, changed);
  ctx.restore();
  roundBox(ctx, panel.x + 14, panel.y + 12, changed ? 252 : 168, 36, 18, "rgba(23,50,74,0.88)");
  text(ctx, label, panel.x + (changed ? 140 : 98), panel.y + 31, 17, "#ffffff", "center");
  drawMarkers(ctx, campaign, panel, ui);
}

function ring(ctx, x, y, r, colour, width, dashed) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.setLineDash(dashed || []);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawMarkers(ctx, campaign, panel, ui) {
  const level = currentLevel(campaign);
  const run = campaign.run;
  if (!run) return;
  for (const item of level.differences) {
    if (!run.found.includes(item.id)) continue;
    const x = panel.x + item.x;
    const y = panel.y + item.y;
    ring(ctx, x, y, Math.min(item.r, 44), "#ffffff", 9);
    ring(ctx, x, y, Math.min(item.r, 44), GREEN, 5);
    const bx = x + Math.min(item.r, 44) * 0.72;
    const by = y - Math.min(item.r, 44) * 0.72;
    ctx.fillStyle = GREEN;
    ctx.beginPath();
    ctx.arc(bx, by, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx - 7, by);
    ctx.lineTo(bx - 2, by + 6);
    ctx.lineTo(bx + 8, by - 6);
    ctx.stroke();
  }
  if (run.hintId) {
    const item = level.differences.find((entry) => entry.id === run.hintId);
    if (item) {
      const pulse = 46 + Math.sin(ui.time * 7) * 7;
      ring(ctx, panel.x + item.x, panel.y + item.y, pulse, "#ffffff", 10);
      ring(ctx, panel.x + item.x, panel.y + item.y, pulse, GOLD, 6, [12, 8]);
    }
  }
  if (run.wrongMark && panel === PANEL_LEFT) {
    // The wrong cross is drawn on both panels by the caller flag below.
  }
}

function drawWrong(ctx, campaign, panel) {
  const run = campaign.run;
  if (!run || !run.wrongMark) return;
  const x = panel.x + run.wrongMark.x;
  const y = panel.y + run.wrongMark.y;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 20);
  ctx.lineTo(x + 20, y + 20);
  ctx.moveTo(x + 20, y - 20);
  ctx.lineTo(x - 20, y + 20);
  ctx.stroke();
  ctx.strokeStyle = CORAL;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 20);
  ctx.lineTo(x + 20, y + 20);
  ctx.moveTo(x + 20, y - 20);
  ctx.lineTo(x - 20, y + 20);
  ctx.stroke();
}

function drawCursor(ctx, ui) {
  if (!ui.cursor.visible) return;
  const panel = ui.cursor.panel === 0 ? PANEL_LEFT : PANEL_RIGHT;
  const x = panel.x + ui.cursor.x;
  const y = panel.y + ui.cursor.y;
  ring(ctx, x, y, 30, "#ffffff", 8);
  ring(ctx, x, y, 30, "#7c3aed", 4);
  ctx.strokeStyle = "#7c3aed";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 42, y);
  ctx.lineTo(x - 18, y);
  ctx.moveTo(x + 18, y);
  ctx.lineTo(x + 42, y);
  ctx.moveTo(x, y - 42);
  ctx.lineTo(x, y - 18);
  ctx.moveTo(x, y + 18);
  ctx.lineTo(x, y + 42);
  ctx.stroke();
}

function drawHeader(ctx, campaign, ui) {
  const level = currentLevel(campaign);
  const run = campaign.run;
  text(ctx, "MIRROR GARDEN", 24, 38, 34, "#ffffff", "left");
  text(ctx, "Spot the difference", 26, 74, 19, "#bfe3dd", "left", "normal");
  const left = remaining(campaign);
  const total = level.differences.length;
  // The remaining counter is the biggest number on screen by design.
  roundBox(ctx, 330, 14, 250, 88, 16, GOLD);
  text(ctx, "DIFFERENCES LEFT", 455, 36, 16, "#5b3a00", "center");
  text(ctx, `${left} of ${total}`, 455, 72, 42, "#3a2700", "center");
  pill(ctx, 596, 18, 150, "LEVEL", `${campaign.levelIndex + 1} / ${LEVELS.length}`, TEAL);
  const seconds = run ? run.secondsLeft : level.seconds;
  pill(ctx, 758, 18, 150, "TIME LEFT", formatClock(seconds), seconds <= 15 ? CORAL : TEAL);
  pill(ctx, 920, 18, 160, "SCORE", String(campaign.score), TEAL);
  pill(ctx, 1092, 18, 164, "FOUND", `${total - left} / ${total}`, GREEN);
  // Second row: scene name, hints, mistakes, combo and the message.
  text(ctx, `${level.name}  -  ${level.place}`, 24, 130, 22, "#ffffff", "left");
  const hints = run ? run.hintsLeft : level.hints;
  const mistakes = run ? run.mistakes : 0;
  text(ctx, `Hints left: ${hints}`, 700, 130, 21, "#ffe1a8", "left");
  text(ctx, `Mistakes: ${mistakes} / ${level.mistakes}`, 880, 130, 21, mistakes >= level.mistakes - 1 ? "#ffb3ba" : "#ffe1a8", "left");
  const combo = run ? run.combo : 0;
  text(ctx, combo > 1 ? `Combo x${combo}` : "", 1110, 130, 21, "#a7f3d0", "left");
  roundBox(ctx, 24, 142, 1232, 2, 1, "rgba(255,255,255,0.35)");
  if (ui.muted) text(ctx, "SOUND OFF", 1256, 130, 15, "#ffb3ba", "right");
}

function drawFooter(ctx, campaign) {
  const level = currentLevel(campaign);
  const run = campaign.run;
  const found = run ? run.found.length : 0;
  for (let i = 0; i < level.differences.length; i += 1) {
    const x = 1010 + i * 26;
    ctx.fillStyle = i < found ? GREEN : "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.arc(x, 690, 10, 0, Math.PI * 2);
    ctx.fill();
    if (i < found) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 5, 690);
      ctx.lineTo(x - 1, 695);
      ctx.lineTo(x + 6, 685);
      ctx.stroke();
    }
  }
  text(ctx, campaign.message, 24, 690, 21, "#e6f4f1", "left", "normal");
  for (const button of buttonsFor(campaign)) {
    if (button.id.startsWith("level-")) continue;
    const primary = ["next", "retry", "again", "resume"].includes(button.id);
    if (primary) continue; // overlay buttons are drawn with their panel
    drawButton(ctx, button, false);
  }
  text(ctx, "Tab swaps side", 1256, 744, 18, "#bfe3dd", "right", "normal");
}

function overlayPanel(ctx, title, lines, accent) {
  ctx.fillStyle = "rgba(10,30,45,0.62)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundBox(ctx, 330, 196, 620, 392, 26, PAPER);
  boxAccent(ctx, 330, 196, 620, accent || GOLD);
  text(ctx, title, 640, 258, 44, INK, "center");
  lines.forEach((line, i) => {
    text(ctx, line, 640, 318 + i * 42, 24, "#40586e", "center", i === 0 ? "bold" : "normal");
  });
}

function drawOverlay(ctx, campaign) {
  const level = currentLevel(campaign);
  const run = campaign.run;
  const buttons = buttonsFor(campaign);
  if (campaign.phase === "paused") {
    overlayPanel(ctx, "PAUSED", [
      `${level.name} is waiting.`,
      `${remaining(campaign)} differences still hide in the pair.`,
      "Press P or the button to keep hunting.",
    ], TEAL);
  } else if (campaign.phase === "level-clear") {
    const stars = campaign.stars[campaign.levelIndex];
    overlayPanel(ctx, "PICTURE SOLVED!", [
      `${level.name} complete - ${"★".repeat(stars)}${"☆".repeat(3 - stars)}`,
      `Time left ${formatClock(run.secondsLeft)}  -  Mistakes ${run.mistakes}  -  Hints used ${run.hintsUsed}`,
      `Score ${campaign.score}  -  Best combo x${Math.max(1, run.bestCombo)}`,
    ], GREEN);
  } else if (campaign.phase === "level-failed") {
    overlayPanel(ctx, "NOT THIS TIME", [
      `You found ${run.found.length} of ${level.differences.length} differences.`,
      campaign.message,
      "A hint ring costs 75 points but saves the clock.",
    ], CORAL);
  } else if (campaign.phase === "campaign-clear") {
    overlayPanel(ctx, "GARDEN MASTERED!", [
      `All ${LEVELS.length} picture pairs solved - ${starsEarned(campaign)} of ${LEVELS.length * 3} stars`,
      `Final score ${campaign.score}  -  Found ${campaign.totalFound} differences`,
      `Mistakes ${campaign.totalMistakes}  -  Hints used ${campaign.totalHints}`,
      "Play again and chase a flawless, hint-free run.",
    ], GOLD);
  } else {
    return;
  }
  for (const button of buttons) {
    if (["next", "retry", "again", "resume"].includes(button.id)) drawButton(ctx, button, true);
  }
}

function drawTitle(ctx, campaign, ui) {
  text(ctx, "MIRROR GARDEN", 640, 66, 64, "#ffffff", "center");
  text(ctx, "Spot the difference - two pictures, a handful of quiet changes", 640, 116, 24, "#bfe3dd", "center", "normal");
  // A live preview pair with sample rings, so the idea reads at a glance.
  const preview = { ...campaign, levelIndex: 2, run: { found: ["cake-cherries", "wall-clock", "sleeping-cat"], hintId: null, wrongMark: null } };
  const scale = 0.62;
  for (const [panel, changed, label] of [
    [{ x: 150, y: 148, w: 372, h: 310 }, false, "LEFT PICTURE"],
    [{ x: 758, y: 148, w: 372, h: 310 }, true, "RIGHT PICTURE"],
  ]) {
    ctx.save();
    roundBox(ctx, panel.x - 6, panel.y - 6, panel.w + 12, panel.h + 12, 16, "#ffffff");
    ctx.beginPath();
    ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 10);
    ctx.clip();
    ctx.translate(panel.x, panel.y);
    ctx.scale(scale, scale);
    paintScene(ctx, LEVELS[2], changed);
    ctx.restore();
    roundBox(ctx, panel.x + 12, panel.y + 10, 168, 34, 17, "rgba(23,50,74,0.88)");
    text(ctx, label, panel.x + 96, panel.y + 28, 16, "#ffffff", "center");
    for (const item of LEVELS[2].differences) {
      if (!preview.run.found.includes(item.id)) continue;
      ring(ctx, panel.x + item.x * scale, panel.y + item.y * scale, 30, "#ffffff", 8);
      ring(ctx, panel.x + item.x * scale, panel.y + item.y * scale, 30, GREEN, 5);
    }
  }
  roundBox(ctx, 548, 262, 184, 76, 18, GOLD);
  text(ctx, "LEFT TO FIND", 640, 284, 15, "#5b3a00", "center");
  text(ctx, "4 of 7", 640, 314, 34, "#3a2700", "center");
  text(ctx, "Click a change on either picture. Wrong guesses cost time - hints ring one change for you.", 640, 492, 22, "#e6f4f1", "center", "normal");
  text(ctx, "Keyboard: arrows move the ring, Enter guesses, Tab swaps side, H hints, P pauses.", 640, 526, 20, "#bfe3dd", "center", "normal");
  text(ctx, `Best score ${campaign.bestScore}  -  Stars ${starsEarned(campaign)} of ${LEVELS.length * 3}  -  Choose a picture pair:`, 640, 566, 21, "#ffe1a8", "center");
  for (const button of buttonsFor(campaign)) {
    const index = Number(button.id.split("-")[1]);
    const level = LEVELS[index];
    roundBox(ctx, button.x, button.y, button.w, button.h, 16, button.disabled ? "#64748b" : PAPER);
    text(ctx, `LEVEL ${index + 1}`, button.x + button.w / 2, button.y + 24, 15, button.disabled ? "#cbd5e1" : "#5b7186", "center");
    const words = level.name.split(" ");
    const half = Math.ceil(words.length / 2);
    text(ctx, words.slice(0, half).join(" "), button.x + button.w / 2, button.y + 52, 20, INK, "center");
    text(ctx, words.slice(half).join(" "), button.x + button.w / 2, button.y + 78, 20, INK, "center");
    text(ctx, button.disabled ? "LOCKED" : `${level.differences.length} differences`, button.x + button.w / 2, button.y + 100, 17, button.disabled ? "#e2e8f0" : TEAL, "center");
    const stars = campaign.stars[index];
    if (stars > 0) text(ctx, "★".repeat(stars), button.x + button.w / 2, button.y + 119, 15, GOLD, "center");
  }
  void ui;
}

export function render(ctx, campaign, ui) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  gradient.addColorStop(0, "#0b3b4f");
  gradient.addColorStop(0.55, "#0f5e63");
  gradient.addColorStop(1, "#123f35");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Soft garden dots behind the frame.
  for (let i = 0; i < 46; i += 1) {
    const x = (i * 173) % VIEW_W;
    const y = (i * 211) % VIEW_H;
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.beginPath();
    ctx.arc(x, y, 14 + (i % 4) * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (campaign.phase === "title") {
    drawTitle(ctx, campaign, ui);
    return;
  }
  drawHeader(ctx, campaign, ui);
  drawPanel(ctx, campaign, PANEL_LEFT, false, "LEFT PICTURE", ui);
  drawPanel(ctx, campaign, PANEL_RIGHT, true, "RIGHT PICTURE - CHANGED", ui);
  drawWrong(ctx, campaign, PANEL_LEFT);
  drawWrong(ctx, campaign, PANEL_RIGHT);
  drawCursor(ctx, ui);
  drawFooter(ctx, campaign);
  for (const floater of ui.floaters) {
    const alpha = Math.max(0, 1 - floater.age / 1.4);
    ctx.globalAlpha = alpha;
    text(ctx, floater.label, floater.x, floater.y - floater.age * 46, 30, floater.colour, "center");
    ctx.globalAlpha = 1;
  }
  drawOverlay(ctx, campaign);
}
