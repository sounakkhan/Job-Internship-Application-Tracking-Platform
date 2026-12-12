# SkillSync DevOps Setup

This directory provides Docker and GitHub Actions deployment scaffolding for the SkillSync MERN application. The application source code is not included in this setup, so verify the assumptions below against the actual backend and frontend before deploying.

## Expected Repository Layout

```text
.
├── backend/                 # Express app, package.json and package-lock.json
├── frontend/                # React app, package.json and package-lock.json
├── .github/workflows/       # GitHub Actions workflows
├── compose.yaml
├── .env.example
└── scripts/deploy-ec2.sh
```

GitHub Actions only discovers workflows in `.github/workflows/`. If your local directory is currently named `github/workflows`, move it into `.github/workflows` at the repository root.

## Application Assumptions to Verify

- Backend supports `npm start`, listens on `0.0.0.0:5000`, and reads `MONGO_URI`.
- Backend accepts `UPLOAD_DIR=/app/uploads` and serves uploaded files under `/uploads/` if the frontend needs them.
- Frontend supports `npm run build` and writes Vite output to `dist/`.
- Frontend calls the API through the relative `/api` path.
- Nginx forwards `/api/` to the backend. Its current `proxy_pass` form removes the `/api/` prefix; change it if Express routes include that prefix.
- Both projects have committed `package-lock.json` files.

If any assumption differs, update the Dockerfiles, Compose file, Nginx config and workflows before deployment.

## Local Docker Run

```bash
cp .env.example .env
# Edit .env and add the real backend environment variables.
docker compose config
docker compose up -d --build
docker compose ps
docker compose logs -f
```

Open `http://localhost`.

Stop containers without deleting stored data using:

```bash
docker compose down
```

**Warning:** `docker compose down -v` deletes the MongoDB and uploaded-file volumes.

## GitHub Repository Setup

1. Push the repository with workflows under `.github/workflows/`.
2. Add Actions secrets `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN`.
3. Add repository variables `SKILLSYNC_APP_URL` and `SKILLSYNC_API_HEALTH_URL` for the scheduled health check.
4. Ensure the backend actually implements the health URL configured in `SKILLSYNC_API_HEALTH_URL`.

The Docker publish workflow builds and pushes `skillsync-backend` and `skillsync-frontend` images to Docker Hub. It publishes `latest` for the default `main` branch, plus branch/tag/SHA tags.

## EC2 Deployment

1. Launch an Ubuntu EC2 instance. Restrict SSH (TCP 22) to your own public IP.
2. Allow inbound TCP 80 for HTTP. Add TCP 443 only after configuring HTTPS.
3. Install Docker Engine and the Compose plugin using the official Docker Ubuntu guide: https://docs.docker.com/engine/install/ubuntu/.
4. Clone the repository on EC2.
5. Create `.env` from `.env.example` and fill in production secrets.
6. Run:

   ```bash
   chmod +x scripts/deploy-ec2.sh
   ./scripts/deploy-ec2.sh
   ```

7. Verify with `docker compose ps`, `docker compose logs`, and `curl -I http://localhost`.

Do not expose MongoDB port 27017 publicly. Configure a domain and TLS before treating an HTTP deployment as production-ready.

## CloudWatch Agent

The sample agent configuration is at `.github/workflows/monitoring/amazon-cloudwatch-agent.json`. Install the CloudWatch agent on EC2 and configure it to use this file. The EC2 instance role needs the appropriate CloudWatch permissions. Installing the agent and attaching IAM permissions are separate EC2 setup steps; this JSON alone does not enable monitoring.

## Before Production

- Confirm exact backend start command, port, health route and environment variable names.
- Confirm frontend build tool/output directory (Vite `dist` vs Create React App `build`).
- Confirm Express API route prefix and Nginx rewrite behavior.
- Add all required JWT, email, storage, CORS and other production variables to the EC2 `.env` (never commit it).
- Decide how resumes/uploads are backed up and persisted; the Compose volume is local to the EC2 host.
- Add HTTPS, backups, log retention, and an EC2 security-group review.
