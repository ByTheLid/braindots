/**
 * renderer.js — Canvas rendering.
 *
 * Responsibility:
 * - Draw all game objects on the HTML5 Canvas
 * - Exports: initCanvas, clearCanvas, renderBall, renderPlatforms,
 *            renderDrawnShapes, renderDrawingPreview, renderUI, renderWorld
 *
 * Dependencies: config.js
 *
 * FORBIDDEN: Matter.js API calls, body creation, input handling
 */

import { CANVAS, COLORS, BALL, DRAWING } from './config.js';

// ─── Private state ─────────────────────────────────────────
let ctx = null;
let canvasEl = null;
let scale = 1;

// ─── Initialization ────────────────────────────────────────

/**
 * Initialize the canvas context and set up scaling.
 * @param {HTMLCanvasElement} canvas
 * @returns {CanvasRenderingContext2D}
 */
export function initCanvas(canvas) {
  canvasEl = canvas;
  ctx = canvas.getContext('2d');

  resizeCanvas();
  return ctx;
}

/**
 * Recalculate canvas size to fit the viewport while maintaining aspect ratio.
 * Keeps the virtual resolution defined in CANVAS config.
 */
export function resizeCanvas() {
  if (!canvasEl) return;

  const parent = canvasEl.parentElement;
  const parentW = parent.clientWidth;
  const parentH = parent.clientHeight;

  // Fit the virtual canvas into the container, maintaining aspect ratio
  const scaleX = parentW / CANVAS.WIDTH;
  const scaleY = parentH / CANVAS.HEIGHT;
  scale = Math.min(scaleX, scaleY);

  const displayW = Math.floor(CANVAS.WIDTH * scale);
  const displayH = Math.floor(CANVAS.HEIGHT * scale);

  // Handle high-DPI displays
  const dpr = window.devicePixelRatio || 1;

  canvasEl.width = displayW * dpr;
  canvasEl.height = displayH * dpr;
  canvasEl.style.width = `${displayW}px`;
  canvasEl.style.height = `${displayH}px`;

  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
}

/**
 * Get the current scale factor (CSS pixels → virtual coords).
 * Used by input.js to convert pointer coords.
 * @returns {number}
 */
export function getScale() {
  return scale;
}

/**
 * Get the canvas element reference.
 * @returns {HTMLCanvasElement}
 */
export function getCanvasElement() {
  return canvasEl;
}

// ─── Clear ─────────────────────────────────────────────────

/**
 * Clear the entire canvas with the background color.
 */
export function clearCanvas() {
  ctx.fillStyle = COLORS.BACKGROUND;
  ctx.fillRect(0, 0, CANVAS.WIDTH, CANVAS.HEIGHT);
}

// ─── Ball ──────────────────────────────────────────────────

/**
 * Render the ball body as a white circle.
 * @param {Matter.Body} ballBody
 */
export function renderBall(ballBody) {
  if (!ballBody) return;

  const { x, y } = ballBody.position;

  ctx.beginPath();
  ctx.arc(x, y, BALL.RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.BALL_FILL;
  ctx.fill();
  ctx.strokeStyle = COLORS.BALL_STROKE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// ─── Platforms ──────────────────────────────────────────────

/**
 * Render an array of platform bodies.
 * @param {Matter.Body[]} platforms
 */
export function renderPlatforms(platforms) {
  for (const platform of platforms) {
    const vertices = platform.vertices;
    if (!vertices || vertices.length === 0) continue;

    const color = platform.label === 'platform-left'
      ? COLORS.PLATFORM_LEFT
      : COLORS.PLATFORM_RIGHT;

    ctx.beginPath();
    ctx.moveTo(vertices[0].x, vertices[0].y);
    for (let i = 1; i < vertices.length; i++) {
      ctx.lineTo(vertices[i].x, vertices[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
}

// ─── Flag ────────────────────────────────────────────────────

/**
 * Render the flag body as a bright gold rectangle.
 * @param {Matter.Body} flagBody
 */
export function renderFlag(flagBody) {
  if (!flagBody) return;

  const vertices = flagBody.vertices;
  if (!vertices || vertices.length === 0) return;

  ctx.beginPath();
  ctx.moveTo(vertices[0].x, vertices[0].y);
  for (let i = 1; i < vertices.length; i++) {
    ctx.lineTo(vertices[i].x, vertices[i].y);
  }
  ctx.closePath();
  ctx.fillStyle = '#f1c40f'; // Bright gold
  ctx.fill();
  ctx.strokeStyle = '#f39c12';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Draw a simple "F" or "★" inside the flag
  ctx.save();
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', flagBody.position.x, flagBody.position.y);
  ctx.restore();
}

// ─── Drawn Shapes ──────────────────────────────────────────

/**
 * Render user-drawn static bodies as strictly hollow lines.
 * @param {Matter.Body[]} drawnBodies
 */
export function renderDrawnShapes(drawnBodies) {
  for (const body of drawnBodies) {
    if (body.customPathPoints) {
      const pts = body.customPathPoints;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = COLORS.DRAW_STROKE;
      ctx.lineWidth = DRAWING.LINE_WIDTH;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    } else {
      // Fallback for bodies without customPathPoints
      const partsToRender = body.parts && body.parts.length > 1 ? body.parts.slice(1) : (body.parts || [body]);
      for (const part of partsToRender) {
        const verts = part.vertices;
        if (!verts || verts.length === 0) continue;

        ctx.beginPath();
        ctx.moveTo(verts[0].x, verts[0].y);
        for (let i = 1; i < verts.length; i++) {
          ctx.lineTo(verts[i].x, verts[i].y);
        }
        ctx.closePath();
        ctx.strokeStyle = COLORS.DRAW_STROKE;
        ctx.lineWidth = DRAWING.LINE_WIDTH;
        ctx.stroke();
      }
    }
  }
}

// ─── Drawing Preview ───────────────────────────────────────

/**
 * Render a preview line while the user is actively drawing.
 * @param {Object} pointsInfo
 */
export function renderDrawingPreview(pointsInfo) {
  if (!pointsInfo || !pointsInfo.activePoints || pointsInfo.activePoints.length === 0) return;
  const { activePoints, currentMousePos, isValid } = pointsInfo;

  ctx.beginPath();
  ctx.moveTo(activePoints[0].x, activePoints[0].y);
  for (let i = 1; i < activePoints.length; i++) {
    ctx.lineTo(activePoints[i].x, activePoints[i].y);
  }
  
  if (currentMousePos) {
    ctx.lineTo(currentMousePos.x, currentMousePos.y);
  }
  
  ctx.strokeStyle = isValid ? COLORS.DRAW_PREVIEW : 'rgba(255, 0, 0, 0.5)';
  ctx.lineWidth = DRAWING.LINE_WIDTH;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

// ─── UI Overlays ───────────────────────────────────────────

/**
 * Render game state text overlay (WIN / LOSE).
 * @param {{ status: string }} state — game state object
 */
export function renderUI(state) {
  if (!state) return;

  if (state.status === 'won') {
    drawCenterText('LEVEL COMPLETED!', COLORS.WIN_TEXT);
  } else if (state.status === 'lost') {
    drawCenterText('LEVEL FAILED', COLORS.LOSE_TEXT);
  }
}

/**
 * Draw centered text on the canvas.
 * @param {string} text
 * @param {string} color
 */
function drawCenterText(text, color) {
  ctx.save();
  ctx.font = 'bold 32px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Shadow for readability
  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;

  ctx.fillStyle = color;
  ctx.fillText(text, CANVAS.WIDTH / 2, CANVAS.HEIGHT / 2);
  ctx.restore();
}

// ─── Composite Render ──────────────────────────────────────

/**
 * Full render pass: clear → platforms → drawn shapes → ball → preview → UI.
 * @param {Object} params
 * @param {Matter.Body} params.ball — the ball body
 * @param {Matter.Body} params.flag — the flag body
 * @param {Matter.Body[]} params.platforms — platform bodies
 * @param {Matter.Body[]} params.drawnBodies — user-drawn bodies
 * @param {Array<{x,y}>|null} params.currentPoints — active drawing preview
 * @param {{ status: string }|null} params.state — game state
 */
export function renderWorld({ ball, flag, platforms, drawnBodies, currentPoints, state }) {
  clearCanvas();
  renderPlatforms(platforms);
  renderFlag(flag);
  renderDrawnShapes(drawnBodies);
  renderBall(ball);
  if (currentPoints) renderDrawingPreview(currentPoints);
  if (state) renderUI(state);

  // Global Debug Toggle for Physics Wireframes
  const debugWireframesRaw = localStorage.getItem('debug_showWireframes');
  const showWireframes = debugWireframesRaw === 'true';

  if (showWireframes) {
    const allBodies = [...platforms, ball, flag, ...drawnBodies].filter(Boolean);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 0, 255, 0.8)'; // Magenta outline
    
    for (const b of allBodies) {
      const parts = b.parts.length > 1 ? b.parts.slice(1) : b.parts;
      for (const part of parts) {
        if (!part.vertices || part.vertices.length === 0) continue;
        ctx.beginPath();
        ctx.moveTo(part.vertices[0].x, part.vertices[0].y);
        for (let i = 1; i < part.vertices.length; i++) {
          ctx.lineTo(part.vertices[i].x, part.vertices[i].y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  }
}
