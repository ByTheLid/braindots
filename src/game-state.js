/**
 * game-state.js — Game state & win/lose logic.
 *
 * Responsibility:
 * - Track game status (playing, won, lost)
 * - Monitor win conditions (ball velocity < threshold for N seconds)
 * - Monitor lose conditions (ball below canvas)
 */

import { GAMEPLAY } from './config.js';

let state = {
  status: 'SETUP', // 'SETUP', 'PLAYING', 'WON', 'LOST'
};

let restTimerMs = 0;

export function resetState() {
  state.status = 'SETUP';
  restTimerMs = 0;
}

export function setState(newStatus) {
  state.status = newStatus;
}

export function getState() {
  return state;
}

export function checkWinLoseCondition(ball, canvasHeight, deltaMs) {
  if (state.status !== 'PLAYING' || !ball) return;

  // Lose condition
  if (ball.position.y > GAMEPLAY.LOSE_Y_THRESHOLD) {
    state.status = 'LOST';
    return;
  }
}
