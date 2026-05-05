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

let cachedLevelData = null;

/**
 * Fallback to generate default level data.
 */
function generateDefaultData() {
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

/**
 * Get the cached data synchronously.
 */
export function getLevelData() {
  return cachedLevelData || generateDefaultData();
}

/**
 * Set the current level data manually.
 */
export function setLevelData(data) {
  cachedLevelData = typeof data === 'string' ? JSON.parse(data) : data;
}

/**
 * Fetch all levels from the backend SQLite database.
 * If empty, attempts to seed the database and returns the seeded data.
 */
export async function fetchAllLevels() {
  try {
    const res = await fetch('http://localhost:3000/api/levels');
    if (!res.ok) throw new Error('API response not ok');
    
    const levels = await res.json();
    if (levels && levels.length > 0) {
      return levels;
    } else {
      // Seed the database with default data
      const defaultData = generateDefaultData();
      try {
        const postRes = await fetch('http://localhost:3000/api/levels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Level 1 (Default)',
            level_data: JSON.stringify(defaultData)
          })
        });
        const newLvl = await postRes.json();
        console.log('[BrainDots] Seeded initial level to database.');
        return [newLvl];
      } catch (e) {
        console.error('Failed to seed DB', e);
      }
    }
  } catch (err) {
    console.error('Failed to fetch from API', err);
  }
  
  return [{ name: 'Level 1 (Fallback)', level_data: JSON.stringify(generateDefaultData()) }];
}
