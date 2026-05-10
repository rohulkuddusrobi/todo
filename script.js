const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const taskCount = document.getElementById("task-count");
const clearCompletedButton = document.getElementById("clear-completed");
const emptyState = document.getElementById("empty-state");

const STORAGE_KEY = "simple-todo-app-tasks";

let tasks = loadTasks();

renderTasks();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = input.value.trim();
  if (!title) {
    input.focus();
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    completed: false,
  });

  input.value = "";
  saveTasks();
  renderTasks();
  input.focus();
});

list.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("button[data-action='delete']");
  if (deleteButton) {
    const { id } = deleteButton.dataset;
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    renderTasks();
    return;
  }

  const checkbox = event.target.closest("input[type='checkbox']");
  if (checkbox) {
    const { id } = checkbox.dataset;
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: checkbox.checked } : task,
    );
    saveTasks();
    renderTasks();
  }
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

function renderTasks() {
  list.replaceChildren();

  const activeCount = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = `${activeCount} ${activeCount === 1 ? "task" : "tasks"} left`;
  emptyState.classList.toggle("hidden", tasks.length > 0);

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = `todo-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.dataset.id = task.id;

    const label = document.createElement("label");
    label.textContent = task.title;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = task.id;
    deleteButton.setAttribute("aria-label", `Delete ${task.title}`);
    deleteButton.textContent = "Delete";

    item.append(checkbox, label, deleteButton);
    list.append(item);
  }
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
