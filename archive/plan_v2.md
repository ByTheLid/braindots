# BrainDots v2.0 Vision & Plan

## 1. Dynamic Drawn Lines (Point-to-Point)
Drawn lines will no longer be strictly static. They will be spawned as dynamic bodies (affected by gravity) or become dynamic once the game starts, allowing them to fall, swing, or act as moving bridges.
*Update: The drawing mechanic is now "Point-to-Point" instead of freehand. Players click/tap once to set the start point, move to preview the line, and click again to set the end point. Intersection blocking (Raycasting) prevents drawing through existing solid objects.*

## 2. New Win Condition (Flag System)
The win condition based on the ball resting for 1.5 seconds is removed. Instead, a "Flag" (target body/area) will be placed in the level. The player wins immediately when the ball collides with the Flag.

## 3. Delayed Start Mechanism (Setup Phase)
The game spawns in a paused/setup state (`SETUP`):
- World gravity is temporarily set to 0, or all bodies are set to a sleeping/static state.
- The player can draw lines and plan their solution.
- A new UI button "Start" is introduced. Clicking it activates standard gravity and wakes all bodies (`PLAYING` state), making the ball and drawn lines fall.

## 4. SQLite Database
Introduce a backend database (SQLite) to store structured level data (id, name, ballSpawnX, ballSpawnY, flagX, flagY, platformsJSON) instead of hardcoding it in `level.js`.

## 5. Admin Panel (CRUD Interface)
Build a backend + frontend interface to easily manage levels:
- View all levels.
- Create/Edit/Delete levels.
- Define platform coordinates, flag positions, and ball spawn points visually or via forms.

## 6. Achievements System
A new achievements system to track player progress and stats across all levels. This includes:
- **Local Storage / SQLite Sync:** Saving completion states locally or in the backend.
- **Metrics Tracking:** Tracking "Levels Completed", "Ink Used" (length of paths drawn), "Fastest Win".
- **GUI:** A trophy icon in the Level Menu showing the unlocked achievements.
