# Tasks: Todo Priority System

**Input**: Design documents from `/specs/001-todo-priority-system/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Organization**: Tasks grouped by user story. Each story is independently implementable and testable.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[US1/2/3]**: Which user story this task belongs to
- No tests generated — not requested in spec

---

## Phase 1: Setup

**Purpose**: Confirm branch and codebase baseline — no scaffolding needed, project already exists.

- [x] T001 Verify feature branch `001-todo-priority-system` is checked out and `main.js`, `index.html`, `styles.css` are at baseline

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: State and CSS changes that every user story depends on. Must complete before any story begins.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T002 In `main.js`: replace `let sortByDueDate = false` with `let sortMode = 'none'`; update `toggleSort()` to set `sortMode = sortMode === 'dueDate' ? 'none' : 'dueDate'` and toggle active class accordingly; update `getDisplayTodos()` to check `sortMode === 'dueDate'` instead of the old boolean
- [x] T003 In `main.js`: in `loadTodos()`, after parsing stored todos add `todos = todos.map(t => ({ priority: 'medium', ...t }))` to normalise legacy data missing the `priority` field (depends on T002 — same file)
- [x] T004 [P] In `styles.css`: add `.priority-badge` base pill styles (matching existing `.due-date` pattern) and three variants — `.priority-badge--high` (bg `#fee2e2`, text `#b91c1c`), `.priority-badge--medium` (bg `#fef3c7`, text `#b45309`), `.priority-badge--low` (bg `var(--color-surface-hover)`, text `var(--color-muted)`)

**Checkpoint**: Sort state is clean; legacy-data normalisation is in place; badge CSS classes exist. Ready for user story work.

---

## Phase 3: User Story 1 — Assign Priority When Creating a Todo (Priority: P1) 🎯 MVP

**Goal**: Users can pick a priority level when adding a todo; a colour-coded badge appears on the saved item.

**Independent Test**: Add one todo per priority level → confirm three distinct badges appear → refresh → confirm badges persist.

- [x] T005 [P] [US1] In `index.html`: add `<select id="prioritySelect">` with options High/Medium/Low (values `high`/`medium`/`low`, default `medium`) to the `.input-section` row, after `#dueDateInput` and before `#addBtn`; verify the row wraps cleanly at ≤400px width and apply `flex-wrap: wrap` to `.input-section` in `styles.css` if crowding occurs
- [x] T006 [US1] In `main.js`: in `addTodo()`, read `document.getElementById('prioritySelect').value` and set it as the `priority` field on the new todo object; reset the select to `medium` after adding (depends on T003)
- [x] T007 [US1] In `main.js`: in `renderTodos()`, render a `<span class="priority-badge priority-badge--${todo.priority}">` with capitalised label text (High / Medium / Low) inside each `li`, positioned after `.todo-text` and before `.due-date` (depends on T006, T004)
- [x] T008 [P] [US1] In `styles.css`: add `#prioritySelect` styles to match the `.input-section input[type="date"]` sizing and border (parallel with T005–T007 — different file)

**Checkpoint**: User Story 1 fully functional. Add todos with varied priorities, refresh, confirm badges persist.

---

## Phase 4: User Story 2 — Change Priority on an Existing Todo (Priority: P2)

**Goal**: Each todo item has an inline priority selector; changing it updates the badge immediately and persists on refresh.

**Independent Test**: Create a High todo → change to Low via inline select → confirm badge updates → refresh → confirm Low persists.

- [x] T009 [US2] In `main.js`: add `changePriority(id, value)` function — calls `saveSnapshot()`, finds todo by id, sets `todo.priority = value`, calls `saveTodos()` + `renderTodos()` (depends on T003)
- [x] T010 [US2] In `main.js`: in `renderTodos()`, add an `<select class="priority-select">` with High/Medium/Low options inside each todo `li` (pre-selected to `todo.priority`), and wire its `change` event to call `changePriority(todo.id, e.target.value)`; position it after the priority badge (depends on T009, T007)
- [x] T011 [P] [US2] In `styles.css`: add `.priority-select` styles — compact inline select (small font, no border radius, consistent with item row) (parallel with T009–T010 — different file)

**Checkpoint**: User Stories 1 AND 2 work independently. Inline selects visible; changes persist; undo reverts priority changes.

---

## Phase 5: User Story 3 — Sort Todos by Priority (Priority: P3)

**Goal**: A "Sort by priority" toggle button orders todos High → Medium → Low; mutually exclusive with due-date sort.

**Independent Test**: Create todos with mixed priorities → activate sort → confirm High→Medium→Low order → activate due-date sort → confirm priority sort deactivates → toggle priority sort off → confirm original order.

- [x] T012 [P] [US3] In `index.html`: add `<button class="sort-btn" id="sortByPriorityBtn">Sort by priority</button>` to `.filters`, alongside the existing `#sortByDueDateBtn` (parallel — different file from JS tasks)
- [x] T013 [US3] In `main.js`: add `getPriorityWeight(priority)` helper — returns `1` for `'high'`, `2` for `'medium'`, `3` for `'low'` (default `2`) (depends on T002)
- [x] T014 [US3] In `main.js`: update `getDisplayTodos()` to add an `else if (sortMode === 'priority')` branch that sorts by `getPriorityWeight()` (depends on T013)
- [x] T015 [US3] In `main.js`: add `togglePrioritySort()` — sets `sortMode = sortMode === 'priority' ? 'none' : 'priority'`; updates `#sortByPriorityBtn` active class; clears `#sortByDueDateBtn` active class (mutual exclusivity); calls `renderTodos()`; update `toggleSort()` to also clear `#sortByPriorityBtn` active class when activating due-date sort; wire `#sortByPriorityBtn` click to `togglePrioritySort()` in `init()` (depends on T014, T012)

**Checkpoint**: All three user stories functional. Priority sort orders correctly; both sort buttons are mutually exclusive.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T016 [P] In `styles.css`: add `[data-theme="dark"]` overrides for `.priority-badge--high` (bg `#450a0a`, text `#fca5a5`) and `.priority-badge--medium` (bg `#451a03`, text `#fcd34d`) so badges are readable in dark mode
- [x] T017 Run the manual validation checklist in `specs/001-todo-priority-system/quickstart.md` — verify all P1, P2, P3 scenarios, undo/redo, and legacy data edge case; for export/import specifically: open the downloaded `todos.json` and confirm each todo object contains a `priority` field with value `high`, `medium`, or `low`; re-import and confirm priorities are restored correctly

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup)
  └── Phase 2 (Foundational) — T002, T003, T004
        ├── Phase 3 (US1) — T005, T006, T007, T008
        │     └── Phase 4 (US2) — T009, T010, T011
        ├── Phase 5 (US3) — T012, T013, T014, T015
        └── Phase 6 (Polish) — T016, T017
```

### User Story Dependencies

- **US1 (P1)**: Requires Phase 2 complete. No dependency on US2/US3.
- **US2 (P2)**: Requires US1 complete (reuses `renderTodos()` changes from T007).
- **US3 (P3)**: Requires Phase 2 complete. Independent of US1/US2 (different function path).

### Within Each Story

- `index.html` and `styles.css` tasks marked `[P]` can run alongside `main.js` tasks in the same story
- `renderTodos()` is modified by T007 (US1) and T010 (US2) — these must be sequential

---

## Parallel Execution Examples

### Phase 2 — run T004 alongside T002+T003

```
main.js thread:   T002 → T003
styles.css thread: T004
```

### Phase 3 (US1) — run T008 alongside T005+T006+T007

```
main.js thread:    T005 → T006 → T007
styles.css thread: T008
```

### Phase 5 (US3) — run T012 alongside T013+T014+T015

```
index.html thread: T012
main.js thread:    T013 → T014 → T015
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 + Phase 2
2. Complete Phase 3 (US1)
3. **STOP and VALIDATE**: add todos with all three priorities, refresh, confirm badges persist
4. Ship / demo MVP

### Incremental Delivery

1. Phase 1 + 2 → Foundation ready
2. Phase 3 → Priority at creation ✅ (demo-able)
3. Phase 4 → Inline editing ✅ (demo-able)
4. Phase 5 → Sort by priority ✅ (demo-able)
5. Phase 6 → Polish & validation ✅

---

## Notes

- `[P]` tasks touch different files — safe to run in parallel
- `renderTodos()` is modified in T007 and T010 — never edit simultaneously
- `getDisplayTodos()` is modified in T002 and T014 — T002 must land first
- `toggleSort()` is modified in T002 and T015 — T002 must land first
- Undo/redo (saveSnapshot) automatically covers priority changes — no extra wiring needed
- Export/import automatically includes `priority` — no changes to those functions needed
