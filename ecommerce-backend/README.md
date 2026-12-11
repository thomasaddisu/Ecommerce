# Ecommerce Backend (`ecommerce-backend/`)

REST API for the Ecommerce platform built with Express, Sequelize, PostgreSQL (Neon), Zod validation, and JWT authentication.

## Key Features
- **PostgreSQL & Local SQLite Support:** Uses `DATABASE_URL` (PostgreSQL with SSL + pooling) in production and falls back to `sql.js-as-sqlite3` locally when `DATABASE_URL` is not set.
- **Migrations & Seeding:** Startup runs versioned migrations (`db/migrate.js`) and idempotently seeds default products and delivery options (`db/seed.js`) without overwriting existing data.
- **JWT Auth & Per-User Isolation:** Cart items, payment summaries, and orders are tied to `userId` and protected by `requireAuth`.
- **Security Hardening:** Helmet security headers, strict `FRONTEND_URL` CORS allowlist, rate limiting (`express-rate-limit`, stricter on `/api/auth`), Zod request validation, production lockdown on `POST /api/reset`, and graceful `SIGTERM`/`SIGINT` shutdown.
- **Transactional Checkout:** `POST /api/orders` creates the order and clears the user's cart atomically inside a Sequelize transaction (on PostgreSQL/MySQL).

## Scripts

```bash
npm install       # Install dependencies (runs patch-package postinstall)
npm run dev       # Start with nodemon
npm start         # Run migrations, seed defaults, and start server
npm run migrate   # Run pending database migrations
npm run seed      # Seed default products and delivery options if empty
npm run lint      # Run ESLint
npm test          # Run Vitest + Supertest integration tests
```

## Environment Variables

See [.env.example](./.env.example):

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Listening port (defaults to `3000`) |
| `NODE_ENV` | Prod | Set to `production` in deployed environments |
| `DATABASE_URL` | Prod | PostgreSQL connection string (Neon / Railway / RDS) |
| `DB_SSL` | No | Defaults to SSL enabled when `DATABASE_URL` is set (`false` to disable) |
| `FRONTEND_URL` | Prod | Comma-separated allowed CORS origins (e.g. `https://your-app.vercel.app`) |
| `JWT_SECRET` | Prod | Secret for signing/verifying JWT tokens (required in `production`) |
| `JWT_EXPIRES_IN` | No | Token expiration (default `7d`) |
| `ADMIN_RESET_SECRET` | No | Optional `x-admin-secret` header required for `POST /api/reset` in non-production |

## API Endpoints

### Health & Auth
| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Verifies database connectivity (`200` / `503`) |
| `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password`) → returns `{ token, user }` |
| `POST` | `/api/auth/login` | Public | Authenticate user → returns `{ token, user }` |
| `GET` | `/api/auth/me` | Bearer | Return current authenticated user |
| `POST` | `/api/auth/logout` | Public | Stateless logout symmetry (`204`) |

### Catalog & Delivery
| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/products` | Public | List products; supports `?search=`, `?sort=price_asc\|price_desc\|newest`, `?page=&limit=` |
| `GET` | `/api/products/:id` | Public | Fetch single product by ID |
| `GET` | `/api/delivery-options` | Public | List delivery options (`?expand=estimatedDeliveryTime`) |

### Cart, Summary & Orders (Authenticated)
| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/cart-items` | Bearer | List current user's cart (`?expand=product`) |
| `POST` | `/api/cart-items` | Bearer | Add item (`productId`, integer `quantity` `1–10`, max `10` per item) |
| `PUT` | `/api/cart-items/:productId` | Bearer | Update item `quantity` or `deliveryOptionId` |
| `DELETE` | `/api/cart-items/:productId` | Bearer | Remove item from current user's cart |
| `GET` | `/api/payment-summary` | Bearer | Compute items, product cost, shipping, 10% tax, and total in cents |
| `GET` | `/api/orders` | Bearer | List current user's orders (`?expand=products`) |
| `POST` | `/api/orders` | Bearer | Create order from current user's cart and clear cart |
| `GET` | `/api/orders/:orderId` | Bearer | Fetch one order owned by current user (`?expand=products`) |

### Dev Utility
| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/reset` | Non-prod | Resets and re-seeds DB (`403` when `NODE_ENV=production` or invalid `x-admin-secret`) |
