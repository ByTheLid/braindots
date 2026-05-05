# Architecture — BrainDots v2.0 (Full-Stack)

## Tech Stack
| Layer | Tech | Purpose |
|-------|------|---------|
| Backend | Node.js + Express (или встроенный HTTP) | API для уровней и админки |
| Database | SQLite | Хранение данных уровней (coords, platforms, flag) |
| Frontend Build | Vite | Dev server, HMR, bundling |
| Physics | Matter.js | Physics engine (gravity, dynamic bodies, collisions) |
| Render | HTML5 Canvas API | Custom rendering |
| UI | Vanilla HTML/CSS/JS | Buttons (Restart, Start), Admin Panel DOM |

## Folder Structure
```
project/
├── server/
│   ├── index.js        # Backend API server
│   ├── database.js     # SQLite connection & queries
│   └── routes.js       # API endpoints (GET /levels, POST /levels)
├── src/
│   ├── admin/          # Admin UI logic
│   ├── game/           # Game logic
│   │   ├── main.js       # Game orchestrator
│   │   ├── config.js     # Constants
│   │   ├── physics.js    # Matter.js wrapper (Handles SETUP -> PLAYING gravity switch)
│   │   ├── renderer.js   # Canvas drawing
│   │   ├── input.js      # Pointer events
│   │   ├── drawing.js    # Path math (Now spawns dynamic lines)
│   │   ├── game-state.js # State manager (SETUP, PLAYING, WON, LOST)
│   │   └── ui.js         # UI DOM logic (Start button, restart)
```

## V2 Mechanics Implementation Details

### 1. Delayed Start Mechanism (`game-state.js` & `physics.js`)
- **Initial State (`SETUP`):** When a level loads, `game-state.js` sets status to `SETUP`.
- **Physics Behavior:** `physics.js` sets the `engine.gravity.y = 0` (or marks bodies as static temporarily).
- **Start Button:** `ui.js` exposes a "Start" button. Clicking it changes state to `PLAYING`.
- **Activation:** On transition to `PLAYING`, `physics.js` restores `gravity.y = PHYSICS.GRAVITY_Y`.

### 2. Dynamic Drawn Lines
- When paths are drawn in the `SETUP` state, they are created by `physics.js` with density/friction but are kept from falling because gravity is 0 (or explicitly converted to dynamic bodies when Start is clicked).

### 3. Flag Win Condition
- `physics.js` sets up collision event listeners (`Matter.Events.on(engine, 'collisionStart', ...)`).
- If `ball` body collides with `flag` body, `game-state.js` is notified to change state to `WON`.

### 4. Database & API
- The frontend `level.js` (or an api service) fetches level data from `/api/levels/:id` instead of using hardcoded JSON.
- Admin panel uses REST API to create/update SQLite records.
