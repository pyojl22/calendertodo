const STORAGE_KEY = "simple_todos_v1";

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const filters = document.getElementById("filters");
const clearCompletedBtn = document.getElementById("clear-completed");
const remainingCount = document.getElementById("remaining-count");

let todos = loadTodos();
let currentFilter = "all";
let editingId = null;

render();

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();

  if (!text) return;

  todos.unshift({
    id: crypto.randomUUID(),
    text,
    completed: false,
  });

  todoInput.value = "";
  saveTodos();
  render();
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;

  currentFilter = button.dataset.filter;

  [...filters.querySelectorAll("button")].forEach((item) =>
    item.classList.remove("active")
  );
  button.classList.add("active");

  render();
});

todoList.addEventListener("click", (event) => {
  const editButton = event.target.closest(".edit-btn");
  if (editButton) {
    editingId = editButton.dataset.id;
    render();
    return;
  }

  const saveButton = event.target.closest(".save-btn");
  if (saveButton) {
    const { id } = saveButton.dataset;
    submitEdit(id);
    return;
  }

  const cancelButton = event.target.closest(".cancel-btn");
  if (cancelButton) {
    editingId = null;
    render();
    return;
  }

  const deleteButton = event.target.closest(".delete-btn");
  if (!deleteButton) return;

  const { id } = deleteButton.dataset;
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  render();
});

todoList.addEventListener("change", (event) => {
  const editInput = event.target.closest(".edit-input");
  if (editInput) return;

  const checkbox = event.target.closest("input[type='checkbox']");
  if (!checkbox) return;

  const { id } = checkbox.dataset;
  const target = todos.find((todo) => todo.id === id);
  if (!target) return;

  target.completed = checkbox.checked;
  saveTodos();
  render();
});

clearCompletedBtn.addEventListener("click", () => {
  if (editingId) editingId = null;
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
});

todoList.addEventListener("keydown", (event) => {
  const editInput = event.target.closest(".edit-input");
  if (!editInput) return;

  if (event.key === "Enter") {
    event.preventDefault();
    submitEdit(editInput.dataset.id);
  } else if (event.key === "Escape") {
    editingId = null;
    render();
  }
});

function render() {
  const filteredTodos = todos.filter((todo) => {
    if (currentFilter === "active") return !todo.completed;
    if (currentFilter === "completed") return todo.completed;
    return true;
  });

  if (filteredTodos.length === 0) {
    todoList.innerHTML = `<li class="todo-item"><span class="todo-text">항목이 없습니다.</span></li>`;
  } else {
    todoList.innerHTML = filteredTodos
      .map(
        (todo) => `
        <li class="todo-item ${todo.completed ? "completed" : ""}">
          <div class="todo-left">
            <input type="checkbox" data-id="${todo.id}" ${
          todo.completed ? "checked" : ""
        } />
            ${
              editingId === todo.id
                ? `<input
                    class="edit-input"
                    data-id="${todo.id}"
                    type="text"
                    maxlength="100"
                    value="${escapeHtmlAttribute(todo.text)}"
                  />`
                : `<span class="todo-text">${escapeHtml(todo.text)}</span>`
            }
          </div>
          <div class="todo-actions">
            ${
              editingId === todo.id
                ? `<button class="save-btn" data-id="${todo.id}" type="button">저장</button>
                   <button class="cancel-btn" type="button">취소</button>`
                : `<button class="edit-btn" data-id="${todo.id}" type="button">수정</button>`
            }
            <button class="delete-btn" data-id="${todo.id}" type="button">삭제</button>
          </div>
        </li>
      `
      )
      .join("");
  }

  if (editingId) {
    const activeEditInput = todoList.querySelector(`.edit-input[data-id="${editingId}"]`);
    if (activeEditInput) {
      activeEditInput.focus();
      activeEditInput.setSelectionRange(
        activeEditInput.value.length,
        activeEditInput.value.length
      );
    }
  }

  const activeCount = todos.filter((todo) => !todo.completed).length;
  remainingCount.textContent = `${activeCount}개 남음`;
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeHtmlAttribute(text) {
  return escapeHtml(text).replaceAll("`", "&#96;");
}

function submitEdit(id) {
  const input = todoList.querySelector(`.edit-input[data-id="${id}"]`);
  if (!input) return;

  const newText = input.value.trim();
  if (!newText) {
    input.focus();
    return;
  }

  const target = todos.find((todo) => todo.id === id);
  if (!target) return;

  target.text = newText;
  editingId = null;
  saveTodos();
  render();
}
