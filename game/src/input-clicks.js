// input-clicks.js — mouse and keyboard, routed by screen.
// Clicking either picture hunts; buttons and cards do what they say.

import { clickPanel, startScene, useHint } from './game-state.js';
import { panelAt } from './render-panels.js';
import { buttonAt } from './hud.js';
import { campaignCardAt, endButtonAt, END_BUTTONS } from './campaign.js';
import { blips } from './audio-blips.js';

export function attachInput(canvas, state, redraw) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function doButton(id, now) {
    if (id === 'hint') {
      if (useHint(state, now) >= 0) blips.hint();
    } else if (id === 'pause') {
      state.paused = !state.paused;
      blips.click();
    } else if (id === 'restart' || id === 'replay') {
      startScene(state, state.sceneIndex, now);
      blips.click();
    } else if (id === 'map') {
      state.screen = state.screen === 'campaign' ? 'play' : 'campaign';
      blips.click();
    } else if (id === 'next') {
      if (state.sceneIndex >= 11) state.screen = 'campaign';
      else startScene(state, state.sceneIndex + 1, now);
      blips.click();
    }
  }

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toCanvas(event);
    const now = performance.now();
    if (state.screen === 'campaign') {
      const card = campaignCardAt(x, y);
      if (card) {
        startScene(state, card.index, now);
        blips.click();
      }
      redraw();
      return;
    }
    if (state.screen === 'victory' || state.screen === 'timeout') {
      // End buttons are drawn offset per screen; test both placements.
      const direct = endButtonAt(x, y);
      const shifted = END_BUTTONS.find((b) => {
        const dy = state.screen === 'victory' ? 0 : -110;
        return x >= b.x && x < b.x + b.w && y >= b.y + dy && y < b.y + dy + b.h;
      });
      const hit = shifted || direct;
      if (hit) doButton(hit.id, now);
      redraw();
      return;
    }
    const button = buttonAt(x, y);
    if (button) {
      doButton(button.id, now);
      redraw();
      return;
    }
    const hit = panelAt(x, y);
    if (hit) {
      const before = state.screen;
      const result = clickPanel(state, hit.x, hit.y, hit.side, now);
      if (result === 'found') {
        blips.found(state.streak);
        if (before === 'play' && state.screen === 'victory') blips.victory();
      } else if (result === 'wrong') {
        blips.wrong();
      }
    }
    redraw();
  });

  window.addEventListener('keydown', (event) => {
    const now = performance.now();
    const key = event.key.toLowerCase();
    if (key === 'h') doButton('hint', now);
    else if (key === 'p' || key === ' ') { doButton('pause', now); event.preventDefault(); }
    else if (key === 'r') doButton('restart', now);
    else if (key === 'm') doButton('map', now);
    else if (key === 'n' && (state.screen === 'victory' || state.screen === 'timeout')) doButton('next', now);
    else if (key >= '1' && key <= '9' && state.screen === 'campaign') {
      startScene(state, Number(key) - 1, now);
    }
    redraw();
  });
}
