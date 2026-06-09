# DevPulse – Internal Tech Issue & Feature Tracker

A collaborative REST API for software teams to report bugs, suggest features, and coordinate resolutions.

**Live URL:** _Deploy and add your live URL here_

## Features

- User registration and JWT-based authentication
- Role-based access control (`contributor` and `maintainer`)
- Create, read, update, and delete issues
- Filter issues by type and status
- Sort issues by newest or oldest
- Reporter details included without SQL JOINs

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js 24+ | Runtime |
| TypeScript | Type-safe development |
| Express.js | REST API framework |
| PostgreSQL | Relational database |
| pg | Native PostgreSQL driver (raw SQL) |
| bcrypt | Password hashing |
| jsonwebtoken | JWT authentication |
| http-status-codes | Consistent HTTP status codes |

## Project Structure

```
src/
├── config/          # Environment and database configuration
├── middleware/      # Auth and error handling middleware
├── modules/
│   ├── auth/        # Signup and login
│   └── issues/      # Issue CRUD operations
├── utils/           # Shared helpers (JWT, responses, errors)
├── app.ts           # Express app setup
└── server.ts        # Server entry point
database/
└── schema.sql       # PostgreSQL table definitions
```

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd devpulse
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default: 5000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | Token expiry (default: 7d) |
| `BCRYPT_SALT_ROUNDS` | bcrypt salt rounds (8–12) |

### 3. Initialize database

Run the schema against your PostgreSQL database (NeonDB, Supabase, or ElephantSQL):

```bash
npm run db:init
```

### 4. Start development server

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
npm start
```

## API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/signup` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and receive JWT |

### Issues

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/issues` | Authenticated | Create a new issue |
| GET | `/api/issues` | Public | Get all issues (with filters) |
| GET | `/api/issues/:id` | Public | Get a single issue |
| PATCH | `/api/issues/:id` | Authenticated | Update an issue |
| DELETE | `/api/issues/:id` | Maintainer | Delete an issue |

### Query Parameters for `GET /api/issues`

| Param | Values | Default |
|-------|--------|---------|
| `sort` | `newest`, `oldest` | `newest` |
| `type` | `bug`, `feature_request` | (none) |
| `status` | `open`, `in_progress`, `resolved` | (none) |

### Authorization Header

```
Authorization: <JWT_TOKEN>
```

## Database Schema

### `users`

| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL | Primary key |
| name | VARCHAR(255) | Required |
| email | VARCHAR(255) | Unique, required |
| password | VARCHAR(255) | Hashed, never returned |
| role | VARCHAR(50) | `contributor` (default) or `maintainer` |
| created_at | TIMESTAMPTZ | Auto-generated |
| updated_at | TIMESTAMPTZ | Auto-updated |

### `issues`

| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL | Primary key |
| title | VARCHAR(150) | Required, max 150 chars |
| description | TEXT | Required, min 20 chars |
| type | VARCHAR(50) | `bug` or `feature_request` |
| status | VARCHAR(50) | `open` (default), `in_progress`, `resolved` |
| reporter_id | INTEGER | References user id |
| created_at | TIMESTAMPTZ | Auto-generated |
| updated_at | TIMESTAMPTZ | Auto-updated |

## Deployment

1. Push code to a public GitHub repository
2. Create a PostgreSQL database on [NeonDB](https://neon.tech), [Supabase](https://supabase.com), or [ElephantSQL](https://www.elephantsql.com)
3. Run `database/schema.sql` on your database
4. Deploy to [Vercel](https://vercel.com), [Render](https://render.com), or [Railway](https://railway.app)
5. Set environment variables in your deployment platform

## License

ISC
