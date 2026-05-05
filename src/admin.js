/**
 * admin.js — Frontend script for the Admin Panel CRUD interface & Visual Editor.
 *
 * Responsibility:
 * - CRUD operations for levels via REST API
 * - Visual Editor canvas rendering & drag-and-drop
 * - Editor tool buttons (Add Platform, Set Flag, Set Ball)
 * - Debug settings persistence
 */

const API_URL = 'http://localhost:3000/api/levels';

// ─── DOM References ─────────────────────────────────────────
const form = document.getElementById('level-form');
const inputId = document.getElementById('level-id');
const inputName = document.getElementById('level-name');
const inputData = document.getElementById('level-data');
const listEl = document.getElementById('levels-list');
const btnCancel = document.getElementById('btn-cancel');
const btnNewLevel = document.getElementById('btn-new-level');
const btnAddPlatform = document.getElementById('btn-add-platform');
const btnSetFlag = document.getElementById('btn-set-flag');
const btnSetBall = document.getElementById('btn-set-ball');
const btnDelLastPlatform = document.getElementById('btn-del-last-platform');
const codeToggle = document.getElementById('code-toggle');
const codeEditorWrap = document.getElementById('code-editor-wrap');

// ─── Visual Editor Canvas ───────────────────────────────────
const canvas = document.getElementById('admin-canvas');
const ctx = canvas.getContext('2d');
canvas.width = 400;
canvas.height = 700;

let levels = [];

// ─── CRUD: Load & Render Level List ─────────────────────────

async function loadLevels() {
  try {
    const res = await fetch(API_URL);
    levels = await res.json();
    renderList();
  } catch (err) {
    console.error('Failed to load levels', err);
    listEl.innerHTML = '<li>Error loading levels. Is the backend running?</li>';
  }
}

function renderList() {
  listEl.innerHTML = '';
  if (levels.length === 0) {
    listEl.innerHTML = '<li style="color: var(--text-secondary);">No levels found.</li>';
    return;
  }

  levels.forEach(level => {
    const li = document.createElement('li');

    const span = document.createElement('span');
    span.textContent = `#${level.id} — ${level.name}`;
    span.style.cursor = 'pointer';
    span.style.flex = '1';
    span.addEventListener('click', () => editLevel(level));

    const actions = document.createElement('div');
    actions.className = 'actions';

    const btnDel = document.createElement('button');
    btnDel.textContent = 'Del';
    btnDel.className = 'danger';
    btnDel.onclick = (e) => { e.stopPropagation(); deleteLevel(level.id); };

    actions.appendChild(btnDel);
    li.appendChild(span);
    li.appendChild(actions);
    listEl.appendChild(li);
  });
}

// ─── CRUD: Edit, Reset, Save, Delete ────────────────────────

function editLevel(level) {
  inputId.value = level.id;
  inputName.value = level.name;
  inputData.value = level.level_data;
  renderAdminCanvas();
}

function resetForm() {
  inputId.value = '';
  inputName.value = '';
  inputData.value = JSON.stringify({
    ballSpawn: { x: 200, y: 50 },
    flag: { x: 200, y: 600, width: 40, height: 40 },
    platforms: []
  }, null, 2);
  renderAdminCanvas();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = inputId.value;
  const payload = {
    name: inputName.value,
    level_data: inputData.value
  };

  try {
    JSON.parse(payload.level_data);
  } catch (e) {
    alert('Invalid JSON in Level Data!');
    return;
  }

  try {
    if (id) {
      await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }
    resetForm();
    loadLevels();
  } catch (err) {
    console.error('Error saving level', err);
    alert('Error saving level');
  }
});

btnCancel.addEventListener('click', resetForm);
btnNewLevel.addEventListener('click', resetForm);

async function deleteLevel(id) {
  if (!confirm('Are you sure you want to delete this level?')) return;
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    resetForm();
    loadLevels();
  } catch (err) {
    console.error('Error deleting level', err);
    alert('Error deleting level');
  }
}

// ─── Init ───────────────────────────────────────────────────
resetForm();
loadLevels();

// ─── Collapsible Code Editor ────────────────────────────────
codeToggle.addEventListener('click', () => {
  const isOpen = codeEditorWrap.style.display !== 'none';
  codeEditorWrap.style.display = isOpen ? 'none' : 'block';
  codeToggle.classList.toggle('open', !isOpen);
});

// ─── Debug Settings ─────────────────────────────────────────
const debugToggle = document.getElementById('debug-wireframes-toggle');
if (debugToggle) {
  const current = localStorage.getItem('debug_showWireframes');
  debugToggle.checked = current === 'true';
  debugToggle.addEventListener('change', (e) => {
    localStorage.setItem('debug_showWireframes', e.target.checked);
  });
}

// ─── Editor Tool Buttons ────────────────────────────────────

function getLevelData() {
  try {
    return JSON.parse(inputData.value);
  } catch (e) {
    return null;
  }
}

function setLevelData(data) {
  inputData.value = JSON.stringify(data, null, 2);
  renderAdminCanvas();
}

btnAddPlatform.addEventListener('click', () => {
  const data = getLevelData();
  if (!data) return;
  if (!data.platforms) data.platforms = [];
  data.platforms.push({
    x: 200,
    y: 350,
    width: 100,
    height: 20,
    label: `platform-${data.platforms.length + 1}`
  });
  setLevelData(data);
});

btnSetFlag.addEventListener('click', () => {
  const data = getLevelData();
  if (!data) return;
  data.flag = { x: 200, y: 350, width: 40, height: 40 };
  setLevelData(data);
});

btnSetBall.addEventListener('click', () => {
  const data = getLevelData();
  if (!data) return;
  data.ballSpawn = { x: 200, y: 350 };
  setLevelData(data);
});

btnDelLastPlatform.addEventListener('click', () => {
  const data = getLevelData();
  if (!data || !data.platforms || data.platforms.length === 0) return;
  data.platforms.pop();
  setLevelData(data);
});

// ─── Visual Editor: Canvas Rendering ────────────────────────

function renderAdminCanvas() {
  const data = getLevelData();

  // Clear
  ctx.fillStyle = '#5cd6ff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Grid overlay
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 50) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 50) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }

  if (!data) return;

  // Platforms
  if (data.platforms) {
    data.platforms.forEach((p, i) => {
      const gradient = ctx.createLinearGradient(p.x - p.width / 2, p.y, p.x + p.width / 2, p.y);
      gradient.addColorStop(0, '#e74c3c');
      gradient.addColorStop(1, '#c0392b');
      ctx.fillStyle = gradient;
      ctx.fillRect(p.x - p.width / 2, p.y - p.height / 2, p.width, p.height);

      // Label
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`P${i + 1}`, p.x, p.y + 4);
    });
  }

  // Flag
  if (data.flag) {
    const { x, y, width, height } = data.flag;
    const w = width || 40;
    const h = height || 40;
    ctx.fillStyle = '#f1c40f';
    ctx.shadowColor = 'rgba(241,196,15,0.4)';
    ctx.shadowBlur = 12;
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', x, y);
  }

  // Ball
  if (data.ballSpawn) {
    const { x, y } = data.ballSpawn;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(255,255,255,0.3)';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#d0d0d0';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

inputData.addEventListener('input', renderAdminCanvas);

// ─── Visual Editor: Drag and Drop ───────────────────────────

let draggingObject = null;
let dragOffset = { x: 0, y: 0 };

function getMousePos(evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (evt.clientX - rect.left) * scaleX,
    y: (evt.clientY - rect.top) * scaleY
  };
}

canvas.addEventListener('mousedown', (e) => {
  const pos = getMousePos(e);
  const data = getLevelData();
  if (!data) return;

  // Check ball first (small target, priority)
  if (data.ballSpawn) {
    const dx = pos.x - data.ballSpawn.x;
    const dy = pos.y - data.ballSpawn.y;
    if (Math.hypot(dx, dy) <= 14) {
      draggingObject = { type: 'ball' };
      dragOffset = { x: dx, y: dy };
      return;
    }
  }

  // Check flag
  if (data.flag) {
    const w = data.flag.width || 40;
    const h = data.flag.height || 40;
    const hw = w / 2, hh = h / 2;
    if (pos.x >= data.flag.x - hw && pos.x <= data.flag.x + hw &&
        pos.y >= data.flag.y - hh && pos.y <= data.flag.y + hh) {
      draggingObject = { type: 'flag' };
      dragOffset = { x: pos.x - data.flag.x, y: pos.y - data.flag.y };
      return;
    }
  }

  // Check platforms (reverse order so top-drawn is picked first)
  if (data.platforms) {
    for (let i = data.platforms.length - 1; i >= 0; i--) {
      const p = data.platforms[i];
      const hw = p.width / 2, hh = p.height / 2;
      if (pos.x >= p.x - hw && pos.x <= p.x + hw && pos.y >= p.y - hh && pos.y <= p.y + hh) {
        draggingObject = { type: 'platform', index: i };
        dragOffset = { x: pos.x - p.x, y: pos.y - p.y };
        return;
      }
    }
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (!draggingObject) return;
  const pos = getMousePos(e);
  const data = getLevelData();
  if (!data) return;

  const newX = Math.round(pos.x - dragOffset.x);
  const newY = Math.round(pos.y - dragOffset.y);

  if (draggingObject.type === 'ball') {
    data.ballSpawn.x = newX;
    data.ballSpawn.y = newY;
  } else if (draggingObject.type === 'flag') {
    data.flag.x = newX;
    data.flag.y = newY;
  } else if (draggingObject.type === 'platform') {
    data.platforms[draggingObject.index].x = newX;
    data.platforms[draggingObject.index].y = newY;
  }

  setLevelData(data);
});

canvas.addEventListener('mouseup', () => { draggingObject = null; });
canvas.addEventListener('mouseleave', () => { draggingObject = null; });
