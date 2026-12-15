// paint-scene.js — shared drawing primitives and the layered scene painter.
// Every panel is painted from the same seed, so left and right are identical
// except for the story-beat differences drawn last (one variant per side).

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
}
function label(ctx, text, x, y, size, fill, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function drawSky(ctx, scene, rng) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, scene.sky[0]);
  g.addColorStop(0.62, scene.sky[1]);
  g.addColorStop(1, scene.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 600, 560);
  if (scene.dark) {
    for (let i = 0; i < 90; i++) {
      const x = rng() * 600, y = rng() * 300, r = rng() * 1.8 + 0.5;
      circle(ctx, x, y, r, `rgba(255,244,200,${0.35 + rng() * 0.6})`);
    }
    circle(ctx, 512, 74, 34, '#f7ead0');
    circle(ctx, 498, 64, 30, scene.sky[0]);
  } else {
    const sx = 70 + rng() * 90;
    const glow = ctx.createRadialGradient(sx, 82, 8, sx, 82, 120);
    glow.addColorStop(0, 'rgba(255,236,170,0.95)');
    glow.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 320, 240);
    circle(ctx, sx, 82, 34, '#ffe9a8');
    circle(ctx, sx, 82, 27, '#fff3c4');
    for (let i = 0; i < 7; i++) drawCloud(ctx, 40 + rng() * 520, 34 + rng() * 120, 0.6 + rng() * 0.9, scene.dark);
  }
  // Distant hills / rooftops silhouette, same on both sides.
  ctx.fillStyle = scene.far;
  ctx.beginPath();
  ctx.moveTo(0, 330);
  for (let x = 0; x <= 600; x += 50) ctx.lineTo(x, 300 - rng() * 78);
  ctx.lineTo(600, 430);
  ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.fill();
}

function drawCloud(ctx, x, y, s, dark) {
  ctx.fillStyle = dark ? 'rgba(40,44,80,0.8)' : 'rgba(255,255,255,0.88)';
  for (const [dx, dy, r] of [[0, 0, 26], [26, 4, 20], [-27, 6, 18], [8, -12, 19]]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
    ctx.fill();
  }
}

function drawBuilding(ctx, x, y, w, h, color, rng, litRatio) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  poly(ctx, [[x - 6, y], [x + w / 2, y - 30], [x + w + 6, y]], '#3d2c3a');
  const cols = Math.max(2, Math.floor(w / 30));
  const rows = Math.max(2, Math.floor(h / 42));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const lit = rng() < litRatio;
      ctx.fillStyle = lit ? '#ffd97a' : 'rgba(24,30,58,0.75)';
      ctx.fillRect(x + 10 + i * ((w - 18) / cols), y + 14 + j * ((h - 24) / rows), 15, 20);
      ctx.strokeStyle = 'rgba(30,20,30,0.55)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 10 + i * ((w - 18) / cols), y + 14 + j * ((h - 24) / rows), 15, 20);
    }
  }
}

function drawTree(ctx, x, y, s, leaf, trunk = '#4a3226') {
  line(ctx, x, y, x, y - 58 * s, trunk, 9 * s);
  line(ctx, x, y - 40 * s, x - 24 * s, y - 66 * s, trunk, 5 * s);
  line(ctx, x, y - 44 * s, x + 24 * s, y - 72 * s, trunk, 5 * s);
  for (const [dx, dy, r] of [[0, -92, 40], [-32, -70, 28], [32, -72, 29], [0, -64, 32]]) {
    circle(ctx, x + dx * s, y + dy * s, r * s, leaf);
  }
  circle(ctx, x - 14 * s, y - 98 * s, 15 * s, 'rgba(255,255,255,0.14)');
}

function drawPerson(ctx, x, y, s, coat, skin = '#e8b48c') {
  line(ctx, x, y - 34 * s, x - 10 * s, y, '#2c2438', 6 * s);
  line(ctx, x, y - 34 * s, x + 11 * s, y, '#2c2438', 6 * s);
  poly(ctx, [[x - 13 * s, y - 30 * s], [x + 13 * s, y - 30 * s], [x + 9 * s, y - 66 * s], [x - 9 * s, y - 66 * s]], coat);
  line(ctx, x - 8 * s, y - 60 * s, x - 20 * s, y - 38 * s, coat, 6 * s);
  line(ctx, x + 8 * s, y - 60 * s, x + 20 * s, y - 42 * s, coat, 6 * s);
  circle(ctx, x, y - 76 * s, 11 * s, skin);
  ctx.beginPath();
  ctx.arc(x, y - 80 * s, 11 * s, Math.PI, TAU);
  ctx.fillStyle = '#33262e';
  ctx.fill();
}

function drawLampPost(ctx, x, y, lit, color = '#ffd97a') {
  line(ctx, x, y, x, y - 92, '#26304a', 6);
  line(ctx, x, y - 92, x + 18, y - 92, '#26304a', 5);
  if (lit) {
    const g = ctx.createRadialGradient(x + 20, y - 82, 2, x + 20, y - 82, 52);
    g.addColorStop(0, 'rgba(255,217,122,0.9)');
    g.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 34, y - 138, 110, 110);
  }
  circle(ctx, x + 20, y - 82, 11, lit ? color : '#5a6480');
  ctx.strokeStyle = '#26304a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x + 20, y - 82, 11, 0, TAU);
  ctx.stroke();
}

function drawBoat(ctx, x, y, s, hull, sail) {
  poly(ctx, [[x - 52 * s, y], [x + 56 * s, y], [x + 38 * s, y + 24 * s], [x - 34 * s, y + 24 * s]], hull);
  line(ctx, x, y, x, y - 84 * s, '#4a3226', 5 * s);
  poly(ctx, [[x + 4 * s, y - 82 * s], [x + 4 * s, y - 8 * s], [x + 46 * s, y - 8 * s]], sail);
  poly(ctx, [[x - 4 * s, y - 74 * s], [x - 4 * s, y - 8 * s], [x - 36 * s, y - 8 * s]], '#f4ead8');
}

function drawStall(ctx, x, y, w, awning, goods) {
  ctx.fillStyle = '#6b4630';
  ctx.fillRect(x, y, w, 58);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f4ead8' : awning;
    poly(ctx, [[x - 8 + i * (w + 16) / 6, y - 34], [x - 8 + (i + 1) * (w + 16) / 6, y - 34],
      [x - 2 + (i + 1) * (w + 4) / 6, y - 4], [x - 2 + i * (w + 4) / 6, y - 4]], ctx.fillStyle);
  }
  const rng = makeRng(x * 7 + w);
  for (let i = 0; i < 16; i++) circle(ctx, x + 12 + rng() * (w - 24), y + 14 + rng() * 30, 7 + rng() * 5, goods[i % goods.length]);
}

function drawBunting(ctx, rng, y = 118) {
  const cols = ['#e4572e', '#f2b134', '#2a9d8f', '#e76f9a', '#4a7fc9', '#f4ead8'];
  ctx.beginPath();
  ctx.moveTo(-6, y - 26);
  ctx.quadraticCurveTo(300, y + 34, 606, y - 26);
  ctx.strokeStyle = 'rgba(40,32,48,0.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  for (let i = 0; i < 15; i++) {
    const t = (i + 0.5) / 15;
    const x = -6 + 612 * t;
    const yy = (1 - t) * (1 - t) * (y - 26) + 2 * (1 - t) * t * (y + 34) + t * t * (y - 26);
    poly(ctx, [[x - 13, yy], [x + 13, yy], [x, yy + 26]], cols[i % cols.length]);
  }
  void rng;
}

function drawGround(ctx, scene, rng) {
  ctx.fillStyle = scene.ground;
  ctx.fillRect(0, 428, 600, 132);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, 428, 600, 7);
  if (scene.kind === 'harbour' || scene.kind === 'lighthouse') {
    for (let i = 0; i < 46; i++) {
      const x = rng() * 600, y = 442 + rng() * 104;
      line(ctx, x, y, x + 18 + rng() * 34, y, 'rgba(255,255,255,0.28)', 2.5);
    }
    ctx.fillStyle = '#5d4632';
    ctx.fillRect(0, 500, 600, 60);
    for (let x = 0; x < 600; x += 42) line(ctx, x, 500, x, 560, 'rgba(0,0,0,0.25)', 3);
    line(ctx, 0, 500, 600, 500, '#3d2c20', 5);
  } else {
    for (let i = 0; i < 130; i++) {
      const x = rng() * 600, y = 440 + rng() * 112;
      ctx.beginPath();
      ctx.ellipse(x, y, 12 + rng() * 20, 4 + rng() * 5, 0, 0, TAU);
      ctx.fillStyle = `rgba(0,0,0,${0.05 + rng() * 0.09})`;
      ctx.fill();
    }
    for (let i = 0; i < 42; i++) {
      const x = rng() * 600, y = 448 + rng() * 102;
      circle(ctx, x, y, 2.6, ['#f2b134', '#e76f9a', '#f4ead8', '#7fc97f'][i % 4]);
      line(ctx, x, y, x, y + 8, 'rgba(40,90,50,0.7)', 1.6);
    }
  }
}

// Kind-specific midground: the place itself, before people and differences.
function drawPlace(ctx, scene, rng) {
  const k = scene.kind;
  const lit = scene.dark ? 0.72 : 0.28;
  if (k === 'harbour') {
    drawBoat(ctx, 128, 430, 1.05, '#8c3b2e', '#f4ead8');
    drawBoat(ctx, 452, 442, 0.82, '#24507a', '#f2b134');
    drawBuilding(ctx, 236, 300, 128, 132, '#7a5a78', rng, lit);
    drawTree(ctx, 66, 500, 0.9, '#2f6b4f');
    drawTree(ctx, 548, 505, 1.0, '#35755a');
  } else if (k === 'bakery' || k === 'bookshop') {
    drawBuilding(ctx, 18, 252, 150, 186, '#a9714b', rng, lit);
    drawBuilding(ctx, 186, 228, 228, 210, scene.accent, rng, lit);
    drawBuilding(ctx, 432, 262, 150, 176, '#6b7fa3', rng, lit);
    ctx.fillStyle = '#3d2c3a';
    ctx.fillRect(206, 330, 188, 16);
    label(ctx, scene.sign, 300, 338, 21, '#ffe9a8');
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#ffe3a1';
      ctx.fillRect(222 + i * 36, 358, 26, 44);
      ctx.strokeStyle = '#3d2c3a';
      ctx.strokeRect(222 + i * 36, 358, 26, 44);
    }
    if (k === 'bookshop') {
      ctx.strokeStyle = 'rgba(190,220,255,0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 70; i++) {
        const x = rng() * 600, y = rng() * 420;
        line(ctx, x, y, x - 7, y + 22, 'rgba(190,220,255,0.5)', 1.8);
      }
    }
  } else if (k === 'train') {
    drawBuilding(ctx, 30, 238, 190, 150, '#7d6a8a', rng, lit);
    ctx.fillStyle = '#33415e';
    ctx.fillRect(0, 356, 600, 74);
    ctx.fillStyle = scene.accent;
    ctx.fillRect(0, 356, 600, 14);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = '#cfe6f5';
      rr(ctx, 24 + i * 82, 380, 58, 34, 7);
      ctx.fill();
    }
    for (let i = 0; i < 8; i++) circle(ctx, 44 + i * 74, 438, 13, '#22283c');
    label(ctx, scene.sign, 300, 330, 24, '#f4ead8');
    ctx.fillStyle = '#26304a';
    ctx.fillRect(196, 308, 208, 40);
    label(ctx, scene.sign, 300, 329, 22, '#ffe9a8');
  } else if (k === 'market' || k === 'festival') {
    drawBuilding(ctx, 8, 258, 118, 176, '#8a6a9a', rng, lit);
    drawBuilding(ctx, 474, 250, 118, 184, '#5d7a9a', rng, lit);
    drawStall(ctx, 140, 392, 140, '#e4572e', ['#e4572e', '#f2b134', '#7fc97f', '#e76f9a']);
    drawStall(ctx, 322, 392, 140, '#2a9d8f', ['#f2b134', '#e76f9a', '#4a7fc9', '#f4ead8']);
    if (k === 'festival') {
      ctx.strokeStyle = '#f4ead8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(300, 238, 104, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8;
        line(ctx, 300, 238, 300 + Math.cos(a) * 104, 238 + Math.sin(a) * 104, 'rgba(244,234,216,0.8)', 3);
        circle(ctx, 300 + Math.cos(a) * 104, 238 + Math.sin(a) * 104, 13, ['#e4572e', '#f2b134', '#2a9d8f', '#e76f9a'][i % 4]);
      }
      line(ctx, 300, 238, 238, 438, '#f4ead8', 7);
      line(ctx, 300, 238, 362, 438, '#f4ead8', 7);
    }
  } else if (k === 'garden') {
    drawBuilding(ctx, 402, 262, 170, 172, '#c9a37e', rng, lit);
    for (const [x, s] of [[70, 1.25], [178, 1.0], [300, 1.15], [548, 0.9]]) drawTree(ctx, x, 452, s, '#3d7a4a');
    ctx.fillStyle = '#f4ead8';
    ctx.fillRect(196, 428, 208, 12);
    for (let i = 0; i < 5; i++) ctx.fillRect(206 + i * 44, 428, 8, 46);
    poly(ctx, [[196, 428], [300, 372], [404, 428]], '#e76f9a');
  } else if (k === 'lighthouse') {
    poly(ctx, [[392, 448], [470, 330], [560, 448]], '#4a4a63');
    poly(ctx, [[30, 448], [110, 366], [196, 448]], '#55556e');
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#e4572e' : '#f4ead8';
      const w = 62 - i * 6;
      ctx.fillRect(474 - w / 2, 352 - i * 44, w, 44);
    }
    ctx.fillStyle = '#26304a';
    ctx.fillRect(452, 108, 44, 30);
    circle(ctx, 474, 123, 12, '#ffe9a8');
    poly(ctx, [[446, 108], [474, 82], [502, 108]], '#26304a');
    const beam = ctx.createLinearGradient(474, 123, 90, 190);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    poly(ctx, [[462, 116], [70, 150], [70, 240], [462, 134]], beam);
    drawBoat(ctx, 168, 438, 0.9, '#24507a', '#f4ead8');
  } else if (k === 'observatory') {
    poly(ctx, [[0, 448], [210, 300], [430, 448]], '#2e3a5c');
    poly(ctx, [[300, 448], [480, 330], [600, 448]], '#37466e');
    ctx.fillStyle = '#d9d4c5';
    ctx.fillRect(238, 330, 124, 104);
    ctx.beginPath();
    ctx.arc(300, 330, 66, Math.PI, TAU);
    ctx.fillStyle = '#8a93ad';
    ctx.fill();
    ctx.fillStyle = '#26304a';
    ctx.fillRect(292, 258, 18, 76);
    line(ctx, 300, 300, 392, 216, '#f4ead8', 17);
    line(ctx, 392, 216, 414, 198, '#f2b134', 21);
    for (const x of [70, 140, 500, 556]) drawTree(ctx, x, 478, 0.95, '#1f3a3a');
  } else if (k === 'cabin') {
    for (const x of [44, 104, 492, 552]) drawTree(ctx, x, 462, 1.2, '#274e4a');
    ctx.fillStyle = '#6b4630';
    ctx.fillRect(196, 332, 208, 112);
    for (let y = 344; y < 440; y += 18) line(ctx, 196, y, 404, y, 'rgba(0,0,0,0.28)', 3);
    poly(ctx, [[178, 336], [300, 252], [422, 336]], '#eef3f7');
    poly(ctx, [[196, 336], [300, 268], [404, 336]], '#8c3b2e');
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(228, 366, 42, 42);
    ctx.fillRect(330, 366, 42, 42);
    ctx.fillStyle = '#4a3226';
    ctx.fillRect(284, 372, 34, 72);
    ctx.fillStyle = '#7a7a8a';
    ctx.fillRect(356, 268, 26, 52);
    for (let i = 0; i < 80; i++) circle(ctx, rng() * 600, rng() * 500, 2 + rng() * 2.4, 'rgba(255,255,255,0.85)');
  } else if (k === 'oasis') {
    poly(ctx, [[0, 448], [180, 348], [380, 448]], '#d9a45c');
    poly(ctx, [[260, 448], [470, 330], [600, 448]], '#c98f45');
    ctx.beginPath();
    ctx.ellipse(300, 486, 168, 44, 0, 0, TAU);
    ctx.fillStyle = '#3fa7b8';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(300, 478, 140, 30, 0, 0, TAU);
    ctx.fillStyle = '#63c3d4';
    ctx.fill();
    for (const x of [92, 150, 458, 520]) {
      line(ctx, x, 470, x + 12, 352, '#6b4630', 9);
      for (let i = 0; i < 7; i++) {
        const a = -0.3 - i * 0.42;
        line(ctx, x + 12, 352, x + 12 + Math.cos(a) * 66, 352 + Math.sin(a) * 40 + 16, '#2f7a4a', 6);
      }
    }
    poly(ctx, [[196, 448], [248, 384], [300, 448]], '#b8523a');
    poly(ctx, [[316, 448], [360, 396], [404, 448]], '#2a7a8a');
  } else if (k === 'clocktower') {
    drawBuilding(ctx, 16, 300, 132, 140, '#4a4468', rng, lit);
    drawBuilding(ctx, 452, 292, 132, 148, '#54486e', rng, lit);
    ctx.fillStyle = '#6e5a7e';
    ctx.fillRect(248, 176, 104, 268);
    poly(ctx, [[236, 180], [300, 96], [364, 180]], '#26304a');
    circle(ctx, 300, 238, 44, '#f7ead0');
    ctx.strokeStyle = '#26304a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(300, 238, 44, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      line(ctx, 300 + Math.cos(a) * 34, 238 + Math.sin(a) * 34, 300 + Math.cos(a) * 41, 238 + Math.sin(a) * 41, '#26304a', 3);
    }
    line(ctx, 300, 238, 300, 206, '#26304a', 6);
    line(ctx, 300, 238, 326, 250, '#26304a', 5);
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(282, 330, 36, 52);
    ctx.fillRect(282, 398, 36, 46);
  }
}

function drawCrowdAndProps(ctx, scene, rng) {
  const coats = ['#e4572e', '#2a9d8f', '#f2b134', '#4a7fc9', '#e76f9a', '#7a5aa0'];
  const people = 5 + Math.floor(rng() * 3);
  for (let i = 0; i < people; i++) {
    const x = 44 + rng() * 512;
    const y = 492 + rng() * 52;
    drawPerson(ctx, x, y, 0.72 + rng() * 0.34, coats[i % coats.length]);
  }
  drawLampPost(ctx, 34, 512, scene.dark);
  drawLampPost(ctx, 548, 512, scene.dark);
  for (let i = 0; i < 5; i++) {
    const x = 60 + rng() * 480, y = 516 + rng() * 30;
    ctx.fillStyle = ['#8c5a36', '#6b7fa3', '#a9714b'][i % 3];
    ctx.fillRect(x, y, 34, 26);
    line(ctx, x, y, x + 34, y + 26, 'rgba(0,0,0,0.3)', 2.5);
    line(ctx, x + 34, y, x, y + 26, 'rgba(0,0,0,0.3)', 2.5);
  }
  for (let i = 0; i < 6; i++) {
    const x = 40 + rng() * 520, y = 56 + rng() * 110;
    ctx.strokeStyle = scene.dark ? 'rgba(220,225,255,0.7)' : 'rgba(40,50,80,0.75)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x - 8, y, 8, Math.PI * 1.08, Math.PI * 1.92);
    ctx.arc(x + 8, y, 8, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  if (scene.bunting) drawBunting(ctx, rng, scene.buntingY || 122);
}

// One difference glyph. `v` is this side's variant value from the scene data.
export function drawDifference(ctx, d, side) {
  const [x, y, r, , kind, a, b] = d;
  const v = side === 0 ? a : b;
  const s = r / 30;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  if (kind === 'flag') {
    line(ctx, -12, 26, -12, -28, '#3d2c20', 4);
    poly(ctx, [[-12, -28], [26, -18], [-12, -6]], v);
    ctx.strokeStyle = 'rgba(30,20,30,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (kind === 'cat') {
    if (v) {
      ctx.fillStyle = v;
      ctx.beginPath(); ctx.ellipse(0, 12, 22, 13, 0, 0, TAU); ctx.fill();
      circle(ctx, 18, -2, 12, v);
      poly(ctx, [[9, -10], [12, -24], [18, -12]], v);
      poly(ctx, [[20, -12], [27, -24], [29, -9]], v);
      ctx.strokeStyle = v; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-20, 10); ctx.quadraticCurveTo(-34, -8, -24, -22); ctx.stroke();
      circle(ctx, 22, -4, 2.4, '#1c1c28');
    } else {
      circle(ctx, -12, 20, 5, 'rgba(60,44,36,0.55)');
      circle(ctx, 4, 24, 5, 'rgba(60,44,36,0.55)');
      circle(ctx, 18, 19, 5, 'rgba(60,44,36,0.55)');
    }
  } else if (kind === 'balloon') {
    if (v) {
      ctx.beginPath(); ctx.ellipse(0, -14, 19, 24, 0, 0, TAU);
      ctx.fillStyle = v; ctx.fill();
      ctx.strokeStyle = 'rgba(30,20,30,0.45)'; ctx.lineWidth = 2; ctx.stroke();
      circle(ctx, -7, -24, 6, 'rgba(255,255,255,0.5)');
      poly(ctx, [[-5, 9], [5, 9], [0, 17]], v);
      ctx.strokeStyle = '#3d2c3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 17); ctx.quadraticCurveTo(8, 26, 0, 34); ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(61,44,58,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(10, 8, 0, 26); ctx.stroke();
      circle(ctx, 0, -10, 4, '#8a7a6a');
    }
  } else if (kind === 'lamp') {
    drawLampPost(ctx, -14, 34, Boolean(v), typeof v === 'string' ? v : '#ffd97a');
  } else if (kind === 'sign') {
    line(ctx, 0, 30, 0, 4, '#4a3226', 5);
    rr(ctx, -34, -26, 68, 34, 6);
    ctx.fillStyle = '#f7ead0'; ctx.fill();
    ctx.strokeStyle = '#4a3226'; ctx.lineWidth = 3.5; ctx.stroke();
    label(ctx, String(v), 0, -8, String(v).length > 4 ? 17 : 21, '#8c3b2e');
  } else if (kind === 'hat') {
    circle(ctx, 0, 8, 15, '#e8b48c');
    ctx.beginPath(); ctx.ellipse(0, -4, 27, 8, 0, 0, TAU);
    ctx.fillStyle = v; ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,30,0.45)'; ctx.lineWidth = 2; ctx.stroke();
    rr(ctx, -15, -26, 30, 24, 8);
    ctx.fillStyle = v; ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f7ead0'; ctx.fillRect(-15, -10, 30, 6);
  } else if (kind === 'flower') {
    line(ctx, 0, 28, 0, -2, '#2f6b3a', 4);
    if (v) {
      for (let i = 0; i < 6; i++) {
        const a2 = i * TAU / 6;
        circle(ctx, Math.cos(a2) * 13, -14 + Math.sin(a2) * 13, 10, v);
      }
      circle(ctx, 0, -14, 8, '#f2b134');
    } else {
      circle(ctx, 0, -12, 8, '#7fae6a');
    }
    ctx.beginPath(); ctx.ellipse(-10, 12, 11, 5, -0.6, 0, TAU);
    ctx.fillStyle = '#3d7a4a'; ctx.fill();
  } else if (kind === 'window') {
    rr(ctx, -20, -28, 40, 54, 5);
    ctx.fillStyle = v ? '#ffd97a' : '#232c4a'; ctx.fill();
    ctx.strokeStyle = '#3d2c3a'; ctx.lineWidth = 4; ctx.stroke();
    line(ctx, 0, -28, 0, 26, '#3d2c3a', 3);
    line(ctx, -20, -1, 20, -1, '#3d2c3a', 3);
    if (v) { circle(ctx, -9, -14, 5, '#fff3c4'); } else { circle(ctx, 9, -15, 6, '#f7ead0'); circle(ctx, 5, -18, 5, '#232c4a'); }
  } else if (kind === 'clock') {
    circle(ctx, 0, 0, 27, '#f7ead0');
    ctx.strokeStyle = '#26304a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, TAU); ctx.stroke();
    const mins = Number(v) || 0;
    const ha = -Math.PI / 2 + (7 + mins / 60) * TAU / 12;
    const ma = -Math.PI / 2 + mins * TAU / 60;
    line(ctx, 0, 0, Math.cos(ha) * 14, Math.sin(ha) * 14, '#26304a', 5);
    line(ctx, 0, 0, Math.cos(ma) * 21, Math.sin(ma) * 21, '#c0392b', 4);
    circle(ctx, 0, 0, 3.5, '#26304a');
  } else if (kind === 'bird') {
    line(ctx, -30, 18, 30, 10, '#4a3226', 5);
    if (v) {
      ctx.beginPath(); ctx.ellipse(0, -2, 19, 13, -0.25, 0, TAU);
      ctx.fillStyle = v; ctx.fill();
      circle(ctx, 16, -14, 10, v);
      poly(ctx, [[25, -15], [38, -11], [25, -7]], '#f2b134');
      circle(ctx, 19, -16, 2.6, '#1c1c28');
      poly(ctx, [[-16, -4], [-34, -14], [-28, 4]], v);
      line(ctx, 2, 10, 2, 18, '#3d2c20', 2.5);
    } else {
      for (const dx of [-14, 2, 18]) {
        ctx.beginPath(); ctx.ellipse(dx, 2, 10, 5, -0.7, 0, TAU);
        ctx.fillStyle = '#3d7a4a'; ctx.fill();
      }
    }
  } else if (kind === 'cup') {
    rr(ctx, -18, -8, 34, 28, 5);
    ctx.fillStyle = v; ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,30,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(21, 6, 10, -1.2, 1.2);
    ctx.strokeStyle = v; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 26, 26, 6, 0, 0, TAU);
    ctx.fillStyle = '#f7ead0'; ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,60,0.8)'; ctx.lineWidth = 2.5;
    for (const dx of [-8, 4]) {
      ctx.beginPath(); ctx.moveTo(dx, -16);
      ctx.quadraticCurveTo(dx + 6, -26, dx, -36); ctx.stroke();
    }
  } else if (kind === 'umbrella') {
    if (v) {
      ctx.beginPath(); ctx.arc(0, 2, 34, Math.PI, TAU);
      ctx.fillStyle = v; ctx.fill();
      ctx.strokeStyle = 'rgba(30,20,30,0.45)'; ctx.lineWidth = 2.5; ctx.stroke();
      for (const dx of [-34, -17, 0, 17, 34]) line(ctx, 0, -32, dx, 2, 'rgba(255,255,255,0.4)', 2);
      line(ctx, 0, 2, 0, 30, '#3d2c3a', 4);
    } else {
      poly(ctx, [[-8, 22], [0, -34], [8, 22]], '#5a6480');
      line(ctx, 0, 22, 0, 32, '#3d2c3a', 4);
    }
  } else if (kind === 'box') {
    rr(ctx, -24, -8, 48, 34, 4);
    ctx.fillStyle = typeof v === 'string' ? v : '#a9714b'; ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,30,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    if (v) {
      poly(ctx, [[-24, -8], [-38, -26], [0, -20], [0, -8]], '#8c5a36');
      poly(ctx, [[24, -8], [38, -26], [0, -20], [0, -8]], '#7a4e2e');
      drawStar(ctx, 0, -22, 13, '#f2b134');
    } else {
      line(ctx, -24, -8, 24, -8, '#6b4630', 5);
      line(ctx, 0, -8, 0, 26, 'rgba(0,0,0,0.3)', 3);
    }
  } else if (kind === 'wheel') {
    ctx.strokeStyle = '#26304a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a2 = i * TAU / 6 + (v ? 0.5 : 0);
      line(ctx, 0, 0, Math.cos(a2) * 24, Math.sin(a2) * 24, '#8a93ad', 3);
    }
    circle(ctx, 0, 0, 8, v ? '#e4572e' : '#5a6480');
  } else if (kind === 'star') {
    if (v) drawStar(ctx, 0, 0, 26, v);
    else drawStar(ctx, 0, 0, 15, 'rgba(160,165,190,0.55)');
  } else if (kind === 'fish') {
    if (v) {
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 13, -0.35, 0, TAU);
      ctx.fillStyle = v; ctx.fill();
      poly(ctx, [[-22, 6], [-38, -8], [-36, 16]], v);
      circle(ctx, 14, -6, 3.2, '#1c1c28');
      ctx.beginPath(); ctx.ellipse(2, 22, 26, 6, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5; ctx.stroke();
    } else {
      for (const [w, yy] of [[30, 8], [20, 18]]) {
        ctx.beginPath(); ctx.ellipse(0, yy, w, 6, 0, 0, TAU);
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
      }
    }
  } else if (kind === 'key') {
    if (v) {
      ctx.strokeStyle = v; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(-14, -12, 12, 0, TAU); ctx.stroke();
      line(ctx, -5, -3, 24, 24, v, 7);
      line(ctx, 14, 14, 24, 8, v, 6);
      line(ctx, 22, 22, 32, 15, v, 6);
    } else {
      circle(ctx, 0, -18, 5, '#8a7a6a');
      line(ctx, 0, -18, 0, 16, 'rgba(90,70,60,0.7)', 3);
    }
  } else if (kind === 'bell') {
    poly(ctx, [[-18, 16], [-12, -16], [12, -16], [18, 16]], v || '#8a93ad');
    ctx.strokeStyle = 'rgba(30,20,30,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    circle(ctx, 0, -22, 6, v || '#8a93ad');
    circle(ctx, 0, 22, 7, '#5a4632');
    if (v) {
      ctx.strokeStyle = '#f2b134'; ctx.lineWidth = 3;
      for (const dx of [-28, 28]) {
        ctx.beginPath(); ctx.arc(dx > 0 ? 18 : -18, -2, 12, dx > 0 ? -0.9 : Math.PI - 0.9, dx > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke();
      }
    }
  } else if (kind === 'kite') {
    if (v) {
      poly(ctx, [[0, -34], [24, -4], [0, 30], [-24, -4]], v);
      ctx.strokeStyle = 'rgba(30,20,30,0.45)'; ctx.lineWidth = 2.5; ctx.stroke();
      line(ctx, 0, -34, 0, 30, 'rgba(255,255,255,0.55)', 2);
      line(ctx, -24, -4, 24, -4, 'rgba(255,255,255,0.55)', 2);
      ctx.strokeStyle = '#3d2c3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(12, 44, 2, 54); ctx.stroke();
    } else {
      ctx.strokeStyle = 'rgba(61,44,58,0.65)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-20, 30); ctx.quadraticCurveTo(0, 0, 18, -28); ctx.stroke();
    }
  } else if (kind === 'apple') {
    line(ctx, -30, -22, 28, -30, '#4a3226', 6);
    for (const dx of [-18, 6, 24]) {
      ctx.beginPath(); ctx.ellipse(dx, -26, 12, 6, -0.5, 0, TAU);
      ctx.fillStyle = '#3d7a4a'; ctx.fill();
    }
    if (v) {
      circle(ctx, 0, 2, 17, v);
      circle(ctx, -6, -4, 5, 'rgba(255,255,255,0.55)');
      line(ctx, 0, -14, 4, -26, '#4a3226', 3.5);
    }
  } else if (kind === 'book') {
    rr(ctx, -14, -28, 30, 54, 4);
    ctx.fillStyle = v; ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,30,0.5)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#f7ead0'; ctx.fillRect(-14, -18, 30, 12);
    drawStar(ctx, 1, 12, 9, '#f7ead0');
    line(ctx, -8, -28, -8, 26, 'rgba(0,0,0,0.3)', 3);
  } else if (kind === 'lantern') {
    line(ctx, 0, -34, 0, -20, '#3d2c3a', 3.5);
    if (v) {
      const g = ctx.createRadialGradient(0, 2, 2, 0, 2, 48);
      g.addColorStop(0, 'rgba(255,205,110,0.9)');
      g.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-50, -48, 100, 100);
    }
    rr(ctx, -16, -20, 32, 42, 9);
    ctx.fillStyle = v ? (typeof v === 'string' ? v : '#ffcd6e') : '#4a546e'; ctx.fill();
    ctx.strokeStyle = '#3d2c3a'; ctx.lineWidth = 3.5; ctx.stroke();
    line(ctx, -16, -6, 16, -6, 'rgba(61,44,58,0.6)', 2.5);
    line(ctx, -16, 9, 16, 9, 'rgba(61,44,58,0.6)', 2.5);
  } else if (kind === 'scarf') {
    circle(ctx, 0, 16, 20, '#eef3f7');
    circle(ctx, 0, -16, 14, '#eef3f7');
    ctx.strokeStyle = 'rgba(120,140,170,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 16, 20, 0, TAU); ctx.stroke();
    circle(ctx, -5, -19, 2.4, '#26304a');
    circle(ctx, 5, -19, 2.4, '#26304a');
    poly(ctx, [[2, -14], [20, -11], [2, -8]], '#e4572e');
    ctx.fillStyle = v;
    ctx.fillRect(-15, -6, 30, 9);
    ctx.fillRect(6, 2, 10, 26);
  }
  ctx.restore();
}

function drawStar(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,10,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawScenePanel(ctx, scene, side) {
  const rng = makeRng(scene.seed);
  drawSky(ctx, scene, rng);
  drawPlace(ctx, scene, rng);
  drawGround(ctx, scene, rng);
  drawCrowdAndProps(ctx, scene, rng);
  // A soft vignette so both panels share one photographic style.
  const v = ctx.createRadialGradient(300, 280, 240, 300, 280, 460);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,14,34,0.22)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 600, 560);
  for (const d of scene.diffs) drawDifference(ctx, d, side);
}

export { label as drawLabel, rr as roundRectPath, circle as fillCircle, line as drawLine, poly as fillPoly };
