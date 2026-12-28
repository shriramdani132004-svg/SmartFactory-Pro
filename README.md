# SmartFactory | Manufacturing Control Center

An interactive manufacturing execution system for a **simulated mango beverage facility**, built on the original Java/React factory project.

[Explore the public browser demonstration](https://smartfactory-control-center.humanebull64.chatgpt.site) · The public demo uses a separate in-browser simulation; this repository contains the actual Java/PostgreSQL application for local execution.

## Architecture

```mermaid
flowchart LR
  A[React operations dashboard] -->|JWT REST / authenticated SSE| B[Spring Boot]
  B --> C[Order & inventory services]
  B --> D[Simulation & quality services]
  C --> E[(PostgreSQL / Flyway)]
  D --> E
  D -->|Phase events| A
```

| Layer | Technology |
|---|---|
| Web | React 18, Vite, CSS |
| API | Java 17, Spring Boot, Spring Security/JWT |
| Persistence | PostgreSQL 16, JPA/Hibernate, Flyway |
| Live updates | Authenticated server-sent events; 5-second dashboard refresh |
| Execution | Docker Compose; Nginx reverse proxy |
| Verification | JUnit/Spring integration tests, Node tests, CI PostgreSQL smoke job |

## Run locally (Windows / macOS / Linux)

Install and start Docker Desktop or Docker Engine with Compose, then from this repository:

```bash
docker compose up --build -d
docker compose logs -f backend
```

Open <http://localhost:5173> once the backend starts. The seeded demo administrator is **admin / admin123**. This is for local use only. The Compose file binds ports to loopback and does not publish PostgreSQL. Do not expose these demo credentials, the seeded user database, or the default JWT signing secret on the public internet.

If you are upgrading a different prototype instance, keep that database volume separate; use this repository with a fresh Compose project name.

## Reviewer walkthrough

1. Sign in to the local demo. Observe real machine statuses and line totals from the database (500 virtual assets after Flyway seeds the factory).
2. Open Machine explorer; search and filter by line, capability and status.
3. View real inventory balances and capacity planning.
4. Create a small production order. The requirements check calculates materials and availability on the server before approval.
5. Approve a valid order, start the first phase, inspect SSE updates and quality workflow.
6. Reload the browser and check persisted orders.

All equipment and production are simulated. No real plant machinery is controlled.

## Engineering changes

- Database-backed fleet projection with an explicit fetch query, grouped line stats, search and pagination.
- Responsive authenticated operations workspace and data-backed inventory/capacity screens.
- Existing order, production, and quality workflow retained.
- SSE uses Authorization headers, not credentials in URLs. Anonymous event routes are no longer public.
- Docker profile now honors database environment settings; Nginx forwards and does not buffer SSE. Frontend bundle works at root.
- Browser demo is separate and does not represent persistence, SSE, or server security.

## Tests

```bash
cd frontend
npm ci
npm test
npm run build
cd ../backend
mvn test
```

CI runs frontend build/unit tests, backend integration tests, and a separate PostgreSQL Docker smoke job. See the actual CI results before describing the whole stack as verified. The application is a portfolio simulation, not certified industrial software. The older architecture and planning documents provide historical context and may describe aspirational features.

The tests use Mockito's subclass engine (the suite does not need final-class mocking); no JVM self-attach is needed.

## Scope and limitations

This is a learning-oriented MES simulator, not an industrial control product. Machine states are virtual. The order check validates availability, but the inherited workflow does not implement complete transactional material reservations and consumption across every batch (no claim of inventory mass-balance or concurrency-safe scheduling). The overview polls persisted data; phase telemetry is sent using authenticated SSE. The public browser demonstration is separate and fully synthetic. The full-stack edition is intended to be run locally; public production deployment needs a managed database, rotated credentials, TLS and a security review.
