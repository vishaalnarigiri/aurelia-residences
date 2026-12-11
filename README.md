# Aurelia Residences — Interactive 3D Luxury Real Estate Experience

> **Sculpted light above the skyline.**

An interactive pre-launch 3D web experience for **Aurelia Residences**, a dual-tower waterfront residential development built with **Next.js 14 + React Three Fiber** and **Bun + Elysia + Nodemailer SMTP**.

## Quick Start

### 1. Backend (Bun + Elysia)
```bash
cd backend
cp .env.example .env
# Fill in SMTP_USER and SMTP_PASS (Gmail App Password) in backend/.env
bun install
bun run dev
```

### 2. Frontend (Next.js)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Open `http://localhost:3000`.

## Deployment
- **Backend**: Deploy `backend/` using the included `Dockerfile` on Render, Railway, or Fly.io. Set `PORT`, `CORS_ORIGIN`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `CONTACT_TO_EMAIL`.
- **Frontend**: Deploy `frontend/` on Vercel and set `NEXT_PUBLIC_API_URL` to your live backend URL.

## Assets & Attribution
- **3D Architecture & 360° Interior Rooms**: Procedurally built in Three.js / React Three Fiber (`BuildingScene.tsx`, `RoomTour360.tsx`).
- **Architectural Floor Plans**: Custom vector SVG blueprints (`ApartmentPlanModal.tsx`).
- **Icons**: Lucide Icons (ISC License).
- **Fonts**: Cormorant Garamond & Plus Jakarta Sans via `next/font/google`.
