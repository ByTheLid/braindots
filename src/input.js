/**
 * input.js — Pointer event handling.
 *
 * Responsibility:
 * - Subscribe to pointerdown, pointermove, pointerup on the canvas
 * - Collect raw coordinates and pass them via callbacks
 *
 * Dependencies: config.js (indirectly via renderer for scale, or just logic)
 *
 * FORBIDDEN: Physics body creation, Canvas drawing
 */

import { getScale } from './renderer.js';

let isDrawing = false;
let currentPoints = [];

/**
 * Initialize input listeners on the canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {Object} callbacks
 * @param {Function} callbacks.onDrawStart
 * @param {Function} callbacks.onDrawMove
 * @param {Function} callbacks.onDrawEnd
 */
export function initInput(canvas, { onDrawStart, onDrawMove, onDrawEnd }) {
  canvas.addEventListener('pointerdown', (e) => {
    isDrawing = true;
    const pt = getPoint(e, canvas);
    currentPoints = [pt];
    if (onDrawStart) onDrawStart(pt);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDrawing) return;
    const pt = getPoint(e, canvas);
    currentPoints.push(pt);
    if (onDrawMove) onDrawMove(pt, currentPoints);
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!isDrawing) return;
    isDrawing = false;
    const finalPoints = [...currentPoints];
    currentPoints = [];
    if (onDrawEnd) onDrawEnd(finalPoints);
  });

  // Cancel drawing if pointer leaves canvas or is canceled
  canvas.addEventListener('pointercancel', () => {
    isDrawing = false;
    currentPoints = [];
    if (onDrawEnd) onDrawEnd([]);
  });

  canvas.addEventListener('pointerleave', () => {
    if (isDrawing) {
      isDrawing = false;
      const finalPoints = [...currentPoints];
      currentPoints = [];
      if (onDrawEnd) onDrawEnd(finalPoints);
    }
  });
}

function getPoint(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  const scale = getScale();
  return {
    x: (e.clientX - rect.left) / scale,
    y: (e.clientY - rect.top) / scale,
  };
}
