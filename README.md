# Apato (Rumat Kos) frontend

Next.js frontend for Rumat Kos, a SaaS for Indonesian boarding-house (kos) owners to manage rooms, tenants and payments. The UI follows the Apato design. All data comes from the Laravel API in the separate backend repo (`rumatkos`).

## Stack

Next.js 16 (App Router, cache components) · React 19 · TypeScript · plain CSS (tokens in `src/styles`). No UI library.

## Getting started

Requirements: Node 22, and the backend API running (default `http://localhost:8000`).

```bash
npm install
cp .env.example .env.local   # set API_URL=http://localhost:8000/api/v1
npm run dev                  # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 3000 |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Typecheck |

## Structure

```
src/
  app/              routes: (auth) login/register/verify, (app)/(shell) main screens
  application/      services: auth, property, tenant (one per domain)
  infrastructure/   API client, repositories, session cookie, container (15 s memo)
  domain/           types shared by services and UI
  features/         screen components and server actions, per feature
  components/       layout (shell, docks) and ui (buttons, fields, skeletons, toasts)
  styles/           tokens and component CSS
```

The Sanctum token lives only in the httpOnly `ap_session` cookie; browser code never sees it.

## Screenshots

Taken 2 Dec 2026 at 1440px with a test account. The full screen-to-API map is in `docs/api-map/index.html`.

| | |
|---|---|
| **Ringkasan**<br><img src="docs/api-map/shots/dashboard.jpg" width="420"> | **Kamar**<br><img src="docs/api-map/shots/rooms.jpg" width="420"> |
| **Tambah kamar**<br><img src="docs/api-map/shots/rooms-new.jpg" width="420"> | **Kalender kamar**<br><img src="docs/api-map/shots/rooms-calendar.jpg" width="420"> |
| **Penyewa**<br><img src="docs/api-map/shots/tenants.jpg" width="420"> | **Penyewa baru**<br><img src="docs/api-map/shots/tenants-new.jpg" width="420"> |
| **Detail penyewa**<br><img src="docs/api-map/shots/tenant-detail.jpg" width="420"> | **Tagihan**<br><img src="docs/api-map/shots/bills.jpg" width="420"> |
| **Arus kas**<br><img src="docs/api-map/shots/finance.jpg" width="420"> | **Laporan**<br><img src="docs/api-map/shots/reports.jpg" width="420"> |
| **Analitik**<br><img src="docs/api-map/shots/analytics.jpg" width="420"> | **Perbaikan**<br><img src="docs/api-map/shots/maintenance.jpg" width="420"> |
| **Tim**<br><img src="docs/api-map/shots/team.jpg" width="420"> | **Notifikasi**<br><img src="docs/api-map/shots/notifications.jpg" width="420"> |
| **Pengaturan**<br><img src="docs/api-map/shots/settings.jpg" width="420"> | **Upgrade paket**<br><img src="docs/api-map/shots/upgrade.jpg" width="420"> |
| **Properti baru**<br><img src="docs/api-map/shots/properties-new.jpg" width="420"> | **Masuk**<br><img src="docs/api-map/shots/login.jpg" width="420"> |
| **Daftar**<br><img src="docs/api-map/shots/register.jpg" width="420"> | **Lupa kata sandi**<br><img src="docs/api-map/shots/forgot.jpg" width="420"> |

## Docs

- `UI-GUIDELINES.md`: design rules (Apato look, focus rings, motion)
- `BACKEND-GAPS.md`: what the UI shows that the API cannot serve yet
- `FEATURE-AUDIT.md`: screen-by-screen status
- `docs/api-map/`: screens → frontend services → API endpoints, with screenshots

## Milestones

The frontend covers every screen in the design. Screens marked *sample* run on sample data or browser storage until the backend milestone lands.

| # | Milestone | Backend work | Screens unlocked |
|---|---|---|---|
| M0 | Done | Auth, email verify, Ganti email, properties, room types, rooms, tenants, check-in/out, move, dashboard | Login, Daftar, Ringkasan (rooms), Kamar, Tambah kamar, Penyewa |
| M1 | Foundation fixes | Real mail delivery + queue; split rate limit (reads vs writes, `Retry-After`); dashboard summary in `GET /properties`; bulk add / update / delete rooms; `rooms.floor`, `room_types.icon`; property kind and city fields | Every screen (fewer 429s), Kamar, Tambah kamar, Properti baru |
| M2 | Tenant intake | Tenant email/job/emergency contact; contract end, duration, deposit, fees; document upload; applications; CSV import; past stays per room | Penyewa baru, Penyewa, Detail penyewa, Kalender |
| M3 | Billing | Billing settings; monthly bills; record payment + proof; reminders; receipts; transactions and cash flow | Tagihan, Arus kas, Ringkasan figures (*sample*) |
| M4 | Reports & analytics | Monthly/annual reports, Excel export, occupancy history | Laporan, Laporan tahunan, Analitik (*sample*) |
| M5 | Operations | Maintenance tickets, room schedules, notifications, search, team & roles | Perbaikan, Kalender jadwal, Notifikasi, search, Tim (*sample*) |
| M6 | Subscription & payouts | `GET /plans`, Midtrans checkout, payout accounts, delete/archive property, WhatsApp provider | Upgrade paket, Pengaturan (*sample*) |
