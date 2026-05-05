# Tasks — BrainDots Physics Puzzle

## Legend: ⬜ Not started | 🔨 In progress | ✅ Done

## Phase 0: Project Init
| # | Task | Agent | Status |
|---|------|-------|--------|
| 0.1 | Init Vite vanilla JS project | /lead-architect | ✅ |
| 0.2 | Install matter-js via npm | /lead-architect | ✅ |
| 0.3 | Clean Vite template files | /lead-architect | ✅ |
| 0.4 | Create empty module files in src/ | /lead-architect | ✅ |
| 0.5 | Setup index.html: canvas + UI container | /canvas-ui | ✅ |
| 0.6 | Create base style.css: bg, responsiveness | /canvas-ui | ✅ |

## Phase 1: Configuration
| # | Task | Agent | Status |
|---|------|-------|--------|
| 1.1 | Write config.js with all constants | /lead-architect | ✅ |

## Phase 2: Physics World
| # | Task | Agent | Status |
|---|------|-------|--------|
| 2.1 | createWorld() — Engine + World + gravity | /physics-engine | ✅ |
| 2.2 | createBall(x, y) — dynamic ball body | /physics-engine | ✅ |
| 2.3 | createPlatform(x, y, w, h) — static rect | /physics-engine | ✅ |
| 2.4 | createStaticBody(vertices) — from drawn path | /physics-engine | ✅ |
| 2.5 | removeBodies(), getAllBodies() — utilities | /physics-engine | ✅ |
| 2.6 | stepEngine(engine) — Engine.update wrapper | /physics-engine | ✅ |

## Phase 3: Level Definition
| # | Task | Agent | Status |
|---|------|-------|--------|
| 3.1 | getLevelData() — ball spawn + platform positions | /lead-architect | ✅ |

## Phase 4: Basic Rendering
| # | Task | Agent | Status |
|---|------|-------|--------|
| 4.1 | initCanvas(el) — ctx setup, pixel ratio | /canvas-ui | ✅ |
| 4.2 | clearCanvas(ctx) — fill with bg color | /canvas-ui | ✅ |
| 4.3 | renderBall(ctx, body) — white circle | /canvas-ui | ✅ |
| 4.4 | renderPlatforms(ctx, platforms) — with pattern | /canvas-ui | ✅ |

## Phase 5: First Integration (ball + platforms)
| # | Task | Agent | Status |
|---|------|-------|--------|
| 5.1 | main.js: init world, ball, platforms, renderer | /lead-architect | ✅ |
| 5.2 | main.js: game loop with requestAnimationFrame | /lead-architect | ✅ |
| 5.3 | CHECKPOINT: ball falls, bounces on platforms | — | ✅ |

## Phase 6: Input System
| # | Task | Agent | Status |
|---|------|-------|--------|
| 6.1 | initInput(canvas, callbacks) — pointer events | /canvas-ui | ✅ |
| 6.2 | Mouse-to-canvas coordinate transform | /canvas-ui | ✅ |

## Phase 7: Drawing System
| # | Task | Agent | Status |
|---|------|-------|--------|
| 7.1 | startPath(), addPoint() with min-distance filter | /lead-architect | ✅ |
| 7.2 | simplifyPath() — Douglas-Peucker algorithm | /lead-architect | ✅ |
| 7.3 | finishPath() — return simplified vertices | /lead-architect | ✅ |
| 7.4 | getCurrentPoints() — for preview | /lead-architect | ✅ |

## Phase 8: Drawing Integration
| # | Task | Agent | Status |
|---|------|-------|--------|
| 8.1 | Wire input callbacks to drawing module | /lead-architect | ✅ |
| 8.2 | onDrawEnd → physics.createStaticBody(vertices) | /lead-architect | ✅ |
| 8.3 | renderDrawingPreview(ctx, points) | /canvas-ui | ✅ |
| 8.4 | renderDrawnShapes(ctx, shapes) — white fill, blue stroke, vertex dots | /canvas-ui | ✅ |
| 8.5 | Add preview + shapes rendering to game loop | /lead-architect | ✅ |
| 8.6 | CHECKPOINT: draw shapes, ball interacts with them | — | ✅ |

## Phase 9: Win/Lose Logic
| # | Task | Agent | Status |
|---|------|-------|--------|
| 9.1 | createGameState() — initial state | /lead-architect | ✅ |
| 9.2 | checkWinCondition() — velocity monitor + 1.5s timer | /lead-architect | ✅ |
| 9.3 | checkLoseCondition() — ball below canvas | /lead-architect | ✅ |
| 9.4 | addDrawnBody(state, body) — track drawn bodies | /lead-architect | ✅ |
| 9.5 | resetState(state) — for restart | /lead-architect | ✅ |
| 9.6 | Integrate win/lose checks into game loop | /lead-architect | ✅ |

## Phase 10: UI State Rendering
| # | Task | Agent | Status |
|---|------|-------|--------|
| 10.1 | renderUI(ctx, state) — "LEVEL COMPLETED!" / "LEVEL FAILED" | /canvas-ui | ✅ |
| 10.2 | Add renderUI to game loop | /lead-architect | ✅ |
| 10.3 | CHECKPOINT: fully playable version | — | ✅ |

## Phase 11: Restart Button
| # | Task | Agent | Status |
|---|------|-------|--------|
| 11.1 | DOM restart button (already in index.html) | /canvas-ui | ✅ |
| 11.2 | Style restart button (already in style.css) | /canvas-ui | ✅ |
| 11.3 | Restart handler: clear bodies, recreate ball, reset state | /lead-architect | ✅ |

## Phase 12: Polish & Responsiveness
| # | Task | Agent | Status |
|---|------|-------|--------|
| 12.1 | Portrait mobile aspect ratio, canvas centering | /canvas-ui | ✅ |
| 12.2 | Resize handling: recalculate canvas scale | /canvas-ui | ✅ |
| 12.3 | Block drawing during won/lost state | /lead-architect | ✅ |
| 12.4 | Touch support verification | /canvas-ui | ✅ |

## Phase 13: Final Verification
| # | Task | Agent | Status |
|---|------|-------|--------|
| 13.1 | Full playthrough: draw → catch → WIN | — | ✅ |
| 13.2 | Full playthrough: miss → LOSE | — | ✅ |
| 13.3 | Test Restart in all states | — | ✅ |
| 13.4 | Test multiple drawn shapes | — | ✅ |
| 13.5 | Update docs (architecture.md, CHANGELOG.md) | /lead-architect | ✅ |

## Phase 14: V2 Architecture Refactoring
| # | Task | Agent | Status |
|---|------|-------|--------|
| 14.1 | Split codebase into `server/` and `src/` | /lead-architect | ✅ |
| 14.2 | Define V2 tech stack and workflows | /lead-architect | ✅ |

## Phase 15: SQLite Database & Backend API
| # | Task | Agent | Status |
|---|------|-------|--------|
| 15.1 | Install Express, SQLite, CORS | /lead-architect | ✅ |
| 15.2 | Init `server/database.js` (SQLite schema) | /lead-architect | ✅ |
| 15.3 | Init `server/index.js` (Express API) | /lead-architect | ✅ |
| 15.4 | Update package.json to run frontend & backend | /lead-architect | ✅ |

## Phase 16: Admin Panel CRUD Interface
| # | Task | Agent | Status |
|---|------|-------|--------|
| 16.1 | REST API routes (GET, POST, PUT, DELETE) | /lead-architect | ✅ |
| 16.2 | `admin.html` Layout & Styling | /ui-ux-designer | ✅ |
| 16.3 | `src/admin.js` Fetch logic & DOM updates | /canvas-ui | ✅ |
| 16.4 | Add link from index.html to Admin panel | /lead-architect | ✅ |

## Phase 17: Delayed Start Mechanism
| # | Task | Agent | Status |
|---|------|-------|--------|
| 17.1 | Update `physics.js` (gravity 0 initially, start/stop functions) | /physics-engine | ✅ |
| 17.2 | Make drawn lines dynamic (`isStatic: false`) | /physics-engine | ✅ |
| 17.3 | Add START button to UI and style it | /ui-ux-designer | ✅ |
| 17.4 | Add `SETUP` state to `game-state.js` | /lead-architect | ✅ |
| 17.5 | Integrate `SETUP` -> `PLAYING` flow in `main.js` | /integration-agent | ✅ |

## Phase 19: Flag Win Condition
| # | Task | Agent | Status |
|---|------|-------|--------|
| 19.1 | Update `level.js` with flag data | /physics-engine | ✅ |
| 19.2 | Add `createFlag` & `setupCollisions` to `physics.js` | /physics-engine | ✅ |
| 19.3 | Remove velocity win logic from `game-state.js` | /lead-architect | ✅ |
| 19.4 | Add `renderFlag` to `renderer.js` | /canvas-ui | ✅ |
| 19.5 | Integrate flag spawning & collision callback in `main.js` | /integration-agent | ✅ |

## Phase 20: V2 Polish & Release
| # | Task | Agent | Status |
|---|------|-------|--------|
| 20.1 | Stabilize drawn lines physics (Collision Groups, Chamfer, Iterations) | /performance-engineer | ✅ |
| 20.2 | Make `level.js` fetch async from API and cache | /integration-agent | ✅ |
| 20.3 | Make `main.js` `init()` async | /integration-agent | ✅ |

## Phase 21: Visual Editor GUI (Admin Panel)
| # | Task | Agent | Status |
|---|------|-------|--------|
| 21.1 | Scaffold drag-and-drop Visual Editor layout in Admin panel | /ui-ux-designer | 🔨 Active |
| 21.2 | Integrate Canvas rendering into Admin Panel (read JSON data) | /canvas-ui | ⬜ |
| 21.3 | Implement mouse events for dragging platforms and flags | /canvas-ui | ⬜ |
| 21.4 | Sync Visual Editor state with Code Editor textarea | /integration-agent | ⬜ |

## Phase Dependency Diagram
```
Phase 14 → Phase 15 → Phase 16 → Phase 17 → Phase 18 → Phase 19 → Phase 20 → Phase 21
```

**Total tasks:** 71 | **Checkpoints:** 4 (5.3, 8.6, 10.3, 15.4)
