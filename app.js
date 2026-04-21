// 전역 상태
let tasks = [];
let currentFilter = '전체';

// loadTasks() - localStorage에서 할일 목록 불러오기
function loadTasks() {
  try {
    const stored = localStorage.getItem('todo-tasks');
    if (!stored) {
      return [];
    }
    return JSON.parse(stored);
  } catch (e) {
    console.error('localStorage 파싱 실패:', e);
    return [];
  }
}

// saveTasks(tasks) - 할일 목록을 localStorage에 저장
function saveTasks(tasksToSave) {
  localStorage.setItem('todo-tasks', JSON.stringify(tasksToSave));
}

// addTask(text, category) - 새 할일 추가
function addTask(text, category) {
  const trimmedText = text.trim();
  if (!trimmedText) {
    return;
  }

  const newTask = {
    id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
    text: trimmedText,
    category: category,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.push(newTask);
  saveTasks(tasks);
}

// deleteTask(id) - id로 해당 task 찾아 배열에서 제거
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks(tasks);
}

// toggleComplete(id) - id로 해당 task의 completed 값을 반전
function toggleComplete(id) {
  const task = tasks.find(task => task.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks(tasks);
  }
}

// renderTasks(filterCategory) - 할일 목록을 화면에 렌더링
function renderTasks(filterCategory = '전체') {
  const taskList = document.getElementById('task-list');
  taskList.innerHTML = '';

  let filteredTasks = tasks;
  if (filterCategory !== '전체') {
    filteredTasks = tasks.filter(task => task.category === filterCategory);
  }

  if (filteredTasks.length === 0) {
    taskList.innerHTML = '<li class="empty-state">할일이 없어요 🎉</li>';
    return;
  }

  filteredTasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('data-id', task.id);

    li.innerHTML = `
      <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
      <span class="task-text">${task.text}</span>
      <span class="category-badge category-${task.category}">${task.category}</span>
      <button class="edit-btn">✏️</button>
      <button class="delete-btn">🗑️</button>
    `;

    taskList.appendChild(li);
  });
}

// shake 애니메이션 처리
function shakeInput(input) {
  input.classList.add('shake');
  setTimeout(() => {
    input.classList.remove('shake');
  }, 400);
}

// 이벤트 리스너 등록
function setupEventListeners() {
  const taskInput = document.getElementById('task-input');
  const addBtn = document.getElementById('add-btn');
  const categorySelect = document.getElementById('category-select');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const taskList = document.getElementById('task-list');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');

  // 추가 로직 (재사용)
  function handleAddTask() {
    const text = taskInput.value;
    const category = categorySelect.value;

    if (!text.trim()) {
      shakeInput(taskInput);
      return;
    }

    addTask(text, category);
    renderTasks(currentFilter);
    updateProgress();
    taskInput.value = '';
    taskInput.focus();
  }

  // 추가 버튼 클릭
  addBtn.addEventListener('click', handleAddTask);

  // input에서 Enter 키
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  });

  // 필터 탭 클릭
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      currentFilter = e.target.getAttribute('data-filter');
      renderTasks(currentFilter);
    });
  });

  // 체크박스, 삭제, 편집 버튼 이벤트 (event delegation)
  taskList.addEventListener('change', (e) => {
    if (e.target.classList.contains('task-checkbox')) {
      const taskId = e.target.closest('.task-item').getAttribute('data-id');
      toggleComplete(taskId);
      renderTasks(currentFilter);
      updateProgress();
    }
  });

  taskList.addEventListener('click', (e) => {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    const taskId = taskItem.getAttribute('data-id');

    if (e.target.classList.contains('delete-btn')) {
      deleteTask(taskId);
      renderTasks(currentFilter);
      updateProgress();
    } else if (e.target.classList.contains('edit-btn')) {
      editTask(taskId);
    }
  });

  // 완료 항목 일괄 삭제
  if (clearCompletedBtn) {
    clearCompletedBtn.addEventListener('click', () => {
      tasks = tasks.filter(t => !t.completed);
      saveTasks(tasks);
      renderTasks(currentFilter);
      updateProgress();
    });
  }

  // 초기 포커스
  taskInput.focus();
}

// editTask(id) - 인라인 편집
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const taskItem = document.querySelector(`[data-id="${id}"]`);
  const taskText = taskItem.querySelector('.task-text');
  const categoryBadge = taskItem.querySelector('.category-badge');

  // input 생성
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'edit-input';
  input.value = task.text;

  // category select 생성
  const select = document.createElement('select');
  select.className = 'edit-select';
  ['업무', '개인', '공부'].forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    if (cat === task.category) option.selected = true;
    select.appendChild(option);
  });

  // 기존 요소 교체
  taskText.replaceWith(input);
  categoryBadge.replaceWith(select);

  input.focus();
  input.select();

  // 저장 함수
  function saveEdit() {
    const newText = input.value.trim();
    const newCategory = select.value;

    if (newText) {
      task.text = newText;
      task.category = newCategory;
      saveTasks(tasks);
      renderTasks(currentFilter);
    } else {
      renderTasks(currentFilter);
    }
  }

  // 이벤트 리스너
  input.addEventListener('blur', saveEdit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      renderTasks(currentFilter);
    }
  });
}

// updateProgress() - 진행률 계산 및 표시
function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  const progressFill = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');

  if (progressFill) {
    progressFill.style.width = percentage + '%';
    // 100% 시 초록색으로 변경
    if (percentage === 100 && total > 0) {
      progressFill.style.backgroundColor = '#10B981';
    } else {
      progressFill.style.backgroundColor = '';
    }
  }

  if (progressText) {
    if (total === 0) {
      progressText.textContent = '할일을 추가해보세요';
    } else if (percentage === 100) {
      progressText.textContent = '🎉 모두 완료했어요!';
    } else {
      progressText.textContent = `${completed}/${total} 완료 (${percentage}%)`;
    }
  }

  // 완료 항목이 없으면 버튼 비활성화
  if (clearCompletedBtn) {
    clearCompletedBtn.disabled = completed === 0;
  }
}

document.addEventListener('DOMContentLoaded', function() {
  tasks = loadTasks();
  renderTasks(currentFilter);
  updateProgress();
  setupEventListeners();
  console.log('앱 초기화 완료');
});
