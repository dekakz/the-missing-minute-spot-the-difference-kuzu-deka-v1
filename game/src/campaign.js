// campaign.js — the twelve-scene map and the scored end screens.
// The map shows scale at a glance; victory shows score, accuracy and stars.

import { drawLabel, drawScenePanel } from './paint-scene.js';
import { ALL_SCENES, TOTAL_DIFFS, accuracyOf, sceneOf } from './game-state.js';

const CHAPTERS = ['MORNING', 'AFTERNOON', 'NIGHT'];

export function campaignCards() {
  const cards = [];
  ALL_SCENES.forEach((scene, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    cards.push({ index: i, scene, x: 44 + col * 304, y: 196 + row * 182, w: 280, h: 158 });
  });
  return cards;
}

export function campaignCardAt(px, py) {
  return campaignCards().find((c) => px >= c.x && px < c.x + c.w && py >= c.y && py < c.y + c.h) || null;
}

function stars(ctx, x, y, earned, size = 17) {
  for (let i = 0; i < 3; i++) {
    drawLabel(ctx, '★', x + i * (size + 8), y, size + 6, i < earned ? '#f2b134' : '#3d3a55', 'center', 900);
  }
}

export function drawCampaign(ctx, state) {
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, '#171a33');
  bg.addColorStop(1, '#2a1a44');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);
  drawLabel(ctx, 'THE MISSING MINUTE', 640, 52, 46, '#f7ead0', 'center', 900);
  drawLabel(ctx, `12 scenes · ${TOTAL_DIFFS} differences · 3 chapters · one minute each`,
    640, 96, 24, '#f2b134', 'center', 800);
  drawLabel(ctx, `Campaign score ${state.score.toLocaleString('en-US')} · ${state.completed.size}/12 scenes cleared · ${state.totalFound} changes spotted`,
    640, 132, 21, '#d9e2ff', 'center', 700);

  CHAPTERS.forEach((chapter, row) => {
    drawLabel(ctx, chapter, 44, 182 + row * 182, 20, '#8ec9e8', 'left', 900);
  });

  for (const card of campaignCards()) {
    const { scene, index } = card;
    const current = index === state.sceneIndex;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(card.x, card.y, card.w, card.h, 14);
    ctx.clip();
    // Miniature of the scene's BEFORE picture, centre-cropped not squashed.
    const s = card.w / 600;
    ctx.translate(card.x, card.y - 34);
    ctx.scale(s, s);
    drawScenePanel(ctx, scene, 0);
    ctx.restore();
    ctx.fillStyle = 'rgba(18,18,40,0.94)';
    ctx.fillRect(card.x, card.y + card.h - 44, card.w, 44);
    drawLabel(ctx, `${index + 1}. ${scene.name}`, card.x + 12, card.y + card.h - 30, 19, '#f7ead0', 'left', 800);
    drawLabel(ctx, `${scene.diffs.length} changes · ${scene.time}s`, card.x + 12, card.y + card.h - 10, 16, '#a8b8e8', 'left', 600);
    stars(ctx, card.x + card.w - 74, card.y + card.h - 22, state.stars[index], 15);
    ctx.strokeStyle = current ? '#f2b134' : state.completed.has(index) ? '#22c55e' : '#4a4766';
    ctx.lineWidth = current ? 5 : 2.5;
    ctx.beginPath();
    ctx.roundRect(card.x, card.y, card.w, card.h, 14);
    ctx.stroke();
    if (current || state.completed.has(index)) {
      ctx.fillStyle = 'rgba(14,14,34,0.82)';
      ctx.beginPath();
      ctx.roundRect(current ? card.x + card.w - 122 : card.x + 8, card.y + 8, 114, 30, 15);
      ctx.fill();
    }
    if (current) drawLabel(ctx, '▶ PLAYING', card.x + card.w - 65, card.y + 24, 17, '#f2b134', 'center', 900);
    if (state.completed.has(index)) drawLabel(ctx, '✓ CLEARED', card.x + 65, card.y + 24, 17, '#22e07a', 'center', 900);
  }
  drawLabel(ctx, 'Click any scene to hunt it · M or MAP returns', 640, 776, 19, '#a8b8e8', 'center', 600);
}

export const END_BUTTONS = [
  { id: 'next', label: 'NEXT SCENE  →', x: 690, y: 624, w: 280, h: 60 },
  { id: 'replay', label: 'REPLAY', x: 390, y: 624, w: 180, h: 60 },
  { id: 'map', label: 'MAP', x: 190, y: 624, w: 160, h: 60 },
];

export function endButtonAt(px, py) {
  return END_BUTTONS.find((b) => px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h) || null;
}

export function drawVictory(ctx, state) {
  const scene = sceneOf(state);
  ctx.fillStyle = 'rgba(12,12,30,0.78)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#1e2148';
  ctx.beginPath();
  ctx.roundRect(150, 70, 980, 660, 24);
  ctx.fill();
  ctx.strokeStyle = '#f2b134';
  ctx.lineWidth = 4;
  ctx.stroke();

  drawLabel(ctx, 'MINUTE SOLVED!', 640, 118, 54, '#f7ead0', 'center', 900);
  drawLabel(ctx, `${scene.chapter} · ${scene.name} — all ${scene.diffs.length} changes found`,
    640, 160, 25, '#f2b134', 'center', 800);
  stars(ctx, 578, 202, state.stars[state.sceneIndex], 32);

  const rows = [
    ['Scene score', state.sceneScore.toLocaleString('en-US')],
    ['Campaign score', state.score.toLocaleString('en-US')],
    ['Time left', `${Math.ceil(state.timeLeft)}s of ${state.timeTotal}s`],
    ['Accuracy', `${accuracyOf(state)}%  (${state.found.size} found, ${state.mistakes} mistakes)`],
    ['Best streak', `x${state.bestStreak}`],
    ['Campaign', `${state.completed.size}/12 scenes · ${state.totalFound}/${TOTAL_DIFFS} changes`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 250 + i * 38;
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(240, y - 19, 800, 38);
    }
    drawLabel(ctx, k, 270, y, 23, '#a8b8e8', 'left', 700);
    drawLabel(ctx, v, 1010, y, 25, '#f7ead0', 'right', 900);
  });

  drawLabel(ctx, 'What changed:', 270, 486, 20, '#f2b134', 'left', 900);
  const labels = scene.diffs.map((d) => d[3]);
  const half = Math.ceil(labels.length / 2);
  labels.slice(0, half).forEach((t, i) => drawLabel(ctx, `✓ ${t}`, 270, 514 + i * 22, 17, '#d9e2ff', 'left', 600));
  labels.slice(half).forEach((t, i) => drawLabel(ctx, `✓ ${t}`, 660, 514 + i * 22, 17, '#d9e2ff', 'left', 600));

  for (const b of END_BUTTONS) {
    const primary = b.id === 'next';
    ctx.fillStyle = primary ? '#f2b134' : '#2e3a6e';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 30);
    ctx.fill();
    drawLabel(ctx, b.id === 'next' && state.sceneIndex >= 11 ? 'BACK TO MAP  →' : b.label,
      b.x + b.w / 2, b.y + 31, 24, primary ? '#241a3e' : '#f7ead0', 'center', 900);
  }
}

export function drawTimeout(ctx, state) {
  const scene = sceneOf(state);
  ctx.fillStyle = 'rgba(20,8,16,0.8)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#2a1a34';
  ctx.beginPath();
  ctx.roundRect(290, 190, 700, 420, 24);
  ctx.fill();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.stroke();
  drawLabel(ctx, 'THE MINUTE SLIPPED AWAY', 640, 268, 42, '#f7ead0', 'center', 900);
  drawLabel(ctx, `${scene.name}: ${state.found.size} of ${scene.diffs.length} changes found`,
    640, 322, 25, '#f2b134', 'center', 800);
  drawLabel(ctx, state.mistakes >= state.maxMistakes
    ? 'Three wrong clicks ended the hunt.' : 'The clock reached zero.',
    640, 366, 22, '#d9e2ff', 'center', 600);
  drawLabel(ctx, `Score kept: ${state.score.toLocaleString('en-US')}`, 640, 412, 24, '#f7ead0', 'center', 800);
  for (const b of END_BUTTONS) {
    const primary = b.id === 'replay';
    const labelText = b.id === 'next' ? 'SKIP SCENE →' : b.id === 'replay' ? 'TRY AGAIN' : 'MAP';
    ctx.fillStyle = primary ? '#f2b134' : '#2e3a6e';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y - 110, b.w, b.h, 30);
    ctx.fill();
    drawLabel(ctx, labelText, b.x + b.w / 2, b.y - 79, 24, primary ? '#241a3e' : '#f7ead0', 'center', 900);
  }
}
