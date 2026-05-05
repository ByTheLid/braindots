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

let startPoint = null;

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
    const pt = getPoint(e, canvas);
    if (!startPoint) {
      startPoint = pt;
      if (onDrawStart) onDrawStart(pt);
    } else {
      const finalPoint = pt;
      const initial = startPoint;
      startPoint = null;
      if (onDrawEnd) onDrawEnd(initial, finalPoint);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!startPoint) return;
    const pt = getPoint(e, canvas);
    if (onDrawMove) onDrawMove(startPoint, pt);
  });

  // Cancel drawing if pointer leaves canvas or is canceled
  canvas.addEventListener('pointercancel', () => {
    startPoint = null;
    if (onDrawEnd) onDrawEnd(null, null);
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
