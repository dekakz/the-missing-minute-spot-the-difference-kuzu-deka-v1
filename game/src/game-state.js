// game-state.js — one hunt's state: finds, hints, mistakes, timer, score.
// Pure logic, no drawing: render-panels and hud read this, input writes it.

import { MORNING_SCENES } from './scenes-morning.js';
import { AFTERNOON_SCENES } from './scenes-afternoon.js';
import { NIGHT_SCENES } from './scenes-night.js';

export const ALL_SCENES = [...MORNING_SCENES, ...AFTERNOON_SCENES, ...NIGHT_SCENES];
export const TOTAL_DIFFS = ALL_SCENES.reduce((n, s) => n + s.diffs.length, 0);

export function createState() {
  return {
    screen: 'play', // play | campaign | victory | timeout
    sceneIndex: 0,
    found: new Set(),
    mistakes: 0,
    maxMistakes: 3,
    hints: 3,
    hintIndex: -1,
    hintUntil: 0,
    streak: 0,
    bestStreak: 0,
    score: 0,
    sceneScore: 0,
    timeLeft: ALL_SCENES[0].time,
    timeTotal: ALL_SCENES[0].time,
    elapsed: 0,
    paused: false,
    shotMode: false,
    lastFindAt: 0,
    lastFindIndex: -1,
    wrongMarks: [], // {x, y, side, at}
    message: '',
    messageUntil: 0,
    stars: new Array(ALL_SCENES.length).fill(0),
    completed: new Set(),
    totalFound: 0,
  };
}

export function sceneOf(state) {
  return ALL_SCENES[state.sceneIndex];
}

export function remainingOf(state) {
  return sceneOf(state).diffs.length - state.found.size;
}

export function startScene(state, index, now = 0) {
  state.sceneIndex = Math.max(0, Math.min(ALL_SCENES.length - 1, index));
  const scene = sceneOf(state);
  state.screen = 'play';
  state.found = new Set();
  state.mistakes = 0;
  state.hints = 3;
  state.hintIndex = -1;
  state.streak = 0;
  state.sceneScore = 0;
  state.timeLeft = scene.time;
  state.timeTotal = scene.time;
  state.elapsed = 0;
  state.paused = false;
  state.wrongMarks = [];
  state.message = scene.intro;
  state.messageUntil = now + 4200;
  return scene;
}

// A click in panel coordinates. Returns 'found' | 'wrong' | 'already' | 'done'.
export function clickPanel(state, x, y, side, now) {
  if (state.screen !== 'play' || state.paused) return 'done';
  const diffs = sceneOf(state).diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(x - d[0], y - d[1]);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  if (best >= 0 && bestDist <= diffs[best][2] + 14) {
    if (state.found.has(best)) return 'already';
    state.found.add(best);
    state.totalFound += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25 + Math.round(state.timeLeft);
    state.score += gained;
    state.sceneScore += gained;
    state.lastFindAt = now;
    state.lastFindIndex = best;
    if (state.hintIndex === best) state.hintIndex = -1;
    state.message = diffs[best][3] + `  +${gained}`;
    state.messageUntil = now + 2600;
    if (state.found.size === diffs.length) finishScene(state);
    return 'found';
  }
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 40);
  state.wrongMarks.push({ x, y, side, at: now });
  state.message = state.mistakes >= state.maxMistakes
    ? 'Three mistakes — the minute resets.'
    : `Not a change. ${state.maxMistakes - state.mistakes} hearts left.`;
  state.messageUntil = now + 2200;
  if (state.mistakes >= state.maxMistakes) {
    state.screen = 'timeout';
  }
  return 'wrong';
}

export function useHint(state, now) {
  if (state.screen !== 'play' || state.hints <= 0) return -1;
  const diffs = sceneOf(state).diffs;
  const unfound = diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (unfound.length === 0) return -1;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 60);
  state.hintIndex = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = now + 3200;
  state.message = 'Hint: follow the pulsing ring.';
  state.messageUntil = now + 2200;
  return state.hintIndex;
}

export function tickTimer(state, dtSeconds, now) {
  if (state.screen !== 'play' || state.paused || state.shotMode) return;
  state.timeLeft -= dtSeconds;
  state.elapsed += dtSeconds;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = 'timeout';
    state.message = 'The minute ran out.';
    state.messageUntil = now + 3000;
  }
}

export function starsFor(state) {
  const timeBonus = state.timeLeft / state.timeTotal;
  if (state.mistakes === 0 && timeBonus > 0.35) return 3;
  if (state.mistakes <= 1 && timeBonus > 0.15) return 2;
  return 1;
}

export function finishScene(state) {
  const stars = starsFor(state);
  state.stars[state.sceneIndex] = Math.max(state.stars[state.sceneIndex], stars);
  state.completed.add(state.sceneIndex);
  const bonus = Math.round(state.timeLeft) * 5 + (3 - state.mistakes) * 150;
  state.score += bonus;
  state.sceneScore += bonus;
  state.screen = 'victory';
  return stars;
}

export function accuracyOf(state) {
  const clicks = state.found.size + state.mistakes;
  return clicks === 0 ? 100 : Math.round((state.found.size / clicks) * 100);
}
