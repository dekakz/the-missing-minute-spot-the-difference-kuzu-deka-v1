// main.js — boot, the frame loop, and deterministic screenshot states.
// ?shot=1..4 stages the exact frames in shots.json: cover hunt, campaign
// map, a hint under time pressure, and the scored victory screen.

import { createState, startScene, tickTimer, ALL_SCENES } from './game-state.js';
import { drawPanels } from './render-panels.js';
import { drawHud, drawBottomBar } from './hud.js';
import { drawCampaign, drawVictory, drawTimeout } from './campaign.js';
import { attachInput } from './input-clicks.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const state = createState();

function stageShot(which, now) {
  state.shotMode = true;
  if (which === '1') {
    // Cover: harbour mid-hunt, four circled, three still hiding.
    startScene(state, 0, now);
    state.shotMode = true;
    [0, 1, 3, 5].forEach((i) => state.found.add(i));
    state.totalFound = 4;
    state.streak = 3;
    state.bestStreak = 3;
    state.score = 1450;
    state.sceneScore = 1450;
    state.mistakes = 1;
    state.hints = 2;
    state.timeLeft = 84;
    state.message = 'The harbour cat arrived  +275';
    state.messageUntil = now + 60000;
    state.lastFindIndex = 3;
    state.lastFindAt = now;
  } else if (which === '2') {
    startScene(state, 4, now);
    state.shotMode = true;
    state.screen = 'campaign';
    state.completed = new Set([0, 1, 2, 3]);
    state.stars = [3, 2, 3, 2, 0, 0, 0, 0, 0, 0, 0, 0];
    state.score = 8420;
    state.totalFound = 32;
  } else if (which === '3') {
    // Night finale: hint ring burning, clock red, two hearts gone.
    startScene(state, 11, now);
    state.shotMode = true;
    [0, 1, 2, 4, 7].forEach((i) => state.found.add(i));
    state.totalFound = 96;
    state.completed = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    state.streak = 2;
    state.bestStreak = 5;
    state.score = 28460;
    state.sceneScore = 1980;
    state.mistakes = 2;
    state.hints = 1;
    state.hintIndex = 8;
    state.hintUntil = now + 60000;
    state.timeLeft = 17;
    state.message = 'Hint: follow the pulsing ring.';
    state.messageUntil = now + 60000;
    state.lastFindIndex = 7;
    state.lastFindAt = now;
  } else if (which === '4') {
    startScene(state, 3, now);
    state.shotMode = true;
    const scene = ALL_SCENES[3];
    scene.diffs.forEach((d, i) => state.found.add(i));
    state.completed = new Set([0, 1, 2, 3]);
    state.stars[3] = 3;
    state.totalFound = 32;
    state.score = 8420;
    state.sceneScore = 2615;
    state.timeLeft = 47;
    state.elapsed = 88;
    state.mistakes = 0;
    state.bestStreak = 9;
    state.streak = 9;
    state.screen = 'victory';
  }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, performance.now());
else startScene(state, 0, performance.now());

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tickTimer(state, dt, now);
  if (state.screen === 'campaign') {
    drawCampaign(ctx, state);
  } else {
    drawHud(ctx, state, now);
    drawPanels(ctx, state, now);
    drawBottomBar(ctx, state, now);
    if (state.screen === 'victory') drawVictory(ctx, state);
    if (state.screen === 'timeout') drawTimeout(ctx, state);
  }
  requestAnimationFrame(frame);
}

attachInput(canvas, state, () => {});
requestAnimationFrame(frame);
