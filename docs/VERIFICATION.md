# Verification

## Executed in the build environment
- React production bundle: successful.
- Frontend Node tests: 4 passed (fleet rollup, filtering, order statistics, SSE parser).
- Java Spring Boot integration suite: 127 passed. The available Java 21 runtime lacks the cross-release symbol archive, so local Maven verification used source/target 17 rather than --release; normal Docker/CI builds retain the Java 17 configuration.
- Fresh PostgreSQL 16.11 instance: 10 Flyway migrations, JWT login, 500 machines and 10 lines, capacity endpoint, real order validation, approval and 10 persisted phases, authenticated SSE event delivery, completion and positive persisted intermediate/waste balances verified.
- CI workflow added for frontend, Java and Docker/PostgreSQL smoke tests. Docker itself was not available in the build environment.

## Repeat
```bash
docker compose up --build -d
python3 scripts/smoke.py
```

Use a fresh local demo database for the smoke test. The test creates an order.
