# Park Smart: Campus Parking Web Prototype

Park Smart helps campus commuters find a usable parking space faster. Drivers pick a lot, see which spaces are free, and filter by Standard, EV, or Accessible parking. Attendants and administrators get simple views for gate and lot operations.

This is a **browser-based prototype with sample data**, built as the team Scrum project for **CIS4526 IT Project Management** (Florida International University, Fall 2026, Dr. Rehan Akbar).

**Live demo:** https://jdora018.github.io/Park-Smart-Web-App/

## Team

| Member | Scrum role | Main responsibilities |
| --- | --- | --- |
| Johnathan Doralus | Product Owner | Vision, backlog priorities, acceptance, repository owner |
| Aaliyah Mcminns | Scrum Master, Development Team | Scrum events, risks, Daily Scrum records, burndown |
| Anthony F. Feliz | Development Team | Implementation, tests, CI/CD workflow |

## Features

- **Driver view:** choose a lot, see free-space counts and a color-coded space map (Available, Reserved, Occupied, Maintenance).
- **Parking filters (US-08):** filter by All, Standard, EV, or Accessible; show *Available only*; see a live match count; clear filters when nothing matches.
- **Accessible parking reminder:** the app notes that accessible spaces may require a permit and that the demo does not check eligibility.
- **Sample accounts and vehicles:** sign in with demo accounts and save up to three license plates.
- **Bookings, passes, attendant and admin screens:** included as prototype features; see the backlog status below.

## Prototype limits

- All data is saved in **your browser's local storage**. Availability is not shared between users or devices.
- Sample accounts only. There is no university sign-in, permit enforcement, real payment, or parking sensor.
- **Reset Demo** in the header restores the starting sample data.

See [docs/setup-and-demo.md](docs/setup-and-demo.md) for sample accounts and a step-by-step demo.

## Tech stack

- React, TypeScript, Vite
- Tailwind CSS, lucide-react icons, qrcode.react
- ESLint and the Node.js built-in test runner
- GitHub Actions and GitHub Pages for CI/CD

## Getting started

Requires **Node.js 24** and npm.

```bash
npm ci
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run typecheck` | Check TypeScript types |
| `npm run lint` | Run ESLint |
| `npm test` | Run the parking-filter tests in `tests/` |
| `npm run build` | Build the production bundle |
| `npm run preview` | Preview the production build locally |

## CI/CD

The workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) runs on every push to `main` and on every pull request:

1. Install dependencies with `npm ci`
2. Check types, lint, and run the parking-filter tests
3. Build the app for the repository's GitHub Pages path
4. On `main` only, deploy the build to GitHub Pages

Pull requests run the same checks, so each change is tested before it reaches the live site.

## Project structure

```text
src/
  components/   Driver, attendant, and admin views, modals, parking grid
  context/      ParkingContext: app state and local storage
  lib/          parkingFilters.ts: filter logic for US-08
  types.ts      Shared types (lots, spaces, bookings, vehicles)
tests/          Node test runner tests for the parking filters
docs/           Setup, demo steps, and US-08 evidence
```

## Scrum project summary

The team managed the project in Asana with a 25-story Product Backlog (62 story points), prioritized with MoSCoW.

| Sprint | Dates | Focus | Points | Result |
| --- | --- | --- | --- | --- |
| Sprint 0 | First week of Nov 2026 | Baseline: idea, roles, prototype, tools | – | Backlog drafted |
| Sprint 1 | Dec 1, 2026 | Access, vehicles, parking views | 15 | US-08 accepted |
| Sprint 2 | Dec 2, 2026 | Reservations and gate operations | 23 | Returned to backlog |
| Sprint 3 | Dec 2, 2026 | Admin, mobile, Pages release | 19 (24 before deferral) | US-25 accepted |

- **US-08, Filter spaces by parking type:** implemented in commit `6ec14b0`, merged in [PR #1](https://github.com/jdora018/Park-Smart-Web-App/pull/1), deployed by [Actions run 46809868707](https://github.com/jdora018/Park-Smart-Web-App/actions/runs/46809868707), and accepted by the Product Owner on December 1, 2026. Details: [docs/US-08-parking-filters.md](docs/US-08-parking-filters.md).
- **US-25, Open a verified feature on GitHub Pages:** accepted December 2, 2026.
- **Requirement changes:** CR-01 added *Available only*, a match count, and *Clear filters*; CR-02 changed "Handicap" to "Accessible" and added the permit reminder.
- **Deferred to future work:** booking-time rules (immediate vs. scheduled) and automatic release of unused holds (US-24).

## Project history

The initial prototype was generated with an AI app builder from a Vite + React + TypeScript template. During the sprints, the team reviewed it against the backlog's acceptance criteria, implemented and tested US-08, and added the GitHub Actions and Pages pipeline.

## Future work

- Shared backend so availability is consistent across devices
- University sign-in and permit verification
- Scheduled reservations and automatic hold release (US-24)
- Mobile and accessibility review of the remaining screens
