# Ecommerce Frontend (`ecommerce/`)

React 19 + Vite storefront for browsing and searching products, signing in, managing a personal cart, selecting delivery options, placing orders, and viewing order history.

## Features
- **Public Storefront (`/`):** Browse products, filter via header search (`/?search=...`), and select item quantities (`1–10`).
- **Authentication (`/login`):** Sign in or create an account with redirect back to the requested page. Adding items to the cart or opening `/checkout`, `/orders`, or `/tracking` requires authentication.
- **Checkout (`/checkout`):** Review cart items, switch delivery options, delete items, view backend-calculated payment summary, and place orders.
- **Orders (`/orders`) & Tracking (`/tracking`):** View order history with itemized products, delivery dates, and totals.
- **Vercel SPA Routing:** Configured in [vercel.json](./vercel.json) so direct visits or refreshes on nested routes serve `index.html`.

## Scripts

```bash
npm install      # Install dependencies
npm run dev      # Start Vite dev server (http://localhost:5173)
npm run build    # Build production bundle to dist/
npm run preview  # Preview production bundle locally
npm run lint     # Run ESLint
npm test         # Run Vitest + React Testing Library suite
```

## Environment Variables

Copy `.env.example` to `.env` when targeting a non-proxied API:

```env
VITE_API_URL=http://localhost:3000
```

- **Local dev:** If `VITE_API_URL` is unset, [vite.config.js](./vite.config.js) proxies `/api` and `/images` to `http://localhost:3000`.
- **Vercel:** Set `VITE_API_URL` in **Project Settings → Environment Variables** to your deployed backend URL (without a trailing slash) and redeploy.

## Key Files
- [src/api/client.js](./src/api/client.js) — Centralized Axios client (`VITE_API_URL`, `Bearer` token attachment, `401` session cleanup, image URL helper)
- [src/context/AuthContext.jsx](./src/context/AuthContext.jsx) — User session state (`login`, `register`, `logout`, `/api/auth/me` hydration)
- [src/components/ProtectedRoute.jsx](./src/components/ProtectedRoute.jsx) — Route guard redirecting unauthenticated users to `/login`
- [src/components/Header.jsx](./src/components/Header.jsx) — Brand header, controlled product search form, auth controls, and live cart badge
- [src/pages/home/HomePage.jsx](./src/pages/home/HomePage.jsx) — Product catalog and `?search=` filtering
- [src/pages/checkout/CheckoutPage.jsx](./src/pages/checkout/CheckoutPage.jsx) — Delivery options, cart summary, and order placement
- [src/pages/orders/OrdersPage.jsx](./src/pages/orders/OrdersPage.jsx) — Authenticated user's order history
