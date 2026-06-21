function showTab(id, btn) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b  => b.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  btn.classList.add('active');
}
function calcAttendance() {
  const total    = parseFloat(document.getElementById('att-total').value);
  const attended = parseFloat(document.getElementById('att-attended').value);
  const required = parseFloat(document.getElementById('att-required').value) || 75;
  const box      = document.getElementById('att-result');
  if (isNaN(total) || isNaN(attended) || total <= 0) {
    alert('Please enter valid class numbers.');
    return;
  }
  if (attended > total) {
    alert('Attended classes cannot exceed total classes.');
    return;
  }
  const pct = ((attended / total) * 100).toFixed(2);
  document.getElementById('att-pct').textContent = pct + '%';
  let note = '';
  if (pct >= required) {
    const canSkip = Math.floor(
      (attended - (required / 100) * total) / (1 - required / 100)
    );
    note = ` You're above ${required}%. You can afford to miss up to ${Math.max(0, canSkip)} more class(es).`;
  } else {
    const need = Math.ceil(
      (required * total - 100 * attended) / (100 - required)
    );
    note = `⚠️ Below ${required}%. Attend ${need} more consecutive class(es) to reach the threshold.`;
  }

  document.getElementById('att-note').textContent = note;
  box.classList.add('visible');
}
let sgpaRowCount = 0; 

/**
 * @param {string} name    
 * @param {string} credits
 * @param {string} grade   
 */
function addSgpaRow(name = '', credits = '', grade = '') {
  sgpaRowCount++;
  const id  = 'sgpa-' + sgpaRowCount;
  const div = document.createElement('div');
  div.className = 'subject-row';
  div.id        = id;
  div.innerHTML = `
    <input type="text"   placeholder="Subject ${sgpaRowCount}" value="${name}"/>
    <input type="number" placeholder="Credits"  min="0"        style="width:80px;" value="${credits}"/>
    <input type="number" placeholder="Grade"    min="0" max="10" step="0.1" style="width:80px;" value="${grade}"/>
    <button class="btn-icon" onclick="removeSgpaRow('${id}')" title="Remove row">✕</button>
  `;
  document.getElementById('sgpa-rows').appendChild(div);
}
function removeSgpaRow(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}
function calcSGPA() {
  const rows = document.querySelectorAll('#sgpa-rows .subject-row');
  let totalPoints  = 0;
  let totalCredits = 0;
  rows.forEach(row => {
    const inputs  = row.querySelectorAll('input');
    const credits = parseFloat(inputs[1].value);
    const grade   = parseFloat(inputs[2].value);

    if (!isNaN(credits) && !isNaN(grade) && credits > 0) {
      totalPoints  += grade * credits;
      totalCredits += credits;
    }
  });
  if (totalCredits === 0) {
    alert('Add at least one subject with valid credits and grade.');
    return;
  }
  const sgpa = (totalPoints / totalCredits).toFixed(2);
  const pct  = ((sgpa / 10) * 100).toFixed(1);
  document.getElementById('sgpa-val').textContent = sgpa + ' / 10';
  document.getElementById('sgpa-pct').textContent = `≈ ${pct}% equivalent`;
  document.getElementById('sgpa-result').classList.add('visible');
}
let cgpaRowCount = 0; 
/**
 * @param {string} sgpa    
 * @param {string} credits 
 */
function addCgpaRow(sgpa = '', credits = '') {
  cgpaRowCount++;
  const id  = 'cgpa-' + cgpaRowCount;
  const div = document.createElement('div');
  div.className = 'sem-row';
  div.id        = id;
  div.innerHTML = `
    <input type="number" placeholder="SGPA (0–10)"    min="0" max="10" step="0.01" value="${sgpa}"/>
    <input type="number" placeholder="Total Credits"  min="0"                       value="${credits}"/>
    <button class="btn-icon" onclick="removeCgpaRow('${id}')" title="Remove row">✕</button>
  `;
  document.getElementById('cgpa-rows').appendChild(div);
}
function removeCgpaRow(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}
function calcCGPA() {
  const rows = document.querySelectorAll('#cgpa-rows .sem-row');
  let totalPoints  = 0;
  let totalCredits = 0;
  rows.forEach(row => {
    const inputs  = row.querySelectorAll('input');
    const sgpa    = parseFloat(inputs[0].value);
    const credits = parseFloat(inputs[1].value);
    if (!isNaN(sgpa) && !isNaN(credits) && credits > 0) {
      totalPoints  += sgpa * credits;
      totalCredits += credits;
    }
  });
  if (totalCredits === 0) {
    alert('Add at least one semester with valid SGPA and credits.');
    return;
  }
  const cgpa = (totalPoints / totalCredits).toFixed(2);
  const pct  = ((cgpa / 10) * 100).toFixed(1);
  document.getElementById('cgpa-val').textContent = cgpa + ' / 10';
  document.getElementById('cgpa-pct').textContent = `≈ ${pct}% equivalent`;
  document.getElementById('cgpa-result').classList.add('visible');
}
const FOCUS_SECONDS = 25 * 60; // 1500 s
const BREAK_SECONDS =  5 * 60; //  300 s
const RING_CIRCUMFERENCE = 2 * Math.PI * 90;
let pomoSecondsLeft = FOCUS_SECONDS;
let pomoIsRunning   = false;
let pomoIsFocus     = true;   
let pomoInterval    = null;
let pomoFocusCount  = 0;
let pomoBreakCount  = 0;
function pomoRender() {
  const total    = pomoIsFocus ? FOCUS_SECONDS : BREAK_SECONDS;
  const fraction = pomoSecondsLeft / total;
  const offset   = RING_CIRCUMFERENCE * (1 - fraction);
  const ring = document.getElementById('pomo-ring');
  ring.style.strokeDashoffset = offset;
  ring.style.stroke = pomoIsFocus ? 'var(--accent)' : 'var(--teal)';
  const m = String(Math.floor(pomoSecondsLeft / 60)).padStart(2, '0');
  const s = String(pomoSecondsLeft % 60).padStart(2, '0');
  document.getElementById('pomo-display').textContent = `${m}:${s}`;
  document.getElementById('pomo-mode').textContent    = pomoIsFocus ? 'Focus Session' : 'Break Session';
  document.getElementById('pomo-focus-count').textContent = pomoFocusCount;
  document.getElementById('pomo-break-count').textContent = pomoBreakCount;
}
function pomoStart() {
  if (pomoIsRunning) return; 
  pomoIsRunning = true;
  const startBtn = document.getElementById('pomo-start-btn');
  startBtn.textContent = ' Running…';
  startBtn.disabled    = true;
  pomoInterval = setInterval(() => {
    if (pomoSecondsLeft <= 0) {
      pomoPlaySound();
      if (pomoIsFocus) {
        pomoFocusCount++;
        pomoIsFocus     = false;
        pomoSecondsLeft = BREAK_SECONDS;
      } else {
        pomoBreakCount++;
        pomoIsFocus     = true;
        pomoSecondsLeft = FOCUS_SECONDS;
      }
    } else {
      pomoSecondsLeft--;
    }
    pomoRender();
  }, 1000);
}
function pomoPause() {
  clearInterval(pomoInterval);
  pomoIsRunning = false;
  const startBtn = document.getElementById('pomo-start-btn');
  startBtn.textContent = ' Resume';
  startBtn.disabled    = false;
}
function pomoReset() {
  clearInterval(pomoInterval);
  pomoIsRunning   = false;
  pomoIsFocus     = true;
  pomoSecondsLeft = FOCUS_SECONDS;

  const startBtn = document.getElementById('pomo-start-btn');
  startBtn.textContent = '▶ Start';
  startBtn.disabled    = false;

  pomoRender();
}
function pomoPlaySound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.2, 0.4].forEach(offset => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880; // A5 note
      osc.type            = 'sine';
      gain.gain.setValueAtTime(0.4, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.18);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime  + offset + 0.18);
    });
  } catch (e) {
  }
}
const TODO_KEY = 'scd_todos'; 
function getTodos() {
  try {
    return JSON.parse(localStorage.getItem(TODO_KEY)) || [];
  } catch {
    return [];
  }
}
function saveTodos(todos) {
  localStorage.setItem(TODO_KEY, JSON.stringify(todos));
}
function renderTodos() {
  const todos  = getTodos();
  const list   = document.getElementById('todo-list');
  const empty  = document.getElementById('todo-empty');
  const pending = todos.filter(t => !t.done).length;
  const done    = todos.filter(t =>  t.done).length;
  document.getElementById('todo-pending').textContent = pending;
  document.getElementById('todo-done').textContent    = done;
  Array.from(list.querySelectorAll('.todo-item')).forEach(el => el.remove());
  if (todos.length === 0) {
    empty.style.display = '';
    return;
  }
  empty.style.display = 'none';
  todos.forEach((todo, idx) => {
    const item = document.createElement('div');
    item.className = 'todo-item' + (todo.done ? ' done' : '');
    const check = document.createElement('div');
    check.className = 'todo-check' + (todo.done ? ' checked' : '');
    check.title     = todo.done ? 'Mark as pending' : 'Mark as done';
    check.onclick   = () => toggleTodo(idx);
    const text = document.createElement('div');
    text.className   = 'todo-text';
    text.textContent = todo.text;
    const del = document.createElement('button');
    del.className   = 'todo-delete';
    del.title       = 'Delete task';
    del.textContent = '✕';
    del.onclick     = () => deleteTodo(idx);

    item.append(check, text, del);
    list.appendChild(item);
  });
}
function addTodo() {
  const input = document.getElementById('todo-input');
  const text  = input.value.trim();
  if (!text) { input.focus(); return; }
  const todos = getTodos();
  todos.unshift({ text, done: false, created: Date.now() }); 
  saveTodos(todos);
  renderTodos();
  input.value = '';
  input.focus();
}
function toggleTodo(idx) {
  const todos = getTodos();
  todos[idx].done = !todos[idx].done;
  saveTodos(todos);
  renderTodos();
}
function deleteTodo(idx) {
  const todos = getTodos();
  todos.splice(idx, 1);
  saveTodos(todos);
  renderTodos();
}
(function init() {
  addSgpaRow('Math',        '4', '8.5');
  addSgpaRow('Physics',     '3', '7.0');
  addSgpaRow('Programming', '4', '9.0');
  addCgpaRow('8.2', '24');
  addCgpaRow('8.7', '22');
  pomoRender();
  renderTodos();
})();
