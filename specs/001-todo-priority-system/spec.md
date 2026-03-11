# Feature Specification: Todo Priority System

**Feature Branch**: `001-todo-priority-system`
**Created**: 2026-03-11
**Status**: Draft
**Input**: User description: "Add a priority system (High/Medium/Low) to todos with visual indicators and sorting"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Assign Priority When Creating a Todo (Priority: P1)

A user creates a new todo and selects a priority level (High, Medium, or Low) before saving. The priority is displayed as a visual badge on the todo item so it is immediately recognisable at a glance.

**Why this priority**: This is the core interaction — without the ability to assign priority, no other part of the feature has value. It directly enables users to communicate urgency when capturing tasks.

**Independent Test**: Can be fully tested by creating a todo with each priority level and confirming the correct visual badge appears on the saved item.

**Acceptance Scenarios**:

1. **Given** the user is creating a new todo, **When** they select "High" priority and add the todo, **Then** the todo appears in the list with a clearly distinguishable High priority indicator.
2. **Given** the user is creating a new todo, **When** they do not explicitly select a priority, **Then** the todo is saved with a default priority of Medium.
3. **Given** the user is creating a new todo, **When** they select "Low" priority and add the todo, **Then** the todo appears with a Low priority indicator visually distinct from High and Medium.

---

### User Story 2 - Change Priority on an Existing Todo (Priority: P2)

A user changes the priority of an already-saved todo. The visual indicator updates immediately to reflect the new priority without requiring a page reload.

**Why this priority**: Priorities change as work evolves. Editing priority is essential for keeping the list meaningful over time, but is secondary to initial assignment.

**Independent Test**: Can be fully tested by creating a todo, then changing its priority and verifying the badge updates.

**Acceptance Scenarios**:

1. **Given** a todo with High priority exists, **When** the user changes it to Low, **Then** the visual indicator updates immediately to Low.
2. **Given** a todo has its priority changed, **When** the page is refreshed, **Then** the updated priority persists.

---

### User Story 3 - Sort Todos by Priority (Priority: P3)

A user sorts the todo list by priority so that High priority items appear at the top, followed by Medium, then Low. Sorting can be toggled on and off.

**Why this priority**: Sorting by priority helps users focus on what matters most. It builds on stories 1 and 2 — priority data must exist before sorting is useful.

**Independent Test**: Can be fully tested by creating todos with mixed priorities, activating priority sort, and verifying the order is High → Medium → Low.

**Acceptance Scenarios**:

1. **Given** todos with mixed priorities exist, **When** the user activates "Sort by priority", **Then** todos are ordered High → Medium → Low.
2. **Given** todos with the same priority exist, **When** sorted by priority, **Then** their relative order within the same priority group is stable.
3. **Given** priority sort is active, **When** the user deactivates it, **Then** the list returns to its original order.
4. **Given** priority sort is active and a new todo is added, **When** the list re-renders, **Then** the new todo appears in the correct position based on its priority.

---

### Edge Cases

- What happens when all todos have the same priority? The sort order remains stable and the list is unchanged in appearance.
- What happens when a todo has no priority set (legacy data)? It is treated as Medium priority by default.
- How does priority sort interact with the existing due-date sort? Only one sort can be active at a time; activating one deactivates the other.
- What happens to priority when a todo is exported and re-imported? Priority is preserved as part of the exported data structure.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to assign a priority level (High, Medium, or Low) when creating a todo.
- **FR-002**: Priority MUST default to Medium when no explicit selection is made.
- **FR-003**: Each todo MUST display a visual indicator that clearly distinguishes between High, Medium, and Low priority.
- **FR-004**: Users MUST be able to change the priority of an existing todo.
- **FR-005**: Priority changes MUST be persisted and survive a page refresh.
- **FR-006**: Users MUST be able to sort the todo list by priority (High → Medium → Low).
- **FR-007**: Priority sort MUST be toggleable — activating it again (or using another sort) returns to the previous order.
- **FR-008**: Priority sort and due-date sort MUST be mutually exclusive — activating one deactivates the other.
- **FR-009**: Priority data MUST be included in exported JSON and restored on import.
- **FR-010**: Existing todos without a priority field (e.g., imported from older data) MUST be treated as Medium priority.

### Key Entities

- **Todo**: Existing entity extended with a `priority` attribute. Valid values: high, medium, low. Defaults to medium.
- **Priority Level**: An ordered enumeration — High (most urgent) > Medium > Low — used for display, sorting, and filtering.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can assign or change a priority in one additional interaction step when creating or editing a todo.
- **SC-002**: All three priority levels are visually distinguishable from each other and from todos with no special state at a glance, without relying solely on colour.
- **SC-003**: Sorting by priority reorders the list correctly (High → Medium → Low) 100% of the time across all combinations of priorities.
- **SC-004**: Priority data round-trips through export and import without loss or corruption.
- **SC-005**: Todos created before the feature was introduced continue to display and behave correctly, treated as Medium priority.

## Assumptions

- The existing filter system (All / Active / Completed) continues to work alongside priority — priority is orthogonal to completion state.
- No fourth "None" or "No priority" level is needed; Medium is a sufficient default.
- Priority indicators should be accessible — not relying solely on colour to convey meaning (e.g., labels or icons alongside colour).
- Undo/Redo (already implemented) covers priority changes — setting priority on add/edit will trigger a snapshot.
