# Tickety — Event Ticket Booking System

A full-stack event ticketing platform built for the Incubyte Software Craftsperson Apprentice assessment. Built with a strong focus on TDD, clean architecture, and data integrity.

## Live Demo

- **Frontend:** [Will be added after Vercel deploy]
- **Backend API:** [Will be added after Render deploy]

## Tech Stack

- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT (HTTP-only cookies)
- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios
- **Testing:** Vitest, Supertest, mongodb-memory-server

## Features

- **Auth:** Register, Login, Logout (HTTP-only cookie), Role-based access (User/Admin)
- **Events:** Browse upcoming events, Search, Admin CRUD operations
- **Bookings:** Concurrency-safe seat reservation, Price snapshot, Cancel logic

## Business Rules Enforced (Tested)
1. **Unique Event Code:** Enforced at both application and DB levels (409 error).
2. **Ticket Quantity:** Integer ≥ 1, not exceeding available seats. Protected against overselling via atomic `findOneAndUpdate` + `$gte` query guard.
3. **No Past Events:** Full DateTime comparison to reject bookings for started events.
4. **Booking Record:** Stores `ticketPriceAtBooking` snapshot so historical totals never change if event price updates.
5. **Cancellation:** Owner-only, before event start, only once. Atomic status transition prevents double seat-returning.

## Architecture & Design Decisions
- **Layered Backend:** `routes` → `controllers` (HTTP only) → `services` (business logic) → `models`. Controllers stay thin.
- **Atomic Seat Reservation:** `Event.findOneAndUpdate({ availableSeats: { $gte: qty } }, { $inc: { availableSeats: -qty } })`. MongoDB serializes updates, preventing races without needing heavy transactions.
- **Compensating Rollback:** If booking insert fails after decrementing seats, seats are `$inc`'d back.
- **Cancellation Atomicity:** `findOneAndUpdate({ status: 'confirmed' }, { status: 'cancelled' })`. Only one request matches, preventing double-returns.
- **No Repository Layer:** Mongoose models provide a clean data-access seam. Adding another layer would be unnecessary ceremony.
- **404 for Non-Owner Cancel:** Prevents booking-ID enumeration attacks.
- **Stable Dependencies:** Pinned Express 4 and Mongoose 8 to avoid breaking changes mid-assessment.

## Test Report
- **58 Tests Passing** across Unit and Integration suites.
- Integration tests use `supertest` + in-memory MongoDB.
- Includes a concurrency test: 10 simultaneous bookings on an event with 5 seats → exactly 5 succeed.

```text
Test Files  10 passed (10)
     Tests  58 passed (58)
  Duration  ~40s