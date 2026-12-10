# ADR 0001: Standalone components and zoneless change detection

- Status: accepted
- Date: 2026-12-10

## Context

The app was written for Angular 16 with one `AppModule` and zone.js. After the update to Angular 22 (application builder, new runtime) the initial bundle grew from 335 kB to 388 kB raw (87 → 101 kB transferred).

`UsersService` already kept its state in signals (`allUsers`, `selectedName`, `userSelected`, `message`), and the components read those signals in their templates. zone.js was only re-rendering what signals already reported.

## Decision

- Standalone components, bootstrapped with `app.config.ts`; the users page is a lazy route (`loadComponent`).
- `provideZonelessChangeDetection()`; zone.js, `@angular/platform-browser-dynamic` and the unused `@angular/animations` are removed.
- All components are `OnPush`; ESLint enforces `prefer-standalone`, `prefer-on-push-component-change-detection` and `prefer-inject`.

## Consequences

- Initial bundle 388 kB → 242 kB raw, 101 kB → 68 kB transferred.
- No other code had to change for zoneless, because the state was already in signals.
- New state that changes outside a template event (timers, mock API responses) has to go into signals too; AGENTS.md says so.
