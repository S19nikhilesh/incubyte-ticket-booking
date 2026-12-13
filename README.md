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
npm test                # Run all 58 tests
```

### Frontend
```bash
cd client
npm install
npm run dev             # http://localhost:5173
```

### API Endpoints

Method	    Endpoint	                Access	        Description

POST	    /api/auth/register	        Public	        Register a new user
POST	    /api/auth/login	            Public	        Login and receive HTTP-only cookie
GET	        /api/events	                Public	        List all upcoming events
GET	        /api/events/search	        Public	        Search events by name, venue, category, etc.
POST	    /api/events	                Admin	        Create a new event
PUT	        /api/events/:id	            Admin	        Update an existing event
DELETE	    /api/events/:id	            Admin	        Delete an event
PATCH	    /api/events/:id/add-seats	Admin	        Add seats to an event
POST	    /api/events/:id/book	    User	        Book tickets for an event
GET	        /api/bookings/me	        User	        View own bookings
POST	    /api/bookings/:id/cancel	User	        Cancel own booking

### Screenshots

![Events Dashboard](screenshots/Events.png)
![My Bookings](screenshots/Bookings.png)
![Admin Panel](screenshots/Admin.png)

### Test Report

 58 Tests Passing across Unit and Integration suites.
 Integration tests use supertest + in-memory MongoDB.
 Includes a concurrency test: 10 simultaneous bookings on an event with 5 seats -> exactly 5 succeed.

 text
 Test Files  10 passed (10)
 Tests       58 passed (58)
 Duration    ~38s

### Architecture Decisions

 Thin controllers: Business logic in services. HTTP handling in controllers.

 Atomic reservation: Event.findOneAndUpdate with $gte guard prevents race conditions without transactions.

 No repository layer: Mongoose is the data-access layer. Adding another layer would be over-engineering.

 Stable dependencies: Pinned Express 4, Mongoose 8 to avoid breaking changes during assessment.

### My AI Usage

 Tools: DeepSeek.

 I used DeepSeek as a TDD mentor and code reviewer. I ran tests myself, saw RED/GREEN, and committed at each step. I caught issues like a redundant pre-validate hook and fixed them.

 AI Co-authorship Note: Early commits lack AI co-author trailers because I discovered the policy mid-assessment (after commit 21). I chose to preserve genuine timestamps rather than rewrite history, and documented it here.

 Chat History: Full technical exchanges are in prompts/. Non-technical messages are redacted as permitted by policy.

### Known Limitations

 No refresh token (users re-login after role change).

 Frontend has no automated tests.

 Early commits lack AI co-author trailers (documented above).