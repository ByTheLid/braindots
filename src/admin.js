/**
 * admin.js — Frontend script for the Admin Panel CRUD interface.
 */

const API_URL = 'http://localhost:3000/api/levels';

const form = document.getElementById('level-form');
const inputId = document.getElementById('level-id');
const inputName = document.getElementById('level-name');
const inputData = document.getElementById('level-data');
const listEl = document.getElementById('levels-list');
const btnCancel = document.getElementById('btn-cancel');

// Visual Editor Canvas
const canvas = document.getElementById('admin-canvas');
const ctx = canvas.getContext('2d');
canvas.width = 400;
canvas.height = 700;

let levels = [];

// Initialize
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
    listEl.innerHTML = '<li>No levels found.</li>';
    return;
  }

  levels.forEach(level => {
    const li = document.createElement('li');
    
    const span = document.createElement('span');
    span.textContent = `#${level.id} - ${level.name}`;
    
    const actions = document.createElement('div');
    actions.className = 'actions';

    const btnEdit = document.createElement('button');
    btnEdit.textContent = 'Edit';
    btnEdit.onclick = () => editLevel(level);

    const btnDel = document.createElement('button');
    btnDel.textContent = 'Delete';
    btnDel.className = 'danger';
    btnDel.onclick = () => deleteLevel(level.id);

    actions.appendChild(btnEdit);
    actions.appendChild(btnDel);

    li.appendChild(span);
    li.appendChild(actions);
    listEl.appendChild(li);
  });
}

function editLevel(level) {
  inputId.value = level.id;
  inputName.value = level.name;
  inputData.value = level.level_data;
  renderAdminCanvas();
}

function resetForm() {
  inputId.value = '';
  inputName.value = '';
  // Default template
  inputData.value = JSON.stringify({
    ballSpawn: { x: 200, y: 50 },
    flag: { x: 200, y: 600, width: 40, height: 40 },
    platforms: []
  }, null, 2);
  renderAdminCanvas();
}

// Handlers
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const id = inputId.value;
  const payload = {
    name: inputName.value,
    level_data: inputData.value
  };

  try {
    // Validate JSON
    JSON.parse(payload.level_data);
  } catch (e) {
    alert('Invalid JSON in Level Data!');
    return;
  }

  try {
    if (id) {
      // Update
      await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      // Create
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

async function deleteLevel(id) {
  if (!confirm('Are you sure you want to delete this level?')) return;
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    loadLevels();
  } catch (err) {
    console.error('Error deleting level', err);
    alert('Error deleting level');
  }
}

// Start
resetForm();
loadLevels();

// Debug Settings
const debugToggle = document.getElementById('debug-wireframes-toggle');
if (debugToggle) {
  const current = localStorage.getItem('debug_showWireframes');
  debugToggle.checked = current === 'true';
  debugToggle.addEventListener('change', (e) => {
    localStorage.setItem('debug_showWireframes', e.target.checked);
  });
}

// Visual Editor Canvas (moved to top)

function renderAdminCanvas() {
  let levelData;
  try {
    levelData = JSON.parse(inputData.value);
  } catch (e) {
    return; // Don't render if JSON is invalid
  }

  // Clear
  ctx.fillStyle = '#5cd6ff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Platforms
  if (levelData.platforms) {
    levelData.platforms.forEach(p => {
      ctx.fillStyle = p.label === 'platform-left' ? '#e74c3c' : '#2ecc71';
      ctx.fillRect(p.x - p.width / 2, p.y - p.height / 2, p.width, p.height);
    });
  }

  // Flag
  if (levelData.flag) {
    const { x, y, width, height } = levelData.flag;
    const w = width || 40;
    const h = height || 40;
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
  }

  // Ball
  if (levelData.ballSpawn) {
    const { x, y } = levelData.ballSpawn;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#d0d0d0';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

inputData.addEventListener('input', renderAdminCanvas);

// Drag and drop logic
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
  let levelData;
  try {
    levelData = JSON.parse(inputData.value);
  } catch (err) {
    return;
  }

  // Check ball
  if (levelData.ballSpawn) {
    const dx = pos.x - levelData.ballSpawn.x;
    const dy = pos.y - levelData.ballSpawn.y;
    if (Math.hypot(dx, dy) <= 14) {
      draggingObject = { type: 'ball' };
      dragOffset = { x: dx, y: dy };
      return;
    }
  }

  // Check flag
  if (levelData.flag) {
    const w = levelData.flag.width || 40;
    const h = levelData.flag.height || 40;
    const hw = w / 2;
    const hh = h / 2;
    if (pos.x >= levelData.flag.x - hw && pos.x <= levelData.flag.x + hw && 
        pos.y >= levelData.flag.y - hh && pos.y <= levelData.flag.y + hh) {
      draggingObject = { type: 'flag' };
      dragOffset = { x: pos.x - levelData.flag.x, y: pos.y - levelData.flag.y };
      return;
    }
  }

  // Check platforms
  if (levelData.platforms) {
    for (let i = 0; i < levelData.platforms.length; i++) {
      const p = levelData.platforms[i];
      const hw = p.width / 2;
      const hh = p.height / 2;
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
  let levelData;
  try {
    levelData = JSON.parse(inputData.value);
  } catch (err) {
    return;
  }

  const newX = Math.round(pos.x - dragOffset.x);
  const newY = Math.round(pos.y - dragOffset.y);

  if (draggingObject.type === 'ball') {
    levelData.ballSpawn.x = newX;
    levelData.ballSpawn.y = newY;
  } else if (draggingObject.type === 'flag') {
    levelData.flag.x = newX;
    levelData.flag.y = newY;
  } else if (draggingObject.type === 'platform') {
    levelData.platforms[draggingObject.index].x = newX;
    levelData.platforms[draggingObject.index].y = newY;
  }

  inputData.value = JSON.stringify(levelData, null, 2);
  renderAdminCanvas();
});

canvas.addEventListener('mouseup', () => {
  draggingObject = null;
});

canvas.addEventListener('mouseleave', () => {
  draggingObject = null;
});
