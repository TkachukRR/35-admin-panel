# Admin Panel: User Management

![Admin panel preview](docs/preview.png)

A small Angular 16 admin panel for managing users: a users table with skeleton loading, and a side form to create, edit and delete users. State is kept in Angular **signals**; the backend is mocked by an in-memory service with artificial network delays.

**Live demo:** https://tkachukrr.github.io/admin-panel/

## Features

- **Users table** with Username, First name, Last name, Email and Type columns. Click a row to open the user in the edit form.
- **Skeleton loading.** 10 placeholder rows are shown until the list arrives (the mock API answers after 2 s).
- **Create / edit / delete** in one reactive form (`FormBuilder`), with the title switching between "Create new user" and the selected user's name.
- **Validation:**
  - username: required, at least 8 characters, Latin letters and digits only;
  - first and last name: required, Latin or Cyrillic letters only (including Ukrainian і, ї, є, ґ);
  - email: required, valid email;
  - user type: Administrator or Driver;
  - password: required, at least one uppercase letter, one lowercase letter, one digit and one special character (`@#$!%*?&`);
  - repeat password: required and must match the password (form-level `passwordsMatchValidator`; Save and Create stay disabled until it matches).
- **Notifications.** Success / error messages that hide automatically after 3 s.
- **Signals-based state** in `UsersService` (`signal`, `computed`, `toObservable` from `@angular/core/rxjs-interop`), with RxJS `switchMap` to load the selected user.
- **Mock API** (`StorageService`): in-memory CRUD that returns RxJS observables with `delay()` to imitate HTTP latency.

## Tech stack

| Library | Version |
|---|---|
| Angular (NgModules, Router, Reactive Forms, Signals) | 16.2 |
| TypeScript | 4.9 |
| RxJS | 7.8 |
| SCSS | |
| Karma + Jasmine (unit tests) | 6.4 / 5.1 |

## Getting started

```bash
npm install --legacy-peer-deps   # zone.js ^0.14 is outside Angular 16's peer range (~0.13)
npm start        # ng serve, then open http://localhost:4200/
npm run build    # production build into dist/
npm test         # unit tests (Karma)
```

## Project structure

```
src/app/
├── main-page/            # page layout: "Create User" button, list, form panel, messages
├── user-list/            # users table with skeleton rows
├── edit-create-form/     # create / edit / delete form with validation
├── validators/           # passwordsMatchValidator (+ unit tests)
├── services/
│   ├── users.service.ts    # signals-based state and CRUD actions
│   └── storage.service.ts  # in-memory mock API with delays
├── interfaces/           # User, UserResponse, Message
└── enums/                # FormState, MessageType, UserType
```

## License

[MIT](LICENSE)
