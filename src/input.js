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

let activePoints = [];
let currentMousePos = null;

export function resetInput() {
  activePoints = [];
  currentMousePos = null;
}

/**
 * Initialize input listeners on the canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {Object} callbacks
 * @param {Function} callbacks.onDrawUpdate
 * @param {Function} callbacks.onDrawEnd
 */
export function initInput(canvas, { onDrawUpdate, onDrawEnd }) {
  canvas.addEventListener('pointerdown', (e) => {
    const pt = getPoint(e, canvas);
    if (activePoints.length === 0) {
      activePoints.push(pt);
      currentMousePos = pt;
      if (onDrawUpdate) onDrawUpdate(activePoints, currentMousePos);
    } else {
      const firstPt = activePoints[0];
      const lastPt = activePoints[activePoints.length - 1];
      const distToFirst = Math.hypot(pt.x - firstPt.x, pt.y - firstPt.y);
      const distToLast = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);

      if (distToFirst < 20 && activePoints.length > 2) {
        // Close shape
        activePoints.push({ x: firstPt.x, y: firstPt.y });
        const finalPoints = [...activePoints];
        resetInput();
        if (onDrawEnd) onDrawEnd(finalPoints);
      } else if (distToLast < 20 && activePoints.length >= 2) {
        // Finish open shape
        const finalPoints = [...activePoints];
        resetInput();
        if (onDrawEnd) onDrawEnd(finalPoints);
      } else {
        // Add point
        activePoints.push(pt);
        currentMousePos = pt;
        if (onDrawUpdate) onDrawUpdate(activePoints, currentMousePos);
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (activePoints.length === 0) return;
    currentMousePos = getPoint(e, canvas);
    if (onDrawUpdate) onDrawUpdate(activePoints, currentMousePos);
  });

  // Cancel drawing if pointer leaves canvas or is canceled
  canvas.addEventListener('pointercancel', () => {
    resetInput();
    if (onDrawEnd) onDrawEnd(null);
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
