// render-panels.js — the two pictures, their frames, and every marker:
// found rings on BOTH panels, the hint pulse, wrong-click crosses, bursts.

import { drawScenePanel, drawLabel } from './paint-scene.js';
import { sceneOf } from './game-state.js';

export const PANEL_W = 600;
export const PANEL_H = 560;
export const PANEL_Y = 142;
export const PANEL_X = [24, 656];

export function panelAt(px, py) {
  for (let side = 0; side < 2; side++) {
    const x = px - PANEL_X[side];
    const y = py - PANEL_Y;
    if (x >= 0 && x < PANEL_W && y >= 0 && y < PANEL_H) return { side, x, y };
  }
  return null;
}

function drawFoundRing(ctx, x, y, r, now, fresh) {
  const pulse = fresh ? 1 + Math.sin(now / 90) * 0.08 : 1;
  ctx.beginPath();
  ctx.arc(x, y, (r + 9) * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#22e07a';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, (r + 9) * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Check badge at the ring's top-right.
  const bx = x + (r + 6) * 0.72;
  const by = y - (r + 6) * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#16a34a';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 7, by - 5.5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawHintRing(ctx, x, y, r, now) {
  const phase = (now % 1100) / 1100;
  for (let i = 0; i < 2; i++) {
    const p = (phase + i * 0.5) % 1;
    ctx.beginPath();
    ctx.arc(x, y, r + 14 + p * 46, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,193,7,${0.95 - p * 0.8})`;
    ctx.lineWidth = 6 - p * 3;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, r + 12, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffc107';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
  drawLabel(ctx, 'HINT', x, y - r - 30, 19, '#ffc107');
}

function drawWrongMark(ctx, mark, now) {
  const age = now - mark.at;
  if (age > 1400) return;
  const alpha = age > 900 ? 1 - (age - 900) / 500 : 1;
  ctx.strokeStyle = `rgba(239,68,68,${alpha})`;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const s = 17;
  ctx.beginPath();
  ctx.moveTo(mark.x - s, mark.y - s);
  ctx.lineTo(mark.x + s, mark.y + s);
  ctx.moveTo(mark.x + s, mark.y - s);
  ctx.lineTo(mark.x - s, mark.y + s);
  ctx.stroke();
}

function drawPanelTag(ctx, x, text, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x + 14, PANEL_Y + 12, text.length * 12.5 + 28, 36, 18);
  ctx.fill();
  drawLabel(ctx, text, x + 14 + (text.length * 12.5 + 28) / 2, PANEL_Y + 31, 20, '#ffffff');
}

export function drawPanels(ctx, state, now) {
  const scene = sceneOf(state);
  for (let side = 0; side < 2; side++) {
    const px = PANEL_X[side];
    // Frame with a soft shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.roundRect(px - 5, PANEL_Y - 3, PANEL_W + 10, PANEL_H + 12, 16);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, PANEL_Y, PANEL_W, PANEL_H, 12);
    ctx.clip();
    ctx.translate(px, PANEL_Y);
    drawScenePanel(ctx, scene, side);
    // Found rings mirror onto both pictures.
    scene.diffs.forEach((d, i) => {
      if (state.found.has(i)) {
        drawFoundRing(ctx, d[0], d[1], d[2], now, i === state.lastFindIndex && now - state.lastFindAt < 1600);
      }
    });
    if (state.hintIndex >= 0 && now < state.hintUntil + 60000) {
      const d = scene.diffs[state.hintIndex];
      if (d && !state.found.has(state.hintIndex)) drawHintRing(ctx, d[0], d[1], d[2], now);
    }
    for (const mark of state.wrongMarks) {
      if (mark.side === side) drawWrongMark(ctx, mark, now);
    }
    ctx.restore();
    ctx.strokeStyle = side === 0 ? '#8ec9e8' : '#f2b134';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(px, PANEL_Y, PANEL_W, PANEL_H, 12);
    ctx.stroke();
    drawPanelTag(ctx, px, side === 0 ? 'BEFORE' : 'ONE MINUTE LATER', side === 0 ? 'rgba(36,80,122,0.92)' : 'rgba(180,83,9,0.94)');
  }
  // Centre clock divider: the missing minute itself.
  const cx = 640;
  const cy = PANEL_Y + PANEL_H / 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#171a33';
  ctx.fill();
  ctx.strokeStyle = '#f2b134';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#f7ead0';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 17);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 12, cy + 7);
  ctx.stroke();
  drawLabel(ctx, '+1 MIN', cx, cy + 48, 16, '#f2b134');
}
