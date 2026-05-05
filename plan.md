Build a 2D physics-based puzzle web game using HTML, CSS, JavaScript, and the Matter.js physics engine. Please set up a complete, runnable workspace.

**Game Objective:**
A dynamic white ball drops from the top of the screen. The player must draw shapes or lines on the screen to catch the ball and prevent it from falling into a gap or off the screen. The level is won when the ball comes to a complete rest safely.

**Core Mechanics & Physics:**
1. **Physics Engine:** Use Matter.js. Gravity should point downwards.
2. **Drawing Mechanic:**
   - The player draws by clicking/touching and dragging. 
   - As the player drags, track the points to form a path. Smooth or simplify the points so it creates clean line segments.
   - When the player releases the pointer, convert the drawn path into a **STATIC physics body** (`isStatic: true`). The shape must stay exactly where it was drawn in mid-air (it does not fall).
   - **Visuals for drawn lines:** The drawn shape should have a white fill/stroke, a thick blue border/stroke, and small blue circles at every vertex/joint (matching the style of popular drawing puzzle games).
3. **Entities:** - **The Ball:** A dynamic white circle (moderate restitution/bounce and friction) that spawns near the top of the screen.
   - **Platforms:** Create a static ground level halfway down the screen with a large gap in the middle. The player will need to draw a bridge or basket to save the ball from falling through the gap. Platform visual: a repeating red/green zigzag pattern or solid colors.

**Win/Lose Conditions:**
- **Win:** Continuously monitor the ball's velocity. If the ball's speed is near zero (`velocity.x` and `velocity.y` < 0.1) for about 1.5 seconds, and it is resting on a body, trigger the win state. Display large, bold green text: "LEVEL COMPLETED!".
- **Lose:** If the ball falls below the bottom edge of the canvas, the level is failed.
- Allow the player to draw multiple shapes if needed before or while the ball falls.

**UI & Aesthetics:**
- Background color: Light blue (e.g., `#5cd6ff`).
- Top-right UI: Add a UI container with a "Restart" button (a circular arrow icon) to reset the ball and clear drawn lines.
- Make the canvas responsive, ideally simulating a portrait mobile screen aspect ratio.

Please write clean, modular code. Use a CDN for Matter.js. Implement a robust custom renderer using the HTML5 Canvas API instead of the default Matter.Render to ensure the drawn shapes (with blue vertex dots) and platforms look exactly as requested.
