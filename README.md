# AdemFlix

A movie catalog where users rate movies with stars and leave comments.

Three services in one repository, each in its own folder and each runnable on its own:

| Folder      | What                         | Port (on your machine)            |
|-------------|------------------------------|-----------------------------------|
| `frontend/` | React + TypeScript (Vite)    | 8081 in Docker, 5173 in dev mode  |
| `backend/`  | Spring Boot (Java 25)        | 8080                              |
| (image)     | MySQL 8.4                    | 3306                              |

All ports are bound to `127.0.0.1`, so only your own computer can reach them.

## Status

Tier 2 done: browse, add, edit and delete movies, with genres. See `ROADMAP.md`.
There is no login yet, so anyone who can reach the app can change movies: keep it on your own computer.
Movie descriptions are adapted from Wikipedia; see `CREDITS.md`.

## Prerequisites

- Docker Engine with Compose (rootless mode recommended on Linux)
- Only to run services outside Docker: Java 25 and Node 24

## Setup

```sh
cp .env.example .env   # then edit .env and set your own passwords
```

## Run everything in Docker

```sh
docker compose up --build    # first build takes a few minutes
```

Open http://localhost:8081. Stop with Ctrl+C, then `docker compose down`
(`docker compose down -v` also deletes the database data).

## Run one service at a time

```sh
docker compose up -d db                    # database only

cd backend && ./mvnw spring-boot:run       # backend on :8080, reads ../.env
cd frontend && npm ci && npm run dev       # frontend on :5173, forwards backend calls to :8080
```

## Tests and checks

```sh
cd backend && ./mvnw test      # needs Docker running (Testcontainers starts a throwaway MySQL)
cd frontend && npm test        # Vitest; press q to quit watch mode
cd frontend && npm run lint    # oxlint
```
