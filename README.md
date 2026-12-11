# Bahria Estate CRM

A full-stack **Real Estate Lead Management & Email Outreach CRM** built for **Bahria Town Lahore** using the **MERN Stack + strict TypeScript**.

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
│   ├── api/                # Vercel serverless entry (index.ts)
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
│   ├── tsconfig.json
│   └── vercel.json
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

## Environment Variables

Create `backend/.env` locally (never commit `.env` to GitHub):

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES=1h
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_gmail_app_password
CLIENT_URL=http://localhost:5173
```

For production frontend deployment on Vercel, set:

```env
VITE_API_URL=https://your-backend-project.vercel.app/api
```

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
