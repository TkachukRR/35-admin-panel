# AGENTS.md: rules for coding agents

Rules for every coding agent (Claude Code, Kilo Code, GitHub Copilot) in this repository. Adapted from `TkachukRR/project-template`.

## 1. Project

A small admin panel for managing users, a portfolio demo: a users table with skeleton loading and a side form to create, edit and delete users. The backend is mocked by an in-memory service (`StorageService`) with artificial delays. Live demo: https://tkachukrr.github.io/admin-panel/ (GitHub Pages, deployed from `master`).

- Angular 22, TypeScript strict, standalone components, zoneless change detection, OnPush, `inject()`, signals, Reactive Forms.
- Unit tests: Vitest through `ng test` (`@angular/build:unit-test`, jsdom).
- Node version: `.nvmrc`. Install with `npm ci`.

## 2. Scope

Keep it a small demo. No real backend, SSR, i18n or new runtime dependencies unless the owner asks.

## 3. Workflow

1. Work on your own branch (`claude/<topic>`, `kilo/<topic>`, `copilot/<topic>`) and open a PR to `master`. The owner reviews and merges.
2. Commits and PR text are in English and follow Conventional Commits (`feat:`, `fix:`, `docs:`, `build:`, `ci:`, `test:`, `refactor:`, `style:`, `chore:`); commitlint checks them in CI and in the `commit-msg` hook.
3. Do not add, remove or update a dependency without the owner's approval.
4. Never invent facts in the README; describe only what the code does.

## 4. Coding principles

- Standalone components, `inject()`, no `NgModule`, no zone.js.
- State lives in signals in `UsersService`; replace arrays and objects instead of mutating them.
- The mock API reports failures as observable errors (`throwError`), never by throwing synchronously; the panel shows them as messages.
- Templates in `.html`, styles in `.scss` (ESLint enforces it).
- Prefer the simplest solution; no abstractions "for the future".

## 5. Checks (run for every code change)

`npm run lint` · `npm run format:check` · `npm test -- --watch=false` · `npm run build`

- Add or update tests for changed behavior.
- Never skip or weaken a test or a CI check to make it pass.
- Update the README when features, validation rules, versions or commands change.

## 6. Security

Never commit secrets, tokens or `.env` files. CI runs gitleaks on every push and PR.

## 7. Agent roles and independent review

- **Claude Code** is the primary agent: plans, implements and opens PRs.
- **Kilo Code and GitHub Copilot** (free plans) are read-only reviewers by default. Run them with `scripts/agents/agent-audit.sh <kilo|copilot> <pr-number|master>` on the owner's machine; see [scripts/agents/README.md](scripts/agents/README.md). Reports stay in `.local/reports/`.
- The author of a change does not review it. Reviewers report findings; they do not implement them unless asked.
- Free models report false positives: every finding is checked before it is acted on.
