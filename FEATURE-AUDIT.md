# Feature audit vs Apato design

Design: https://claude.ai/artifact/UZEGzKp9oaPdZh7qm1FmqY#play-15dd8cd198dd (18 artboards).
Legend: ✅ built on real API · 🟡 built, partly sample data ("Data contoh" badge) · ❌ not built.
Buttons with no backend show a "Segera hadir" toast and save nothing (`SampleAction`).
**Sample data is off by default:** every 🟡 screen shows the empty state a new user sees. To preview the design's sample numbers, set `NEXT_PUBLIC_SAMPLE_DATA=1` in `.env.local` and restart `npm run dev` (switch in `src/lib/sample.ts`).
What the backend must add is tracked in `BACKEND-GAPS.md`.

## Screens

| Artboard | Route | Status | Real data | Sample / not saved |
|---|---|---|---|---|
| Auth (Apato style) | `/login` `/register` `/forgot-password` `/reset-password` `/verify-email` | ✅ | everything | – |
| L3 Ringkasan | `/dashboard` | 🟡 | properties, rooms, occupancy, setup checklist | money cards, hero, Perlu tindakan, Perbaikan, Statistik dock |
| L4 Beranda | `/dashboard?property=` | 🟡 | **Denah kamar per floor**, rooms by type, occupancy | money, lists |
| L4 Tambah properti wizard | `/properties/new` | 🟡 | name, address, rooms | jenis, photos, payment settings, optional steps 4–6 |
| L5 Kamar · Denah | `/rooms` | 🟡 | rooms, occupancy, check-in, **edit / delete room** | payment tags, Tandai perbaikan (links to Perbaikan) |
| L5b Kamar · Kalender | `/rooms/calendar` | 🟡 | current tenants as bars from check-in date, floors, range nav | 7-day agenda, Jadwal baru, late/booked/repair bars |
| Tambah kamar (wizard Kamar step) | `/rooms/new?property=` | ✅ | creates new room types or adds rooms to existing ones (type chips), continues after existing floors, warns on duplicate numbers, reports rooms skipped by the plan limit | – |
| L6 Penyewa | `/tenants` | 🟡 | active list, Riwayat | Ajuan & Akan keluar tabs |
| L6b Detail penyewa | `/tenants/[id]` | 🟡 | data, stay history, **edit tenant**, **pindah kamar**, check-out | email/KTP/kontrak, Riwayat bayar |
| L8 Keuangan · Arus kas | `/finance` | 🟡 | room list in form | all numbers, Catat transaksi, Ekspor |
| L8b Keuangan · Tagihan | `/finance/bills` | 🟡 | tenants, rooms, rent per bill | pay status, Catat bayar, pengingat, Buat tagihan, kuitansi |
| L8d Keuangan · Laporan | `/finance/reports` | 🟡 | account email | templates, monthly list, auto-send |
| Laporan PDF (3 pages) | `/reports/annual` | 🟡 | user, properties, rooms, occupancy; **print to PDF works** | money, tunggakan |
| L9 Analitik / L4b per property | `/analytics`, `/analytics?property=` | 🟡 | current occupancy per property | money, trends, tunggakan, categories, insights |
| L13 Perbaikan | `/maintenance` | 🟡 | room list in form | whole board, report & finish flows |
| L10 Tim | `/team` | 🟡 | owner (you), property names | other members, roles, invite |
| L14 Notifikasi | `/notifications` + bell dropdown | 🟡 | read state (this browser) | the feed |
| L11 Pengaturan | `/settings?tab=` | 🟡 | profile (read-only), **property name/address edit**, **room type name/price edit**, plan usage, payout (browser) | 2FA, sessions, facilities, archive/delete, billing & payment settings, reminders |
| Top bar search | all shell pages | 🟡 | **tenant search (API `q`)**, recent searches (browser) | rooms / transactions results |
| Sidebar property pin (max 2 + Lainnya) | all shell pages | ✅ | stored per user in this browser | – |
| Side panel pin | all panels | ✅ | stored in this browser | – |

## Still not done

- Nice: name edit in Pengaturan › Profil (no profile-update API; email change API exists but has no UI yet).
- Nice: the old `/onboarding/rooms` page is no longer linked (can be deleted).
- Nice: tenant list shows the first 100 only (API supports paging).
- Nice: new screens were checked at 1440px desktop; mobile not re-checked.
- Nice: Ringkasan doesn't have Perbaikan / Keuangan summaries wired to the new screens (still its own sample lists).
