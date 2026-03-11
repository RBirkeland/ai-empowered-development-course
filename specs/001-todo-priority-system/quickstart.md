# Quickstart: Todo Priority System

**Branch**: `001-todo-priority-system`

## Running the App

```bash
npm install
npm run dev
# Open http://localhost:5173 (or next available port)
```

## Manual Test Checklist

### P1 — Assign priority at creation
1. Open the app. Confirm a priority selector (High / Medium / Low) appears in the add-todo row.
2. Select **High**, type a task, click Add. Confirm a red "High" badge appears on the new item.
3. Select **Low**, add another task. Confirm a grey "Low" badge.
4. Leave selector on default, add a task. Confirm a yellow "Medium" badge.

### P2 — Change priority on existing todo
1. Find any todo item. Confirm it has an inline priority selector showing the current level.
2. Change it. Confirm the badge updates immediately.
3. Refresh the page. Confirm the changed priority persists.

### P3 — Sort by priority
1. Create todos with mixed priorities.
2. Click **Sort by priority**. Confirm order is High → Medium → Low.
3. Click **Sort by due date**. Confirm priority sort deactivates; due-date sort activates.
4. Click **Sort by priority** again. Confirm due-date sort deactivates.
5. Click **Sort by priority** once more to toggle it off. Confirm original order returns.

### Undo/Redo
1. Add a High priority todo. Press Ctrl+Z. Confirm it disappears.
2. Change a todo's priority. Press Ctrl+Z. Confirm it reverts.

### Export / Import
1. Add todos with varied priorities. Click **Export JSON**.
2. Open the downloaded file — confirm each todo has a `priority` field.
3. Delete all todos. Click **Import JSON** with the file. Confirm priorities are restored.

### Legacy data
1. Open browser DevTools → Application → localStorage.
2. Manually edit a todo in the `todos` key to remove the `priority` field. Refresh.
3. Confirm the todo displays with a Medium badge and no errors.
