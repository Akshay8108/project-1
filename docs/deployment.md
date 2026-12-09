# Railway deployment
Create a Railway project containing PostgreSQL, Redis, a web service from this repository and a private worker service from this repository. Both use Dockerfile.railway; railway.toml selects it. Generate a public domain for the web service only.
## Web service
Set DATABASE_URL and REDIS_URL to the Postgres and Redis service references. Generate a unique JWT_SECRET (at least 32 characters). Set APP_ORIGIN to the exact HTTPS public origin without a trailing slash or use the inferred RAILWAY_PUBLIC_DOMAIN. The default start command synchronizes the schema and serves React and the API on the platform PORT. Configure /api/ready as the web health check.
## Worker
Use the same DATABASE_URL, REDIS_URL and JWT_SECRET. Override the start command to npm run worker. Start after the web service initializes the schema. Use one worker replica.
## Google sign-in
In Google Cloud Console configure the OAuth consent screen and create a web application client. Register the exact HTTPS origin under Authorized JavaScript origins. Set GOOGLE_CLIENT_ID on the web service. The frontend reads the public ID at runtime. No client secret is required for this ID token flow.
## AWS S3
Create a private bucket with block public access enabled. Create a dedicated application identity with s3:GetObject and s3:PutObject on the bucket objects. Set AWS_REGION, S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY privately in the web service. Set AWS_SESSION_TOKEN if temporary credentials are used. Do not set S3_ENDPOINT for AWS. Never commit credentials.
## Verify
Check /api/ready, register two test accounts, upload an image, create an auction, place a bid, chat, verify notifications and settlement, then verify Google sign-in. Do not seed public deployment. Before provisioning, check hosting and storage costs; set budget alerts. Replace prisma db push with reviewed migrations before production use.
