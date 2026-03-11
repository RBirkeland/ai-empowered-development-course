# Implementation Plan: Todo Priority System

**Branch**: `001-todo-priority-system` | **Date**: 2026-03-11 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-todo-priority-system/spec.md`

## Summary

Extend the existing vanilla JS todo app with a three-level priority system (High / Medium / Low). Each todo gains a `priority` field defaulting to `"medium"`. A `<select>` in the add-form lets users pick priority at creation; an inline `<select>` on each todo item allows editing. A colour-coded badge with a text label provides the visual indicator. A new "Sort by priority" toggle button is added alongside the existing "Sort by due date" button — the two sorts are mutually exclusive. Priority survives localStorage persistence, undo/redo snapshots, and JSON export/import.

## Technical Context

**Language/Version**: JavaScript (ES2022 modules), CSS custom properties
**Primary Dependencies**: Vite 7, date-fns 4, no UI framework
**Storage**: localStorage (`todos`, `nextId` keys — existing schema extended)
**Testing**: Manual (no automated test runner in project)
**Target Platform**: Modern web browser (desktop)
**Project Type**: Client-side single-page web application
**Performance Goals**: Instant re-render on every state change (existing pattern)
**Constraints**: Vanilla JS only — no framework, no new npm dependencies
**Scale/Scope**: Single-user, in-browser, ~hundreds of todos maximum

## Constitution Check

The project constitution is a blank template — no formal gates are defined. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-todo-priority-system/
├── plan.md              ✅ this file
├── research.md          ✅ Phase 0 output
├── data-model.md        ✅ Phase 1 output
├── quickstart.md        ✅ Phase 1 output
└── tasks.md             ⏳ Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
index.html        ← add priority <select> to .input-section; add priority <select> to each todo item (via renderTodos)
main.js           ← priority field on todos; getPriorityWeight(); sort logic; sortByPriority state; inline change handler
styles.css        ← .priority-badge, .priority-badge--high/medium/low; priority <select> styling
```

No new files are needed. All changes land in the three existing source files.

## Complexity Tracking

No constitution violations to justify.
