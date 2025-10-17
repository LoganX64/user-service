# User Service (NestJS + TypeORM + PostgreSQL)

**Purpose:** authentication & user management for `customer`, `seller`, and `admin` roles.

---

## Features

- User registration (`POST /auth/register`)
- Login / token issuance (`POST /auth/login`) — returns JWT
- Email uniqueness enforced (DB + runtime)
- Password hashing with **bcrypt**
- Role support: `customer`, `seller`, `admin`
- TypeORM entities for Postgres
- Validation via `class-validator`
- Logging with NestJS `Logger`

---

## Quickstart (local)

### Prerequisites

- Node.js 18+
- npm / pnpm / yarn
- PostgreSQL running locally

### Install

```bash
git clone <your-repo-url>
cd user-service
npm install
```

### Environment

Create `.env`:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=user_service
JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=1h
PORT=3001
BCRYPT_SALT_ROUNDS=10
```

### Run (dev)

```bash
npm run start:dev
```

App will run on `http://localhost:3001`.

---

## Database / TypeORM

Entity: `User` (UUID primary key)

- `id: uuid`
- `name: string`
- `email: string` (unique)
- `password: string` (hashed)
- `role: enum('customer','seller','admin')`
- `createdAt`, `updatedAt`

> Use `synchronize: true` for development only. Apply migrations in production.

---

## API Endpoints

- `POST /auth/register` — register user
- `POST /auth/login` — login, returns `access_token`
- `GET /users/:id` — get basic profile (protected)
- `PUT /users/:id` — update profile (protected)

> Protected endpoints require `Authorization: Bearer <token>` (JWT issued by login).

---

## JWT & Security

- JWT signed with `JWT_SECRET` (HMAC) or private key (RS256).
- API Gateway verifies tokens to avoid extra calls to User Service.
- Passwords hashed with **bcrypt**.
- Use short-lived tokens + refresh tokens for sessions.
- Optional: token blacklist in Redis or refresh tokens in DB for logout/revoke.

---

## Validation & Errors

- DTO validation via `class-validator`.
- Example 400 response:

```json
{
  "message": [
    "email must be an email",
    "password must be longer than or equal to 6 characters"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

---

## Logger

- Logs important events (signup, login success/failure, duplicates) using NestJS `Logger`.
- Can be replaced with Winston/Logstash in production.

---

## Testing

```bash
npm run test
npm run test:watch
npm run test:e2e
```

---

## Scripts

```json
{
  "start": "node dist/main.js",
  "start:dev": "nest start --watch",
  "build": "nest build",
  "lint": "eslint \"src/**/*.ts\" --fix",
  "test": "jest",
  "test:e2e": "jest --config ./test/jest-e2e.json"
}
```

---

## Notes

- **Do not** store secrets in source. Use environment variables or secret managers.
- Turn off `synchronize: true` in production; use migrations.
- Prefer RSA signing for multi-service JWT verification.
- Restrict admin creation via migration or admin-only endpoint.

---

## Example curl commands

Register:

```bash
curl -X POST http://localhost:3001/auth/register \
 -H "Content-Type: application/json" \
 -d '{"name":"John","email":"john@example.com","password":"strongpassword","role":"customer"}'
```

Login:

```bash
curl -X POST http://localhost:3001/auth/login \
 -H "Content-Type: application/json" \
 -d '{"email":"john@example.com","password":"strongpassword"}'
```

Get profile:

```bash
curl -H "Authorization: Bearer <TOKEN>" http://localhost:3001/users/<USER_ID>
```

---

## License

MIT — adapt & reuse.
