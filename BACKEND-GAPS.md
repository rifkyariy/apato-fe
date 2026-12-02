# Backend gaps

UI that the frontend already shows (following the Apato design) but the Laravel API can't save or serve yet.
Update this list whenever the frontend gets ahead of the backend, and remove items once the API supports them.

## Add property wizard (`/properties/new`, design L4)

Saved today: property **name**, **address** (street + city/province + postal code are folded into the single multi-line `address` field), and **room types with room numbers** (`POST /properties/{id}/room-types`).

| Wizard field / step | Status | Needed in backend |
|---|---|---|
| Step 1 · Jenis (Putra / Putri / Campur) | Collected, not saved | `properties.kind` enum |
| Step 1 · Kota / kabupaten, Kode pos | Folded into `address` text | Separate `city`, `province`, `postal_code` fields (enables city tag, filtering) |
| Step 1 · Foto properti (max 6, cover = first) | Local preview only, not uploaded | Photo upload + storage, ordering, cover |
| Step 2 · Floors × rooms per floor, number format | Used only to generate room numbers | Optional `floor` on rooms (design's floor plan / denah) |
| Step 3 · Jatuh tempo (tanggal 1 / tanggal masuk) | Collected, not saved | Billing settings per property |
| Step 3 · Denda per hari | Collected, not saved | Billing settings per property |
| Step 3 · Metode pembayaran (VA, QRIS, e-wallet, tunai) | Collected, not saved | Payment methods per property + payment provider |
| Step 3 · Rekening pencairan / Pengaturan › Rekening pencairan (`/settings`) | Saved in browser localStorage per user (bank, holder, last 4 digits only) | Payout bank accounts API (+ verification), payout balance & history |
| Step 3 · Pengingat WA otomatis | Collected, not saved | WhatsApp reminder settings + sender |
| Optional step 4 · Tambah penyewa (invite to tenant portal) | Not built (shown as "Nanti") | Tenant portal invites; bulk tenant import (CSV/Excel) |
| Optional step 5 · Atur fasilitas kamar | Not built | Facilities per room type / room |
| Optional step 6 · Undang tim | Not built | Team members & roles |

## Dashboard (`/dashboard`, design L3)

Real today: properties, room counts, occupancy, rooms by type, onboarding checklist, plan quota.
Sample data (`src/features/dashboard/sample-data.ts`, badged "Data contoh"):

| Section | Needed in backend |
|---|---|
| Pendapatan, Terkumpul, Tunggakan, hero sentence | Rent billing & payments |
| Property card "Terkumpul" + payment status bar | Rent billing & payments |
| Perlu tindakan (late/unpaid bills, Catat bayar, Hubungi) | Bills, payment recording |
| Perbaikan mendesak (repairs, Tugaskan) | Maintenance requests & assignment |
| Statistik dock: Terkumpul per bulan, Jatuh tempo 7 hari, Ingatkan / WA | Billing history, reminders |
| Search, notifications (in design top bar) | Search endpoint, notifications |

## Kamar (`/rooms`, design L5)

Real today: rooms, occupied/empty, current tenant, type & price, check-in.

| Item | Needed in backend |
|---|---|
| Floor grouping (derived from the room number, e.g. 203 → Lantai 2) | `floor` on rooms |
| Payment tags per room (Lunas / Belum / Telat), "Tagihan bulan ini", Catat bayar | Rent billing & payments |
| Perbaikan state, "Tandai perbaikan" | Maintenance requests |
| Facilities per room (AC, KM dalam, WiFi…) | Facilities per room type / room |
| "Kosong N hari", "Potensi hilang", "Tandai dipesan", "Ajuan menunggu" | Vacancy-since date, bookings / applications |
| Kontrak s/d (contract end) | Contract / lease end date on stays |

## Penyewa (`/tenants`, `/tenants/[id]`, design L6 / L6b)

Real today: active & left tenants, phone, notes, stay history, check-out.

| Item | Needed in backend |
|---|---|
| Ajuan tab (rental applications: accept / reject, deposit, KTP) | Applications |
| Akan keluar tab (planned move-out, deposit return, condition check) | Planned check-out / notice, deposits |
| Status bayar, Bayar tepat waktu, Riwayat bayar | Rent billing & payments |
| Portal (invite tenants to a tenant portal) | Tenant portal + invites |
| Email, KTP, kontrak, kontak darurat, pekerjaan | Extra tenant fields + document upload |
| Impor CSV | Bulk tenant import |

## Screens built on sample data (see FEATURE-AUDIT.md)

| Screen | Needed in backend |
|---|---|
| Keuangan · Tagihan (`/finance/bills`) | Bills: generate monthly (rent + utilities + late fee), record payment (method, proof upload), reminders (WA/email, scheduled), receipts (PDF, WA) |
| Keuangan · Arus kas (`/finance`) | Transactions (in/out, category, method, room, receipt upload), monthly aggregates, export |
| Keuangan · Laporan (`/finance/reports`), Laporan PDF (`/reports/annual`) | Monthly/annual report data (P&L, cash flow, arrears aging, top rooms), Excel export, scheduled report email / WA |
| Kamar · Kalender (`/rooms/calendar`) | Schedules: bookings, planned move-in/out, repairs/cleaning per room with date ranges; past stays per room (list API only returns current stays) |
| Perbaikan (`/maintenance`) | Maintenance tickets: status workflow, urgency, category, photos, assignee, target date, cost → expense, notify tenant |
| Analitik (`/analytics`) | Occupancy history snapshots, billing/expense aggregates, late-payment stats, length of stay |
| Tim (`/team`) | Team members, roles (Pemilik/Manajer/Penjaga) & permissions, per-property access, invites |
| Notifikasi (bell, `/notifications`) | Notification feed with read state, channel preferences (app, WA, email) |
| Top bar search | Search endpoint across rooms / tenants / bills / transactions (today: tenants only via `GET /tenants?q=`) |
| Pengaturan · Profil & keamanan | Update name, 2FA, list/revoke sessions (tokens); password change while logged in (today: reset-by-email link) |
| Pengaturan · Properti | `kind` (putra/putri/campur), facilities, house rules, archive property, delete property |
| Pengaturan · Tagihan & pembayaran | Billing settings (due day, late fee, grace days, auto-create), payment provider (VA/QRIS/e-wallet), KYC, payout accounts |
| Pengaturan · Pengingat & notifikasi | WA reminder schedule (H-3, H, H+3, H+7), message template, notification preferences |
| Pengaturan · Langganan | Plan change/upgrade, subscription payment method (Midtrans), invoice history, WA message quota, team seat quota |

## Upgrade paket (`/settings/upgrade`)

- No plan list endpoint: names, room limits and prices are mirrored in `src/domain/plan.ts` from backend `config/rumatkos.php`. Needs `GET /plans`.
- No subscription checkout (Midtrans); "Upgrade ke …" buttons show "Segera hadir".
- Room type icons (Kamar legend picker) are stored in localStorage; needs an `icon` field on room types.

## Kalender kamar (`/rooms/calendar`)

- "Jadwal baru" (masuk, keluar, perbaikan, bersih-bersih) is saved in localStorage (`ap_room_schedules`) and drawn on the calendar; needs a schedule API per room.
- Tenants have no contract end date, so stays run to the end of the visible range ("s/d Mar 2027" in the design is not possible yet).

## Hapus properti (Pengaturan → Properti)

- No `DELETE /properties/{id}`. The button confirms, blocks occupied properties, then shows "Segera hadir". Needs product decisions first (hard delete vs archive, rooms/tenant history, quota) via `/feature`.

## Penyewa baru panel (design L6)

- Check-in stores only name, phone, move-in date and `notes`. Email, pekerjaan/kampus, contract duration and add-on fees (listrik/parkir/laundry) are written into `notes` until tenants/stays get real fields.
- Deposit and "bayar pertama" are display-only (1x / 2x monthly rent); no deposit or first invoice is created.
- Document upload (KTP, kontrak) and the tenant-portal invite are UI only ("Segera hadir").

## Pengaturan → Properti

- "Jenis" (Putra / Putri / Campur) is shown but not saved: properties have no type field in the API. Same for Fasilitas umum and Peraturan kos (already sample).

## Other

| Item | Needed in backend |
|---|---|
| Register: "Syarat & Ketentuan", "Kebijakan Privasi" links | Content only (frontend pages `/terms`, `/privacy` not built) |
