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
 * @param {Function} onStartClick
 * @param {Function} onMenuClick
 */
export function initUI(onRestartClick, onStartClick, onMenuClick) {
  const btnRestart = document.getElementById('btn-restart');
  if (btnRestart) {
    btnRestart.addEventListener('click', (e) => {
      // Prevent pointer events from bubbling to canvas
      e.preventDefault();
      onRestartClick();
    });
  }

  const btnStart = document.getElementById('btn-start');
  if (btnStart) {
    btnStart.addEventListener('click', (e) => {
      e.preventDefault();
      onStartClick();
    });
  }

  const btnMenu = document.getElementById('btn-menu');
  if (btnMenu) {
    btnMenu.addEventListener('click', (e) => {
      e.preventDefault();
      onMenuClick();
    });
  }
}

export function showStartButton(show) {
  const btnStart = document.getElementById('btn-start');
  if (!btnStart) return;
  if (show) {
    btnStart.classList.remove('hidden');
  } else {
    btnStart.classList.add('hidden');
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

/**
 * Show Level Selection Menu
 */
export function showLevelMenu(levels, onSelect) {
  const menu = document.getElementById('level-menu');
  const list = document.getElementById('level-list');
  if (!menu || !list) return;

  menu.classList.remove('hidden');
  list.innerHTML = '';

  if (!levels || levels.length === 0) {
    const p = document.createElement('p');
    p.style.color = '#fff';
    p.textContent = 'No levels found.';
    list.appendChild(p);
    return;
  }

  levels.forEach(lvl => {
    const btn = document.createElement('button');
    btn.className = 'level-btn';
    btn.textContent = lvl.name;
    btn.addEventListener('click', () => {
      menu.classList.add('hidden');
      onSelect(lvl);
    });
    list.appendChild(btn);
  });
}
