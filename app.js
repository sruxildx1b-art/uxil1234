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

// 이벤트 리스너 등록
function setupEventListeners() {
  const taskInput = document.getElementById('task-input');
  const addBtn = document.getElementById('add-btn');
  const categorySelect = document.getElementById('category-select');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const taskList = document.getElementById('task-list');

  // 추가 버튼 클릭
  addBtn.addEventListener('click', () => {
    const text = taskInput.value;
    const category = categorySelect.value;
    addTask(text, category);
    renderTasks(currentFilter);
    updateProgress();
    taskInput.value = '';
    taskInput.focus();
  });

  // input에서 Enter 키
  taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const text = taskInput.value;
      const category = categorySelect.value;
      addTask(text, category);
      renderTasks(currentFilter);
      updateProgress();
      taskInput.value = '';
      taskInput.focus();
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

  // 체크박스, 삭제 버튼 이벤트 (event delegation)
  taskList.addEventListener('change', (e) => {
    if (e.target.classList.contains('task-checkbox')) {
      const taskId = e.target.closest('.task-item').getAttribute('data-id');
      toggleComplete(taskId);
      renderTasks(currentFilter);
      updateProgress();
    }
  });

  taskList.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
      const taskId = e.target.closest('.task-item').getAttribute('data-id');
      deleteTask(taskId);
      renderTasks(currentFilter);
      updateProgress();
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

  if (progressFill) {
    progressFill.style.width = percentage + '%';
  }

  if (progressText) {
    progressText.textContent = `${completed}/${total} 완료`;
  }
}

document.addEventListener('DOMContentLoaded', function() {
  tasks = loadTasks();
  renderTasks(currentFilter);
  updateProgress();
  setupEventListeners();
  console.log('앱 초기화 완료');
});
