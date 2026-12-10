# GitHub Copilot instructions

`AGENTS.md` is the source of truth; read it before any work.

## Your role

- Claude Code is the primary agent. You are a secondary tool: inline completions and chat for the owner, and read-only review of a branch, a PR or the whole code base when asked.
- Do not implement your own review suggestions unless asked.
- Free plan only. If a limit is reached, stop and say so.

## Project

- An admin panel demo: users table with skeleton loading, a side form to create, edit and delete users, an in-memory mock API with delays.
- Angular 22, TypeScript strict, standalone components, zoneless change detection, signals, OnPush, `inject()`, Reactive Forms, Vitest.

## Review checklist

Report each miss as a finding with file, line, severity (high, medium, low) and a one-line fix:

- Bugs and edge cases in the form, validation and mock API (duplicate or renamed usernames, unknown users, messages and their timers).
- The mock API must fail with observable errors, never synchronous throws.
- Tests added or updated for changed behavior.
- No zone.js, no `NgModule`, no constructor injection, no inline templates or styles in components.
- Accessibility: labels, keyboard use, contrast.
- README matches the code (features, validation rules, commands, versions).
- No new dependency without the owner's approval; no secrets.

## Checks

Run what applies and report the exact results; never claim a command passed if you did not run it:

`npm run lint` · `npm run format:check` · `npm test -- --watch=false` · `npm run build`
