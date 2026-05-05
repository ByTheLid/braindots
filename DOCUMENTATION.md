# BrainDots — Technical Documentation

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Frontend Modules](#frontend-modules)
3. [Backend API Reference](#backend-api-reference)
4. [Development Guide](#development-guide)
5. [Admin Panel Usage](#admin-panel-usage)

---

## Architecture Overview

BrainDots is a full-stack 2D physics puzzle game built with a clear separation between the frontend game client and a backend REST API.

### Frontend (Client)
- **Build Tool:** [Vite](https://vitejs.dev/) v5 — fast HMR, ES module bundling
- **Physics Engine:** [Matter.js](https://brm.io/matter-js/) v0.20 — 2D rigid body physics simulation
- **Rendering:** Custom Canvas 2D renderer (no framework, pure `CanvasRenderingContext2D`)
- **Architecture:** ES6 Modules with strict SRP (Single Responsibility Principle)

### Backend (API Server)
- **Runtime:** Node.js
- **Framework:** [Express](https://expressjs.com/) v5
- **Database:** SQLite via [`sqlite`](https://www.npmjs.com/package/sqlite) + [`sqlite3`](https://www.npmjs.com/package/sqlite3)
- **CORS:** Enabled via `cors` middleware

### Data Flow
```
Browser (Vite dev server :5173)
  └── Game Client (Canvas + Matter.js)
        └── Fetches level data from REST API
              └── Express Server (:3000)
                    └── SQLite database (server/database.sqlite)
```

---

## Frontend Modules

All frontend modules live in `src/` and follow strict SRP boundaries.

| Module | File | Responsibility |
|--------|------|----------------|
| **Config** | `config.js` | Single source of truth for all constants (canvas size, colors, physics values, drawing settings) |
| **Physics** | `physics.js` | Matter.js world management: create/remove bodies, raycasting, collision detection. **No DOM or Canvas access.** |
| **Renderer** | `renderer.js` | Canvas 2D rendering: draws ball, flag, platforms, drawn bodies, debug wireframes, and drawing preview. **No physics logic.** |
| **Input** | `input.js` | Pointer event handling: multi-point click system for shape drawing. Exposes `resetInput()` and callbacks. |
| **Game State** | `game-state.js` | Tracks game status (`SETUP`, `PLAYING`, `WON`, `LOST`). Checks win/lose conditions. |
| **UI** | `ui.js` | DOM overlay management: buttons (Start, Restart, Menu), win screen, level selection menu. |
| **Level** | `level.js` | Fetches level data from the backend API. Stores current level data in memory. |
| **Drawing** | `drawing.js` | Drawing utility helpers (path simplification, etc.). |
| **Main** | `main.js` | Entry point & orchestrator. Initializes all modules, runs the game loop (`requestAnimationFrame`), manages the 60-second timer. |
| **Admin** | `admin.js` | Admin Panel CRUD interface, visual editor canvas rendering, drag-and-drop, and editor tool buttons. |

### Game States
```
SETUP → (user clicks START) → PLAYING → WON (ball hits flag)
                                      → LOST (ball falls off / timer expires)
                                      → SETUP (restart)
```

### Drawing Mechanic (Multi-Point)
1. First click places the starting point.
2. Subsequent clicks add segments to the shape.
3. Clicking near the **first** point closes the shape (e.g., triangle).
4. Clicking near the **last** point finalizes an open shape.
5. Each segment is validated via `Matter.Query.ray()` to prevent drawing through existing bodies.
6. Valid shapes become compound `Matter.Body` objects with internal collision groups to prevent jitter.

---

## Backend API Reference

**Base URL:** `http://localhost:3000`

### `GET /api/status`
Health check endpoint.

**Response:**
```json
{ "status": "ok", "message": "Brain Dots API running" }
```

### `GET /api/levels`
Retrieve all levels.

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Level 1",
    "level_data": "{\"ballSpawn\": {\"x\": 200, \"y\": 50}, ...}"
  }
]
```

### `POST /api/levels`
Create a new level.

**Request Body:**
```json
{
  "name": "Level 1",
  "level_data": "{\"ballSpawn\": ..., \"flag\": ..., \"platforms\": [...]}"
}
```

**Response:** `201 Created`

### `PUT /api/levels/:id`
Update an existing level.

**Request Body:** Same as POST.

**Response:** `200 OK`

### `DELETE /api/levels/:id`
Delete a level by ID.

**Response:** `200 OK`
```json
{ "success": true }
```

### Level Data JSON Schema
```json
{
  "ballSpawn": { "x": 200, "y": 50 },
  "flag": { "x": 300, "y": 600, "width": 40, "height": 40 },
  "platforms": [
    { "x": 100, "y": 400, "width": 150, "height": 14, "label": "platform-left" },
    { "x": 300, "y": 400, "width": 150, "height": 14, "label": "platform-right" }
  ]
}
```

---

## Development Guide

### Prerequisites
- Node.js v18+
- npm v9+

### Installation
```bash
git clone <repo-url>
cd braindots
npm install
```

### Running the Project
```bash
npm run dev
```
This starts **both** servers concurrently:
- **Vite dev server** at `http://localhost:5173` (game client)
- **Express API server** at `http://localhost:3000` (backend)

### Available Scripts
| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `npm run dev` | Start Vite + Express concurrently |
| `build` | `npm run build` | Build production bundle via Vite |
| `preview` | `npm run preview` | Preview production build |

### Project Structure
```
braindots/
├── admin.html          # Admin Panel entry point
├── index.html          # Game entry point
├── package.json
├── vite.config.js
├── server/
│   ├── index.js        # Express server & REST routes
│   ├── database.js     # SQLite initialization
│   └── database.sqlite # SQLite file (auto-created)
├── src/
│   ├── main.js         # Game orchestrator & loop
│   ├── admin.js        # Admin Panel logic
│   ├── config.js       # Constants & settings
│   ├── physics.js      # Matter.js world management
│   ├── renderer.js     # Canvas 2D rendering
│   ├── input.js        # Pointer event handling
│   ├── game-state.js   # State machine
│   ├── ui.js           # DOM overlay management
│   ├── level.js        # Level data fetcher
│   ├── drawing.js      # Drawing utilities
│   └── style.css       # Game styles
└── docs/
    ├── ROADMAP.md
    ├── CHANGELOG.md
    └── tasks.md
```

---

## Admin Panel Usage

Access the Admin Panel at `http://localhost:5173/admin.html`.

### Layout
- **Left Sidebar:** Lists all saved levels. Click a level name to load it into the editor.
- **Center Canvas:** Visual Editor — displays a live preview of the level layout (400×700 logical pixels).
- **Right Panel:** Level info form, editor tools, collapsible JSON code editor, and debug settings.

### Editor Tools
| Button | Action |
|--------|--------|
| **▬ Platform** | Adds a new platform (100×20) at the center of the canvas |
| **★ Flag** | Moves the flag to the canvas center |
| **● Ball** | Moves the ball spawn to the canvas center |
| **✕ Del Last** | Removes the last added platform |

### Drag-and-Drop
Click and drag any object (ball, flag, platform) on the canvas to reposition it. The JSON textarea updates in real-time.

### Debug Settings
Toggle "Show Physics Wireframes" to overlay magenta hitboxes on all physics bodies in the game. This setting is saved to `localStorage` and persists across sessions.
