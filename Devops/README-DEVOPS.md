# SkillSync – DevOps Documentation

## 1. Application Introduction

SkillSync is a full-stack MERN (MongoDB, Express.js, React, Node.js) Job & Internship Application Tracking Platform that connects Students, Recruiters, and Admins through a unified platform. Students can explore and apply for opportunities, recruiters can manage job postings and applications, and admins can manage platform activities.

This documentation focuses on the DevOps implementation of SkillSync, including Docker containerization, Docker Compose, CI/CD automation, code linting, security scanning, Docker image publishing, and AWS EC2 deployment.

---

## 2. DevOps Responsibilities

The DevOps implementation focuses on:

- Containerizing frontend and backend applications using Docker.
- Managing services using Docker Compose.
- Automating validation and builds using GitHub Actions.
- Implementing code linting using ESLint.
- Performing security scanning using Trivy.
- Publishing Docker images to GitHub Container Registry (GHCR).
- Automating application deployment to AWS EC2.
- Maintaining deployment scripts and documentation.

## 3. DevOps Technology Stack

| Tool | Purpose |
|---|---|
| Git & GitHub | Version control |
| Docker | Application containerization |
| Docker Compose | Multi-container management |
| GitHub Actions | CI/CD automation |
| ESLint | Code quality and linting |
| Trivy | Security and vulnerability scanning |
| GHCR | Docker image registry |
| AWS EC2 | Cloud deployment |
| Ubuntu | Server environment |
| AWS CLI | AWS command-line management |

## 4. DevOps Project Structure

```text
Devops/
├── docker-compose.yaml
├── README-DEVOPS.md
└── scripts/
    └── deploy-ec2.sh

.github/
└── workflows/
    ├── ci.yml
    ├── lint.yml
    ├── docker-publish.yml
    ├── security-scan.yml
    └── deploy-ec2.yaml
```

## 5. Docker Containerization

Docker is used to package the frontend and backend applications into separate containers.

### Backend Dockerfile

Location: `backend/Dockerfile`

- Uses Node.js 22 Alpine as the base image.
- Installs production dependencies using npm.
- Copies backend application files.
- Creates the uploads directory.
- Runs the application using a non-root user.
- Exposes port 5000.

### Frontend Dockerfile

Location: `frontend/Dockerfile`

- Uses Node.js to build the React application.
- Uses a multi-stage Docker build.
- Copies the production build into an Nginx image.
- Serves the frontend through Nginx on port 80.

### Docker Compose

Location: `Devops/docker-compose.yaml`

Docker Compose manages three services:

| Service | Container Name | Port |
|---|---|---|
| MongoDB | skillsync-mongodb | Internal |
| Backend | skillsync-backend | 5000 |
| Frontend | skillsync-frontend | 5173 (host) |

Additional configurations:
- Persistent volumes for MongoDB data and uploaded files.
- MongoDB and backend health checks.
- Dedicated Docker network.
- Service dependency management.
- Container restart policies.

### Docker Commands

Run these commands from the project root.

**Build and start containers**

```bash
docker compose -f Devops/docker-compose.yaml up -d --build
```

**Check container status**

```bash
docker compose -f Devops/docker-compose.yaml ps
```

**View logs**

```bash
docker compose -f Devops/docker-compose.yaml logs -f
```

**Stop containers**

```bash
docker compose -f Devops/docker-compose.yaml down
```

**Stop containers and remove volumes**

```bash
docker compose -f Devops/docker-compose.yaml down -v
```

Note: Removing volumes also deletes persistent MongoDB data and uploaded files.

## 6. CI Pipeline – GitHub Actions

File: `.github/workflows/ci.yml`

GitHub Actions automates application validation whenever code is pushed or a pull request is created.

### CI Pipeline Activities

**Backend Validation**
- Checkout repository.
- Set up Node.js 22.
- Install backend dependencies using `npm ci`.
- Check backend JavaScript syntax using `node --check server.js`.

**Frontend Validation**
- Set up Node.js.
- Install frontend dependencies.
- Run frontend lint checks.
- Build the frontend application.

**Docker Build**
- Build backend Docker image.
- Build frontend Docker image.

This pipeline helps identify errors and build issues before deployment.

## 7. Code Quality – ESLint

File: `.github/workflows/lint.yml`

ESLint is used to maintain backend JavaScript code quality.

### Activities

- Install backend dependencies.
- Load the ESLint configuration.
- Execute `npm run lint`.
- Identify unused variables and undefined references.
- Report lint warnings and errors.

The lint workflow helps maintain readable and consistent backend code.

## 8. Docker Image Publishing – GHCR

File: `.github/workflows/docker-publish.yml`

GitHub Container Registry (GHCR) is used to store Docker images.

### Published Images

```text
ghcr.io/adhavswapna/skillsync-backend:latest

ghcr.io/adhavswapna/skillsync-frontend:latest
```

### Workflow Activities

1. Checkout the repository.
2. Set up Docker Buildx.
3. Authenticate with GHCR.
4. Build the backend Docker image.
5. Push the backend image to GHCR.
6. Build the frontend Docker image.
7. Push the frontend image to GHCR.

The workflow runs on pushes to the `main` branch or through manual execution.

Images are tagged using `latest` and the Git commit SHA.

## 9. Security Scanning – Trivy

File: `.github/workflows/security-scan.yml`

Trivy is used to identify potential security vulnerabilities in the application.

### Filesystem Scanning

The filesystem scan checks for:

- Dependency vulnerabilities.
- Exposed secrets.
- Configuration misconfigurations.

### Docker Image Scanning

Trivy scans:
- Backend Docker image.
- Frontend Docker image.

The workflow reports HIGH and CRITICAL severity findings.

The current configuration uses `exit-code: 0`, allowing the workflow to complete even when findings are detected.

## 10. AWS EC2 Deployment

File: `.github/workflows/deploy-ec2.yaml`

AWS EC2 is used as the cloud environment for hosting SkillSync.

The GitHub Actions deployment workflow connects to the EC2 instance using SSH and deploys the application through Docker Compose.

### Deployment Process

1. GitHub Actions starts the deployment workflow.
2. SSH authentication is configured using GitHub Secrets.
3. The workflow connects to the EC2 instance.
4. Application source code is updated from the GitHub `devops` branch.
5. The backend `.env` file is checked.
6. Docker Compose configuration is validated.
7. Docker images are built directly on EC2.
8. Application containers are started.
9. Container status is verified.

### Deployment Commands

```bash
git pull --ff-only origin devops

docker compose -f Devops/docker-compose.yaml config -q

docker compose -f Devops/docker-compose.yaml up -d --build --remove-orphans

docker compose -f Devops/docker-compose.yaml ps
```

### Required GitHub Repository Secrets

Configure the following secrets under:

GitHub Repository → Settings → Secrets and variables → Actions.

| Secret | Description |
|---|---|
| `EC2_HOST` | EC2 public IP address or hostname |
| `EC2_USER` | EC2 SSH username |
| `EC2_SSH_KEY` | EC2 private SSH key |

The backend `.env` file must also be configured securely on the EC2 instance.

## 11. EC2 Setup Script

File: `Devops/scripts/deploy-ec2.sh`

The setup script automates the installation of required tools on an Ubuntu EC2 instance.

### Tools Installed

- Docker.
- Docker Compose.
- Docker Buildx.
- Git.
- AWS CLI.
- Supporting Linux utilities.

### Execute the Script

Run from the project root on the EC2 instance:

```bash
chmod +x Devops/scripts/deploy-ec2.sh

sudo ./Devops/scripts/deploy-ec2.sh
```

Verify the installations:

```bash
docker --version
docker compose version
docker buildx version
git --version
aws --version
```

The deployment workflow expects the project repository to be available at:

```text
$HOME/Job-Internship-Application-Tracking-Platform
```

Ensure that the repository is cloned into this location and the backend `.env` file is configured.

## 12. Environment Configuration and Security

The backend requires environment variables for database connectivity and authentication.

Example Docker Compose environment configuration:

```env
PORT=5000
MONGO_URI=mongodb://mongodb:27017/skillsync
JWT_SECRET=your_secure_jwt_secret
```

### Security Practices

- Never commit `.env` files.
- Do not expose SSH private keys.
- Store deployment credentials in GitHub Secrets.
- Use strong JWT secrets.
- Protect database credentials.
- Review Trivy security scan findings regularly.

## 13. Deployment Architecture

```text
             Developer
                 |
                 v
          GitHub Repository
                 |
                 v
          GitHub Actions
                 |
       +---------+----------+
       |         |          |
       v         v          v
      CI       Security   Docker
   Pipeline     Scan      Publish
       |         |          |
       v         v          v
   Validation  Trivy       GHCR
   and Build   Scanning   Registry

                 |
                 v
           EC2 Deployment
                 |
                 v
             SSH Access
                 |
                 v
              AWS EC2
                 |
                 v
           Docker Compose
                 |
        +--------+--------+
        |        |        |
      MongoDB  Backend  Frontend
```

**Note:** Docker publishing and EC2 deployment are separate workflows. The current EC2 deployment workflow pulls source code from GitHub and builds Docker images directly on the EC2 instance. It does not currently pull images from GHCR.

## 14. Conclusion

The DevOps implementation of SkillSync demonstrates practical DevOps practices through Docker containerization, Docker Compose, GitHub Actions automation, ESLint validation, Trivy security scanning, Docker image publishing, and AWS EC2 deployment.

These implementations help improve build consistency, code quality, security visibility, and deployment automation.
