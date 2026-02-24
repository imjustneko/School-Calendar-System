# SchoolCal — Full-Stack School Calendar App

A production-ready school event calendar with role-based access, RSVP, and reviews.

## Tech Stack
- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + FullCalendar
- **Backend**: Node.js + Express + TypeScript  
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: JWT (access tokens) + UUID refresh tokens (stored in DB) + httpOnly cookies
- **State**: Zustand (auth) + React Query (server state)

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- PostgreSQL 15+ running locally (or use Docker)

---

### 1. Clone & Setup

```bash
git clone <repo-url> schoolcal
cd schoolcal
```

---

### 2. Start PostgreSQL (with Docker)

```bash
docker run --name schoolcal_db \
  -e POSTGRES_DB=schoolcal \
  -e POSTGRES_USER=schoolcal \
  -e POSTGRES_PASSWORD=schoolcal_secret \
  -p 5432:5432 -d postgres:15
```

Or use your existing PostgreSQL and create the database:
```sql
CREATE DATABASE schoolcal;
CREATE USER schoolcal WITH PASSWORD 'schoolcal_secret';
GRANT ALL PRIVILEGES ON DATABASE schoolcal TO schoolcal;
```

---

### 3. Backend Setup

```bash
cd server

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT secrets

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed the database with demo data
npx ts-node src/prisma/seed.ts

# Start development server (port 3001)
npm run dev
```

**server/.env** (already created with defaults):
```env
DATABASE_URL="postgresql://schoolcal:schoolcal_secret@localhost:5432/schoolcal"
JWT_ACCESS_SECRET="dev_access_secret_change_in_production_min32chars"
JWT_REFRESH_SECRET="dev_refresh_secret_change_in_production_min32chars"
NODE_ENV="development"
PORT=3001
CLIENT_URL="http://localhost:5173"
```

---

### 4. Frontend Setup

```bash
cd ../client

# Install dependencies
npm install

# Start development server (port 5173)
npm run dev
```

---

### 5. Open the App

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- Prisma Studio: `cd server && npx prisma studio`

**Demo credentials** (after seeding):
| Role  | Email                     | Password      |
|-------|---------------------------|---------------|
| Admin | admin@schoolcal.com       | Admin@123456  |
| User  | student@schoolcal.com     | User@123456   |

---

## Docker Deployment (Production)

```bash
# Copy and fill in environment variables
cp .env.example .env
# REQUIRED: Set strong JWT secrets!
# node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Build and start everything
docker-compose up --build -d

# Run migrations in the container
docker-compose exec server npx prisma migrate deploy

# Seed (optional)
docker-compose exec server npx ts-node src/prisma/seed.ts
```

---

## Project Structure

```
schoolcal/
├── client/                          # React Frontend
│   ├── src/
│   │   ├── api/                     # Axios + API calls
│   │   │   ├── axios.ts             # Configured instance + JWT refresh interceptor
│   │   │   ├── auth.api.ts
│   │   │   ├── events.api.ts
│   │   │   └── reviews.api.ts
│   │   ├── components/
│   │   │   ├── calendar/
│   │   │   │   └── CalendarView.tsx # FullCalendar integration
│   │   │   ├── events/
│   │   │   │   ├── EventDetailModal.tsx
│   │   │   │   └── EventForm.tsx    # Create/Edit with Zod validation
│   │   │   ├── reviews/
│   │   │   │   ├── ReviewForm.tsx   # Star rating + content
│   │   │   │   └── ReviewList.tsx
│   │   │   └── layout/
│   │   │       ├── Navbar.tsx
│   │   │       ├── AppLayout.tsx
│   │   │       └── ProtectedRoute.tsx
│   │   ├── hooks/                   # React Query + custom hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useEvents.ts
│   │   │   ├── useReviews.ts
│   │   │   └── useToast.ts
│   │   ├── pages/
│   │   │   ├── auth/LoginPage.tsx
│   │   │   ├── auth/RegisterPage.tsx
│   │   │   ├── calendar/CalendarPage.tsx
│   │   │   └── dashboard/
│   │   │       ├── UserDashboard.tsx
│   │   │       └── AdminDashboard.tsx
│   │   ├── store/authStore.ts       # Zustand auth state
│   │   └── types/index.ts
│
└── server/                          # Express Backend
    └── src/
        ├── config/
        │   ├── database.ts           # Prisma client
        │   ├── jwt.ts                # Token generation/verification
        │   └── logger.ts             # Winston
        ├── middleware/
        │   ├── auth.middleware.ts    # requireAuth, requireAdmin
        │   ├── validate.ts           # Zod request validation
        │   └── errorHandler.ts      # Global error + 404 handler
        ├── modules/
        │   ├── auth/                 # Register, login, refresh, logout
        │   ├── events/               # CRUD + join/leave + attendees
        │   ├── reviews/              # Create, delete, moderate
        │   └── users/                # Admin user listing
        ├── prisma/
        │   ├── schema.prisma
        │   └── seed.ts
        ├── utils/
        │   ├── response.ts           # Consistent API responses
        │   └── cookies.ts            # Refresh token cookie helpers
        ├── app.ts                    # Express app + middleware
        └── server.ts                 # Entry point + graceful shutdown
```

---

## API Reference

### Auth
| Method | Path              | Auth     | Description              |
|--------|-------------------|----------|--------------------------|
| POST   | /api/auth/register| Public   | Register new user        |
| POST   | /api/auth/login   | Public   | Login, get tokens        |
| POST   | /api/auth/refresh | Cookie   | Refresh access token     |
| POST   | /api/auth/logout  | Optional | Revoke refresh token     |
| GET    | /api/auth/me      | Required | Get current user         |

### Events
| Method | Path                        | Auth       | Description              |
|--------|-----------------------------|------------|--------------------------|
| GET    | /api/events                 | Optional   | List all events          |
| GET    | /api/events/:id             | Optional   | Get event with reviews   |
| POST   | /api/events                 | Admin      | Create event             |
| PUT    | /api/events/:id             | Admin      | Update event             |
| DELETE | /api/events/:id             | Admin      | Delete event             |
| POST   | /api/events/:id/join        | User       | RSVP to event            |
| DELETE | /api/events/:id/join        | User       | Cancel RSVP              |
| GET    | /api/events/:id/attendees   | Admin      | List attendees           |
| GET    | /api/events/:id/stats       | Admin      | Join/review stats        |
| GET    | /api/events/my-events       | User       | My joined events         |

### Reviews
| Method | Path                              | Auth       | Description              |
|--------|-----------------------------------|------------|--------------------------|
| GET    | /api/reviews/events/:id/reviews   | User       | Get reviews for event    |
| POST   | /api/reviews/events/:id/reviews   | User       | Post review (must join)  |
| DELETE | /api/reviews/:id                  | User/Admin | Delete own or any review |

---

## Security Features

- **JWT access tokens** expire in 15 minutes
- **Refresh tokens** are random UUIDs stored in PostgreSQL (not JWTs) — fully revocable
- **Token rotation**: each refresh invalidates the old token and issues a new one
- **httpOnly cookies** for refresh token (XSS-resistant)
- **bcrypt** with cost factor 12 for password hashing
- **Helmet** sets security headers (XSS protection, HSTS, etc.)
- **Rate limiting**: 20 requests/15 min on auth endpoints, 200/15 min globally
- **Zod validation** on all inputs (server-side, not just client)
- **Role-based access control** via middleware on all sensitive routes
- **Review gate**: users must join an event before reviewing it
- **CORS** restricted to configured CLIENT_URL

---

## Common Issues

**Prisma generate fails:**
```bash
cd server && npx prisma generate
```

**Port already in use:**
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

**Database connection refused:**
- Check PostgreSQL is running: `pg_isready -h localhost`
- Verify DATABASE_URL in server/.env matches your PostgreSQL credentials

**Frontend shows blank page:**
- Check browser console for errors
- Ensure backend is running on port 3001
- Verify VITE_API_URL in client/.env
