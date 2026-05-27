 let tasks = JSON.parse(localStorage.getItem('eclipseTasks') || '[]');
  let filter = 'all';
  let priority = 'low';

  function save() {
    localStorage.setItem('eclipseTasks', JSON.stringify(tasks));
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function updateStats() {
    const total   = tasks.length;
    const done    = tasks.filter(t => t.done).length;
    const pending = total - done;
    const pct     = total ? Math.round((done / total) * 100) : 0;

    document.getElementById('totalCount').textContent   = total;
    document.getElementById('pendingCount').textContent = pending;
    document.getElementById('doneCount').textContent    = done;
    document.getElementById('progressPct').textContent  = pct + '%';
    document.getElementById('progressFill').style.width = pct + '%';
  }

  function render() {
    const list = document.getElementById('taskList');
    const empty = document.getElementById('emptyState');

    let visible = tasks;
    if (filter === 'pending') visible = tasks.filter(t => !t.done);
    if (filter === 'done')    visible = tasks.filter(t => t.done);

    list.innerHTML = '';

    if (visible.length === 0) {
      empty.classList.add('visible');
    } else {
      empty.classList.remove('visible');
    }

    const sorted = [...visible].sort((a, b) => a.done - b.done);

    sorted.forEach(task => {
      const card = document.createElement('div');
      card.className = 'task-card' + (task.done ? ' done' : '');
      card.dataset.id = task.id;

      card.innerHTML = `
        <label class="check-wrap">
          <input type="checkbox" ${task.done ? 'checked' : ''} />
          <span class="check-box">
            <svg viewBox="0 0 24 24" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </span>
        </label>
        <span class="priority-dot ${task.priority}"></span>
        <span class="task-text">${escapeHTML(task.text)}</span>
        <button class="del-btn" aria-label="Remover">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14H6L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4h6v2"/>
          </svg>
        </button>
      `;

      // Marcar como concluida
      card.querySelector('input[type="checkbox"]').addEventListener('change', () => {
        toggleDone(task.id);
      });

      // Deletar as tarefas
      card.querySelector('.del-btn').addEventListener('click', () => {
        removeTask(card, task.id);
      });

      list.appendChild(card);
    });

    updateStats();
  }

  function escapeHTML(str) {
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function addTask() {
    const input = document.getElementById('taskInput');
    const text = input.value.trim();
    if (!text) {
      input.focus();
      input.style.borderColor = 'rgba(224,92,126,.6)';
      setTimeout(() => input.style.borderColor = '', 700);
      return;
    }

    const task = {
      id: Date.now(),
      text,
      done: false,
      priority,
      createdAt: new Date().toISOString()
    };

    tasks.unshift(task);
    save();
    render();
    input.value = '';
    input.focus();
    showToast('✓ Tarefa adicionada');
  }

  function toggleDone(id) {
    tasks = tasks.map(t => t.id === id ? {...t, done: !t.done} : t);
    save();
    render();
  }

  function removeTask(card, id) {
    card.classList.add('removing');
    card.addEventListener('animationend', () => {
      tasks = tasks.filter(t => t.id !== id);
      save();
      render();
    }, { once: true });
    showToast('Tarefa removida');
  }

  document.getElementById('addBtn').addEventListener('click', addTask);

  document.getElementById('taskInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask();
  });

  // Filtros
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      render();
    });
  });

  // Seletor de prioridades
  document.querySelectorAll('.prio-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.prio-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      priority = chip.dataset.p;
    });
  });

  // Parte de limpar tarefas concluídas
  document.getElementById('clearDone').addEventListener('click', () => {
    const count = tasks.filter(t => t.done).length;
    if (!count) { showToast('Sem tarefas concluídas!'); return; }
    tasks = tasks.filter(t => !t.done);
    save();
    render();
    showToast(`${count} tarefa(s) removida(s)`);
  });

  /* ── INIT ── */
  render();