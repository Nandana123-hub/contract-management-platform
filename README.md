# Contract Management Platform (Frontend)

A frontend-only Contract Management Platform that supports:
- **Blueprint creation** (contract templates) with configurable fields
- **Contract creation from blueprint**
- **Controlled contract lifecycle**: `CREATED → APPROVED → SENT → SIGNED → LOCKED` and `REVOKED` (from CREATED or SENT)
- **Dashboard listing** with filters (`Active`, `Pending`, `Signed`, `Revoked`)

> Persistence is mocked using **LocalStorage** (no backend).

## Tech Stack
- React + TypeScript (Vite)
- React Router
- Zustand for state management
- LocalStorage for mocked persistence

## Setup (VS Code)
```bash
npm install
npm run dev
```
Open: http://localhost:5173

## App Routes
- `/dashboard` – contract table + filters + actions
- `/blueprints` – create & edit blueprints, place fields on a page
- `/contracts/new` – create contract from blueprint
- `/contracts/:id` – view contract, fill fields, move through lifecycle

## Architecture & Decisions
- `src/models/` contains strongly-typed domain models (`Blueprint`, `Contract`, `Field`).
- `src/store/` contains isolated stores:
  - `blueprintStore.ts` manages blueprints & field metadata
  - `contractStore.ts` manages contracts, field values, and lifecycle transitions
- `src/utils/lifecycle.ts` centralizes lifecycle rules via an **allowed transitions map**, preventing skipped steps.
- `src/utils/storage.ts` wraps LocalStorage to keep persistence logic clean.

## Lifecycle Rules
- Allowed transitions are centralized in `utils/lifecycle.ts`.
- The UI shows only the currently allowed actions.
- Locked and Revoked contracts are **terminal** and cannot be edited.

## Assumptions
- Single-page contracts (one canvas)
- Signature is represented as a typed full name
- Basic positioning uses percentage-based x/y to stay responsive

## Limitations
- No backend, auth, collaboration, or real document rendering
- No drag-and-drop (optional enhancement)



