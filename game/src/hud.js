// hud.js — title strip, the huge remaining counter, timer bar, hearts,
// streak and score, plus the bottom control bar. Buttons are data here so
// input-clicks hit-tests exactly what is drawn.

import { drawLabel } from './paint-scene.js';
import { ALL_SCENES, TOTAL_DIFFS, remainingOf, sceneOf } from './game-state.js';

export const BUTTONS = [
  { id: 'hint', label: 'HINT  (H)', x: 24, y: 726, w: 150, h: 52 },
  { id: 'pause', label: 'PAUSE  (P)', x: 186, y: 726, w: 150, h: 52 },
  { id: 'restart', label: 'RESTART  (R)', x: 348, y: 726, w: 168, h: 52 },
  { id: 'map', label: 'MAP  (M)', x: 528, y: 726, w: 140, h: 52 },
];

export function buttonAt(px, py) {
  return BUTTONS.find((b) => px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h) || null;
}

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
}

export function drawHud(ctx, state, now) {
  // Backdrop for the whole frame.
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, '#171a33');
  bg.addColorStop(1, '#241a3e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);

  const scene = sceneOf(state);
  const left = remainingOf(state);

  drawLabel(ctx, 'THE MISSING MINUTE', 24, 34, 37, '#f7ead0', 'left', 900);
  drawLabel(ctx, 'Spot what changed between two moments', 26, 66, 20, '#a8b8e8', 'left', 600);
  drawLabel(ctx, `${scene.chapter} · Scene ${state.sceneIndex + 1}/12 · ${scene.name}`,
    26, 96, 21, '#f2b134', 'left', 800);

  // The counter the whole game hangs on: huge, centred, unmissable.
  const urgent = left <= 2;
  pill(ctx, 492, 12, 296, 82, urgent ? '#c0392b' : '#f2b134');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(492, 12, 296, 82, 41);
  ctx.stroke();
  drawLabel(ctx, left === 0 ? 'ALL FOUND!' : `${left} LEFT`, 640, 46, left === 0 ? 42 : 56,
    urgent ? '#ffffff' : '#241a3e', 'center', 900);
  drawLabel(ctx, `${state.found.size} of ${scene.diffs.length} found`, 640, 82, 18,
    urgent ? '#ffffff' : '#5a3a10', 'center', 800);

  drawLabel(ctx, `SCORE ${state.score.toLocaleString('en-US')}`, 1256, 32, 30, '#f7ead0', 'right', 900);
  drawLabel(ctx, state.streak > 1 ? `STREAK x${state.streak}  +${(state.streak - 1) * 25} bonus` : 'Find two in a row for a streak',
    1256, 64, 19, state.streak > 1 ? '#22e07a' : '#a8b8e8', 'right', 700);
  // Hearts: three mistakes end the minute.
  for (let i = 0; i < state.maxMistakes; i++) {
    drawHeart(ctx, 1132 + i * 42, 96, 15, i < state.maxMistakes - state.mistakes ? '#ef4444' : '#3d3a55');
  }
  drawLabel(ctx, `HINTS ${'●'.repeat(state.hints)}${'○'.repeat(Math.max(0, 3 - state.hints))}`,
    1256, 124, 18, '#ffc107', 'right', 800);

  // Timer bar: width and colour both shout as the minute drains.
  const frac = Math.max(0, state.timeLeft / state.timeTotal);
  pill(ctx, 24, 118, 880, 16, '#2c2a4a');
  if (frac > 0) {
    pill(ctx, 24, 118, Math.max(16, 880 * frac), 16, frac < 0.22 ? '#ef4444' : frac < 0.45 ? '#f59e0b' : '#22c55e');
  }
  const secs = Math.ceil(state.timeLeft);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  drawLabel(ctx, `TIME ${clock}`, 920, 126, 22, frac < 0.22 ? '#ef4444' : '#d9e2ff', 'left', 900);

  if (state.paused) {
    ctx.fillStyle = 'rgba(10,10,26,0.62)';
    ctx.fillRect(0, 142, 1280, 560);
    drawLabel(ctx, 'PAUSED', 640, 400, 72, '#f7ead0', 'center', 900);
    drawLabel(ctx, 'Press P or PAUSE to keep hunting', 640, 456, 24, '#d9e2ff', 'center', 600);
  }
  void now;
}

function drawHeart(ctx, x, y, s, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.5, y - s * 0.2, x, y + s * 0.9);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawBottomBar(ctx, state, now) {
  for (const b of BUTTONS) {
    const disabled = b.id === 'hint' && state.hints <= 0;
    pill(ctx, b.x, b.y, b.w, b.h, disabled ? '#33314e' : '#2e3a6e');
    ctx.strokeStyle = disabled ? '#4a4766' : '#8ec9e8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 26);
    ctx.stroke();
    const labelText = b.id === 'hint' ? `HINT x${state.hints}  (H)` : b.label;
    drawLabel(ctx, labelText, b.x + b.w / 2, b.y + b.h / 2 + 1, 20,
      disabled ? '#7a7694' : '#f7ead0', 'center', 800);
  }

  // Message line: what just changed, or the scene's story hook.
  const showMessage = now < state.messageUntil || state.shotMode;
  if (showMessage && state.message) {
    drawLabel(ctx, state.message, 688, 738, 21, '#ffe9a8', 'left', 700);
  } else {
    drawLabel(ctx, 'Click a difference on either picture', 688, 738, 20, '#a8b8e8', 'left', 600);
  }
  // Campaign progress: twelve dots, filled as scenes are cleared.
  for (let i = 0; i < ALL_SCENES.length; i++) {
    const x = 692 + i * 21;
    ctx.beginPath();
    ctx.arc(x, 768, i === state.sceneIndex ? 10 : 7, 0, Math.PI * 2);
    ctx.fillStyle = state.completed.has(i) ? '#22c55e' : i === state.sceneIndex ? '#f2b134' : '#3d3a55';
    ctx.fill();
    if (i === state.sceneIndex) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  drawLabel(ctx, `${TOTAL_DIFFS} differences · 12 scenes`, 1256, 768, 18, '#a8b8e8', 'right', 700);
}
