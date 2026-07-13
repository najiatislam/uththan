# 🌱 উত্থান — Uththan

> **Ascent Towards Equality** — A digital community portal for the Dalit and underprivileged communities of Bangladesh.

---

## Overview

**Uththan** is a web-based mobile-first application designed to address socioeconomic inequality by providing free academic training, legal quota search, micro-insurance protection plans, and volunteer career guidance.

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, HashRouter (Static hosting compliance)
- **Backend:** Node.js, Express, TypeScript, Mongoose, Swagger UI, Helmet, Express-Rate-Limit
- **Database:** MongoDB Atlas (Primary) with dynamic local JSON file backup (`db_mock.json`)
- **Containerization:** Docker Compose (local environment stack orchestration)

## 🌐 Live Links

- **Backend:** https://uththan.onrender.com
- **Frontend:** https://najiatislam.github.io/uththan

---

## Key Features

1. **শিক্ষা (Shikkha):** Free academic remedial courses (SSC/HSC level) with dynamic chapter checkpoints and progress meters.
2. **অধিকার (Odhikar):** Searchable index of constitutional rights, job reservation quotas, and government welfare benefits.
3. **সুরক্ষা (Surokkha):** Low-cost micro-health and life insurance subscriptions, payment trackers, and digital claims filing.
4. **বন্ধন (Bondhon):** Volunteer matching questionnaire, mentor profile cards, and an interactive instant simulated messaging room.
5. **নিরাপত্তা ও অথ (Security & Auth):** JWT bearer verification on all write routes, password encryption via bcryptjs, and rate-limiting limits.

---

## Local Setup

### Prerequisite
Ensure you have [Node.js (LTS)](https://nodejs.org) and [Git](https://git-scm.com) installed.

### 1. Set Up Environment variables

Create a `.env` file in the `backend/` folder:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_uri_here
JWT_SECRET=production_jwt_secret_token_here
```
*(If `MONGODB_URI` is empty, the server automatically boots using the offline mock data cache in `backend/data/db_mock.json`.)*

### 2. Start Application Locally

Install dependencies and start development instances:

#### Backend Server
```bash
cd backend
npm install
npm run dev
```
- API starts at: `http://localhost:5000`
- API Swagger Docs: `http://localhost:5000/api/docs`

#### Frontend Client
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```
- React Client starts at: `http://localhost:5173`

---

## Testing

Execute test suites:

- **Backend Jest Tests:** `cd backend && npm test`
- **Frontend Vitest Tests:** `cd frontend && npm test`

---

## Docker Deployment

To launch the entire stack (Node, Vite, MongoDB) inside Docker:

```bash
docker compose up --build
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

---

*Built for equality and progress — উত্থান · Ascent Towards Equality*
