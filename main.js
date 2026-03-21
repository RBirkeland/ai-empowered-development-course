import React from 'react';
import { createRoot } from 'react-dom/client';
import { VibeKanbanWebCompanion } from 'vibe-kanban-web-companion';

// Todos array
let todos = [];
let nextId = 1;

// Current filter
let currentFilter = 'all';

let searchQuery = '';

// Sort order
let sortOrder = 'oldestFirst';

document.addEventListener('DOMContentLoaded', () => {
    init();
    initVibeKanban();
});

function init() {
    // Load todos from localStorage
    loadTodos();

    // Initialize sort order from localStorage
    initSortOrder();

    // Initialize theme
    initTheme();

    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Wire up add button
    const addBtn = document.getElementById('addBtn');
    const todoInput = document.getElementById('todoInput');

    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    // Wire up search input
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderTodos();
    });

    // Wire up filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Wire up export/import buttons
    document.getElementById('exportBtn').addEventListener('click', exportTodos);
    document.getElementById('importBtn').addEventListener('click', importTodos);

    renderTodos();
}

function initVibeKanban() {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    root.render(React.createElement(VibeKanbanWebCompanion));
}

// Add, toggle, delete todos
function addTodo() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();

    if (text === '') return;

    todos.push({
        id: nextId++,
        text: text,
        completed: false
    });

    input.value = '';
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        renderTodos();
    }
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    renderTodos();
}

function duplicateTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    todos.push({
        id: nextId++,
        text: todo.text,
        completed: false,
        createdAt: new Date().toISOString()
    });
    renderTodos();
}

// Render todos
function renderTodos() {
    const todoList = document.getElementById('todoList');
    const filteredTodos = getFilteredTodos();

    todoList.innerHTML = '';

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        if (todo.completed) li.classList.add('completed');

        li.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <button class="todo-duplicate">Duplicate</button>
            <button class="todo-delete">Delete</button>
        `;

        li.querySelector('.todo-checkbox').addEventListener('change', () => toggleTodo(todo.id));
        li.querySelector('.todo-delete').addEventListener('click', () => deleteTodo(todo.id));
        li.querySelector('.todo-duplicate').addEventListener('click', () => duplicateTodo(todo.id));

        todoList.appendChild(li);
    });

    // Save todos to localStorage
    saveTodos();
}

// Filter todos based on current filter
function getFilteredTodos() {
    let filtered = todos;
    if (currentFilter === 'active') filtered = filtered.filter(t => !t.completed);
    else if (currentFilter === 'completed') filtered = filtered.filter(t => t.completed);
    if (searchQuery) filtered = filtered.filter(t => t.text.toLowerCase().includes(searchQuery));
    return filtered;
}

// Set filter and update UI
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

// Dark mode: Initialize theme from localStorage
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeButton(savedTheme);
}

// Dark mode: Toggle between light and dark themes
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeButton(newTheme);
}

function updateThemeButton(theme) {
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
}

// Export todos as JSON file
function exportTodos() {
    const json = JSON.stringify(todos, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'todos.json';
    a.click();
    URL.revokeObjectURL(url);
}

// Import todos from JSON file
function importTodos() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const imported = JSON.parse(event.target.result);
                if (!Array.isArray(imported)) throw new Error('Invalid format');
                imported.forEach(t => {
                    if (typeof t.id !== 'number' || typeof t.text !== 'string' || typeof t.completed !== 'boolean') {
                        throw new Error('Invalid todo format');
                    }
                });
                todos = imported;
                if (todos.length > 0) {
                    nextId = Math.max(...todos.map(t => t.id)) + 1;
                }
                renderTodos();
            } catch (err) {
                alert('Invalid JSON file: ' + err.message);
            }
        };
        reader.readAsText(file);
    });
    input.click();
}

// Sort order: Initialize from localStorage
function initSortOrder() {
    const savedSortOrder = localStorage.getItem('sortOrder') || 'oldestFirst';
    sortOrder = savedSortOrder;
}

// Load todos from localStorage
function loadTodos() {
    const saved = localStorage.getItem('todos');
    if (saved) {
        todos = JSON.parse(saved);
        if (todos.length > 0) {
            nextId = Math.max(...todos.map(t => t.id)) + 1;
        }
    }
}

// Save todos to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
