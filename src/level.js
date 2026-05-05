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
 * Fetch level data from the backend SQLite database.
 * If empty, uses the default data and attempts to seed the database.
 */
export async function fetchLevelData() {
  try {
    const res = await fetch('http://localhost:3000/api/levels');
    if (!res.ok) throw new Error('API response not ok');
    
    const levels = await res.json();
    if (levels && levels.length > 0) {
      const dbLevel = levels[0];
      try {
        cachedLevelData = JSON.parse(dbLevel.level_data);
        return cachedLevelData;
      } catch (err) {
        console.error('Failed to parse level data from DB, using default', err);
      }
    } else {
      // Seed the database with default data
      const defaultData = generateDefaultData();
      try {
        await fetch('http://localhost:3000/api/levels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Level 1 (Default)',
            level_data: JSON.stringify(defaultData)
          })
        });
        console.log('[BrainDots] Seeded initial level to database.');
      } catch (e) {
        console.error('Failed to seed DB', e);
      }
      cachedLevelData = defaultData;
      return cachedLevelData;
    }
  } catch (err) {
    console.error('Failed to fetch from API, using default', err);
  }
  
  cachedLevelData = generateDefaultData();
  return cachedLevelData;
}
