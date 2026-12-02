(Charter)
Park Smart - Car Parking Reservation System
---------------------------------------------
Johnathan D, Anthony F, Aaliyah McMinns

As current students consistently commuting to attend FIU, our team frequently endures the challenges posed by the current parking situation on campus. Much of the available parking is largely separated across campus and it costs a lot of student's time searching for available spots.

With this project, we intend to solve the issue of searching for parking by making a visual application for users, attendants and admin to manage the traffic an allocate parking appropriately.

Our business needs are as follows
  - Growing campus population, higher parking space demand
  - Inefficient use of space
  - High traffic volume
  - Poor driving experience

Our objectives are as follows
  - Monitor and accurately display parking occupancies
  - Consistent availability updates
  - Reduce parking lines and average wait to find a spot
  - Create a prototype and application demo for an optimal car parking system

The scope of this project is


Product intent & audience
---------------------------------------------
- Smart Car Parking System: web app for managing parking lots, reserving spots, and tracking vehicles.
- Primary users: drivers who reserve spots and track their vehicles; likely also lot management/admins (inferred).
- Core data entities: parking lots, bookings/spots, vehicles, user session.
---------------------------------------------
Brand personality & voice
---------------------------------------------
- Production-quality, polished, non-cookie-cutter UI.
- User-facing copy is friendly and human (e.g., personalized greeting "Hi there" when signed out).
- Visual design & UX direction
---------------------------------------------
Tech: Vite + React + TypeScript + Tailwind CSS; lucide-react for icons; @/ import alias to src/.
---------------------------------------------
- Header is auth-state aware: shows green "Login / Register" button when signed out; shows user name + sign-out icon when signed in.
- Login/Register screen only appears when signed out.
- DriverView includes a greeting that degrades gracefully for signed-out users ("Hi there").
- Aesthetic must be beautiful and production-worthy, not generic.
---------------------------------------------
Decisions, constraints & rationale
---------------------------------------------
- Persisted data (lots, bookings, vehicles) is stored in localStorage separately from session so session can reset without losing entity data.
- Session is cleared on load to avoid stale "always signed in" demo state from prior localStorage schema.
- Auth state is real: signing out hides login button and name; no hardcoded permanent demo user ("Alex Rivera" was removed as default).
- No extra UI/icon packages beyond Tailwind, React hooks, and lucide-react unless explicitly requested.
Open questions & assumptions
---------------------------------------------
- Role model unclear: assumes at least driver role; admin/operator roles not yet confirmed.
- Multi-user account support vs. single active session not fully specified.
- No backend; all persistence is localStorage-only (assumed intentional for prototype).1

## Current prototype and development guide

The charter above describes the intended project. The current app is a browser-local demonstration, with sample accounts and no shared parking data, university authentication, or real payments.

See [setup, tests, and deployment](docs/setup-and-demo.md) and [US-08 parking-filter evidence](docs/US-08-parking-filters.md) for the verified implementation scope and demonstration steps.
