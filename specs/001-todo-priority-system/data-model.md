# Data Model: Todo Priority System

**Phase**: 1 — Design
**Branch**: `001-todo-priority-system`
**Date**: 2026-03-11

## Entities

### Todo (extended)

The existing `Todo` object gains one new field:

| Field       | Type                          | Required | Default    | Notes                                      |
|-------------|-------------------------------|----------|------------|--------------------------------------------|
| `id`        | number                        | yes      | auto-inc   | Existing field — unchanged                 |
| `text`      | string                        | yes      | —          | Existing field — unchanged                 |
| `completed` | boolean                       | yes      | `false`    | Existing field — unchanged                 |
| `dueDate`   | string \| null (`YYYY-MM-DD`) | no       | `null`     | Existing field — unchanged                 |
| `priority`  | `"high" \| "medium" \| "low"` | yes      | `"medium"` | **New field**                              |

**Validation rules**:
- `priority` must be one of the three string literals. Any other value (including missing/undefined from legacy data) is coerced to `"medium"` at read time.

### Priority Level (enumeration)

An ordered set used for sort weight calculation:

| Value      | Display Label | Sort Weight | Badge colours (light mode)          |
|------------|---------------|-------------|--------------------------------------|
| `"high"`   | High          | 1 (top)     | bg `#fee2e2`, text `#b91c1c`         |
| `"medium"` | Medium        | 2           | bg `#fef3c7`, text `#b45309`         |
| `"low"`    | Low           | 3 (bottom)  | bg `var(--color-surface-hover)`, text `var(--color-muted)` |

## State Changes

### Replaced state

`sortByDueDate: boolean` is **replaced** by:

```js
let sortMode = 'none'; // 'none' | 'dueDate' | 'priority'
```

This single variable drives both sort buttons' active state and the `getDisplayTodos()` logic.

## localStorage Schema

No schema migration required. The `todos` key in localStorage will start including `priority` on the next write. On read, any todo object missing `priority` is normalised to `"medium"` in `loadTodos()`.

```js
// Normalisation applied in loadTodos():
todos = todos.map(t => ({ priority: 'medium', ...t }));
```

This ensures zero breaking changes for existing stored data.
