# Roadmap

Each tier is a small, working, demoable increment. This file is updated at the end of every tier;
later tiers are deliberately rough.

**Checks:** every tier ends with a short security note. 🔒 = full `security-audit` review.
🎨 = `apple-design` review of the UI.

## Phase 1: the app

- [x] **Tier 0: Walking skeleton.** MySQL, Spring Boot and React start with one command and talk
  to each other; each also runs on its own. Health check end to end.
- [x] **Tier 1: Browse movies.** Movies table with Flyway migrations and 10 public-domain seed films,
  list/detail API with Problem Details errors, list and detail pages with shadcn/ui, Tailwind and
  lucide icons. Package-private `movie` module. 🎨
- [x] **Tier 2: Manage movies.** Create, edit, delete with validation; genres as a many-to-many
  join table. TanStack Query for data loading. 🎨
- [ ] **Tier 3: Users & login.** Registration and login (Spring Security), user and admin roles;
  movie editing becomes admin-only. Decide on a moderator role
  (moderators create movies and upload posters). Optimistic locking for edits; maybe an audit trail. 🔒 🎨
- [ ] **Tier 4: Star ratings.** 1–5 stars, one rating per user per movie, average shown. 🔒 🎨
- [ ] **Tier 5: Comments.** Logged-in users post comments and edit or delete their own. 🔒 🎨
- [ ] **Tier 6: Polish.** Search, filters, pagination, full design pass. Posters (uploads with file checks,
  maybe an AI content check; public-domain or licensed images only). 🎨
- [ ] **Tier 7: Ship it.** CI, Podman instructions, hosting, make the repo ready to be public. 🔒

## Phase 2: microservices (rough sketch)

Split the modular monolith along its module boundaries:
catalog service (movies, genres), user service (accounts, login), review service (ratings, comments),
an API gateway in front, a database per service, and a message broker for events
(e.g. "rating added" updates a movie's average). Each new service gets a 🔒 review.
