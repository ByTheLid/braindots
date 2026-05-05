/**
 * config.js — Game configuration & constants.
 *
 * Responsibility: Single source of truth for ALL magic numbers and settings.
 * Dependencies: NONE (leaf module)
 *
 * Rules:
 * - Only ES6 named exports of plain objects/primitives
 * - No logic, no functions, no imports
 * - Every other module reads from here
 */

// --- Canvas / Virtual Resolution ---
export const CANVAS = {
  WIDTH: 400,
  HEIGHT: 700,
  ASPECT_RATIO: 400 / 700, // ~0.571 portrait
};

// --- Color Palette ---
export const COLORS = {
  BACKGROUND: '#5cd6ff',
  BODY_BG: '#1a1a2e',

  BALL_FILL: '#ffffff',
  BALL_STROKE: '#d0d0d0',

  PLATFORM_LEFT: '#e74c3c',
  PLATFORM_RIGHT: '#2ecc71',

  DRAW_FILL: 'rgba(255, 255, 255, 0.85)',
  DRAW_STROKE: '#2980f8',
  DRAW_VERTEX_DOT: '#2980f8',
  DRAW_PREVIEW: 'rgba(41, 128, 248, 0.5)',

  WIN_TEXT: '#27ae60',
  LOSE_TEXT: '#e74c3c',
};

// --- Physics Engine ---
export const PHYSICS = {
  GRAVITY_X: 0,
  GRAVITY_Y: 1,
  TIMESTEP: 1000 / 60,
  VELOCITY_ITERATIONS: 6,
  POSITION_ITERATIONS: 4,
};

// --- Ball ---
export const BALL = {
  RADIUS: 14,
  RESTITUTION: 0.45,
  FRICTION: 0.3,
  FRICTION_AIR: 0.01,
  DENSITY: 0.002,
  SPAWN_X: CANVAS.WIDTH / 2,
  SPAWN_Y: 60,
};

// --- Platforms ---
export const PLATFORM = {
  Y: CANVAS.HEIGHT * 0.6,
  THICKNESS: 14,
  GAP_WIDTH: 130,
  // Derived: left platform spans from 0 to (CENTER - GAP/2)
  // Derived: right platform spans from (CENTER + GAP/2) to CANVAS.WIDTH
};

// --- Drawing ---
export const DRAWING = {
  LINE_WIDTH: 8,
  STROKE_WIDTH: 3,
  VERTEX_DOT_RADIUS: 4,
  MIN_POINT_DISTANCE: 5,
  SIMPLIFY_TOLERANCE: 2,
  BODY_THICKNESS: 12,
};

// --- Gameplay / Win-Lose ---
export const GAMEPLAY = {
  WIN_VELOCITY_THRESHOLD: 0.1,
  WIN_REST_TIME_MS: 1500,
  LOSE_Y_THRESHOLD: CANVAS.HEIGHT + 50,
};
