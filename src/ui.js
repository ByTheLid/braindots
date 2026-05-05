/**
 * ui.js — DOM UI Overlay management.
 *
 * Responsibility:
 * - Handle DOM elements (buttons, overlays, messages)
 * - Bind click events
 */

/**
 * Initialize UI elements and bind events.
 * @param {Function} onRestartClick
 */
export function initUI(onRestartClick) {
  const btnRestart = document.getElementById('btn-restart');
  if (btnRestart) {
    btnRestart.addEventListener('click', (e) => {
      // Prevent pointer events from bubbling to canvas
      e.preventDefault();
      onRestartClick();
    });
  }
}

/**
 * Toggle the visibility of the Win screen overlay.
 * @param {boolean} show
 */
export function showWinScreen(show) {
  const container = document.getElementById('message-container');
  const text = document.getElementById('message-text');
  
  if (!container || !text) return;

  if (show) {
    text.textContent = 'LEVEL COMPLETED!';
    text.style.color = '#27ae60'; // WIN_TEXT color
    container.classList.remove('hidden');
  } else {
    container.classList.add('hidden');
  }
}
