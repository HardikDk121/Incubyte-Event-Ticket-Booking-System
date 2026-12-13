# EventPass — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **MongoDB, Express 5, React 19, and Node.js**, developed end-to-end using strict **Test-Driven Development (Red → Green → Refactor)** for the Incubyte Software Craftsmanship Assessment.

> **Repository:** [HardikDk121/Incubyte-Event-Ticket-Booking-System](https://github.com/HardikDk121/Incubyte-Event-Ticket-Booking-System)

EventPass allows attendees to discover upcoming events, filter by keyword, category, venue, date, or price, book tickets with atomic seat locking, and manage/cancel bookings — while administrators can create, update, delete, and replenish seat inventory for events.

---

## Table of Contents

- [Features & Business Rules](#features--business-rules)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Prerequisites & Setup](#prerequisites--setup)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Test Report](#test-report)
- [API Reference](#api-reference)
- [Frontend Routes & Access Control](#frontend-routes--access-control)
- [Application Screenshots](#application-screenshots)
- [Development Workflow & Assessment Rules](#development-workflow--assessment-rules)
- [My AI Usage](#my-ai-usage)
- [Submission Checklist](#submission-checklist)

---

## Features & Business Rules

### Authentication & Role-Based Access Control (RBAC)

- User registration and login (`POST /api/auth/register`, `POST /api/auth/login`) with `bcryptjs` password hashing and stateless JWT authentication.
- Supports `USER` (Attendee) and `ADMIN` (Event Organizer) roles enforced via Express middleware (`authenticate`, `requireAdmin`) and React route guards (`ProtectedRoute`).

### Event Discovery & Admin Inventory Management

- **Upcoming Events & Multi-Parameter Search:** Filter events by keyword (`name`), `venue`, `category`, date range (`startDate`, `endDate`), and price range (`minPrice`, `maxPrice`).
- **Unique Event Codes:** Every event enforces a unique uppercase `eventCode` (e.g., `EVT-101`); duplicate codes on creation or update are rejected (`409 Conflict`).
- **Admin Controls:** Admins can create, edit, delete events, and atomically add seat inventory (`POST /api/events/:id/add-seats`).
- **Past-Date Guard (Admin UI):** The Create Event form blocks events with a past date/time and shows a clear inline error.

### Concurrency-Safe Ticket Booking & Cancellation

- **Atomic Seat Reservation:** Uses MongoDB multi-document transactions (`mongoose.startSession()`) to decrement `availableSeats` and create the `Booking` document atomically, preventing overbooking under concurrent requests.
- **Validation & Guards:** Rejects bookings for past events (`dateTime <= now`), sold-out events (`availableSeats === 0`), or non-integer / out-of-range ticket quantities (`< 1` or `> availableSeats`).
- **Historical Price Preservation:** Stores `totalPrice` (`ticketPrice × tickets`) at booking time so later price edits never alter past receipts.
- **Atomic Cancellation:** Users can cancel their own upcoming `CONFIRMED` bookings (`POST /api/bookings/:id/cancel`), restoring seats to the event and blocking double cancellations.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, React Router, Tailwind CSS v4, shadcn/ui + Radix UI, Lucide Icons |
| **Backend** | Node.js 22 LTS, Express 5, Mongoose 9, Zod 4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Helmet, CORS |
| **Database** | MongoDB 8 (Replica Set `rs0` / MongoDB Atlas for multi-document ACID transactions) |
| **Testing** | Vitest, Supertest, React Testing Library (`@testing-library/react`, `@testing-library/user-event`, `jsdom`) |
| **Language** | Plain ES6+ JavaScript (`.js` / `.jsx`), `"type": "module"` in `backend/` — no TypeScript |

---

## Project Architecture

```text
Incubyte-Event-Ticket-Booking-System/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection setup (database.js)
│   │   ├── middleware/      # JWT authentication, Admin RBAC, global error handler
│   │   ├── models/          # Mongoose schemas: User.js, Event.js, Booking.js
│   │   ├── modules/
│   │   │   ├── auth/        # Registration & login routes, controller, service, Supertest suite
│   │   │   ├── events/      # Event CRUD, search, add-seats routes, controller, service, tests
│   │   │   └── bookings/    # Atomic booking, my-bookings, cancel routes, controller, service, tests
│   │   ├── app.js           # Root .env loader, startup env validation, Express middleware & routes
│   │   └── server.js        # Database boot & HTTP listener
│   ├── vitest.config.js     # Sequential test execution config for replica-set isolation
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # BookingModal.jsx, ProtectedRoute.jsx, shadcn/ui primitives
│   │   ├── lib/             # api.js (central fetch client + JWT persistence) & api.test.js
│   │   ├── pages/           # AuthPage, HomePage, MyBookingsPage, AdminEventsPage + __tests__/
│   │   ├── __tests__/       # AppRouter.test.jsx, AppIntegration.test.jsx
│   │   └── App.jsx          # Router & full-stack API state orchestration
│   ├── vite.config.js       # Root envDir loader & /api dev proxy to backend
│   └── package.json
├── prompts/                 # Complete, unedited AI session exports (Gemini & Google Stitch)
├── docs/screenshots/        # Application UI screenshots
├── .env.example             # Environment variable template (single root config)
└── README.md
```

---

## Prerequisites & Setup

1. **Prerequisites:**
   - **Node.js** v20+ (tested on Node 22 LTS) and **npm**
   - **MongoDB** v7/v8 running as a replica set (local single-node replica set `rs0` or MongoDB Atlas) to support multi-document ACID transactions

2. **Initialize Local MongoDB Replica Set (if running MongoDB locally):**

   Enable `replSetName: "rs0"` in `/etc/mongod.conf`, start the service, and initialize:

   ```bash
   sudo sed -i 's/#replication:/replication:\n  replSetName: "rs0"/' /etc/mongod.conf
   sudo systemctl start mongod
   mongosh --eval "rs.initiate()"
   ```

3. **Clone & Install Dependencies:**

   ```bash
   git clone https://github.com/HardikDk121/Incubyte-Event-Ticket-Booking-System.git
   cd Incubyte-Event-Ticket-Booking-System

   cd backend && npm install
   cd ../frontend && npm install
   ```

4. **Configure Environment Variables:** see [Environment Configuration](#environment-configuration) below.

---

## Environment Configuration

EventPass uses a **single root `.env`** file (gitignored) shared by backend and frontend. Create it at the repository root (`Incubyte-Event-Ticket-Booking-System/.env`) — use `.env.example` as a template:

```env
BACKEND_PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/event_booking?replicaSet=rs0
JWT_SECRET=replace_with_a_64_byte_cryptographic_hex_secret
JWT_EXPIRES_IN=1d

VITE_PORT=5173
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
VITE_API_URL=/api
```

Generate a secure `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### How Each Tier Reads the Config

| Tier | File(s) | Behaviour |
| :--- | :--- | :--- |
| **Backend boot** | `backend/src/app.js`, `backend/src/server.js` | Loads `../../.env` via `dotenv`; runs fail-fast env validation (skipped when `NODE_ENV === "test"`); enforces Helmet + CORS locked to `FRONTEND_URL`; listens on `process.env.PORT \|\| process.env.BACKEND_PORT \|\| 5000`. |
| **Frontend proxy** | `frontend/vite.config.js`, `frontend/src/lib/api.js` | Reads root `envDir: ".."`; locks `strictPort: true` on `VITE_PORT`; proxies `/api` to `BACKEND_URL`; attaches `Authorization: Bearer <token>` from `localStorage`. |

---

## Running the Application

Start the backend and frontend servers in two separate terminals:

1. **Terminal 1 — Start Express Backend (`http://localhost:5000`):**

   ```bash
   cd backend
   npm run dev
   ```

2. **Terminal 2 — Start React Vite Frontend (`http://localhost:5173`):**

   ```bash
   cd frontend
   npm run dev
   ```

3. **Open in Browser:**

   Visit **http://localhost:5173**. Register an `ADMIN` account to create events and add seats, or a `USER` account to browse, filter, book, and cancel tickets.

---

## Test Report

All automated unit and integration tests across both tiers pass using **Vitest**:

### Summary

| Tier | Test Runner | Test Files | Tests Passed | Duration |
| --- | --- | --- | --- | --- |
| **Backend** (`backend/`) | Vitest + Supertest + MongoDB (`rs0`) | 3 passed (3) | 19 passed (19) | 8.26s |
| **Frontend** (`frontend/`) | Vitest + React Testing Library (`jsdom`) | 7 passed (7) | 33 passed (33) | 6.54s |
| **Total** | | **10 passed (10)** | **52 passed (52)** | |

### Backend Test Suite Output (`cd backend && npm test`)

```text
 RUN  v5.1.2 /home/lisan-al-gaib/IncuByte_Event_Ticket_Booking_System/backend

 ✓ src/modules/bookings/booking.test.js (9 tests) 3581ms
   ✓ Bookings & Seat Inventory API (Milestone 3) (5)
     ✓ books tickets atomically, stores totalPrice at booking time, and decrements availableSeats 470ms
     ✓ rejects invalid ticket counts (< 1, decimal, or > availableSeats) without changing seats 364ms
     ✓ rejects booking an event whose dateTime has already passed 330ms
     ✓ prevents overbooking when two users book simultaneously via atomic transactions 357ms
     ✓ allows ADMIN to add seats atomically and blocks regular USER with 403 322ms
   ✓ User Bookings & Atomic Cancellation API (Milestone 4) (4)
     ✓ returns only the logged-in user's bookings with populated event details and preserved booking-time price 438ms
     ✓ cancels an upcoming booking atomically, restores seats, and rejects double cancellation 397ms
     ✓ forbids cancelling another user's booking with 403 330ms
     ✓ rejects cancelling a booking after the event has already started 365ms
 ✓ src/modules/events/event.test.js (5 tests) 1453ms
 ✓ src/modules/auth/auth.test.js (5 tests) 815ms

 Test Files  3 passed (3)
      Tests  19 passed (19)
   Duration  8.26s (tests 78%, import 20%, transform 2%)
```

### Frontend Test Suite Output (`cd frontend && npm test`)

> Vitest's default reporter lists only slower tests (>300ms) by name; the per-file counts below cover every test.

```text
 RUN  v5.1.2 /home/lisan-al-gaib/IncuByte_Event_Ticket_Booking_System/frontend

 ✓ src/lib/api.test.js (4 tests) 44ms
 ✓ src/__tests__/AppRouter.test.jsx (6 tests) 855ms
   ✓ EventPass Application Routing (6)
     ✓ renders HomePage on default route '/' 433ms
 ✓ src/pages/__tests__/MyBookingsPage.test.jsx (4 tests) 762ms
   ✓ EventPass MyBookingsPage (TDD) (4)
     ✓ renders user bookings with booking ID, event code, ticket count, stored total price, and status badges 380ms
 ✓ src/pages/__tests__/HomePage.test.jsx (5 tests) 1888ms
   ✓ EventPass HomePage & Booking Modal (TDD) (5)
     ✓ renders navbar with Admin Panel link only for ADMIN users and handles logout 623ms
     ✓ filters events by keyword, category, and venue/city 752ms
     ✓ opens Book Tickets modal, enforces [1, availableSeats] stepper bounds, and submits booking 341ms
 ✓ src/__tests__/AppIntegration.test.jsx (4 tests) 1958ms
   ✓ EventPass Full-Stack API Integration (src/App.jsx) (4)
     ✓ logs in via POST /api/auth/login, persists token & user in localStorage, and loads live events 1369ms
     ✓ books tickets via POST /api/events/:id/book and refreshes events & bookings 344ms
 ✓ src/pages/__tests__/AuthPage.test.jsx (5 tests) 2295ms
   ✓ EventPass AuthPage (5)
     ✓ renders branding and defaults to the Login tab 391ms
     ✓ submits login form with email, password, and rememberMe state 705ms
     ✓ switches to Create Account tab and submits registration payload 848ms
 ✓ src/pages/__tests__/AdminEventsPage.test.jsx (5 tests) 3564ms
   ✓ EventPass AdminEventsPage (TDD) (5)
     ✓ renders Manage Events heading, table columns, and existing event rows 390ms
     ✓ creates a new event and blocks duplicate event codes with a clear inline error 2016ms
     ✓ blocks creating an event with a past date and time 567ms
     ✓ edits an existing event and updates the table row 476ms

 Test Files  7 passed (7)
      Tests  33 passed (33)
   Duration  6.54s (tests 42%, environment 35%, import 15%, setup 6%, transform 2%, worker 1%)
```

---

## API Reference

All protected endpoints require an `Authorization: Bearer <token>` header.

| Method | Endpoint | Access | Request Body / Query Params | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Public | — | Health check returning API running status (`200 OK`) |
| `POST` | `/api/auth/register` | Public | `{ name, email, password, role? }` | Register a new `USER` or `ADMIN` and return `{ token, user }` (`201 Created`) |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Authenticate user credentials and return `{ token, user }` (`200 OK`) |
| `GET` | `/api/events` | Authenticated | — | List all upcoming events (`dateTime > now`) sorted ascending |
| `GET` | `/api/events/search` | Authenticated | `?name=&venue=&category=&startDate=&endDate=&minPrice=&maxPrice=` | Filter events by keyword, venue, category, date range, or price range |
| `POST` | `/api/events` | Admin | `{ eventCode, name, venue, category, dateTime, ticketPrice, availableSeats }` | Create a new event; rejects duplicate `eventCode` (`409 Conflict`) |
| `PUT` | `/api/events/:id` | Admin | Partial event payload | Update event details; rejects duplicate `eventCode` (`409 Conflict`) |
| `DELETE` | `/api/events/:id` | Admin | — | Delete an event (`200 OK`) |
| `POST` | `/api/events/:id/add-seats` | Admin | `{ seats }` (`integer >= 1`) | Atomically increment `availableSeats` within a MongoDB transaction |
| `POST` | `/api/events/:id/book` | Authenticated | `{ tickets }` (`integer >= 1`) | Atomically decrement `availableSeats`, lock `totalPrice`, and create `CONFIRMED` booking (`201 Created`) |
| `GET` | `/api/bookings/me` | Authenticated | — | Retrieve the logged-in user's booking history with populated event details |
| `POST` | `/api/bookings/:id/cancel` | Authenticated | — | Cancel own upcoming `CONFIRMED` booking and atomically restore seats |

### Middleware & Error Contracts

- **`authenticate`**: Verifies the Bearer JWT (`JWT_SECRET`) and attaches `{ sub/id, email, role }` to `req.user` (`401 Unauthorized` if missing or invalid).
- **`requireAdmin`**: Verifies `req.user.role === "ADMIN"` (`403 Forbidden` for non-admin users).
- **Standard HTTP Status Codes**: `200 OK`, `201 Created`, `400 Bad Request` (validation errors, past event, insufficient/non-integer tickets, double cancel), `401 Unauthorized`, `403 Forbidden` (RBAC or cancelling another user's booking), `404 Not Found`, `409 Conflict` (duplicate email or duplicate `eventCode`).

---

## Frontend Routes & Access Control

| Route | Component | Access Guard | Description |
| --- | --- | --- | --- |
| `/login` | `AuthPage` | Public | Tabbed Login & Create Account forms with role selector (`USER` / `ADMIN`) and demo credential autofill |
| `/` | `HomePage` + `BookingModal` | Public / Authenticated | Upcoming events discovery grid, live search/filter bar, availability badges, and numeric ticket stepper modal |
| `/bookings` | `MyBookingsPage` | `ProtectedRoute` (Authenticated) | User booking history with status tabs (`All`, `Confirmed`, `Cancelled`), locked booking prices, and atomic cancellation |
| `/admin` | `AdminEventsPage` | `ProtectedRoute` (`ADMIN` only) | Admin event inventory table, Create/Edit event modal with unique `eventCode` check and past date/time block, delete action, and `+ Add Seats` dialog |
| `*` | `Navigate` | Fallback | Redirects unmatched paths to `/` |

---

## Application Screenshots

### 1. Login & Registration

![Login & Registration](docs/screenshots/auth.png)

### 2. Events Dashboard & Booking Modal

![Events Dashboard & Booking Modal](docs/screenshots/home.png)

### 3. My Bookings

![My Bookings](docs/screenshots/bookings.png)

### 4. Admin Event Management

![Admin Event Management](docs/screenshots/admin.png)

---

## Development Workflow & Assessment Rules

### Strict TDD (Red → Green → Refactor)

- Every feature starts with a **failing test commit** (`test(...): ...`), followed by the **minimal passing implementation commit** (`feat(...): ...`), then refactor.
- Language: plain ES6+ JavaScript only. **No TypeScript** (`"tsx": false` in `shadcn/ui` config).
- Backend tests run sequentially (`fileParallelism: false` in `backend/vitest.config.js`) to avoid replica-set database race conditions.

### Git Commit Co-Authorship Trailer (AI-assisted commits)

Every AI-assisted commit carries a short explanation of AI usage, followed by **two empty lines**, followed by:

```text
Co-authored-by: Gemini <gemini@users.noreply.github.com>
```

### Mandatory Deliverables

| Deliverable | Location / Command | Purpose |
| :--- | :--- | :--- |
| Git repo or verified bundle | `git bundle create <your-full-name>.bundle --all` + `git bundle verify <your-full-name>.bundle` | Full commit history incl. TDD red/green trail |
| Root `README.md` | `/README.md` | Overview, setup/run, test report, screenshots, AI usage |
| Screenshots | `docs/screenshots/` (`auth.png`, `home.png`, `bookings.png`, `admin.png`) | Visual proof of the four MVP views |
| AI session exports | `prompts/` | Complete, unedited chat exports (`.md`, `.json`, `.jsonl`, `.txt`) from every AI session (Google Stitch + all Gemini sessions) |

---

## My AI Usage

### AI Tools Used

- **Google Gemini:** Used as an AI pair-programming partner across architecture planning, Test-Driven Development (TDD) test authoring, backend REST API implementation, React component development, and full-stack integration.
- **Google Stitch (`stitch.withgoogle.com`):** Used to generate initial UI wireframes and layout code (HTML/Tailwind) for the four core MVP views (Authentication, Events Dashboard & Booking Modal, My Bookings, and Admin Event Management).

### How AI Was Used in the Workflow

1. **UI Prototyping & Component Translation:** Crafted a scoped MVP prompt in Google Stitch to establish a consistent design system (Electric Indigo `#4F46E5` & Slate palette, semantic availability badges, responsive layouts). Used Gemini to translate those Stitch layouts into modular plain ES6+ React components (`.jsx`) built on **shadcn/ui** and **Radix UI** primitives.
2. **Strict Test-Driven Development (Red → Green → Refactor):** Used Gemini to author failing Vitest + React Testing Library specs (`frontend/`) and Vitest + Supertest integration specs (`backend/`) *before* writing implementation files, committing each failing test suite first (`test(...): ...`) followed by the minimal passing implementation (`feat(...): ...`).
3. **Backend Business Logic & Concurrency Safety:** Collaborated with Gemini to structure a modular Express 5 + Mongoose 9 backend enforcing unique uppercase `eventCode` constraints, Zod request validation, JWT + RBAC middleware, and MongoDB multi-document transactions (`mongoose.startSession()`) for atomic seat decrements and booking cancellations.
4. **Full-Stack Integration & Configuration:** Used Gemini to implement the centralized HTTP client (`frontend/src/lib/api.js`), wire `App.jsx` with `localStorage` JWT persistence, and unify environment configuration into a single root `.env` with Vite `/api` proxy routing.

### Reflection on AI Impact

- **What Worked Well:** Breaking work into milestone-sized TDD cycles (`test` commit → `feat` commit) kept AI-generated output focused, verifiable, and immediately backed by automated tests — especially for edge cases like concurrent ticket bookings, past-event cutoffs, and duplicate event codes.
- **Challenges & Verification:** Initial frontend scaffolding required refactoring to ensure clean JSX compatibility (`"tsx": false` in `shadcn/ui`), configuring sequential test execution (`fileParallelism: false`) in Vitest to prevent replica-set database race conditions, and aligning API client tests when migrating to relative `/api` Vite proxy routes. Every AI-generated change was verified locally by running `npm test` across both `backend/` and `frontend/` and testing end-to-end flows in the browser.

---

## Submission Checklist

- [x] Backend implemented — 3 test files, **19/19** passing
- [x] Frontend implemented — 7 test files, **33/33** passing
- [x] Single root `.env` + `.env.example` configured
- [x] Public GitHub repo: <https://github.com/HardikDk121/Incubyte-Event-Ticket-Booking-System>
- [x] Root `README.md` with all sections (setup, test report, API, routes, screenshots, AI usage)
- [ ] Save the 4 UI screenshots into `docs/screenshots/` (`auth.png`, `home.png`, `bookings.png`, `admin.png`)
- [ ] Save all raw, unedited AI session exports (Google Stitch + every Gemini chat) into `prompts/`
- [ ] Commit `README.md`, `docs/screenshots/`, and `prompts/`
- [ ] Generate and verify the Git bundle:

  ```bash
  git bundle create <your-full-name>.bundle --all
  git bundle verify <your-full-name>.bundle
  ```