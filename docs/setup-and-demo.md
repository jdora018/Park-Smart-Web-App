# Park Smart

A campus parking prototype for CIS4526 IT Project Management. Drivers can browse sample lots, filter spaces, manage sample vehicles, and demonstrate reservations. Demo attendant and admin views show check-in, checkout, maintenance, and rate management.

## Prototype limits

- All data stays in the current browser. Availability is not shared between users or devices.
- Accounts and role switching are demonstrations, not secure university authentication. Use sample details only.
- Accessible-space filters do not check permit eligibility.
- Charges and passes are examples. No real payment, parking permit, or gate access is provided.
- Reservation timing and hold-expiration rules still need review before they can be described as complete.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Sample driver login: `alex@university.edu` / `demo1234`. The app also provides sample attendant and admin accounts through its demo account menu. Reloading signs out the active account while retaining local demo records.

## Check the app

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The filter tests cover parking types, available-only filtering, combined filters, empty results, saved-data compatibility, lot changes, and keeping stored data unchanged.

## GitHub Actions and Pages

The workflow in `.github/workflows/pages.yml` checks types, lint, tests, and the build. Pull requests and the US-08 development branch run checks only. A successful run on `main` also deploys to GitHub Pages.

The repository owner must first open **Settings → Pages → Build and deployment → Source → GitHub Actions**. This requires repository settings access.

Pages builds use `/Park-Smart-Web-App/` as the asset path. Normal `npm run build` keeps the root path for Vercel and local hosting.

After merging to `main`, check the Actions run and open the URL shown by the deployment job. Do not report the site as deployed until that run succeeds and the feature works at the deployed URL.

See [the US-08 demonstration guide](US-08-parking-filters.md) for the story, acceptance checks, and evidence to capture.
