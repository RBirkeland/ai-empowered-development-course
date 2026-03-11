# Research: Todo Priority System

**Phase**: 0 — Outline & Research
**Branch**: `001-todo-priority-system`
**Date**: 2026-03-11

## Decision Log

### 1. Priority Input Control

**Decision**: Use a `<select>` element for both creation and inline editing.

**Rationale**: Matches the existing plain-HTML input style of the app (no component library). A `<select>` is immediately recognisable, keyboard-accessible, and requires zero new dependencies. Radio buttons were considered but take more space; a custom dropdown adds unnecessary complexity.

**Alternatives considered**:
- Radio buttons — too much vertical space in the compact input row
- Custom dropdown — adds JS/CSS complexity with no benefit
- Clicking the badge to cycle through values — not immediately discoverable

---

### 2. Visual Indicator Design

**Decision**: A pill badge with a short text label (`High`, `Medium`, `Low`) and a background colour per level, reusing the existing `.due-date` badge pattern.

**Rationale**: The app already has colour-coded pill badges for due dates. Reusing that visual language keeps the UI consistent. Text label alongside colour satisfies the accessibility requirement from the spec (SC-002: not colour-only).

**Colour assignments** (chosen to align with conventional urgency semantics and not clash with existing due-date badge colours):
- High → red-tinted (`#fee2e2` bg / `#b91c1c` text) — distinct from due-date overdue which uses the same palette but co-exists semantically
- Medium → yellow-tinted (`#fef3c7` bg / `#b45309` text)
- Low → grey-tinted (`var(--color-surface-hover)` bg / `var(--color-muted)` text) — neutral, unobtrusive

**Alternatives considered**:
- Icon-only (▲▼) — not accessible without a label
- Coloured left border on todo-item — harder to implement in the current flex layout

---

### 3. Sort Mutual Exclusivity

**Decision**: Activating "Sort by priority" deactivates "Sort by due date", and vice versa. A single `sortMode` string state (`'none' | 'dueDate' | 'priority'`) replaces the existing `sortByDueDate` boolean.

**Rationale**: FR-008 requires mutual exclusivity. A single enum state is simpler and less error-prone than two boolean flags that must be kept in sync. The existing `sortByDueDate` boolean is replaced (not added to), which reduces state surface.

**Alternatives considered**:
- Two independent boolean flags — requires extra logic to clear one when the other is set; more error-prone
- Combined sort (priority then due date) — not requested in spec; adds complexity

---

### 4. Default Priority

**Decision**: `"medium"` is the default when no selection is made, and is also applied to any imported todo lacking a `priority` field.

**Rationale**: FR-002 and FR-010 both specify this. Medium is the neutral middle ground — it does not artificially inflate or deflate urgency for existing data.

---

### 5. Undo/Redo Integration

**Decision**: No changes needed to the undo/redo system. `saveSnapshot()` already deep-copies the full `todos` array including all fields, so priority changes are automatically covered once the `priority` field exists on todo objects.

**Rationale**: The existing snapshot mechanism is field-agnostic. Verified by reading the current `saveSnapshot()` implementation: `JSON.parse(JSON.stringify({ todos, nextId }))`.

---

### 6. Export/Import Compatibility

**Decision**: No changes needed to `exportTodos()` or `importTodos()`. The export already serialises the full `todos` array, so `priority` will be included automatically. The import validation only checks `Array.isArray(data.todos)`, which remains valid.

**Rationale**: The export/import functions operate on the full todo object without an allowlist of fields. Adding `priority` to the data model is sufficient.
