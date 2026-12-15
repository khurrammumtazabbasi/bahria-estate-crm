# Bahria Estate CRM

A full-stack **Real Estate Lead Management & Email Outreach CRM** built for **Bahria Town Lahore** using the **MERN Stack + strict TypeScript**.

- **Live App:** https://bahria-estate-crm-frontend.vercel.app/login
- **GitHub Repository:** https://github.com/khurrammumtazabbasi/bahria-estate-crm

---

## Key Features

- **Role-Based Portals:** Separate dashboards for **Director / CEO** (full agency control) and **Sales Agents** (strictly isolated assigned leads & workspace).
- **Strict TypeScript & Modular Architecture:** End-to-end typed backend & frontend (`types/`, `utils/`, `services/`, `hooks/`, `context/`) with reusable helpers.
- **CSV Bulk Import & Archiving:** Parse and assign `.csv` lead batches via PapaParse, reassign entire batches, and archive CEO-deleted files into a dedicated `deletedfiles` MongoDB collection.
- **Automated Email Outreach:** Dynamic template tags (`{{ClientName}}`, `{{PropertyType}}`, `{{Sector}}`, `{{AgentName}}`) with live preview, Nodemailer SMTP dispatch, and automatic status update to `Contacted`.
- **Session & Route Security:** JWT authentication stored in `sessionStorage` (zero `localStorage`), live countdown timer, `bcrypt` password hashing, and protected role routes.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Material UI (MUI v9), Axios, PapaParse, React Router
- **Backend:** Node.js, Express 5, TypeScript, MongoDB (Mongoose), JWT (`jsonwebtoken`), `bcryptjs`, Nodemailer, Helmet, CORS
- **Deployment:** Vercel (Frontend Static + Backend Serverless) & MongoDB Atlas

---

## Project Structure

```text
bahria-estate-crm/
├── backend/
│   ├── src/
│   │   ├── config/         # MongoDB connection (db.ts) & Nodemailer (mailer.ts)
│   │   ├── controllers/    # Auth, User/Staff, Leads, CSV Batches, Email Campaign
│   │   ├── middleware/     # JWT protect & adminOnly guards (auth.ts)
│   │   ├── models/         # Mongoose schemas (User, Lead, CsvBatch, DeletedFile)
│   │   ├── routes/         # Express API routes
│   │   ├── types/          # Strict TypeScript interfaces & Express Request augmentation
│   │   ├── utils/          # Reusable helpers (responseHelper, password, leadHelpers)
│   │   └── index.ts        # Express app entry
│   ├── seed.ts             # Seeds default Director / CEO account
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── api/            # Axios instance & 401/JWT interceptors
    │   ├── assets/         # Images & icons
    │   ├── components/     # ProtectedRoute, CEO components, Agent components
    │   ├── context/        # AuthContext (sessionStorage + live session timer)
    │   ├── hooks/          # Custom hooks (useLeads, useStats, useAgents, useStaff, useCsvBatches, useEmailCampaign)
    │   ├── pages/          # Login, NotAuthorized, CEODashboard, AgentDashboard
    │   ├── services/       # API service functions
    │   ├── types/          # Frontend TypeScript interfaces
    │   └── utils/          # formatTime, jwtHelper, statusColors
    ├── tsconfig.json
    └── vercel.json
├── Dockerfile              # Single-container production image (Backend + Frontend)
├── docker-compose.yml      # Single-command Docker Compose configuration
└── .dockerignore
```

---

## Default Login Credentials

After running the database seed (`npm run seed` in `backend/`), the default **Director / CEO** account is created:

| Role | Email | Password | Portal Access |
| :--- | :--- | :--- | :--- |
| **Director / CEO** (`admin`) | `ceo@bahriaestate.pk` | `Admin@1234` | Full access: Leads Directory, CSV Batches, Staff Management |
| **Sales Agent** (`user`) | *(Created by CEO in Staff Management)* | *(Set by CEO)* | Assigned Leads Pipeline, Email Outreach, My CSV Files |

> **Security Note:** Sales Agents are created directly from the CEO Dashboard under **Staff Management → Add Staff Member**.

---

## Local Development Setup

### 1. Backend Setup
```bash
cd backend
npm install
# Configure backend/.env first
npm run seed    # Seeds default Director / CEO account
npm run dev     # Starts backend on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev     # Starts frontend on http://localhost:5173
```

### 3. Typecheck & Production Build
```bash
# Backend typecheck
cd backend && npx tsc --noEmit

# Frontend typecheck + Vite build
cd frontend && npm run build
```

---

## Docker Setup (Docker Compose — Single Container)

Run both Backend API and built React Frontend together on port `5000` with a single command:

```bash
# 1. Build backend and frontend dist folders (use ';' instead of '&&' in Windows PowerShell)
npm --prefix backend run build && npm --prefix frontend run build

# 2. Build & start container via Docker Compose (open http://localhost:5000)
docker compose up --build

# Stop container
docker compose down
```
