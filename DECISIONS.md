# Decisions

## 2026-10-11 — One repository, one folder per service (Tier 0)
- **Context:** Frontend, backend and database must run and start separately, but live in one GitHub repo.
- **Options considered:** A) folders + per-OS startup scripts; B) folders + Docker Compose; C) a monorepo tool (Nx, Turborepo).
- **Decision:** B.
- **Why:** One `compose.yaml` works the same on every OS; each service can still be started alone. Per-OS scripts duplicate logic and still need Java/Node/MySQL installed by hand; C is overkill for three services.
- **Consequences:** Docker is required to run everything together. Revisit if the number of services grows a lot (Phase 2).

## 2026-10-11 — Docker, kept Podman-compatible (Tier 0)
- **Context:** Choosing a container engine.
- **Options considered:** Docker, Podman.
- **Decision:** Docker, written so Podman can be offered later.
- **Why:** Fewer surprises while learning; Podman support stays cheap if we stick to the standard Compose spec, fully qualified image names, named volumes and non-root containers.
- **Consequences:** Podman support is planned as a README section and a test run in Tier 7.

## 2026-10-11 — Stack versions (Tier 0)
- **Context:** Starting from scratch.
- **Decision:** Java 25 (LTS), Spring Boot 4.1.x, Maven wrapper; React + Vite + TypeScript on Node 24 (LTS); MySQL 8.4 (LTS).
- **Why:** Current long-term-support lines; Maven is more readable than Gradle while learning; TypeScript catches mistakes early.
- **Consequences:** Upgrade within these lines as patches come out.

## 2026-10-11 — Package name `io.github.aedevrez.ademflix` (Tier 0)
- **Context:** Java packages use a reversed domain you control.
- **Options considered:** `com.ademflix`, `io.github.aedevrez.ademflix`.
- **Decision:** `io.github.aedevrez.ademflix`.
- **Why:** No domain is owned; the GitHub address is. It isn't visible to users.
- **Consequences:** If ademflix.com is bought later, renaming is an IDE refactor.

## 2026-10-11 — Testing tools (Tier 0)
- **Options considered:** for the backend database: Testcontainers, H2 in-memory, the Compose MySQL, mocks only.
- **Decision:** JUnit + AssertJ + Testcontainers (backend); Vitest + React Testing Library + jsdom (frontend).
- **Why:** Testcontainers tests against real MySQL, avoiding "passes on H2, fails on MySQL" surprises.
- **Consequences:** Docker must be running for backend tests.

## 2026-10-11 — Same origin through a proxy, no CORS (Tier 0)
- **Context:** The browser must call the backend.
- **Options considered:** CORS configuration in Spring; a proxy so the browser sees one origin.
- **Decision:** Proxy. Vite's dev server in development, nginx in Docker.
- **Why:** No CORS config to get wrong, relative URLs in the frontend, same setup when deployed.
- **Consequences:** If the API ever moves to its own origin, CORS gets configured deliberately then.

## 2026-10-11 — Public GitHub repo, git done by hand (Tier 0)
- **Decision:** Public repository; the owner runs all git commands, Claude only suggests them.
- **Consequences:** Secret scanning and push protection should be on; `.env` is git-ignored from the start.

## 2026-11-08 — Rootless Docker on the dev machine (Tier 0)
- **Context:** Moved to CachyOS; the `docker` group is effectively passwordless root.
- **Options considered:** `docker` group; `sudo` for every command (breaks Testcontainers); rootless Docker.
- **Decision:** Rootless Docker.
- **Why:** Containers can't gain more power than the user has; Testcontainers works with it unchanged.
- **Consequences:** No ports below 1024 (none used); `DOCKER_HOST` must point at the user's socket.

## 2026-11-08 — Tier 0 implementation details (Tier 0)
- **Decision:** Plain JDBC instead of JPA for now; Actuator `/actuator/health` as the health check; nginx forwards only `/actuator/health` (exact match) to the backend; security headers (CSP, nosniff, referrer policy) set in nginx; containers run as non-root users; MySQL and app ports bound to `127.0.0.1`.
- **Why:** Smallest thing that proves the plumbing; least exposure.
- **Consequences:** JPA and an `/api/` route arrive in Tier 1.
