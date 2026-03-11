import { VibeKanbanWebCompanion } from 'vibe-kanban-web-companion';
import { format, parseISO, isValid, isToday, isTomorrow, isPast, isSameYear } from 'date-fns';

// Todos array (Feature 1)
let todos = [];
let nextId = 1;

// Dark mode state
let darkMode = false;

// Undo / Redo history
const undoStack = [];
const redoStack = [];
const MAX_HISTORY = 50;

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('nextId', String(nextId));
}

function loadTodos() {
    try {
        const stored = localStorage.getItem('todos');
        if (stored) {
            todos = JSON.parse(stored);
        }
    } catch {
        console.warn('Corrupted todo storage — resetting.');
        todos = [];
        nextId = 1;
    }
    // Normalise legacy todos that predate the priority / favorite fields
    todos = todos.map(t => ({ favorite: false, ...t, priority: sanitizePriority(t.priority) }));
    // Recover nextId from highest existing id to avoid collisions
    if (todos.length > 0) {
        nextId = Math.max(...todos.map(t => t.id)) + 1;
    }
}

// Current filter (Feature 2)
let currentFilter = 'all';

// T002: Sort mode — 'none' | 'dueDate' | 'priority'
let sortMode = 'none';

document.addEventListener('DOMContentLoaded', () => {
    init();
    initVibeKanban();
});

function init() {
    loadTodos();
    loadDarkMode();

    // Wire up add button
    const addBtn = document.getElementById('addBtn');
    const todoInput = document.getElementById('todoInput');

    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    // Wire up sort buttons (T002, T015)
    document.getElementById('sortByDueDateBtn').addEventListener('click', toggleSort);
    document.getElementById('sortByPriorityBtn').addEventListener('click', togglePrioritySort);

    // Wire up filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Dark mode
    document.getElementById('darkModeBtn').addEventListener('click', toggleDarkMode);

    // Export / Import
    document.getElementById('exportBtn').addEventListener('click', exportTodos);
    const importInput = document.getElementById('importInput');
    importInput.addEventListener('change', (e) => {
        if (e.target.files[0]) {
            importTodos(e.target.files[0]);
            importInput.value = '';
        }
    });

    // Undo / Redo buttons
    document.getElementById('undoBtn').addEventListener('click', undo);
    document.getElementById('redoBtn').addEventListener('click', redo);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        const mod = e.ctrlKey || e.metaKey;
        if (!mod) return;
        const tag = document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement.isContentEditable) return;
        if (e.key === 'z' && !e.shiftKey) {
            e.preventDefault();
            undo();
        } else if (e.key === 'y' || (e.key === 'z' && e.shiftKey)) {
            e.preventDefault();
            redo();
        }
    });

    updateUndoRedoBtns();
    renderTodos();
}

function initVibeKanban() {
    const companion = new VibeKanbanWebCompanion();
    companion.render(document.body);
}

// --- Dark Mode ---

function loadDarkMode() {
    darkMode = localStorage.getItem('darkMode') === 'true';
    applyDarkMode();
}

function applyDarkMode() {
    document.body.dataset.theme = darkMode ? 'dark' : '';
    document.getElementById('darkModeBtn').textContent = darkMode ? 'Light mode' : 'Dark mode';
}

function toggleDarkMode() {
    darkMode = !darkMode;
    localStorage.setItem('darkMode', String(darkMode));
    applyDarkMode();
}

// --- Export / Import ---

function exportTodos() {
    const data = JSON.stringify({ todos, nextId }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'todos.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importTodos(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (!Array.isArray(data.todos)) {
                alert('Invalid file: expected a todos array.');
                return;
            }
            saveSnapshot();
            todos = data.todos.map(t => ({ favorite: false, ...t, priority: sanitizePriority(t.priority) }));
            nextId = todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1;
            saveTodos();
            updateUndoRedoBtns();
            renderTodos();
        } catch {
            alert('Failed to parse JSON file.');
        }
    };
    reader.readAsText(file);
}

// --- Undo / Redo ---

function saveSnapshot() {
    undoStack.push(JSON.parse(JSON.stringify({ todos, nextId })));
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack.length = 0;
    updateUndoRedoBtns();
}

function undo() {
    if (undoStack.length === 0) return;
    redoStack.push(JSON.parse(JSON.stringify({ todos, nextId })));
    const snapshot = undoStack.pop();
    todos = snapshot.todos;
    nextId = snapshot.nextId;
    saveTodos();
    updateUndoRedoBtns();
    renderTodos();
}

function redo() {
    if (redoStack.length === 0) return;
    undoStack.push(JSON.parse(JSON.stringify({ todos, nextId })));
    const snapshot = redoStack.pop();
    todos = snapshot.todos;
    nextId = snapshot.nextId;
    saveTodos();
    updateUndoRedoBtns();
    renderTodos();
}

function updateUndoRedoBtns() {
    document.getElementById('undoBtn').disabled = undoStack.length === 0;
    document.getElementById('redoBtn').disabled = redoStack.length === 0;
}

// --- Priority (T009, T013) ---

// Toggle favorite star
function toggleFavorite(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        saveSnapshot();
        todo.favorite = !todo.favorite;
        saveTodos();
        renderTodos();
    }
}

// T009: Change priority on an existing todo
function changePriority(id, value) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        saveSnapshot();
        todo.priority = sanitizePriority(value);
        saveTodos();
        renderTodos();
    }
}

// Sanitize priority — only allow known values, default to 'medium'
const VALID_PRIORITIES = new Set(['high', 'medium', 'low']);
function sanitizePriority(value) {
    return VALID_PRIORITIES.has(value) ? value : 'medium';
}

// T013: Priority sort weight helper
function getPriorityWeight(priority) {
    if (priority === 'high') return 1;
    if (priority === 'low') return 3;
    return 2; // 'medium' or unknown
}

// Feature 1: Add, toggle, delete todos
function addTodo() {
    const input = document.getElementById('todoInput');
    const dueDateInput = document.getElementById('dueDateInput');
    const prioritySelect = document.getElementById('prioritySelect');
    const text = input.value.trim();

    if (text === '') return;

    saveSnapshot();

    // T006: read priority from select
    todos.push({
        id: nextId++,
        text: text,
        completed: false,
        favorite: false,
        dueDate: dueDateInput.value || null,
        priority: sanitizePriority(prioritySelect.value)
    });

    input.value = '';
    dueDateInput.value = '';
    prioritySelect.value = 'medium';
    saveTodos();
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        saveSnapshot();
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

function deleteTodo(id) {
    saveSnapshot();
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
}

// Feature 3: Format a due date string for display
function formatDueDate(isoDateStr) {
    // parseISO handles 'YYYY-MM-DD' as local midnight, avoiding timezone shifts
    const date = parseISO(isoDateStr);
    if (!isValid(date)) return null;

    if (isToday(date)) return { label: 'Today', urgency: 'today' };
    if (isTomorrow(date)) return { label: 'Tomorrow', urgency: 'upcoming' };
    if (isPast(date)) return { label: `Overdue · ${format(date, 'MMM d')}`, urgency: 'overdue' };

    const label = isSameYear(date, new Date())
        ? format(date, 'MMM d')
        : format(date, 'MMM d, yyyy');
    return { label, urgency: 'upcoming' };
}

// T007 + T010: Render todos with priority badge and inline priority select
function renderTodos() {
    const todoList = document.getElementById('todoList');
    const displayTodos = getDisplayTodos();

    todoList.innerHTML = '';

    displayTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        if (todo.completed) li.classList.add('completed');

        const dueDateInfo = todo.dueDate ? formatDueDate(todo.dueDate) : null;
        const dueDateHtml = dueDateInfo
            ? `<span class="due-date due-date--${dueDateInfo.urgency}">${escapeHtml(dueDateInfo.label)}</span>`
            : '';

        const priorityLabel = todo.priority === 'high' ? 'High'
            : todo.priority === 'low' ? 'Low'
            : 'Medium';

        li.innerHTML = `
            <button class="todo-favorite ${todo.favorite ? 'is-favorite' : ''}" title="Toggle favorite">${todo.favorite ? '★' : '☆'}</button>
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <span class="priority-badge priority-badge--${todo.priority}">${priorityLabel}</span>
            ${dueDateHtml}
            <select class="priority-select" title="Change priority">
                <option value="high" ${todo.priority === 'high' ? 'selected' : ''}>High</option>
                <option value="medium" ${todo.priority === 'medium' ? 'selected' : ''}>Medium</option>
                <option value="low" ${todo.priority === 'low' ? 'selected' : ''}>Low</option>
            </select>
            <button class="todo-delete">Delete</button>
        `;

        li.querySelector('.todo-favorite').addEventListener('click', () => toggleFavorite(todo.id));
        li.querySelector('.todo-checkbox').addEventListener('change', () => toggleTodo(todo.id));
        li.querySelector('.todo-delete').addEventListener('click', () => deleteTodo(todo.id));
        li.querySelector('.priority-select').addEventListener('change', (e) => changePriority(todo.id, e.target.value));

        todoList.appendChild(li);
    });
}

// Feature 2: Filter todos based on current filter
function getFilteredTodos() {
    if (currentFilter === 'active') {
        return todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        return todos.filter(t => t.completed);
    }
    return todos; // 'all'
}

// T002 + T014: Return filtered todos, sorted by sortMode
function getDisplayTodos() {
    const filtered = getFilteredTodos();

    if (sortMode === 'dueDate') {
        return [...filtered].sort((a, b) => {
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return a.dueDate.localeCompare(b.dueDate);
        });
    }

    if (sortMode === 'priority') {
        return [...filtered].sort((a, b) =>
            getPriorityWeight(a.priority) - getPriorityWeight(b.priority)
        );
    }

    return filtered;
}

// T002: Toggle sort by due date (mutually exclusive with priority sort)
function toggleSort() {
    sortMode = sortMode === 'dueDate' ? 'none' : 'dueDate';
    document.getElementById('sortByDueDateBtn').classList.toggle('active', sortMode === 'dueDate');
    document.getElementById('sortByPriorityBtn').classList.remove('active');
    renderTodos();
}

// T015: Toggle sort by priority (mutually exclusive with due-date sort)
function togglePrioritySort() {
    sortMode = sortMode === 'priority' ? 'none' : 'priority';
    document.getElementById('sortByPriorityBtn').classList.toggle('active', sortMode === 'priority');
    document.getElementById('sortByDueDateBtn').classList.remove('active');
    renderTodos();
}

// Feature 2: Set filter and update UI
function setFilter(filter) {
    currentFilter = filter;

    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });

    renderTodos();
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
