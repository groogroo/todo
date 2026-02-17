(function () {
  'use strict';

  const STORAGE_KEY = 'todo-app-items';

  const modal = document.getElementById('modalOverlay');
  const btnAddTodo = document.getElementById('btnAddTodo');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const btnCancel = document.getElementById('btnCancel');
  const form = document.getElementById('todoForm');
  const todayListEl = document.getElementById('todayTodoList');
  const allListEl = document.getElementById('allTodoList');
  const detailModal = document.getElementById('detailModalOverlay');
  const btnCloseDetailModal = document.getElementById('btnCloseDetailModal');
  const btnCloseDetail = document.getElementById('btnCloseDetail');
  const detailTitleEl = document.getElementById('detailTitle');
  const detailDetailEl = document.getElementById('detailDetail');
  const detailDateEl = document.getElementById('detailDate');
  const btnEditTodo = document.getElementById('btnEditTodo');
  const btnToggleComplete = document.getElementById('btnToggleComplete');
  const modalTitleEl = document.getElementById('modalTitle');
  const btnSubmitTodo = document.getElementById('btnSubmitTodo');
  const btnListView = document.getElementById('btnListView');
  const btnCalendarView = document.getElementById('btnCalendarView');
  const listViewContainer = document.getElementById('listViewContainer');
  const calendarViewContainer = document.getElementById('calendarViewContainer');
  const calendarGrid = document.getElementById('calendarGrid');
  const calendarMonthYear = document.getElementById('calendarMonthYear');
  const btnPrevMonth = document.getElementById('btnPrevMonth');
  const btnNextMonth = document.getElementById('btnNextMonth');
  const dateTodosModal = document.getElementById('dateTodosModalOverlay');
  const dateTodosModalTitle = document.getElementById('dateTodosModalTitle');
  const dateTodosList = document.getElementById('dateTodosList');
  const dateTodosEmpty = document.getElementById('dateTodosEmpty');
  const btnCloseDateTodosModal = document.getElementById('btnCloseDateTodosModal');
  const btnCloseDateTodos = document.getElementById('btnCloseDateTodos');
  const btnAddDateTodo = document.getElementById('btnAddDateTodo');
  const btnFilterAll = document.getElementById('btnFilterAll');
  const btnFilterCompleted = document.getElementById('btnFilterCompleted');
  const btnFilterIncomplete = document.getElementById('btnFilterIncomplete');
  const filterButtons = document.querySelector('.filter-buttons');

  let editingTodoId = null;
  let currentDetailTodoId = null;
  let currentView = 'list';
  let currentCalendarDate = new Date();
  let currentDateTodosDateStr = null;
  let currentFilter = 'all';

  function getTodayString() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveTodos(todos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function openModal() {
    editingTodoId = null;
    modalTitleEl.textContent = '새 할 일 추가';
    btnSubmitTodo.textContent = '추가하기';
    const dateInput = document.getElementById('todoDate');
    dateInput.value = getTodayString();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('todoTitle').focus();
  }

  function openAddModalForDate(dateStr) {
    editingTodoId = null;
    modalTitleEl.textContent = '새 할 일 추가';
    btnSubmitTodo.textContent = '추가하기';
    form.reset();
    const dateInput = document.getElementById('todoDate');
    dateInput.value = dateStr;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('todoTitle').focus();
  }

  function openEditModal(todo) {
    editingTodoId = todo.id;
    modalTitleEl.textContent = '할 일 수정';
    btnSubmitTodo.textContent = '수정하기';
    document.getElementById('todoTitle').value = todo.title || '';
    document.getElementById('todoDetail').value = todo.detail || '';
    document.getElementById('todoDate').value = todo.date || getTodayString();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.getElementById('todoTitle').focus();
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    form.reset();
    editingTodoId = null;
    modalTitleEl.textContent = '새 할 일 추가';
    btnSubmitTodo.textContent = '추가하기';
  }

  function setDetailModalContent(todo) {
    detailTitleEl.textContent = todo.title || '';
    detailDetailEl.textContent = todo.detail || '';
    detailDateEl.textContent = formatDisplayDate(todo.date) || '';
    btnToggleComplete.textContent = (todo.completed === true) ? '미완료 변경' : '완료하기';
  }

  function openDetailModal(todo) {
    currentDetailTodoId = todo.id;
    setDetailModalContent(todo);
    detailModal.classList.add('is-open');
    detailModal.setAttribute('aria-hidden', 'false');
  }

  function closeDetailModal() {
    detailModal.classList.remove('is-open');
    detailModal.setAttribute('aria-hidden', 'true');
  }

  function renderDateTodosModal(dateStr) {
    const todos = loadTodos().filter(function (t) { return t.date === dateStr; });
    dateTodosList.innerHTML = '';

    todos.sort(function (a, b) {
      // 같은 날짜 내에서는 최신 생성(큰 id) 우선
      return (b.id || 0) - (a.id || 0);
    });

    todos.forEach(function (todo) {
      const li = document.createElement('li');
      li.className = 'date-todos-item' + (todo.completed ? ' completed' : '');
      li.setAttribute('data-todo-id', String(todo.id));
      li.innerHTML =
        '<div class="date-todos-item-content">' +
          '<div class="date-todos-item-title">' + escapeHtml(todo.title) + '</div>' +
          '<div class="date-todos-item-meta">' + (todo.completed ? '완료' : '미완료') + '</div>' +
        '</div>' +
        '<div class="date-todos-item-actions">' +
          '<button type="button" class="btn btn-complete-small" data-action="complete">' +
            (todo.completed ? '미완료' : '완료') +
          '</button>' +
          '<button type="button" class="btn btn-delete-small" data-action="delete">삭제</button>' +
        '</div>';
      dateTodosList.appendChild(li);
    });

    dateTodosEmpty.classList.toggle('visible', todos.length === 0);
  }

  function openDateTodosModal(dateStr) {
    currentDateTodosDateStr = dateStr;
    dateTodosModalTitle.textContent = formatDisplayDateWithoutWeekday(dateStr) + ' 할 일 목록';
    renderDateTodosModal(dateStr);
    dateTodosModal.classList.add('is-open');
    dateTodosModal.setAttribute('aria-hidden', 'false');
  }

  function closeDateTodosModal() {
    dateTodosModal.classList.remove('is-open');
    dateTodosModal.setAttribute('aria-hidden', 'true');
    currentDateTodosDateStr = null;
  }

  function refreshDateTodosModalIfOpen() {
    if (!dateTodosModal.classList.contains('is-open')) return;
    if (!currentDateTodosDateStr) return;
    renderDateTodosModal(currentDateTodosDateStr);
  }

  function formatDisplayDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
    return date.toLocaleDateString('ko-KR', options);
  }

  function formatDisplayDateWithoutWeekday(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('ko-KR', options);
  }

  function createTodoItem(todo, isToday, showButtons) {
    const li = document.createElement('li');
    li.setAttribute('data-todo-id', String(todo.id));
    li.classList.add('todo-item-clickable');
    if (todo.completed) li.classList.add('todo-item--completed');
    const dateClass = isToday ? 'todo-item-date today' : 'todo-item-date';
    
    const buttonsHtml = showButtons
      ? '<div class="todo-item-actions">' +
          '<button type="button" class="btn btn-complete-small" data-action="complete">' +
            (todo.completed ? '미완료' : '완료') +
          '</button>' +
          '<button type="button" class="btn btn-delete-small" data-action="delete">삭제</button>' +
        '</div>'
      : '';
    
    li.innerHTML =
      '<div class="todo-item-content">' +
        '<div class="todo-item-title">' + escapeHtml(todo.title) + '</div>' +
        (todo.detail
          ? '<div class="todo-item-detail">' + escapeHtml(todo.detail) + '</div>'
          : '') +
        '<div class="' + dateClass + '">' + escapeHtml(formatDisplayDate(todo.date)) + '</div>' +
      '</div>' +
      buttonsHtml;
    return li;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function renderLists() {
    const todos = loadTodos();
    const todayStr = getTodayString();

    const todayTodos = todos.filter(function (t) {
      return t.date === todayStr;
    });
    
    // 필터 적용
    let filteredTodos = todos;
    if (currentFilter === 'completed') {
      filteredTodos = todos.filter(function (t) {
        return t.completed === true;
      });
    } else if (currentFilter === 'incomplete') {
      filteredTodos = todos.filter(function (t) {
        return t.completed !== true;
      });
    }
    
    const sortedAll = filteredTodos.slice().sort(function (a, b) {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return (b.id || 0) - (a.id || 0);
    });

    todayListEl.innerHTML = '';
    todayTodos.forEach(function (todo) {
      todayListEl.appendChild(createTodoItem(todo, true, true));
    });
    todayListEl.classList.toggle('has-items', todayTodos.length > 0);

    allListEl.innerHTML = '';
    sortedAll.forEach(function (todo) {
      allListEl.appendChild(createTodoItem(todo, todo.date === todayStr, true));
    });
    allListEl.classList.toggle('has-items', sortedAll.length > 0);
    
    if (currentView === 'calendar') {
      renderCalendar();
    }
  }

  function addTodo(title, detail, date) {
    const todos = loadTodos();
    const newTodo = {
      id: Date.now(),
      title: title.trim(),
      detail: (detail || '').trim(),
      date: date,
      completed: false
    };
    todos.push(newTodo);
    saveTodos(todos);
    renderLists();
    if (currentView === 'calendar') {
      renderCalendar();
    }
    refreshDateTodosModalIfOpen();
  }

  function updateTodo(id, title, detail, date) {
    const todos = loadTodos();
    const todo = todos.find(function (t) { return t.id === id; });
    if (!todo) return;
    todo.title = title.trim();
    todo.detail = (detail || '').trim();
    todo.date = date;
    saveTodos(todos);
    renderLists();
    if (currentView === 'calendar') {
      renderCalendar();
    }
    refreshDateTodosModalIfOpen();
  }

  function toggleTodoCompleted(id) {
    const todos = loadTodos();
    const todo = todos.find(function (t) { return t.id === id; });
    if (!todo) return;
    todo.completed = !todo.completed;
    saveTodos(todos);
    renderLists();
    if (currentView === 'calendar') {
      renderCalendar();
    }
    refreshDateTodosModalIfOpen();
    return todo;
  }

  function deleteTodo(id) {
    if (!confirm('정말 삭제하시겠습니까?')) return;
    const todos = loadTodos();
    const filtered = todos.filter(function (t) { return t.id !== id; });
    saveTodos(filtered);
    renderLists();
    if (currentView === 'calendar') {
      renderCalendar();
    }
    refreshDateTodosModalIfOpen();
    if (currentDetailTodoId === id) {
      closeDetailModal();
    }
  }

  function switchView(view) {
    currentView = view;
    if (view === 'list') {
      listViewContainer.style.display = 'block';
      calendarViewContainer.style.display = 'none';
      btnListView.classList.add('active');
      btnCalendarView.classList.remove('active');
      if (filterButtons) filterButtons.style.display = 'flex';
      renderLists();
    } else {
      listViewContainer.style.display = 'none';
      calendarViewContainer.style.display = 'block';
      btnListView.classList.remove('active');
      btnCalendarView.classList.add('active');
      if (filterButtons) filterButtons.style.display = 'none';
      renderCalendar();
    }
  }

  function renderCalendar() {
    const todos = loadTodos();
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    
    calendarMonthYear.textContent = year + '년 ' + (month + 1) + '월';
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const todayStr = getTodayString();
    const today = new Date();
    
    calendarGrid.innerHTML = '';
    
    const weekDays = ['일', '월', '화', '수', '목', '금', '토'];
    weekDays.forEach(function (day) {
      const dayHeader = document.createElement('div');
      dayHeader.className = 'calendar-day-header';
      dayHeader.textContent = day;
      calendarGrid.appendChild(dayHeader);
    });
    
    const currentDate = new Date(startDate);
    for (let i = 0; i < 42; i++) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell';
      
      const dateStr = currentDate.getFullYear() + '-' +
        String(currentDate.getMonth() + 1).padStart(2, '0') + '-' +
        String(currentDate.getDate()).padStart(2, '0');
      
      const isCurrentMonth = currentDate.getMonth() === month;
      const isToday = dateStr === todayStr;
      
      if (!isCurrentMonth) {
        cell.classList.add('calendar-day-other-month');
      }
      if (isToday) {
        cell.classList.add('calendar-day-today');
      }
      
      const dayNumber = document.createElement('div');
      dayNumber.className = 'calendar-day-number';
      dayNumber.textContent = currentDate.getDate();
      cell.appendChild(dayNumber);
      
      const dayTodos = todos.filter(function (t) { return t.date === dateStr; });
      if (dayTodos.length > 0) {
        const todosContainer = document.createElement('div');
        todosContainer.className = 'calendar-day-todos';
        dayTodos.slice(0, 3).forEach(function (todo) {
          const todoItem = document.createElement('div');
          todoItem.className = 'calendar-todo-item' + (todo.completed ? ' completed' : '');
          todoItem.textContent = todo.title;
          todoItem.setAttribute('data-todo-id', String(todo.id));
          todosContainer.appendChild(todoItem);
        });
        if (dayTodos.length > 3) {
          const more = document.createElement('div');
          more.className = 'calendar-todo-more';
          more.textContent = '+' + (dayTodos.length - 3);
          todosContainer.appendChild(more);
        }
        cell.appendChild(todosContainer);
      }
      
      cell.setAttribute('data-date', dateStr);
      calendarGrid.appendChild(cell);
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }

  function navigateMonth(direction) {
    if (direction === 'prev') {
      currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    } else {
      currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    }
    renderCalendar();
  }

  btnAddTodo.addEventListener('click', openModal);
  btnCloseModal.addEventListener('click', closeModal);
  btnCancel.addEventListener('click', closeModal);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (detailModal.classList.contains('is-open')) closeDetailModal();
    else if (dateTodosModal.classList.contains('is-open')) closeDateTodosModal();
    else if (modal.classList.contains('is-open')) closeModal();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const title = document.getElementById('todoTitle').value.trim();
    const date = document.getElementById('todoDate').value;
    if (!title || !date) return;
    const detail = document.getElementById('todoDetail').value;
    if (editingTodoId !== null) {
      updateTodo(editingTodoId, title, detail, date);
      closeModal();
      closeDetailModal();
    } else {
      addTodo(title, detail, date);
      closeModal();
    }
  });

  function handleTodoItemClick(e) {
    const button = e.target.closest('button[data-action]');
    if (button) {
      e.stopPropagation();
      const li = button.closest('li[data-todo-id]');
      if (!li) return;
      const id = Number(li.getAttribute('data-todo-id'));
      const action = button.getAttribute('data-action');
      if (action === 'complete') {
        toggleTodoCompleted(id);
      } else if (action === 'delete') {
        deleteTodo(id);
      }
      return;
    }
    
    const li = e.target.closest('li[data-todo-id]');
    if (!li) return;
    const id = Number(li.getAttribute('data-todo-id'));
    const todos = loadTodos();
    const todo = todos.find(function (t) { return t.id === id; });
    if (todo) openDetailModal(todo);
  }

  btnEditTodo.addEventListener('click', function () {
    if (currentDetailTodoId == null) return;
    const todos = loadTodos();
    const todo = todos.find(function (t) { return t.id === currentDetailTodoId; });
    if (!todo) return;
    closeDetailModal();
    openEditModal(todo);
  });

  btnToggleComplete.addEventListener('click', function () {
    if (currentDetailTodoId == null) return;
    const updated = toggleTodoCompleted(currentDetailTodoId);
    if (updated) setDetailModalContent(updated);
  });

  const btnDeleteTodo = document.getElementById('btnDeleteTodo');
  btnDeleteTodo.addEventListener('click', function () {
    if (currentDetailTodoId == null) return;
    deleteTodo(currentDetailTodoId);
  });

  todayListEl.addEventListener('click', handleTodoItemClick);
  allListEl.addEventListener('click', handleTodoItemClick);

  btnCloseDetailModal.addEventListener('click', closeDetailModal);
  btnCloseDetail.addEventListener('click', closeDetailModal);
  detailModal.addEventListener('click', function (e) {
    if (e.target === detailModal) closeDetailModal();
  });

  btnCloseDateTodosModal.addEventListener('click', closeDateTodosModal);
  btnCloseDateTodos.addEventListener('click', closeDateTodosModal);
  dateTodosModal.addEventListener('click', function (e) {
    if (e.target === dateTodosModal) closeDateTodosModal();
  });

  btnAddDateTodo.addEventListener('click', function () {
    const targetDate = currentDateTodosDateStr || getTodayString();
    openAddModalForDate(targetDate);
  });

  btnListView.addEventListener('click', function () {
    switchView('list');
  });

  btnCalendarView.addEventListener('click', function () {
    switchView('calendar');
  });

  function setFilter(filter) {
    currentFilter = filter;
    btnFilterAll.classList.toggle('active', filter === 'all');
    btnFilterCompleted.classList.toggle('active', filter === 'completed');
    btnFilterIncomplete.classList.toggle('active', filter === 'incomplete');
    renderLists();
  }

  btnFilterAll.addEventListener('click', function () {
    setFilter('all');
  });

  btnFilterCompleted.addEventListener('click', function () {
    setFilter('completed');
  });

  btnFilterIncomplete.addEventListener('click', function () {
    setFilter('incomplete');
  });

  btnPrevMonth.addEventListener('click', function () {
    navigateMonth('prev');
  });

  btnNextMonth.addEventListener('click', function () {
    navigateMonth('next');
  });

  calendarGrid.addEventListener('click', function (e) {
    const todoItem = e.target.closest('.calendar-todo-item');
    if (todoItem) {
      const id = Number(todoItem.getAttribute('data-todo-id'));
      const todos = loadTodos();
      const todo = todos.find(function (t) { return t.id === id; });
      if (todo) openDetailModal(todo);
      return;
    }

    const dayNumber = e.target.closest('.calendar-day-number');
    if (dayNumber) {
      const cell = dayNumber.closest('.calendar-day-cell');
      if (!cell) return;
      const dateStr = cell.getAttribute('data-date');
      if (!dateStr) return;
      openAddModalForDate(dateStr);
      return;
    }

    const cell = e.target.closest('.calendar-day-cell');
    if (cell) {
      const dateStr = cell.getAttribute('data-date');
      if (!dateStr) return;
      openDateTodosModal(dateStr);
      return;
    }
  });

  dateTodosList.addEventListener('click', function (e) {
    const button = e.target.closest('button[data-action]');
    if (button) {
      e.stopPropagation();
      const li = button.closest('li[data-todo-id]');
      if (!li) return;
      const id = Number(li.getAttribute('data-todo-id'));
      const action = button.getAttribute('data-action');
      if (action === 'complete') {
        toggleTodoCompleted(id);
        refreshDateTodosModalIfOpen();
      } else if (action === 'delete') {
        deleteTodo(id);
        refreshDateTodosModalIfOpen();
      }
      return;
    }
    
    const item = e.target.closest('li[data-todo-id]');
    if (!item) return;
    const id = Number(item.getAttribute('data-todo-id'));
    const todos = loadTodos();
    const todo = todos.find(function (t) { return t.id === id; });
    if (todo) {
      openDetailModal(todo);
    }
  });

  renderLists();
})();
