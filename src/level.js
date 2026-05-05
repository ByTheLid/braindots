/**
 * level.js — Level definition.
 *
 * Responsibility:
 * - Define level geometry: platform positions, ball spawn point, gap parameters
 * - Returns pure data — no physics bodies, no rendering
 *
 * Dependencies: config.js
 */

import { CANVAS, PLATFORM, BALL } from './config.js';

/**
 * Get the data for the current level.
 * Each platform is described as { x, y, width, height, label }.
 * Ball spawn is { x, y }.
 *
 * @returns {{ ballSpawn: {x, y}, platforms: Array<{x, y, width, height, label}> }}
 */
export function getLevelData() {
  const centerX = CANVAS.WIDTH / 2;
  const halfGap = PLATFORM.GAP_WIDTH / 2;
  const y = PLATFORM.Y;
  const h = PLATFORM.THICKNESS;

  // Left platform: from x=0 to x=(center - halfGap)
  const leftWidth = centerX - halfGap;
  const leftX = leftWidth / 2; // center of left platform

  // Right platform: from x=(center + halfGap) to x=CANVAS.WIDTH
  const rightWidth = CANVAS.WIDTH - (centerX + halfGap);
  const rightX = centerX + halfGap + rightWidth / 2; // center of right platform

  return {
    ballSpawn: {
      x: BALL.SPAWN_X,
      y: BALL.SPAWN_Y,
    },
    flag: {
      x: rightX,
      y: y - 50, // slightly above the right platform
      width: 40,
      height: 40
    },
    platforms: [
      {
        x: leftX,
        y,
        width: leftWidth,
        height: h,
        label: 'platform-left',
      },
      {
        x: rightX,
        y,
        width: rightWidth,
        height: h,
        label: 'platform-right',
      },
    ],
  };
}
