# Fragments API

This service implements the Fragments HTTP API with support for text, JSON/YAML, and image fragments, plus server-side format conversions.

## Prerequisites
- Node.js and npm
- Docker and Docker Compose (for integration tests and local AWS emulation)

## Scripts
- Lint: `npm run lint`
- Unit tests: `npm test`
- Coverage: `npm run coverage` (or `coverage:detailed` for HTML report)
- Start (local): `npm start`
- Dev (watch + debug logs): `npm run dev`

## Running Locally
1. Install deps: `npm ci`
2. Start API: `npm start`
3. API will listen on port 80 inside container, or your local setup as configured.

## Docker Compose (Local AWS S3/DynamoDB)
From the `fragments` directory:
```
docker compose up -d
./scripts/local-aws-setup.sh
```

This starts the API, LocalStack (S3), and DynamoDB Local, and creates buckets/tables.

## Integration Tests (Hurl)
With the compose stack running and local AWS resources set up:
```
hurl --test --glob "tests/integration/**/*.hurl"
```

## Notes
- Storage backend switches between in-memory and AWS based on `AWS_REGION` env var (`src/model/data/index.js`).
- Some image conversions are supported via `sharp`; GIF output is not supported.
