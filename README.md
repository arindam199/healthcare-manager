# Healthcare Appointment & Follow-up Manager

A comprehensive full-stack platform for patients, doctors, and admins with AI-assisted clinical summaries and intelligent double-booking prevention.

## Features

- **Role-based Portals**: Separate dashboards for PATIENT, DOCTOR, and ADMIN.
- **Double-booking Prevention**: Transactional slot locking ensures absolute consistency.
- **AI Integration (Gemini)**:
  - Pre-visit: Extracts chief complaints and suggested questions from patient symptoms.
  - Post-visit: Translates doctor clinical notes into a patient-friendly summary.
- **Background Jobs**: Automated slot hold sweeping and medication reminders.
- **Simulated External Services**: Console-based mocking for Email (Nodemailer) and Google Calendar integrations to keep local setup straightforward.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS v4, React Router.
- **Backend**: Node.js, Express, TypeScript, Prisma ORM.
- **Database**: PostgreSQL (requires your own instance or Docker).

## Prerequisites

- Node.js v20+
- PostgreSQL database
- Google Gemini API Key (optional but recommended for AI features)

## Setup Instructions

### 1. Database & Backend Configuration

Provide your PostgreSQL connection string in `backend/.env`.

```env
PORT=3000
DATABASE_URL="postgresql://postgres:password@localhost:5432/healthcare?schema=public"
JWT_SECRET="supersecretjwtkeythatshouldbechangedinproduction"
GEMINI_API_KEY="your_api_key"
```

If you don't have PostgreSQL installed, use the provided `docker-compose.yml` to spin one up:
```bash
docker-compose up -d
```

### 2. Install Dependencies

```bash
# In healthcare-manager/backend
npm install

# In healthcare-manager/frontend
npm install
```

### 3. Database Migration & Seeding

```bash
# In healthcare-manager/backend
npx prisma migrate dev --name init
npm run seed
```

### 4. Running the Application

Terminal 1 (Backend):
```bash
# In healthcare-manager/backend
npm run dev
```

Terminal 2 (Frontend):
```bash
# In healthcare-manager/frontend
npm run dev
```

## Demo Credentials

- **Admin**: `admin@test.com` / `password123`
- **Doctor 1**: `doctor1@test.com` / `password123`
- **Doctor 2**: `doctor2@test.com` / `password123`
- **Patient**: `patient@test.com` / `password123`

## Architecture Highlights

Check `docs/system-design.md` for a 800-word deep dive into the transaction isolation, conflict management for doctor leaves, LLM fallback mechanisms, and notification resilience.
