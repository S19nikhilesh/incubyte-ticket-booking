# Tickety — Event Ticket Booking System

A full-stack event ticketing platform built for the Incubyte Software Craftsperson Apprentice assessment. Built with a strong focus on TDD, clean architecture, and data integrity.

## Live Demo

- **Frontend(Live App):** https://client-three-wine-97.vercel.app
- **Backend API:** https://ticket-booking-backend-7ux0.onrender.com/api

## Demo Credentials

Use these to test the live app:

| Role | Email | Password |
|---|---|---|
| Admin | admin@demo.com | Admin@123 |
| User | user@demo.com | User@123 |

These are demo accounts seeded for evaluation. In production, users would register their own accounts.

## Tech Stack 

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT (HTTP-only cookies)
- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios
- **Testing:** Vitest, Supertest, mongodb-memory-server

## Features

- **Auth:** Register, Login, Logout, Role-based access (User/Admin)
- **Events:** Browse, Search, Admin CRUD operations
- **Bookings:** Concurrency-safe reservation, Price snapshot, Cancel logic

## Business Rules Enforced

1. **Unique Event Code:** Enforced at both application and DB levels (409 error).
2. **Ticket Quantity:** Integer >= 1, not exceeding available seats. Protected against overselling via atomic `$inc`.
3. **No Past Events:** Full DateTime comparison to reject bookings for started events.
4. **Booking Record:** Stores `ticketPriceAtBooking` snapshot so historical totals never change.
5. **Cancellation:** Owner-only, before event start, once only. Atomic status transition prevents double seat-returning.

## Setup Instructions

### Backend
```bash
cd server
npm install
cp ../.env.example .env # Fill in MONGO_URI and JWT_SECRET
npm run dev             # http://localhost:5000
```

### Frontend
```bash
cd client
npm install
npm run dev             # http://localhost:5173
```

### Backend Tests
```bash
cd server
npm test                # Run all 58 tests
```

### API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and receive HTTP-only cookie |
| GET | `/api/events` | Public | List all upcoming events |
| GET | `/api/events/search` | Public | Search events by name, venue, category, etc. |
| POST | `/api/events` | Admin | Create a new event |
| PUT | `/api/events/:id` | Admin | Update an existing event |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| PATCH | `/api/events/:id/add-seats` | Admin | Add seats to an event |
| POST | `/api/events/:id/book` | User | Book tickets for an event |
| GET | `/api/bookings/me` | User | View own bookings |
| POST | `/api/bookings/:id/cancel` | User | Cancel own booking |

### Screenshots

![Events Dashboard](screenshots/Events.png)
![My Bookings](screenshots/Bookings.png)
![Admin Panel](screenshots/Admin.png)

### Test Report

All **58 tests** are passing across Unit and Integration suites. Integration tests use `supertest` + in-memory MongoDB. 

A notable test included is the **concurrency test**: 10 simultaneous bookings on an event with 5 seats → exactly 5 succeed. This proves the atomic reservation logic prevents overselling under heavy load.

```text
Test Files  10 passed (10)
     Tests  58 passed (58)
  Duration  ~38s
```

### Architecture Decisions
Thin controllers: Business logic lives in services, while controllers only handle HTTP request/response. This keeps the code testable and follows the Single Responsibility Principle.

Atomic reservation: Event.findOneAndUpdate with $gte guard prevents race conditions and overselling without needing complex database transactions.

No repository layer: Mongoose already acts as a clean data-access layer. Adding an abstraction on top of it for this project size would be unnecessary over-engineering.

Stable dependencies: Pinned Express 4 and Mongoose 8 to avoid mid-assessment breaking changes, prioritizing stability over bleeding-edge versions.

## My AI Usage

**Tools Used:** DeepSeek.

I used DeepSeek as a TDD mentor and code reviewer, not as a blind code generator. My workflow with AI was systematic:

- **Test-First Approach:** I asked AI to provide the failing tests for a feature (e.g., Rule 1: Unique Event Code). I ran them to see the RED state, then asked for the minimal implementation to see the GREEN state.
- **Architectural Review:** I used AI to brainstorm architectural decisions. For example, I asked: *"Why use an atomic `findOneAndUpdate` for seat reservation instead of a standard read-then-write?"* This helped me understand concurrency safety at the database level.
- **Debugging:** When I encountered test failures (like the MongoDB index syncing issue or missing `server.js`), I used AI to diagnose the root cause and explain the fix.
- **Refactoring:** AI helped me spot redundant code, such as a `pre('validate')` hook that was overridden by a schema default function. I removed it to keep the code clean.

**AI Co-authorship Note:** Early commits lack AI co-author trailers because I discovered the policy mid-assessment. Rather than rewriting git history and losing genuine TDD timestamps, I documented this gap transparently.

**Chat History:** Full technical exchanges with exact prompts and outputs are preserved in the `prompts/` folder. Non-technical messages have been redacted as permitted by the policy.

### Known Limitations
No refresh token (users must re-login after a role change).

Frontend lacks automated test coverage (backend is fully tested).

Early commits lack AI co-author trailers (documented above).
