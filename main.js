import { format, isPast, isSameDay, parseISO, addDays } from 'date-fns';

// Todos array (Feature 1)
let todos = [];
let nextId = 1;

// Current filter (Feature 2)
let currentFilter = 'all';

// Current sort (Feature 3)
let currentSort = 'none';

document.addEventListener('DOMContentLoaded', () => {
    init();
});

function init() {
    // Load todos from localStorage
    loadTodos();

    // Wire up add button
    const addBtn = document.getElementById('addBtn');
    const todoInput = document.getElementById('todoInput');

    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    // Wire up set date button
    const setDateBtn = document.getElementById('setDateBtn');
    const datePicker = document.getElementById('datePicker');
    setDateBtn.addEventListener('click', () => {
        datePicker.classList.toggle('visible');
    });

    // Wire up filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Wire up sort button
    const sortBtn = document.getElementById('sortBtn');
    sortBtn.addEventListener('click', () => {
        setSort(currentSort === 'none' ? 'dueDate' : 'none');
    });

    renderTodos();
}

// Feature 1: Add, toggle, delete todos
function addTodo() {
    const input = document.getElementById('todoInput');
    const dateInput = document.getElementById('todoDateInput');
    const text = input.value.trim();
    const dueDate = dateInput.value || null;

    if (text === '') return;

    todos.push({
        id: nextId++,
        text: text,
        completed: false,
        dueDate: dueDate
    });

    input.value = '';
    dateInput.value = '';
    document.getElementById('datePicker').classList.remove('visible');
    saveTodos();
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
    }
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
}

// Date utility functions
function formatDueDate(dateString) {
    if (!dateString) return null;
    try {
        const date = parseISO(dateString);
        const today = new Date();
        const tomorrow = addDays(today, 1);

        if (isSameDay(date, today)) {
            return 'Today';
        }
        if (isSameDay(date, tomorrow)) {
            return 'Tomorrow';
        }

        return format(date, 'MMMM d');
    } catch (e) {
        return null;
    }
}

function isOverdue(dateString) {
    if (!dateString) return false;
    try {
        return isPast(parseISO(dateString)) && !isSameDay(parseISO(dateString), new Date());
    } catch (e) {
        return false;
    }
}

function isToday(dateString) {
    if (!dateString) return false;
    try {
        return isSameDay(parseISO(dateString), new Date());
    } catch (e) {
        return false;
    }
}

function sortTodosByDueDate(todoList) {
    return [...todoList].sort((a, b) => {
        // Todos with due dates come first
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;
        if (!a.dueDate && !b.dueDate) return 0;

        // Sort by date (earliest first)
        return new Date(a.dueDate) - new Date(b.dueDate);
    });
}

function getDueStatus(dateString) {
    if (!dateString) return null;
    if (isOverdue(dateString)) return 'overdue';
    if (isToday(dateString)) return 'today';
    return 'upcoming';
}

// Feature 1: Render todos
function renderTodos() {
    const todoList = document.getElementById('todoList');
    let filteredTodos = getFilteredTodos();

    // Apply sorting if enabled
    if (currentSort === 'dueDate') {
        filteredTodos = sortTodosByDueDate(filteredTodos);
    }

    todoList.innerHTML = '';

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        if (todo.completed) li.classList.add('completed');

        const dueStatus = getDueStatus(todo.dueDate);
        if (dueStatus) {
            li.setAttribute('data-due-status', dueStatus);
        }

        const dueDateHtml = todo.dueDate ? `<span class="todo-due-date ${dueStatus || ''}">${formatDueDate(todo.dueDate)}</span>` : '';

        li.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            ${dueDateHtml}
            <button class="todo-delete">Delete</button>
        `;

        li.querySelector('.todo-checkbox').addEventListener('change', () => toggleTodo(todo.id));
        li.querySelector('.todo-delete').addEventListener('click', () => deleteTodo(todo.id));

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

// Feature 2: Set filter and update UI
function setFilter(filter) {
    currentFilter = filter;

    // Update button styling
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });

    renderTodos();
}

// Feature 3: Set sort and update UI
function setSort(sortType) {
    currentSort = sortType;

    // Update button styling
    const sortBtn = document.getElementById('sortBtn');
    if (sortType === 'dueDate') {
        sortBtn.classList.add('active');
    } else {
        sortBtn.classList.remove('active');
    }

    renderTodos();
}

// localStorage persistence
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('nextId', JSON.stringify(nextId));
}

function loadTodos() {
    const storedTodos = localStorage.getItem('todos');
    const storedNextId = localStorage.getItem('nextId');

    if (storedTodos) {
        todos = JSON.parse(storedTodos);
    }

    if (storedNextId) {
        nextId = JSON.parse(storedNextId);
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
