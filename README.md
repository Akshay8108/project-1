# CollegeBazaar

A campus marketplace for second-hand goods, live auctions and private conversations. Built with React, TypeScript, Express, PostgreSQL, Prisma, Redis, Socket.IO, S3 and Docker.

## Quick start

Requires Docker with Compose. Copy `.env.example` to `.env`, set a strong JWT secret, then run:

```sh
docker compose up --build
```

Open http://localhost:8080. In a second terminal, seed the database for a local demo:

```sh
docker compose exec api npm run seed
```

Demo accounts: buyer@demo.test and seller@demo.test, both with password `CampusDemo123!`. Do not seed a public production environment.

The API and web app share an origin through nginx. Google sign-in is optional: configure the same Google web client ID in `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID`, with your frontend origin registered in Google Cloud. Local object storage uses MinIO; use real AWS S3 by removing the custom endpoint and configuring IAM credentials and bucket in production.

## Architecture

- React + TypeScript marketplace UI: explore, filters, listing creation, countdowns, bidding, chat and notifications.
- Express HTTP and Socket.IO adapters share application services; the auction domain enforces bidding invariants; Prisma implements the persistence port.
- PostgreSQL stores accounts, listings, bids, chats, notifications and a transactional outbox.
- Redis/BullMQ runs auction settlement and outbox delivery; Redis pub/sub delivers events across API instances.
- JWT in an HttpOnly cookie, password hashing, optional verified Google identity, origin checks, rate limits, authorization.
- S3-compatible media uploads, private object storage, public listing media proxy.
- Health/readiness and Prometheus metrics.

## Verification

```sh
docker compose exec api npm test
docker compose exec api npm run typecheck
```

For manual testing, open two browser profiles with separate demo accounts, bid on a seller's auction, check updates and notifications, then send a message. See source and docs for limitations. This is a portfolio implementation; production hosting, secrets, migrations, load testing and abuse controls require additional work.

No real payments or campus identity verification are implemented. Seed data is illustrative. The code has not been integration-tested in the authoring environment.

## Cloud deployment

See [Railway deployment guide](docs/deployment.md) for the cloud image, services, OAuth, S3 and verification checklist.
