
let tasks = JSON.parse(localStorage.getItem('tasko_tasks') || '[]');
let filter = 'all';
let selectedCat = 'Personal';

// Helper functions

const save = () => {
  localStorage.setItem('tasko_tasks', JSON.stringify(tasks));
};

const $ = (id) => {
  return document.getElementById(id);
};

// Toast message
function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => {
    t.classList.remove('show');
  }, 2200);
}

// Time format
function formatTime(ts) {
   const d = new Date(ts);
  return d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function priorityClass(cat) {
  if (cat === 'High') {
    return 'p-high';
  }
  if (cat === 'Work') {
    return 'p-medium';
  }
  return 'p-low';
}
 // Render tasks
function render() {
  const list = $('task-list');
  list.innerHTML = '';
  const visible = tasks.filter((t) => {
    if (filter === 'active') {
      return !t.done;
    }
    if (filter === 'done') {
      return t.done;
    }
    return true;
  });

// Empty state
  if (visible.length === 0) {
    list.innerHTML = `
      <div class="empty">
        <div class="icon">
          ${filter === 'done' ? '🎉' : '📋'}
        </div>
        <p>
          ${
            filter === 'done'
              ? 'No completed tasks yet.<br>Keep going!'
              : 'No tasks here.<br>Add one above to get started.'
          }
        </p>

      </div>
    `;
  }

  // Show tasks
  visible.forEach((task, i) => {
    const el = document.createElement('div');
    el.className = 'task-item' + (task.done ? ' done' : '');
    el.innerHTML = `
      <div class="checkBox">
        <input 
          type="checkbox"
          ${task.done ? 'checked' : ''}
          data-id="${task.id}"
          title="Mark complete"
        />
      </div>
      <div class="task-body">
        <div class="task-text">
          ${escHtml(task.text)}
        </div>
        <div class="task-meta">
          <span class="priority-dot ${priorityClass(task.cat)}"></span>
          <span class="task-cat">
            ${task.cat}
          </span>
          <span class="task-time">
            ${formatTime(task.ts)}
          </span>
        </div>
      </div>
      <button 
        class="btn-del"
        data-id="${task.id}"
        title="Delete"
      >
        ✕
      </button>
    `;
    list.appendChild(el);
  });

// Stats
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  $('totalTasks').textContent = total;
  $('doneTasks').textContent = done;
  $('leftTasks').textContent = total - done;

// Progress bar

  $('progress-bar').style.width =
    total ? (done / total) * 100 + '%' : '0%';
}

// Escape html
function escHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

}

// Add task
function addTask() {
  const input = $('task-input');
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  tasks.unshift({
    id: Date.now(),
    text: text,
    cat: selectedCat,
    done: false,
    ts: Date.now()
  });

  save();

  render();
  input.value = '';
  input.focus();
  showToast('✦ Task added!');

}

// Add button click
$('add-btn').addEventListener('click', addTask);

// Enter key press

$('task-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    addTask();
  }
});

// Category buttons

document.querySelectorAll('.category-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.category-btn').forEach((b) => {
      b.classList.remove('active');
    });
    btn.classList.add('active');
    selectedCat = btn.dataset.cat;
 });
});

// Filter buttons

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((b) => {
      b.classList.remove('active');
    });
    btn.classList.add('active');
    filter = btn.dataset.filter;
    render();
 });
});

// Clear completed tasks

$('clear-done').addEventListener('click', () => {
  const removed = tasks.filter((t) => t.done).length;
    if (!removed) {
  showToast('No completed tasks to clear.');
   return;
}
 tasks = tasks.filter((t) => !t.done);
 save();
 render();
showToast(
    `🗑 Cleared ${removed} task${removed > 1 ? 's' : ''}`
  );
});

// Checkbox event

$('task-list').addEventListener('change', (e) => {
  if (e.target.type === 'checkbox') {
    const id = +e.target.dataset.id;
    const task = tasks.find((t) => t.id === id);
    if (task) {
      task.done = e.target.checked;
      save();
      render();

    }
    showToast(
      e.target.checked
        ? '✅ Nice work!'
        : '↩ Marked active'
    );
  }
});


// Del button event
$('task-list').addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-del');
  if (btn) {
    const id = +btn.dataset.id;
    tasks = tasks.filter((t) => t.id !== id);
    save();
    render();
    showToast('Task removed.');
  }
});

// Initial render

render();