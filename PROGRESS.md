# Project 01 — Enjaz | إنجاز

| Stage | Status |
| --- | --- |
| 01 · Setup and architecture | DONE |
| 02 · Responsive bilingual UI | DONE |
| 03 · CRUD, queries and local persistence | DONE |
| 04 · Final verification and GitHub delivery | Local checks DONE · remote verification follows the single initial push |

[Public repository](https://github.com/huthiefa-abuznaid/enjaz-todo) · [Live CI status](https://github.com/huthiefa-abuznaid/enjaz-todo/actions/workflows/ci.yml)

Enjaz starts empty and supports CRUD, duplication, five-second Undo, local dates, combined search and filters, sorting, dashboard progress, List, Cards and Kanban. Language, theme and display choices persist in the browser.

Local release checks on Node 24 and Google Chrome

- Vitest and React Testing Library passed 87 tests. Playwright passed 13 tests across six viewport sizes, including axe scans.
- ESLint and the production build passed. npm audit reported zero vulnerabilities with and without development packages.
- Lighthouse audited the dashboard, tasks and settings on mobile and desktop. Ten screenshots use isolated synthetic data.
- Changes include timestamp validation, focus restoration, keyboard Undo, language labels, contrast during transitions and memoized task queries.

Storage is local and unencrypted. There is no cloud sync. Automated accessibility checks do not establish complete WCAG compliance. The workflow link above records the result after publication. No hosting deployment is configured.
