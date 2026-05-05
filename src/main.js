/**
 * main.js — Entry point & Game Loop orchestrator.
 *
 * Responsibility:
 * - Initializes all modules
 * - Runs the game loop (requestAnimationFrame)
 * - Wires input callbacks → drawing → physics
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
let activeDrawPoints = null; // Current drawing preview points
let canvasEl = null;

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

  window.addEventListener('resize', () => {
    renderer.resizeCanvas();
  });

  // 2. Setup Physics World
  physics.createWorld();

  // 3. Load Level Data
  const levels = await level.fetchAllLevels();
  
  ui.showLevelMenu(levels, (selectedLevel) => {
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
      physics.stopPhysics(); // Stop physics so things don't keep falling chaotically
      ui.showWinScreen(true);
    }
  });

  // 4. Setup Input
  input.initInput(canvasEl, {
    onDrawStart: (pt) => {
      // Don't draw if the game is over
      if (gameState.getState().status === 'WON' || gameState.getState().status === 'LOST') return;
      activeDrawPoints = [pt];
    },
    onDrawMove: (startPt, currentPt) => {
      if (gameState.getState().status === 'WON' || gameState.getState().status === 'LOST') return;
      const isValid = physics.isLineValid(startPt, currentPt);
      activeDrawPoints = { start: startPt, end: currentPt, isValid };
    },
    onDrawEnd: (startPt, endPt) => {
      activeDrawPoints = null;
      if (gameState.getState().status === 'WON' || gameState.getState().status === 'LOST') return;
      if (!startPt || !endPt) return;
      
      if (physics.isLineValid(startPt, endPt)) {
        const body = physics.createDrawnBody(startPt, endPt, DRAWING.BODY_THICKNESS);
        if (body) drawnBodies.push(body);
      }
    }
  });

  // 5. Setup UI
  ui.initUI(
    () => resetLevel(),
    () => {
      gameState.setState('PLAYING');
      physics.startPhysics();
      ui.showStartButton(false);
    },
    async () => {
      // Menu button clicked
      physics.removeBodies(drawnBodies);
      if (ballBody) physics.removeBodies(ballBody);
      if (flagBody) physics.removeBodies(flagBody);
      physics.removeBodies(platformBodies);
      drawnBodies = [];
      platformBodies = [];
      ballBody = null;
      flagBody = null;
      activeDrawPoints = null;
      ui.showWinScreen(false);
      ui.showStartButton(true);
      const levels = await level.fetchAllLevels();
      ui.showLevelMenu(levels, (selectedLevel) => {
        level.setLevelData(selectedLevel.level_data);
        startGameAfterLevelSelect();
      });
    }
  );

  // 6. Start Game Loop
  requestAnimationFrame(gameLoop);

  console.log('[BrainDots] main.js — level started');
}

// ─── Reset Level ────────────────────────────────────────────

function resetLevel() {
  // 1. Remove user-drawn bodies
  physics.removeBodies(drawnBodies);
  drawnBodies = [];
  activeDrawPoints = null;

  // 2. Reset ball position and velocity
  const levelData = level.getLevelData();
  const Matter = window.Matter; // Actually we shouldn't rely on window.Matter here if we import it in physics.
  // Wait, to keep SRP we should let physics reset the ball or recreate it.
  physics.removeBodies(ballBody);
  ballBody = physics.createBall(levelData.ballSpawn.x, levelData.ballSpawn.y);

  // 3. Reset state and gravity
  gameState.resetState();
  physics.stopPhysics();

  // 4. Reset UI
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
      gameState.checkWinLoseCondition(ballBody, CANVAS.HEIGHT, safeDelta);
      
      if (stateObj.status === 'WON') {
        ui.showWinScreen(true);
      } else if (stateObj.status === 'LOST') {
        resetLevel();
      }
  } else if (stateObj.status === 'SETUP') {
      physics.stepEngine(safeDelta); // Step engine to allow dragging/drawing interactions if any, but gravity is 0
  }

  // Render
  renderer.renderWorld({
    ball: ballBody,
    flag: flagBody,
    platforms: platformBodies,
    drawnBodies: drawnBodies,
    currentPoints: activeDrawPoints,
    state: null, // Canvas UI state is no longer used for win text, HTML is used.
  });

  requestAnimationFrame(gameLoop);
}

// Start everything when DOM is ready
window.addEventListener('DOMContentLoaded', init);
