/**
 * drawing.js — Path building & simplification.
 *
 * Responsibility:
 * - Accumulate points from user input (optional if input passes array directly)
 * - Simplify paths (Douglas-Peucker algorithm or simple distance filter)
 * - Return clean vertex arrays for physics body creation
 *
 * Dependencies: config.js
 *
 * FORBIDDEN: Physics API, Canvas drawing, DOM events
 */

import { DRAWING } from './config.js';

/**
 * Filter an array of raw points to ensure minimum distance between consecutive points.
 * @param {Array<{x: number, y: number}>} rawPoints
 * @returns {Array<{x: number, y: number}>}
 */
export function simplifyPath(rawPoints) {
  if (!rawPoints || rawPoints.length < 2) return rawPoints || [];

  const minSq = DRAWING.MIN_POINT_DISTANCE * DRAWING.MIN_POINT_DISTANCE;
  const simplified = [rawPoints[0]];
  let lastPoint = rawPoints[0];

  for (let i = 1; i < rawPoints.length; i++) {
    const pt = rawPoints[i];
    const dx = pt.x - lastPoint.x;
    const dy = pt.y - lastPoint.y;

    if (dx * dx + dy * dy >= minSq) {
      simplified.push(pt);
      lastPoint = pt;
    }
  }

  // Ensure we keep the last point if it's far enough from the second to last
  const finalPoint = rawPoints[rawPoints.length - 1];
  if (simplified[simplified.length - 1] !== finalPoint) {
      simplified.push(finalPoint);
  }

  return simplified;
}
