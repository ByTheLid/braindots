# Architecture — BrainDots Physics Puzzle

## Tech Stack
| Layer | Tech | Purpose |
|-------|------|---------|
| Build | Vite | Dev server, HMR, bundling |
| Physics | Matter.js (npm) | Physics engine |
| Render | HTML5 Canvas API | Custom rendering |
| UI | Vanilla HTML/CSS/JS | Buttons, overlays |

## File Structure
```
src/
├── main.js        # Entry point, game loop orchestrator
├── config.js      # All constants (leaf module, no deps)
├── physics.js     # Matter.js world, bodies, collisions
├── renderer.js    # Canvas drawing only
├── input.js       # Pointer events only (no project deps)
├── drawing.js     # Path math, Douglas-Peucker simplification
├── level.js       # Level geometry definition
└── game-state.js  # Win/Lose logic, game status
```

## Module Responsibilities (SRP)

### config.js — Constants
Exports: CANVAS, PHYSICS, BALL, PLATFORM, DRAWING, WIN_CONDITIONS, COLORS. No dependencies.

### physics.js — Matter.js World (Agent: /physics-engine)
Exports: createWorld, createBall, createStaticBody, createPlatform, removeBodies, getAllBodies, stepEngine.
Deps: config.js. FORBIDDEN: Canvas, DOM, input.

### renderer.js — Canvas Rendering (Agent: /canvas-ui)
Exports: initCanvas, clearCanvas, renderBall, renderPlatforms, renderDrawnShapes, renderDrawingPreview, renderUI.
Deps: config.js. FORBIDDEN: Matter.js API, body creation, input.

### input.js — Pointer Events (Agent: /canvas-ui)
Exports: initInput(canvas, { onDrawStart, onDrawMove, onDrawEnd }).
Deps: none (DOM only). FORBIDDEN: physics, canvas drawing.

### drawing.js — Path Building
Exports: startPath, addPoint, finishPath, getCurrentPoints, simplifyPath.
Deps: config.js. Pure math, no side effects.

### level.js — Level Definition
Exports: getLevelData() → { ballSpawn, platforms[] }. Deps: config.js.

### game-state.js — Game State
Exports: createGameState, checkWinCondition, checkLoseCondition, resetState, addDrawnBody.
Deps: config.js.

### main.js — Orchestrator
Imports ALL modules. Runs init + game loop. The ONLY module that wires everything together.

## Dependency Graph
All modules depend ONLY on config.js. Only main.js imports everything.

## Agent-Module Mapping
| Module | Agent |
|--------|-------|
| config.js | /lead-architect |
| physics.js | /physics-engine |
| renderer.js, input.js, index.html, style.css | /canvas-ui |
| drawing.js, level.js, game-state.js, main.js | /lead-architect |

## Principles: DRY, SRP, KISS
- All constants in config.js only
- Each module has ONE responsibility
- No classes unless needed; plain ES6 modules
- No deps besides Matter.js
