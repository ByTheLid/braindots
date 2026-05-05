/**
 * main.js — Entry point & Game Loop orchestrator.
 *
 * Responsibility:
 * - Initializes all modules
 * - Runs the game loop (requestAnimationFrame)
 * - Wires input callbacks → drawing → physics
 *
 * Dependencies: config, physics, level, renderer
 */

import { CANVAS } from './config.js';
import * as physics from './physics.js';
import * as level from './level.js';
import * as renderer from './renderer.js';

// ─── State ──────────────────────────────────────────────────
let ballBody = null;
let platformBodies = [];
let drawnBodies = []; // Will be used when drawing is implemented

// ─── Initialization ─────────────────────────────────────────

function init() {
  console.log('[BrainDots] main.js — init starting');

  // 1. Setup Canvas
  const canvasEl = document.getElementById('game-canvas');
  if (!canvasEl) {
    console.error('[BrainDots] Canvas element not found!');
    return;
  }
  renderer.initCanvas(canvasEl);

  // Handle window resize
  window.addEventListener('resize', () => {
    renderer.resizeCanvas();
  });

  // 2. Setup Physics World
  physics.createWorld();

  // 3. Load Level Data
  const levelData = level.getLevelData();

  // Spawn platforms
  levelData.platforms.forEach(p => {
    const platform = physics.createPlatform(p.x, p.y, p.width, p.height, p.label);
    platformBodies.push(platform);
  });

  // Spawn ball
  ballBody = physics.createBall(levelData.ballSpawn.x, levelData.ballSpawn.y);

  // 4. Start Game Loop
  requestAnimationFrame(gameLoop);

  console.log('[BrainDots] main.js — init complete, loop started');
}

// ─── Game Loop ──────────────────────────────────────────────

let lastTime = performance.now();

function gameLoop(time) {
  // Calculate delta
  const delta = time - lastTime;
  lastTime = time;

  // 1. Step Physics
  // Limit delta to prevent huge jumps if tab was inactive
  const safeDelta = Math.min(delta, 100);
  physics.stepEngine(safeDelta);

  // 2. Render
  renderer.renderWorld({
    ball: ballBody,
    platforms: platformBodies,
    drawnBodies: drawnBodies,
    currentPoints: null, // Drawing not yet implemented
    state: null,         // Game state not yet implemented
  });

  // 3. Next Frame
  requestAnimationFrame(gameLoop);
}

// Start everything when DOM is ready
window.addEventListener('DOMContentLoaded', init);
