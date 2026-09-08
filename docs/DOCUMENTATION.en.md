# JongNa — Project Documentation

JongNa is a hotel-room management monorepo with a Fastify API, React/Vite frontend, and shared TypeScript types.

## Project structure

| Directory | Purpose |
| --- | --- |
| `apps/backend` | Fastify API, Prisma, and Better Auth |
| `apps/web` | React/Vite frontend |
| `packages/shared` | Shared Zod schemas and TypeScript types |

## Getting started

Install dependencies from the project root:

```bash
bun install
```

Set the backend environment variables:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
WEB_ORIGIN=http://127.0.0.1:5173
PORT=4001
```

Optionally set the frontend API origin. If it is omitted, the app uses `http://<hostname>:4001`.

```env
VITE_API_ORIGIN=http://127.0.0.1:4001
```

Run the workspace:

```bash
bun run dev
```

Validate a production build:

```bash
bun run build
```

## Access model

This project does not use RBAC.

- Visitors who are not signed in can view the dashboard, room list, room search, and room details.
- Signed-in users, authenticated with Better Auth, can create, update, and delete rooms, and create room types.
- The backend requires a Better Auth session for every mutating request: `POST`, `PATCH`, and `DELETE`.

## Room API

Base URL: `/api/rooms`

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Lists rooms; supports `page`, `pageSize`, and `search` |
| `GET` | `/status` | Public | Returns total, available, unavailable, and cleaning room counts |
| `GET` | `/types` | Public | Lists room types |
| `GET` | `/:id` | Public | Returns full room details |
| `POST` | `/` | Signed in | Creates a room |
| `PATCH` | `/:id` | Signed in | Updates a room |
| `DELETE` | `/:id` | Signed in | Soft-deletes a room |
| `POST` | `/types` | Signed in | Creates a room type |

`GET /api/rooms?search=...` performs case-insensitive matching against a room number or room-type name.

## Frontend pages

| Route | Description |
| --- | --- |
| `/` | Dashboard with status cards, room table, room details, and signed-in management controls |
| `/rooms` | Searchable room-card grid; search by room number or room type |
| `/login` | Better Auth sign-in page |
| `/register` | Better Auth registration page |

## Shared types

`packages/shared/src/RoomSchema.ts` is the shared source of truth for:

- `Room`, `RoomType`, `RoomPage`, and `DashboardStats`
- `RoomInput`, `RoomUpdate`, and `RoomTypeInput`
- `RoomStatus` and the Zod validation schemas

The backend maps Prisma records to JSON-friendly DTOs before sending an API response. The frontend imports the same types through `@jongna/shared`.

## Interface colors

| Use | Hex |
| --- | --- |
| Background | `#F2EFE7` |
| Secondary | `#C8DFDB` |
| Accent | `#66A3BF` |
| Primary | `#3368A0` |
