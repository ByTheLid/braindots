/**
 * physics.js — Matter.js world management.
 *
 * Responsibility:
 * - Create and manage the Matter.js Engine & World
 * - Create/remove physical bodies (ball, platforms, drawn shapes)
 * - Expose clean API for other modules
 *
 * Dependencies: config.js, matter-js
 *
 * FORBIDDEN: Canvas API, DOM access, user input handling
 */

import Matter from 'matter-js';
import decomp from 'poly-decomp';
import { PHYSICS, BALL, PLATFORM, CANVAS } from './config.js';

const { Engine, World, Bodies, Body, Composite, Common } = Matter;
Common.setDecomp(decomp);

// ─── Module state (private) ────────────────────────────────
let engine = null;
let world = null;

// ─── Public API ────────────────────────────────────────────

/**
 * Create the physics engine and world with configured gravity.
 * @returns {{ engine: Matter.Engine, world: Matter.World }}
 */
export function createWorld() {
  engine = Engine.create({
    gravity: {
      x: PHYSICS.GRAVITY_X,
      y: 0, // Delayed start: no gravity initially
    },
    positionIterations: 10,
    velocityIterations: 10,
  });
  world = engine.world;

  return { engine, world };
}

/**
 * Restores the standard world gravity.
 */
export function startPhysics() {
  if (engine) engine.gravity.y = PHYSICS.GRAVITY_Y;
}

/**
 * Sets world gravity to 0 to pause falling.
 */
export function stopPhysics() {
  if (engine) engine.gravity.y = 0;
}

/**
 * Advance the physics simulation by one timestep.
 * @param {number} [delta] — optional delta time in ms
 */
export function stepEngine(delta) {
  if (!engine) return;
  Engine.update(engine, delta || PHYSICS.TIMESTEP);
}

/**
 * Create a dynamic ball body and add it to the world.
 * @param {number} x — spawn X
 * @param {number} y — spawn Y
 * @returns {Matter.Body} the ball body
 */
export function createBall(x, y) {
  const ball = Bodies.circle(x, y, BALL.RADIUS, {
    restitution: BALL.RESTITUTION,
    friction: BALL.FRICTION,
    frictionAir: BALL.FRICTION_AIR,
    density: BALL.DENSITY,
    label: 'ball',
  });

  Composite.add(world, ball);
  return ball;
}

/**
 * Create a static rectangular platform and add it to the world.
 * @param {number} x — center X
 * @param {number} y — center Y
 * @param {number} w — width
 * @param {number} h — height
 * @param {string} [label] — optional label
 * @returns {Matter.Body}
 */
export function createPlatform(x, y, w, h, label = 'platform') {
  const platform = Bodies.rectangle(x, y, w, h, {
    isStatic: true,
    label,
  });

  Composite.add(world, platform);
  return platform;
}

/**
 * Create a static flag (sensor) body.
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @returns {Matter.Body}
 */
export function createFlag(x, y, w, h) {
  const flag = Bodies.rectangle(x, y, w, h, {
    isStatic: true,
    isSensor: true,
    label: 'flag',
  });

  Composite.add(world, flag);
  return flag;
}

/**
 * Setup global collision listeners.
 * @param {Function} onFlagReached
 */
export function setupCollisions(onFlagReached) {
  Matter.Events.on(engine, 'collisionStart', (event) => {
    const pairs = event.pairs;
    for (let i = 0; i < pairs.length; i++) {
      const { bodyA, bodyB } = pairs[i];
      if ((bodyA.label === 'ball' && bodyB.label === 'flag') ||
          (bodyB.label === 'ball' && bodyA.label === 'flag')) {
        onFlagReached();
      }
    }
  });
}

function getThickLineVertices(points, thickness) {
  const half = thickness / 2;
  const top = [], bottom = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    let prev = points[i - 1] || p;
    let next = points[i + 1] || p;
    if (i === 0) prev = { x: p.x - (next.x - p.x), y: p.y - (next.y - p.y) };
    if (i === points.length - 1) next = { x: p.x + (p.x - prev.x), y: p.y + (p.y - prev.y) };
    
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / len * half;
    const ny = dx / len * half;
    
    top.push({ x: p.x + nx, y: p.y + ny });
    bottom.unshift({ x: p.x - nx, y: p.y - ny });
  }
  return [...top, ...bottom];
}

/**
 * Convert an array of {x, y} vertices into a DYNAMIC physics body.
 * Uses a single body from vertices for stability.
 * @param {Array<{x: number, y: number}>} vertices — simplified path points
 * @param {number} thickness — line thickness for collision
 * @returns {Matter.Body} composite dynamic body
 */
export function createDrawnBody(vertices, thickness = 12) {
  if (!vertices || vertices.length < 2) return null;

  const parts = [];
  const group = Body.nextGroup(true); // Non-colliding group for this specific line

  for (let i = 0; i < vertices.length - 1; i++) {
    const a = vertices[i];
    const b = vertices[i + 1];

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    if (length < 1) continue;

    const angle = Math.atan2(dy, dx);
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;

    const segment = Bodies.rectangle(cx, cy, length, thickness, {
      isStatic: false,
      angle,
      density: 0.05,
      friction: 0.8,
      collisionFilter: { group },
      chamfer: { radius: thickness / 2 },
      label: 'drawn-segment',
    });

    parts.push(segment);
  }

  if (parts.length === 0) return null;

  if (parts.length === 1) {
    Composite.add(world, parts[0]);
    return parts[0];
  }

  const compound = Body.create({
    parts,
    isStatic: false,
    density: 0.05,
    friction: 0.8,
    collisionFilter: { group },
    label: 'drawnBody',
  });

  Composite.add(world, compound);
  return compound;
}

/**
 * Remove one or more bodies from the world.
 * @param {Matter.Body|Matter.Body[]} bodies
 */
export function removeBodies(bodies) {
  const arr = Array.isArray(bodies) ? bodies : [bodies];
  Composite.remove(world, arr);
}

/**
 * Get all bodies currently in the world.
 * @returns {Matter.Body[]}
 */
export function getAllBodies() {
  return Composite.allBodies(world);
}

/**
 * Get the current engine reference.
 * @returns {Matter.Engine}
 */
export function getEngine() {
  return engine;
}
