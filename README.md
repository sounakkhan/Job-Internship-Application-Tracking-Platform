# SkillSync - Job & Internship Application Tracking Platform

A full-stack MERN (MongoDB, Express.js, React, Node.js) recruitment and application tracking platform connecting **Students**, **Recruiters**, and **Admins** in a unified workflow.

---

## Features

### Role-Based Access Control (JWT + `bcryptjs`)
- **Student:** Build candidate profile, upload/preview resume (PDF/DOC/DOCX up to 2 MB), search and filter jobs, apply with one click, track application status (`Applied`, `Shortlisted`, `Rejected`, `Selected`), and withdraw pending applications.
- **Recruiter:** Maintain company profile, create, edit, and delete job/internship postings, review applicants, preview candidate resumes, and update application statuses.
- **Admin:** Monitor platform metrics (users, students, recruiters, active jobs, applications), manage registered users, and moderate/remove job listings.

### Security & Validation
- Salted password hashing with `bcryptjs` and strong password enforcement (minimum 8 characters, alphanumeric).
- Rate limiting on `/api/auth/login` (`express-rate-limit`) to prevent brute-force attempts.
- Protected file uploads via `multer` (2 MB max limit, file type filtering, authenticated file streaming via `/api/resume/:filename`).

### Password Reset API
- `POST /api/auth/forgot-password` with `{ "email": "user@example.com" }` requests a 6-digit OTP that expires after 10 minutes. The response includes a `demoOtp` for local testing.
- `POST /api/auth/reset-password` with `{ "email": "user@example.com", "otp": "123456", "newPassword": "NewPass123" }` validates the OTP and updates the password.
- Both requests are included in the root-level `SkillSync_Postman_Collection.json` collection.

---

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Axios, React Router
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JSON Web Tokens (JWT), Multer, Express Rate Limit

---

## Project Structure

```text
job-internship-application-tracking-platfrom/
|-- backend/
|   |-- config/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- uploads/
|   |-- .env                 # Local backend configuration (gitignored)
|   |-- .env.example
|   |-- package.json
|   |-- package-lock.json
|   `-- server.js
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- context/
|   |   `-- pages/
|   |-- .env                 # Vite configuration (gitignored)
|   |-- index.html
|   |-- package.json
|   |-- package-lock.json
|   `-- vite.config.js
|-- Devops/
|   `-- .gitkeep
|-- README.md
|-- SkillSync_Postman_Collection.json
`-- .gitignore
```

`SkillSync_Postman_Collection.json` contains the password-reset API requests for Postman testing.
