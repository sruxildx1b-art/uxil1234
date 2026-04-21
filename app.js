// 전역 상태
let tasks = [];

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

document.addEventListener('DOMContentLoaded', function() {
  tasks = loadTasks();
  console.log('로드된 할일:', tasks);
});
