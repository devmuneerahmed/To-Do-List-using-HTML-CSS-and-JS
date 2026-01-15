// ================= STATE =================
const state = {
    todos: JSON.parse(localStorage.getItem("todos")) || [],
    score: Number(localStorage.getItem("score")) || 0,
    filter: "all"
};

// ================= DOM =================
const list = document.getElementById("all-todos");
const todoInput = document.getElementById("todo-input");
const todoTime = document.getElementById("todo-time");
const scoreEl = document.getElementById("score");
const rankEl = document.getElementById("rank");
const allCountEl = document.getElementById("all-count");
const pendingCountEl = document.getElementById("pending-count");
const completedCountEl = document.getElementById("completed-count");
const progressBar = document.getElementById("progress-bar");

// ================= INIT =================
render();
startReminderWatcher();
startOverdueWatcher();

// ================= EVENTS =================
document.getElementById("add-button").onclick = addTodo;
document.getElementById("delete-all").onclick = deleteAll;
document.getElementById("complete-all").onclick = completeAll;

document.addEventListener("click", e => {
    if (e.target.dataset.filter) {
        state.filter = e.target.dataset.filter;
        render();
    }

    const item = e.target.closest(".todo-item");
    if (!item) return;

    const id = Number(item.dataset.id);
    const todo = state.todos.find(t => t.id === id);

    if (e.target.textContent === "✔") toggleComplete(todo);
    if (e.target.textContent === "🗑") deleteTodo(todo);
});

// ================= CORE LOGIC =================
function save() {
    localStorage.setItem("todos", JSON.stringify(state.todos));
    localStorage.setItem("score", state.score);
}

function addTodo() {
    if (!todoInput.value.trim()) return alert("Task cannot be empty");

    state.todos.push({
        id: Date.now(),
        text: todoInput.value,
        time: todoTime.value || null,
        completed: false,
        reminded: false,
        overduePenalized: false
    });

    todoInput.value = "";
    todoTime.value = "";
    save();
    render();
}

function toggleComplete(todo) {
    todo.completed = !todo.completed;
    state.score += todo.completed ? 10 : -10;
    save();
    render();
}

function deleteTodo(todo) {
    if (!todo.completed) state.score -= 5;
    state.todos = state.todos.filter(t => t !== todo);
    save();
    render();
}

function deleteAll() {
    state.todos = [];
    save();
    render();
}

function completeAll() {
    state.todos.forEach(todo => {
        if (!todo.completed) {
            todo.completed = true;
            state.score += 10;
        }
    });
    save();
    render();
}

// ================= UI =================
function render() {
    list.innerHTML = "";

    const total = state.todos.length;
    const completed = state.todos.filter(t => t.completed).length;
    const pending = total - completed;

    // COUNTERS (ALWAYS UPDATED)
    allCountEl.textContent = total;
    pendingCountEl.textContent = pending;
    completedCountEl.textContent = completed;

    // SCORE & RANK
    scoreEl.textContent = state.score;
    rankEl.textContent = getRank(state.score);

    // PROGRESS
    progressBar.style.width = total ? `${(completed / total) * 100}%` : "0%";

    let visibleTodos = state.todos;
    if (state.filter === "pending") visibleTodos = visibleTodos.filter(t => !t.completed);
    if (state.filter === "completed") visibleTodos = visibleTodos.filter(t => t.completed);

    visibleTodos.forEach(todo => {
        list.innerHTML += `
        <li class="todo-item ${isOverdue(todo) ? "overdue" : ""}" data-id="${todo.id}">
            <div>
                <p class="${todo.completed ? "completed" : ""}">${todo.text}</p>
                ${todo.time ? `<small class="todo-time">⏰ ${new Date(todo.time).toLocaleString()}</small>` : ""}
            </div>
            <div class="todo-actions">
                <button>✔</button>
                <button>🗑</button>
            </div>
        </li>`;
    });
}

// ================= HELPERS =================
function getRank(score) {
    if (score >= 300) return "Master";
    if (score >= 150) return "Disciplined";
    if (score >= 50) return "Focused";
    return "Beginner";
}

function isOverdue(todo) {
    return todo.time && !todo.completed && new Date(todo.time) < new Date();
}

// ================= WATCHERS =================
function startReminderWatcher() {
    setInterval(() => {
        const now = new Date();
        state.todos.forEach(todo => {
            if (todo.time && !todo.completed && !todo.reminded && new Date(todo.time) <= now) {
                alert(`⏰ Reminder: ${todo.text}`);
                todo.reminded = true;
                save();
            }
        });
    }, 60000);
}

function startOverdueWatcher() {
    setInterval(() => {
        state.todos.forEach(todo => {
            if (isOverdue(todo) && !todo.overduePenalized) {
                state.score -= 10;
                todo.overduePenalized = true;
                save();
                render();
            }
        });
    }, 60000);
}
// ================= END =================