/**
 * main.js — Entry point & Game Loop orchestrator.
 *
 * Responsibility:
 * - Initializes all modules
 * - Runs the game loop (requestAnimationFrame)
 * - Wires input callbacks → drawing → physics
 * - Manages 60-second countdown timer
 *
 * Dependencies: config, physics, level, renderer, input, drawing, game-state, ui
 */

import { CANVAS, DRAWING } from './config.js';
import * as physics from './physics.js';
import * as level from './level.js';
import * as renderer from './renderer.js';
import * as input from './input.js';
import * as drawing from './drawing.js';
import * as gameState from './game-state.js';
import * as ui from './ui.js';

// ─── State ──────────────────────────────────────────────────
let ballBody = null;
let flagBody = null;
let platformBodies = [];
let drawnBodies = [];
let activeDrawPoints = null;
let canvasEl = null;
let animationFrameId = null;

// ─── Timer ──────────────────────────────────────────────────
const TIMER_DURATION = 60; // seconds
let timerRemaining = TIMER_DURATION;
let timerEl = null;

function resetTimer() {
  timerRemaining = TIMER_DURATION;
  updateTimerDisplay();
  if (timerEl) {
    timerEl.classList.remove('warning');
    timerEl.classList.add('hidden');
  }
}

function startTimer() {
  timerRemaining = TIMER_DURATION;
  if (timerEl) {
    timerEl.classList.remove('hidden', 'warning');
  }
  updateTimerDisplay();
}

function tickTimer(deltaMs) {
  timerRemaining -= deltaMs / 1000;
  if (timerRemaining <= 0) {
    timerRemaining = 0;
    updateTimerDisplay();
    gameState.setState('LOST');
    return;
  }
  updateTimerDisplay();
}

function updateTimerDisplay() {
  if (!timerEl) return;
  const secs = Math.ceil(timerRemaining);
  timerEl.textContent = secs;
  if (secs <= 10 && !timerEl.classList.contains('warning')) {
    timerEl.classList.add('warning');
  } else if (secs > 10) {
    timerEl.classList.remove('warning');
  }
}

// ─── Cleanup ────────────────────────────────────────────────

export function cleanupGame() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  physics.stopPhysics();
  physics.clearWorld();
  drawnBodies = [];
  platformBodies = [];
  ballBody = null;
  flagBody = null;
  activeDrawPoints = null;
  input.resetInput();
  resetTimer();
}

// ─── Initialization ─────────────────────────────────────────

async function init() {
  console.log('[BrainDots] main.js — init starting');

  // 1. Setup Canvas
  canvasEl = document.getElementById('game-canvas');
  if (!canvasEl) {
    console.error('[BrainDots] Canvas element not found!');
    return;
  }
  renderer.initCanvas(canvasEl);
  timerEl = document.getElementById('timer-display');
  resetTimer();

  window.addEventListener('resize', () => {
    renderer.resizeCanvas();
  });

  // 2. Setup Physics World
  physics.createWorld();

  // 3. Setup Input once
  input.initInput(canvasEl, {
    onDrawUpdate: (activePts, currentMousePos) => {
      if (gameState.getState().status === 'WON' || gameState.getState().status === 'LOST') return;
      const ptsToValidate = [...activePts];
      if (currentMousePos) ptsToValidate.push(currentMousePos);
      const isValid = physics.isShapeValid(ptsToValidate);
      activeDrawPoints = { activePoints: activePts, currentMousePos, isValid };
    },
    onDrawEnd: (finalPts) => {
      activeDrawPoints = null;
      if (gameState.getState().status === 'WON' || gameState.getState().status === 'LOST') return;
      if (!finalPts || finalPts.length < 2) return;
      
      if (physics.isShapeValid(finalPts)) {
        const body = physics.createDrawnBody(finalPts, DRAWING.LINE_WIDTH);
        if (body) drawnBodies.push(body);
      }
    }
  });

  // 4. Setup UI once
  ui.initUI(
    () => resetLevel(),
    () => {
      gameState.setState('PLAYING');
      physics.startPhysics();
      ui.showStartButton(false);
      startTimer();
    },
    async () => {
      // Menu button clicked
      cleanupGame();
      ui.showWinScreen(false);
      ui.showStartButton(true);
      const levels = await level.fetchAllLevels();
      ui.showLevelMenu(levels, (selectedLevel) => {
        cleanupGame();
        level.setLevelData(selectedLevel.level_data);
        startGameAfterLevelSelect();
      });
    }
  );

  // 5. Load Level Data
  const levels = await level.fetchAllLevels();
  
  ui.showLevelMenu(levels, (selectedLevel) => {
    cleanupGame();
    level.setLevelData(selectedLevel.level_data);
    startGameAfterLevelSelect();
  });
}

function startGameAfterLevelSelect() {
  const levelData = level.getLevelData();

  levelData.platforms.forEach(p => {
    const platform = physics.createPlatform(p.x, p.y, p.width, p.height, p.label);
    platformBodies.push(platform);
  });

  flagBody = physics.createFlag(levelData.flag.x, levelData.flag.y, levelData.flag.width, levelData.flag.height);
  ballBody = physics.createBall(levelData.ballSpawn.x, levelData.ballSpawn.y);

  physics.setupCollisions(() => {
    if (gameState.getState().status === 'PLAYING') {
      gameState.setState('WON');
      physics.stopPhysics();
      ui.showWinScreen(true);
      if (timerEl) timerEl.classList.add('hidden');
    }
  });

  // Start Game Loop
  gameState.setState('SETUP');
  lastTime = performance.now();
  animationFrameId = requestAnimationFrame(gameLoop);

  console.log('[BrainDots] main.js — level started');
}

// ─── Reset Level ────────────────────────────────────────────

function resetLevel() {
  cleanupGame();
  startGameAfterLevelSelect();
  ui.showWinScreen(false);
  ui.showStartButton(true);
}

// ─── Game Loop ──────────────────────────────────────────────

let lastTime = performance.now();

function gameLoop(time) {
  const delta = time - lastTime;
  lastTime = time;

  const safeDelta = Math.min(delta, 100);
  
  const stateObj = gameState.getState();
  
  if (stateObj.status === 'PLAYING') {
      physics.stepEngine(safeDelta);
      tickTimer(safeDelta);
      gameState.checkWinLoseCondition(ballBody, CANVAS.HEIGHT, safeDelta);
      
      if (stateObj.status === 'WON') {
        ui.showWinScreen(true);
        if (timerEl) timerEl.classList.add('hidden');
      } else if (stateObj.status === 'LOST') {
        resetLevel();
      }
  } else if (stateObj.status === 'SETUP') {
      physics.stepEngine(safeDelta);
  }

  // Render
  renderer.renderWorld({
    ball: ballBody,
    flag: flagBody,
    platforms: platformBodies,
    drawnBodies: drawnBodies,
    currentPoints: activeDrawPoints,
    state: null,
  });

  animationFrameId = requestAnimationFrame(gameLoop);
}

// Start everything when DOM is ready
window.addEventListener('DOMContentLoaded', init);
