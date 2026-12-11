# Ecommerce Full-Stack Platform

A full-stack e-commerce storefront and REST API split into a React + Vite frontend (`ecommerce/`) deployed on **Vercel** and an Express + Sequelize backend (`ecommerce-backend/`) deployed on **AletCloud / Railway** backed by **Neon PostgreSQL**.

---

## Repository Structure

```text
.
├── ecommerce/            # React 19 + Vite storefront (Vercel)
├── ecommerce-backend/    # Express + Sequelize REST API (AletCloud / Railway + Neon PostgreSQL)
├── chatbot-project/      # Practice React project
└── React-basics/         # Intro React exercises
```

> See [ecommerce/README.md](./ecommerce/README.md) and [ecommerce-backend/README.md](./ecommerce-backend/README.md) for app-specific details.

---

## Architecture Overview

```text
Browser (React SPA on Vercel)
  │
  │  HTTPS + Bearer JWT (Authorization header)
  ▼
Express API (ecommerce-backend on AletCloud / Railway)
  │  • Helmet, CORS allowlist (FRONTEND_URL), rate limiting
  │  • Zod payload validation & centralized error handling
  │  • Migrations + idempotent catalog seeding on startup
  ▼
Neon PostgreSQL (via DATABASE_URL + SSL)
```

### Core Capabilities
- **Authentication & User Isolation:** Registration and sign-in (`bcryptjs` + JWT). Browsing and searching products is public; adding to cart, checkout, payment summary, orders, and tracking require login and are strictly scoped per `userId`.
- **Product Catalog & Search:** SQL case-insensitive search (`?search=`), sorting (`price_asc`, `price_desc`, `newest`), and pagination (`page`, `limit`).
- **Cart & Delivery Options:** Per-user cart management (`1–10` quantity validation) with selectable delivery tiers and live payment summary calculation (subtotal, shipping, 10% tax, order total).
- **Transactional Orders:** Order creation executes inside a database transaction (on PostgreSQL/MySQL), converting cart items into persisted `Order` records and clearing the user's cart atomically.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend (`ecommerce/`)** | React 19, Vite 6, React Router 7, Axios, Day.js, Vitest, React Testing Library |
| **Backend (`ecommerce-backend/`)** | Node.js (ESM), Express 4, Sequelize 6, PostgreSQL (`pg`), SQLite (`sql.js-as-sqlite3` local/test fallback), Zod, `bcryptjs`, `jsonwebtoken`, Helmet, `express-rate-limit`, Morgan, Vitest, Supertest |
| **Hosting** | Vercel (Frontend), AletCloud / Railway (Backend), Neon (PostgreSQL) |

---

## Local Development Setup

### 1. Start the Backend (`ecommerce-backend`)
```bash
cd ecommerce-backend
npm install
cp .env.example .env
npm run dev
```
- Runs at `http://localhost:3000`.
- Without `DATABASE_URL`, the backend falls back to local `sql.js-as-sqlite3` (`database.sqlite`) and runs migrations + product/delivery seeding automatically on boot.
- To test against PostgreSQL locally, set `DATABASE_URL` in `ecommerce-backend/.env`.

### 2. Start the Frontend (`ecommerce`)
```bash
cd ecommerce
npm install
cp .env.example .env
npm run dev
```
- Runs at `http://localhost:5173`.
- In development, [vite.config.js](./ecommerce/vite.config.js) proxies `/api` and `/images` to `http://localhost:3000` (or set `VITE_API_URL` in `.env`).

---

## Environment Variables

### Backend (`ecommerce-backend/.env.example`)
| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Server port (defaults to `3000`; injected by hosting platform) |
| `NODE_ENV` | Prod | Set to `production` in deployed environments |
| `DATABASE_URL` | Prod | PostgreSQL connection string (e.g. Neon URL) |
| `DB_SSL` | No | Set to `false` only if connecting to local Postgres without SSL |
| `FRONTEND_URL` | Prod | Comma-separated allowed CORS origins (e.g. `https://your-app.vercel.app`) |
| `JWT_SECRET` | Prod | Long random secret used to sign/verify JWTs (required when `NODE_ENV=production`) |
| `JWT_EXPIRES_IN` | No | JWT lifetime (defaults to `7d`) |
| `ADMIN_RESET_SECRET` | No | Optional secret header (`x-admin-secret`) to guard `POST /api/reset` outside production |

### Frontend (`ecommerce/.env.example`)
| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Prod | Base URL of the deployed backend API (e.g. `https://your-backend.app.aletcloud.com`) |

---

## Testing & Linting

```bash
# Backend
cd ecommerce-backend
npm run lint
npm test

# Frontend
cd ecommerce
npm run lint
npm test
npm run build
```

---

## Production Deployment

1. **Backend (AletCloud / Railway):**
   - Set **Root Directory** to `ecommerce-backend`.
   - Set **Healthcheck Path** to `/api/health`.
   - Configure `NODE_ENV=production`, `DATABASE_URL`, `FRONTEND_URL`, and `JWT_SECRET`.
2. **Frontend (Vercel):**
   - Set **Root Directory** to `ecommerce` (SPA rewrites are configured in [ecommerce/vercel.json](./ecommerce/vercel.json)).
   - Configure `VITE_API_URL` to your deployed backend URL and redeploy so Vite bundles it.

