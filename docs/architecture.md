# Design notes

HTTP and Socket.IO are inbound adapters. The PlaceBid use case depends on BidPort; the Prisma adapter implements atomic persistence and the domain validates the bid. Other routes use Prisma directly, so the hexagonal boundary is focused on the auction subsystem, rather than a fully isolated domain for every feature.

Auction writes use serializable transactions and retry serialization conflicts. Bids, listing price changes, notifications and outbox events commit together. Settlement runs every five seconds; the outbox dispatcher publishes through Redis every second. Delivery is at least once until publication, but Redis Pub/Sub is not durable for disconnected clients; clients refresh authoritative state on reconnect. Duplicate events are handled by refreshing database-backed state. Scale-out requires a shared Redis and sticky sessions for polling or WebSocket-only transport.

The app uses demo category illustrations when a listing has no uploaded photo. S3 credentials belong on the server only. Docker Compose uses MinIO for local S3-compatible development. The media proxy intentionally allows public access to images by opaque ID; image signature validation is minimal, and production needs malware scanning, quota and lifecycle cleanup.

JWT cookie sessions expire after seven days. Logout clears the browser cookie but does not revoke a stolen token. Google uses Google Identity Services and server-side ID-token verification; configure a web OAuth client and allowed origin. Campus membership verification, password recovery, moderation, message retention, payment, and inventory checkout are outside the current scope. Fixed-price listings allow direct seller contact, not checkout.

Metrics: /metrics on the internal API, /api/health for liveness, /api/ready for PostgreSQL and Redis readiness. Production should add a proper metrics scraper, alerting, database migrations, backups, TLS, secure secrets, lockfile, distributed rate limits and load testing. The included tests cover auction-domain rules; integration and browser tests remain to be run.
