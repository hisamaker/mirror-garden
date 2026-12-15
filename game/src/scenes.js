// Hand-drawn picture pairs. Each painter receives the set of difference
// ids that are switched on for the right-hand picture (empty for the
// left), so both panels come from one drawing routine and differ only
// where levels.js says they should. Everything is canvas shapes: no
// image files, no fonts to load, nothing fetched.

function sky(ctx, top, bottom) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 500);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 600, 500);
}

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundBox(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function cloud(ctx, x, y, scale, fill, puffs) {
  ctx.fillStyle = fill;
  const bumps = [[0, 0, 30], [-34, 8, 22], [34, 8, 24], [-14, -14, 24], [18, -12, 20]];
  ctx.beginPath();
  for (let i = 0; i < Math.min(puffs, bumps.length); i += 1) {
    const [dx, dy, r] = bumps[i];
    ctx.moveTo(x + (dx + r) * scale, y + dy * scale);
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
  }
  ctx.fill();
  roundBox(ctx, x - 52 * scale, y - 2 * scale, 104 * scale, 24 * scale, 12 * scale, fill);
}

function bird(ctx, x, y, scale, stroke) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 4 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 13 * scale, y, 13 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 13 * scale, y, 13 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function tree(ctx, x, groundY, scale, leaf, trunk) {
  box(ctx, x - 9 * scale, groundY - 92 * scale, 18 * scale, 92 * scale, trunk);
  circle(ctx, x, groundY - 138 * scale, 58 * scale, leaf);
  circle(ctx, x - 44 * scale, groundY - 104 * scale, 40 * scale, leaf);
  circle(ctx, x + 44 * scale, groundY - 104 * scale, 40 * scale, leaf);
}

function flower(ctx, x, y, petal, centre) {
  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(angle) * 10, y + Math.sin(angle) * 10, 8, petal);
  }
  circle(ctx, x, y, 6, centre);
}

function house(ctx, x, y, w, h, wall, roof) {
  box(ctx, x, y, w, h, wall);
  triangle(ctx, x - 14, y + 4, x + w / 2, y - h * 0.52, x + w + 14, y + 4, roof);
  box(ctx, x + w / 2 - 16, y + h - 58, 32, 58, "#7a4a2b");
  circle(ctx, x + w / 2 + 8, y + h - 30, 4, "#ffd76a");
}

function windowPane(ctx, x, y, w, h, lit) {
  box(ctx, x - 4, y - 4, w + 8, h + 8, "#ffffff");
  box(ctx, x, y, w, h, lit ? "#ffd76a" : "#33506e");
  line(ctx, x + w / 2, y, x + w / 2, y + h, "#ffffff", 4);
  line(ctx, x, y + h / 2, x + w, y + h / 2, "#ffffff", 4);
}

function paintOrchard(ctx, on) {
  sky(ctx, "#8fd8ff", "#e8fbff");
  circle(ctx, 512, 74, 38, on("sun-hue") ? "#ff7eb6" : "#ffb703");
  circle(ctx, 512, 74, 50, on("sun-hue") ? "rgba(255,126,182,0.25)" : "rgba(255,183,3,0.25)");
  cloud(ctx, 196, 82, 1, "#ffffff", on("cloud-puff") ? 3 : 5);
  cloud(ctx, 420, 130, 0.7, "#ffffff", 5);
  cloud(ctx, 84, 150, 0.55, "#f4fbff", 5);
  if (!on("sky-bird")) bird(ctx, 348, 104, 1, "#31556e");
  bird(ctx, 286, 140, 0.7, "#31556e");
  bird(ctx, 452, 176, 0.6, "#31556e");
  ellipse(ctx, 110, 392, 260, 110, "#8ed081");
  ellipse(ctx, 500, 400, 280, 120, "#74c69d");
  box(ctx, 0, 408, 600, 92, "#5aa469");
  house(ctx, 398, 268, 128, 108, "#fff3d6", "#e76f51");
  windowPane(ctx, 424, 292, 34, 34, true);
  windowPane(ctx, 478, 292, 34, 34, false);
  tree(ctx, 138, 372, 1.15, "#2d9d5f", "#7a4a2b");
  tree(ctx, 300, 386, 0.9, "#35b06a", "#7a4a2b");
  tree(ctx, 560, 392, 0.75, "#2d9d5f", "#7a4a2b");
  const apples = [[104, 196], [138, 176], [172, 204], [118, 244], [164, 250], [138, 224]];
  const shown = on("apple-cluster") ? apples.slice(0, 2) : apples;
  for (const [x, y] of shown) {
    circle(ctx, x, y, 11, "#e63946");
    line(ctx, x, y - 10, x + 4, y - 18, "#5b3a1e", 3);
  }
  for (const [x, y] of [[282, 286], [318, 302], [300, 326], [548, 316], [572, 334]]) {
    circle(ctx, x, y, 9, "#e63946");
  }
  for (let x = 24; x < 600; x += 56) {
    box(ctx, x, 404, 10, 54, "#b07d4f");
    triangle(ctx, x - 2, 404, x + 5, 392, x + 12, 404, "#b07d4f");
  }
  box(ctx, 0, 420, 600, 8, "#96683d");
  box(ctx, 0, 442, 600, 8, "#96683d");
  const petal = on("gate-flower") ? "#ffd60a" : "#9b5de5";
  flower(ctx, 72, 452, petal, "#ffffff");
  flower(ctx, 112, 466, petal, "#ffffff");
  flower(ctx, 92, 424, petal, "#ffffff");
  flower(ctx, 240, 464, "#ff8fab", "#fff3b0");
  flower(ctx, 356, 470, "#ffffff", "#ffd60a");
  flower(ctx, 486, 462, "#ff8fab", "#fff3b0");
  ellipse(ctx, 300, 486, 150, 18, "#d9b380");
}

function sailboat(ctx, x, y, scale, sail, hull, flag) {
  line(ctx, x, y - 150 * scale, x, y, "#6b4a2f", 6 * scale);
  triangle(ctx, x + 6 * scale, y - 142 * scale, x + 6 * scale, y - 18 * scale, x + 82 * scale, y - 18 * scale, sail);
  triangle(ctx, x - 6 * scale, y - 126 * scale, x - 6 * scale, y - 18 * scale, x - 58 * scale, y - 18 * scale, "#ffffff");
  if (flag) triangle(ctx, x, y - 152 * scale, x, y - 128 * scale, x + 38 * scale, y - 140 * scale, "#e63946");
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(x - 78 * scale, y);
  ctx.lineTo(x + 92 * scale, y);
  ctx.lineTo(x + 62 * scale, y + 34 * scale);
  ctx.lineTo(x - 48 * scale, y + 34 * scale);
  ctx.closePath();
  ctx.fill();
  box(ctx, x - 78 * scale, y - 8 * scale, 170 * scale, 10 * scale, "#ffffff");
}

function paintHarbor(ctx, on) {
  sky(ctx, "#aee7ff", "#fff7e0");
  circle(ctx, 536, 66, 34, "#ffb703");
  cloud(ctx, 250, 70, 0.8, "#ffffff", 5);
  cloud(ctx, 430, 118, 0.6, "#ffffff", 5);
  bird(ctx, 170, 92, 0.9, "#31556e");
  if (on("gull-pair")) bird(ctx, 224, 78, 0.8, "#31556e");
  bird(ctx, 96, 138, 0.65, "#31556e");
  ellipse(ctx, 70, 392, 170, 130, "#cdb892");
  box(ctx, 0, 330, 600, 170, "#2a9d8f");
  box(ctx, 0, 330, 600, 16, "#57c4ad");
  for (let i = 0; i < 26; i += 1) {
    const x = 18 + (i * 67) % 570;
    const y = 356 + (i * 37) % 124;
    line(ctx, x, y, x + 30, y, "rgba(255,255,255,0.55)", 4);
  }
  // Lighthouse on its rock.
  ellipse(ctx, 84, 366, 78, 30, "#8d99ae");
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(58, 356);
  ctx.lineTo(70, 150);
  ctx.lineTo(98, 150);
  ctx.lineTo(110, 356);
  ctx.closePath();
  ctx.fill();
  box(ctx, 64, 286, 40, 34, "#e63946");
  box(ctx, 67, 222, 34, 32, on("tower-stripe") ? "#2a9d8f" : "#e63946");
  box(ctx, 69, 164, 30, 28, "#e63946");
  box(ctx, 62, 126, 44, 26, "#264653");
  circle(ctx, 84, 139, 10, "#ffd76a");
  triangle(ctx, 56, 128, 84, 100, 112, 128, "#e63946");
  sailboat(ctx, 322, 356, 1.25, on("main-sail") ? "#2ec4b6" : "#ef476f", "#7a4a2b", false);
  line(ctx, 322, 176, 322, 84, "#6b4a2f", 6);
  if (!on("mast-flag")) {
    triangle(ctx, 322, 84, 322, 122, 372, 103, "#e63946");
    circle(ctx, 322, 82, 7, "#ffd166");
  }
  sailboat(ctx, 478, 392, 0.72, "#ffd166", on("small-hull") ? "#06d6a0" : "#4361ee", true);
  sailboat(ctx, 196, 420, 0.5, "#ffffff", "#9b5de5", false);
  if (!on("round-buoy")) {
    circle(ctx, 528, 452, 20, "#e63946");
    box(ctx, 508, 444, 40, 12, "#ffffff");
    circle(ctx, 528, 424, 7, "#264653");
  }
  circle(ctx, 392, 466, 15, "#ffd166");
  box(ctx, 377, 460, 30, 10, "#ffffff");
  for (const [x, y] of [[150, 470], [250, 482], [452, 478]]) {
    ellipse(ctx, x, y, 42, 8, "rgba(255,255,255,0.5)");
  }
}

function paintBakery(ctx, on) {
  sky(ctx, "#ffe8d6", "#fff6ec");
  box(ctx, 0, 0, 600, 500, "#ffe8d6");
  for (let x = 0; x < 600; x += 60) box(ctx, x, 0, 28, 392, "#ffdfc4");
  box(ctx, 0, 392, 600, 108, "#c98a5e");
  for (let x = -40; x < 640; x += 80) line(ctx, x, 500, x + 60, 392, "#b5784e", 5);
  roundBox(ctx, 176, 34, 248, 64, 16, "#8a4b2a");
  roundBox(ctx, 186, 44, 228, 44, 12, "#fff3d6");
  ctx.fillStyle = "#8a4b2a";
  ctx.font = "bold 34px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(on("shop-sign") ? "FRESH" : "BAKERY", 300, 67);
  // Shelves with jars.
  box(ctx, 34, 216, 150, 12, "#8a4b2a");
  box(ctx, 34, 300, 150, 12, "#8a4b2a");
  const jar = on("jam-jars") ? "#2a9d8f" : "#e63946";
  for (const x of [58, 96, 134]) {
    roundBox(ctx, x - 16, 160, 32, 56, 8, jar);
    box(ctx, x - 18, 150, 36, 12, "#ffd166");
    circle(ctx, x, 188, 9, "#ffffff");
  }
  for (const x of [58, 96, 134]) {
    roundBox(ctx, x - 15, 250, 30, 50, 8, "#f4a261");
    box(ctx, x - 17, 241, 34, 11, "#8a4b2a");
  }
  // Window with curtain.
  roundBox(ctx, 372, 140, 128, 168, 12, "#ffffff");
  box(ctx, 384, 152, 104, 144, "#bde0fe");
  circle(ctx, 462, 184, 17, "#ffb703");
  cloud(ctx, 420, 196, 0.42, "#ffffff", 5);
  ellipse(ctx, 436, 304, 74, 26, "#8ed081");
  const curtain = on("window-curtain") ? "#4361ee" : "#ef476f";
  box(ctx, 384, 152, 30, 144, curtain);
  box(ctx, 458, 152, 30, 144, curtain);
  for (let y = 164; y < 296; y += 22) {
    circle(ctx, 399, y, 6, "#ffffff");
    circle(ctx, 473, y, 6, "#ffffff");
  }
  line(ctx, 372, 140, 500, 140, "#8a4b2a", 8);
  // Wall clock.
  circle(ctx, 492, 118, 42, "#ffffff");
  ctx.strokeStyle = "#8a4b2a";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(492, 118, 42, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 492 + Math.cos(a) * 33, 118 + Math.sin(a) * 33, 3, "#8a4b2a");
  }
  if (on("wall-clock")) {
    line(ctx, 492, 118, 492, 88, "#264653", 6);
    line(ctx, 492, 118, 518, 132, "#264653", 6);
  } else {
    line(ctx, 492, 118, 470, 96, "#264653", 6);
    line(ctx, 492, 118, 492, 146, "#264653", 6);
  }
  circle(ctx, 492, 118, 6, "#e63946");
  // Counter, cake and bread.
  box(ctx, 96, 356, 408, 26, "#8a4b2a");
  box(ctx, 112, 382, 376, 74, "#a9714b");
  for (let x = 140; x < 480; x += 64) box(ctx, x, 394, 44, 50, "#96603c");
  ellipse(ctx, 168, 356, 74, 14, "#ffffff");
  roundBox(ctx, 112, 306, 112, 48, 10, "#ffafcc");
  roundBox(ctx, 126, 272, 84, 40, 10, "#ffc8dd");
  const cherries = on("cake-cherries") ? 2 : 5;
  for (let i = 0; i < cherries; i += 1) {
    circle(ctx, 140 + i * 22, 268, 10, "#c9184a");
    line(ctx, 140 + i * 22, 260, 146 + i * 22, 248, "#2d6a4f", 3);
  }
  const loaves = on("bread-row") ? [258, 330, 402] : [258, 294, 330, 366, 402];
  for (const x of loaves) {
    ellipse(ctx, x, 382, 30, 19, "#e9a13b");
    line(ctx, x - 14, 372, x - 4, 382, "#c47b25", 4);
    line(ctx, x + 2, 370, x + 12, 380, "#c47b25", 4);
  }
  for (const x of [252, 300, 348, 396, 444]) {
    circle(ctx, x, 330, 17, "#f6bd60");
    circle(ctx, x - 6, 324, 4, "#8a4b2a");
    circle(ctx, x + 7, 334, 4, "#8a4b2a");
  }
  // Sleeping cat on a rug.
  ellipse(ctx, 500, 462, 76, 24, "#90e0c0");
  if (!on("sleeping-cat")) {
    ellipse(ctx, 500, 444, 46, 24, "#6c757d");
    circle(ctx, 462, 430, 22, "#6c757d");
    triangle(ctx, 448, 416, 452, 398, 464, 412, "#6c757d");
    triangle(ctx, 468, 412, 480, 398, 482, 418, "#6c757d");
    line(ctx, 448, 432, 456, 432, "#343a40", 3);
    line(ctx, 466, 432, 474, 432, "#343a40", 3);
    ctx.strokeStyle = "#6c757d";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(544, 438, 22, Math.PI * 0.4, Math.PI * 1.5);
    ctx.stroke();
  }
  flower(ctx, 64, 452, "#ef476f", "#ffd166");
  box(ctx, 48, 462, 32, 30, "#2a9d8f");
}

function paintObservatory(ctx, on) {
  sky(ctx, "#0b1d3a", "#274690");
  const stars = [[40, 60], [96, 130], [210, 44], [282, 96], [330, 52], [430, 70], [556, 150], [64, 220], [540, 330], [452, 196], [250, 170], [118, 300]];
  for (const [x, y] of stars) circle(ctx, x, y, 3, "#ffffff");
  if (on("star-cluster")) {
    for (const [x, y] of [[500, 232], [528, 252], [552, 228], [516, 272], [544, 278]]) {
      circle(ctx, x, y, 5, "#ffe66d");
    }
  } else {
    circle(ctx, 520, 250, 4, "#ffffff");
  }
  if (!on("comet-tail")) {
    circle(ctx, 176, 62, 10, "#caf0f8");
    for (let i = 0; i < 4; i += 1) {
      line(ctx, 168 - i * 4, 68 + i * 3, 104 - i * 8, 96 + i * 6, "rgba(144,224,239,0.75)", 5 - i);
    }
  }
  if (on("moon-shape")) {
    circle(ctx, 512, 82, 36, "#ffeeb0");
    circle(ctx, 498, 70, 7, "#e9d58a");
    circle(ctx, 524, 94, 9, "#e9d58a");
  } else {
    circle(ctx, 512, 82, 36, "#ffeeb0");
    circle(ctx, 532, 70, 32, "#13294f");
  }
  // Ringed planet.
  circle(ctx, 368, 142, 30, "#f4a261");
  circle(ctx, 356, 132, 9, "#e76f51");
  circle(ctx, 380, 154, 7, "#e76f51");
  if (!on("ringed-planet")) {
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(368, 146, 58, 16, -0.22, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, 120, 470, 280, 120, "#1d3557");
  ellipse(ctx, 500, 478, 280, 110, "#24406b");
  box(ctx, 0, 452, 600, 48, "#16283f");
  // Dome building.
  box(ctx, 92, 300, 176, 156, "#e8e3d8");
  ctx.fillStyle = "#457b9d";
  ctx.beginPath();
  ctx.arc(180, 302, 96, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  box(ctx, 150, 206, 60, 34, "#0b1d3a");
  line(ctx, 180, 206, 180, 150, "#e8e3d8", 5);
  triangle(ctx, 180, 150, 180, 178, 222, 164, on("dome-flag") ? "#ffd166" : "#ef476f");
  windowPane(ctx, 158, 244, 44, 44, !on("dome-window"));
  windowPane(ctx, 116, 344, 36, 40, true);
  windowPane(ctx, 208, 344, 36, 40, false);
  box(ctx, 164, 392, 34, 64, "#7a4a2b");
  circle(ctx, 190, 424, 4, "#ffd76a");
  // Telescope on a tripod.
  const tube = on("telescope-tube") ? "#ef476f" : "#ffd166";
  ctx.save();
  ctx.translate(348, 348);
  ctx.rotate(-0.62);
  roundBox(ctx, -86, -20, 172, 40, 18, tube);
  roundBox(ctx, 62, -27, 34, 54, 10, "#264653");
  roundBox(ctx, -104, -13, 24, 26, 8, "#264653");
  box(ctx, -20, -20, 16, 40, "#264653");
  ctx.restore();
  line(ctx, 348, 366, 306, 456, "#cdb892", 9);
  line(ctx, 348, 366, 392, 456, "#cdb892", 9);
  line(ctx, 348, 366, 348, 456, "#cdb892", 9);
  circle(ctx, 348, 362, 14, "#264653");
  // Path lamp, pines and path.
  ellipse(ctx, 320, 488, 230, 20, "#2c4a73");
  box(ctx, 88, 398, 8, 58, "#264653");
  circle(ctx, 92, 384, 17, on("path-lamp") ? "#7bf1a8" : "#ffd76a");
  circle(ctx, 92, 384, 27, on("path-lamp") ? "rgba(123,241,168,0.28)" : "rgba(255,215,106,0.28)");
  triangle(ctx, 52, 330, 84, 456, 20, 456, "#14532d");
  triangle(ctx, 512, 322, 548, 456, 476, 456, "#14532d");
  triangle(ctx, 556, 356, 584, 456, 528, 456, "#1b6a3a");
  box(ctx, 48, 446, 10, 22, "#5b3a1e");
  box(ctx, 506, 446, 10, 22, "#5b3a1e");
}

function paintMarket(ctx, on) {
  sky(ctx, "#9db8c9", "#dbe9f2");
  box(ctx, 0, 0, 600, 330, "#b8cdd9");
  for (const [x, w, h, c] of [[0, 130, 250, "#8fa9ba"], [150, 120, 290, "#7d99ad"], [430, 170, 270, "#93aebd"]]) {
    box(ctx, x, 330 - h, w, h, c);
  }
  windowPane(ctx, 14, 180, 44, 48, !on("lit-window"));
  windowPane(ctx, 188, 120, 38, 44, true);
  windowPane(ctx, 478, 96, 40, 46, false);
  windowPane(ctx, 536, 180, 38, 44, true);
  box(ctx, 0, 404, 600, 96, "#6f8798");
  for (let x = 0; x < 600; x += 74) line(ctx, x, 404, x - 26, 500, "#5d7485", 5);
  // Stall sign.
  if (on("stall-sign")) {
    circle(ctx, 104, 104, 42, "#ffd166");
    circle(ctx, 104, 104, 30, "#fff3d6");
    ctx.fillStyle = "#8a4b2a";
    ctx.font = "bold 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("TEA", 104, 114);
  } else {
    roundBox(ctx, 52, 72, 104, 64, 10, "#2a9d8f");
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("TEA", 104, 114);
  }
  line(ctx, 104, 136, 104, 168, "#5b3a1e", 6);
  // Main stall with striped awning.
  box(ctx, 238, 250, 12, 164, "#7a4a2b");
  box(ctx, 438, 250, 12, 164, "#7a4a2b");
  const stripeA = on("awning-stripes") ? "#4361ee" : "#e63946";
  for (let i = 0; i < 8; i += 1) {
    const x = 216 + i * 32;
    ctx.fillStyle = i % 2 ? "#ffffff" : stripeA;
    ctx.beginPath();
    ctx.moveTo(x, 250);
    ctx.lineTo(x + 18, 196);
    ctx.lineTo(x + 50, 196);
    ctx.lineTo(x + 32, 250);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x + 16, 252, 16, i % 2 ? "#ffffff" : stripeA);
  }
  box(ctx, 232, 356, 232, 20, "#8a4b2a");
  box(ctx, 244, 376, 208, 42, "#a9714b");
  for (const [x, c] of [[272, "#e63946"], [312, "#f4a261"], [352, "#ffd166"], [392, "#2a9d8f"], [428, "#9b5de5"]]) {
    circle(ctx, x, 338, 19, c);
    circle(ctx, x - 12, 346, 13, c);
    circle(ctx, x + 12, 346, 13, c);
  }
  // Umbrella and shopper silhouette.
  const umbrella = on("red-umbrella") ? "#ffd60a" : "#e63946";
  ctx.fillStyle = umbrella;
  ctx.beginPath();
  ctx.arc(140, 292, 74, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 5; i += 1) circle(ctx, 78 + i * 31, 292, 16, umbrella);
  line(ctx, 140, 218, 140, 356, "#343a40", 6);
  circle(ctx, 140, 330, 17, "#f2c6a0");
  roundBox(ctx, 118, 346, 44, 62, 14, "#4361ee");
  box(ctx, 124, 404, 13, 44, "#264653");
  box(ctx, 146, 404, 13, 44, "#264653");
  // Balloons.
  const balloons = on("balloon-bunch")
    ? [[430, 226, "#ef476f"], [474, 238, "#ffd166"]]
    : [[430, 226, "#ef476f"], [474, 238, "#ffd166"], [452, 204, "#06d6a0"]];
  for (const [x, y, c] of balloons) {
    ellipse(ctx, x, y, 24, 30, c);
    triangle(ctx, x - 6, y + 30, x + 6, y + 30, x, y + 40, c);
    line(ctx, x, y + 40, 452, 330, "#495057", 2);
  }
  // Lantern string.
  line(ctx, 470, 92, 586, 116, "#495057", 3);
  circle(ctx, 492, 112, 15, "#ffd166");
  if (!on("paper-lantern")) circle(ctx, 534, 122, 17, "#ef476f");
  circle(ctx, 572, 132, 14, "#06d6a0");
  // Orange crate.
  box(ctx, 452, 414, 104, 58, "#b07d4f");
  for (let y = 428; y < 470; y += 16) line(ctx, 452, y, 556, y, "#8a5a33", 4);
  const oranges = on("orange-crate")
    ? [[478, 404], [522, 404]]
    : [[468, 406], [496, 398], [524, 406], [482, 420], [512, 420], [540, 414]];
  for (const [x, y] of oranges) {
    circle(ctx, x, y, 15, "#fb8500");
    circle(ctx, x + 5, y - 13, 5, "#2d9d5f");
  }
  // Little dog.
  if (!on("market-dog")) {
    ellipse(ctx, 232, 442, 38, 22, "#c98a5e");
    circle(ctx, 268, 426, 19, "#c98a5e");
    ellipse(ctx, 258, 414, 8, 15, "#8a5a33");
    circle(ctx, 274, 422, 4, "#343a40");
    circle(ctx, 286, 432, 5, "#343a40");
    box(ctx, 208, 456, 9, 24, "#a9714b");
    box(ctx, 244, 456, 9, 24, "#a9714b");
    line(ctx, 196, 434, 178, 416, "#c98a5e", 8);
  }
  ellipse(ctx, 356, 462, on("wide-puddle") ? 92 : 52, 15, "#a9d6e5");
  ellipse(ctx, 120, 478, 62, 12, "#a9d6e5");
  ellipse(ctx, 520, 486, 54, 10, "#a9d6e5");
  // Rain.
  ctx.strokeStyle = "rgba(70,110,140,0.55)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 83) % 620 - 10;
    const y = (i * 57) % 470;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 18);
  }
  ctx.stroke();
}

function paintFestival(ctx, on) {
  sky(ctx, "#1d3557", "#4a6fa5");
  for (const [x, y] of [[36, 52], [150, 34], [240, 66], [392, 40], [540, 58], [566, 170], [64, 150], [470, 210]]) {
    circle(ctx, x, y, 3, "#ffffff");
  }
  circle(ctx, 548, 66, 27, "#ffeeb0");
  circle(ctx, 562, 56, 23, "#24406b");
  box(ctx, 0, 392, 600, 108, "#eef6fb");
  ellipse(ctx, 110, 410, 220, 60, "#ffffff");
  ellipse(ctx, 500, 414, 220, 64, "#ffffff");
  // House with chimney smoke and wreath.
  house(ctx, 44, 220, 140, 132, "#8a4b2a", "#5d3a8a");
  box(ctx, 92, 128, 30, 58, "#6c757d");
  const puffs = on("chimney-smoke") ? 1 : 4;
  for (let i = 0; i < puffs; i += 1) {
    circle(ctx, 108 + i * 14, 112 - i * 22, 15 + i * 5, "rgba(255,255,255,0.85)");
  }
  windowPane(ctx, 82, 220, 44, 44, !on("house-window"));
  windowPane(ctx, 140, 220, 34, 40, true);
  // Grand tree.
  box(ctx, 296, 384, 24, 52, "#5b3a1e");
  triangle(ctx, 308, 104, 392, 268, 224, 268, "#14532d");
  triangle(ctx, 308, 176, 412, 344, 204, 344, "#1b6a3a");
  triangle(ctx, 308, 252, 432, 428, 184, 428, "#22804a");
  const star = on("tree-star") ? "#7bf1a8" : "#ffd60a";
  ctx.fillStyle = star;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? 13 : 30;
    const x = 308 + Math.cos(a) * r;
    const y = 84 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  const bulb = on("garland-bulbs") ? "#4361ee" : "#ef476f";
  const rows = [[258, 216], [308, 232], [358, 216], [238, 300], [308, 318], [378, 300], [252, 384], [364, 384]];
  rows.forEach(([x, y], i) => circle(ctx, x, y, 10, i % 2 ? "#ffd166" : bulb));
  for (const [x, y] of [[282, 268], [340, 272], [282, 352], [340, 356], [308, 404]]) {
    circle(ctx, x, y, 8, "#ffffff");
  }
  // Wreath hanging on the garden gate beside the tree.
  box(ctx, 204, 356, 16, 62, "#5b3a1e");
  ctx.strokeStyle = "#14532d";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(212, 330, 30, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    circle(ctx, 212 + Math.cos(a) * 30, 330 + Math.sin(a) * 30, 5, "#e63946");
  }
  if (!on("wreath-bow")) {
    triangle(ctx, 212, 302, 188, 286, 190, 314, "#ffd166");
    triangle(ctx, 212, 302, 236, 286, 234, 314, "#ffd166");
    circle(ctx, 212, 302, 8, "#e63946");
  }
  // Banner string.
  line(ctx, 392, 104, 584, 150, "#e8e3d8", 3);
  const flags = on("banner-flag") ? [[420, 116], [510, 134]] : [[420, 116], [466, 126], [510, 134], [548, 142]];
  const flagColours = ["#ef476f", "#ffd166", "#06d6a0", "#4361ee"];
  flags.forEach(([x, y], i) => triangle(ctx, x - 16, y, x + 16, y + 4, x, y + 36, flagColours[i % 4]));
  // Snowman.
  circle(ctx, 128, 430, 42, "#ffffff");
  circle(ctx, 128, 368, 30, "#ffffff");
  circle(ctx, 118, 362, 4, "#343a40");
  circle(ctx, 138, 362, 4, "#343a40");
  triangle(ctx, 128, 368, 128, 376, 152, 372, "#fb8500");
  const hat = on("snowman-hat") ? "#06d6a0" : "#e63946";
  box(ctx, 96, 338, 64, 12, hat);
  roundBox(ctx, 106, 302, 44, 40, 8, hat);
  circle(ctx, 128, 296, 10, "#ffffff");
  line(ctx, 100, 396, 62, 366, "#5b3a1e", 7);
  line(ctx, 156, 396, 196, 372, "#5b3a1e", 7);
  circle(ctx, 128, 414, 5, "#343a40");
  circle(ctx, 128, 438, 5, "#343a40");
  // Sled and gifts.
  if (!on("wooden-sled")) {
    box(ctx, 466, 356, 96, 14, "#c9184a");
    box(ctx, 478, 338, 70, 18, "#e63946");
    line(ctx, 466, 392, 574, 392, "#8a5a33", 7);
    line(ctx, 482, 370, 482, 392, "#8a5a33", 6);
    line(ctx, 544, 370, 544, 392, "#8a5a33", 6);
    ctx.strokeStyle = "#8a5a33";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(574, 380, 13, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  roundBox(ctx, 414, 424, 76, 56, 6, "#4361ee");
  const ribbon = on("gift-ribbon") ? "#06d6a0" : "#ffd166";
  box(ctx, 444, 424, 16, 56, ribbon);
  box(ctx, 414, 444, 76, 14, ribbon);
  roundBox(ctx, 500, 440, 58, 42, 6, "#ef476f");
  box(ctx, 522, 440, 13, 42, "#ffffff");
  // Skater on the pond.
  ellipse(ctx, 316, 470, 132, 28, "#a9d6e5");
  circle(ctx, 316, 416, 15, "#f2c6a0");
  roundBox(ctx, 300, 430, 32, 40, 12, "#9b5de5");
  const scarf = on("skater-scarf") ? "#ffd60a" : "#e63946";
  box(ctx, 298, 428, 36, 12, scarf);
  box(ctx, 326, 434, 26, 10, scarf);
  line(ctx, 306, 468, 288, 488, "#264653", 8);
  line(ctx, 326, 468, 348, 486, "#264653", 8);
  line(ctx, 282, 492, 300, 492, "#495057", 4);
  line(ctx, 342, 490, 362, 490, "#495057", 4);
  // Falling snow.
  for (let i = 0; i < 80; i += 1) {
    circle(ctx, (i * 71) % 600, (i * 43) % 470, 2.6, "rgba(255,255,255,0.85)");
  }
}

const PAINTERS = {
  orchard: paintOrchard,
  harbor: paintHarbor,
  bakery: paintBakery,
  observatory: paintObservatory,
  market: paintMarket,
  festival: paintFestival,
};

export function paintScene(ctx, level, changed) {
  const active = new Set(changed ? level.differences.map((item) => item.id) : []);
  const painter = PAINTERS[level.id];
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 600, 500);
  ctx.clip();
  painter(ctx, (id) => active.has(id));
  ctx.restore();
}

export function sceneIds() {
  return Object.keys(PAINTERS);
}
