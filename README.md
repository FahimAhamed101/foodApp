# Reztrro Restaurant Dashboard

A responsive restaurant operations dashboard for managing orders, inventory, reviews, analytics, payments, and settings. Built with React + Vite and Tailwind CSS, with RTK Query for API integration.

**Screenshots**
![Settings screen](docs/images/settings.png)
![Payments & Payouts screen](docs/images/payments.png)

**Features**
- Operations overview dashboard with revenue, orders, and KPIs.
- Orders list and order detail views with status updates.
- Inventory and menu management (categories + foods).
- Reviews and reply workflow.
- Analytics with charts and insights.
- Payments & payouts history with export and filters.
- Profile and settings management.
- Notification center and user profile menu.

**Tech Stack**
- React 18 + TypeScript
- Vite 5
- Tailwind CSS + tailwindcss-animate
- Redux Toolkit + RTK Query
- React Router
- Recharts
- Lucide icons

**Project Structure**
- `src/components` shared UI and layout building blocks
- `src/pages` route pages (Dashboard, Orders, Inventory, Reviews, Analytics, Payments, Settings, Profile)
- `src/services/providerApi.ts` API layer (RTK Query)
- `src/context/AuthContext.tsx` demo auth and session handling
- `src/store.ts` Redux store setup
- `src/index.css` Tailwind base styles

**Getting Started**
1. Install dependencies: `npm install`
2. Set environment variables in `.env`, for example `VITE_API_BASE_URL=https://your-api.example.com/api/v1`
3. Start the dev server: `npm run dev`

**Environment Variables**
- `VITE_API_BASE_URL`: Base API URL. The app trims a trailing `/api/v1` for convenience.

**Authentication**
- Demo auth is enabled. Any email/password logs in and sets `isLoggedIn` in storage.
- API requests send `Authorization: Bearer <token>` when `accessToken` or `token` is present in storage.
- Replace demo logic in `src/context/AuthContext.tsx` and `src/services/providerApi.ts` when wiring real auth.

**Scripts**
- `npm run dev` start Vite dev server
- `npm run build` build production bundle
- `npm run preview` preview production build
- `npm run lint` run ESLint

**Deployment**
- `npm run build` outputs to `dist/`.
- The project is compatible with Vercel and other static hosts.
