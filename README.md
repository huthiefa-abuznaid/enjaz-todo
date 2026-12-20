# Enjaz | إنجاز — Modern Task Management Application

[![CI](https://github.com/huthiefa-abuznaid/enjaz-todo/actions/workflows/ci.yml/badge.svg)](https://github.com/huthiefa-abuznaid/enjaz-todo/actions/workflows/ci.yml)

Enjaz is a bilingual, browser-local planner. Organize work, study and personal tasks without an account. A new browser profile starts with an empty workspace.

![Light dashboard showing task totals, completion rate and recent tasks](docs/screenshots/dashboard-light.png)

## Features

- Create, inspect, edit, duplicate, complete, reopen and delete tasks. Each deletion has its own five-second Undo window.
- Set a priority (low to urgent), category and optional due date. Overdue indicators follow the local calendar and apply only to pending tasks.
- Search titles, descriptions and categories in real time. Combine filters, choose an inclusive date range and sort by creation date, due date, priority or name.
- Switch between List, Cards and Kanban. Use the status control to move tasks between columns. The dashboard updates its counts, progress ring and recent tasks immediately.
- Work in English or Arabic with LTR and RTL layouts, responsive navigation, light, dark and system themes, and saved display preferences.

## Screenshots

Captured in Google Chrome using synthetic tasks in an isolated profile.

| Dark theme | Arabic dashboard |
| --- | --- |
| ![Dark dashboard](docs/screenshots/dashboard-dark.png) | ![Arabic right-to-left dashboard](docs/screenshots/dashboard-arabic.png) |

| Mobile dashboard | Mobile task cards |
| --- | --- |
| <img src="docs/screenshots/mobile-dashboard.png" width="270" alt="Mobile dashboard"> | <img src="docs/screenshots/mobile-tasks.png" width="270" alt="Mobile cards and filters"> |

[Task list](docs/screenshots/tasks-list.png) · [Cards](docs/screenshots/tasks-card.png) · [Kanban](docs/screenshots/tasks-kanban.png) · [Task form](docs/screenshots/add-task-modal.png) · [Settings](docs/screenshots/settings.png)

## Getting started

Use Node.js 24 LTS and npm 11 (tested with Node 24.18.0 and npm 11.16.0). Git is required for cloning. No API keys or database setup are needed.

```sh
git clone https://github.com/huthiefa-abuznaid/enjaz-todo.git
cd enjaz-todo
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). On Windows, use `npm.cmd` if PowerShell blocks npm scripts.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js with Webpack |
| `npm run build` | Build production assets |
| `npm start` | Serve the production build |
| `npm run lint` | Check code with ESLint |
| `npm test` | Run Vitest once |
| `npm run test:watch` | Run Vitest interactively |
| `npm run e2e` | Test the production build in Google Chrome |

## Routes

| Path | Content |
| --- | --- |
| `/` | Statistics and four most recent tasks |
| `/tasks` | All tasks with search, filters, sorting and views |
| `/completed` | Finished tasks, including the option to reopen them |
| `/pending` | Outstanding tasks and overdue indicators |
| `/settings` | Language, appearance, default view, density and sidebar |

## Architecture

Next.js 16 App Router, React 19, JavaScript, Tailwind CSS 4, local shadcn/ui-style components, Lucide React and self-hosted Fontsource fonts.

- `src/app` defines the shared layout, routes and design tokens.
- `src/components` composes navigation, task views, forms, statistics and notifications.
- `src/context`, `src/hooks` and `src/reducers` share tasks and preferences through React Context. A pure task reducer handles immutable updates. The provider manages persistence and notifications.
- `src/lib` contains validation, storage, date handling, search, filtering, sorting and statistics.
- `src/i18n` supplies English and Arabic labels. User-entered text stays unchanged.
- `src/tests` and `e2e` contain unit, integration and browser tests.

## Storage and limitations

Tasks are saved automatically under `enjaz.tasks.v1`. Preferences use separate `enjaz.preferences.*` keys. Local Storage is unencrypted and specific to a browser profile and origin, including the hostname and port. Clearing site data removes the tasks. There is no server database, backup or cloud synchronization. Avoid storing sensitive information.

If storage is unavailable, changes can remain in memory only. The app warns before overwriting unreadable or externally changed data and blocks conflicting writes. Undo does not survive a reload. Windows builds use a local SWC WebAssembly fallback for machines that block native SWC. Recheck this internal Next.js setting when upgrading.

## Verification

Vitest, React Testing Library and jsdom cover task logic and UI interactions. Install Google Chrome locally, stop any server on port 3219, run `npm run build`, then `npm run e2e`. Playwright starts its own loopback server, creates isolated browser contexts and retains failure traces and screenshots locally. axe checks selected interface states against WCAG A and AA rules. Automated checks alone cannot establish full compliance.

[GitHub Actions](.github/workflows/ci.yml) runs a clean install, lint, unit and integration tests, and a production build on pushes and pull requests.

## Author and license

[Hutheifa Abuznaid](https://github.com/huthiefa-abuznaid) · [MIT License](LICENSE)

Dependencies and fonts retain their respective licenses, including the SIL Open Font License for Inter and IBM Plex Sans Arabic.
