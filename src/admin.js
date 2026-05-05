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
}

function resetForm() {
  inputId.value = '';
  inputName.value = '';
  // Default template
  inputData.value = JSON.stringify({
    ballSpawn: { x: 200, y: 50 },
    flag: { x: 200, y: 600 },
    platforms: []
  }, null, 2);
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
const debugToggle = document.getElementById('debug-joints-toggle');
if (debugToggle) {
  const current = localStorage.getItem('debug_showJoints');
  debugToggle.checked = current === null ? true : current === 'true';
  debugToggle.addEventListener('change', (e) => {
    localStorage.setItem('debug_showJoints', e.target.checked);
  });
}
