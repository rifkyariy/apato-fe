# Apato Web (Next.js frontend for Rumat Kos)

Next.js 16 frontend for the Laravel API in `D:\Project\rumatkos` (`/api/v1`; see `docs/frontend-guide.md` and `docs/api-conventions.md` there).

## Always

1. **Code with the `/ponytail:ponytail` skill.** Simplest correct solution, no speculative abstractions, no new dependency when a few lines do, shortest diff. Never trade away validation, security or accessibility.
2. **The Apato design is the UI source of truth:** https://claude.ai/artifact/UZEGzKp9oaPdZh7qm1FmqY#play-15dd8cd198dd
   - Before building or changing a screen, read the matching artboard (Artifact tool, `action: "read"`, path `project/<Name>.dc.html`; index in `project/canvas.json`). E.g. L3 = `Main.dc.html` (Ringkasan), L4 = `Beranda.dc.html` (incl. the "Tambah properti" wizard).
   - Copy the patterns, sizes, colors and copy that exist there (add = `.kadd` dashed / `+` tab, empty = `.es`, wizard = `.wz`). Don't invent styles.
   - Screen not in the design: build it from existing components/tokens and say which parts are not from the design.
   - Design conflicts with backend business rules (`D:\Project\rumatkos\docs\business-rules.md`): ask first.
3. **Follow `UI-GUIDELINES.md`** for every size, font, spacing, radius and color (scales + component specs + checklist).
4. **Reuse shared components.** Missing a variant? Add it to `src/components/ui` + an `ap-*` class in `src/styles/components.css`, not page CSS.
5. **Language:** everything is English (code, identifiers, routes, file names, comments, docs, commit messages). **Indonesian only for user-facing content** (UI copy, error/notice text, metadata titles) because the MVP targets Indonesia.
6. **Comments only when necessary:** explain a non-obvious *why* (gotcha, constraint, deliberate shortcut with `ponytail:`). No comments restating what the code says, no section banners, no JSDoc on obvious functions.
7. **Backend gaps:** when the UI collects or shows something the API can't save/serve yet, add it to `BACKEND-GAPS.md`.

## Structure (light clean architecture)

```
src/
  domain/              pure types & interfaces (no framework, no I/O)
  application/         use cases; depend only on domain interfaces
  infrastructure/      Laravel HTTP client, cookie session, container.ts (composition root)
  features/<x>/        server actions + feature components (auth, onboarding, dashboard, properties)
  components/ui/       shared Apato components → import from '@/components/ui'
  components/layout/   AppShell (sidebar, topbar, Statistik dock)
  styles/              tokens.css + components.css (ap-* classes)
  lib/                 routes.ts (all paths), format.ts (Rupiah/dates), small helpers
  app/                 thin Next.js routes: load via container/guards, render feature components
```

- All page paths live in `src/lib/routes.ts`. New pages require login automatically (proxy is deny-by-default); public pages go in `publicRoutes`.
- `(app)` pages are guarded by `requireVerifiedUser()`. `(app)/(shell)` renders the sidebar shell, or a bare frame when the account has no property yet.
- The Sanctum token lives only in an httpOnly cookie; never expose it to browser JS.
- API error messages are display-ready: show `message`, branch on `code`. Field errors via `FormError` + each field's `error` prop.
- Server actions that change data call `revalidatePath('/', 'layout')` so the browser page cache isn't stale (exception: see `features/properties/actions.ts`).
- Data without an API yet (money, bills, repairs) comes only from `src/features/dashboard/sample-data.ts` and is badged "Data contoh".

## Commands

```bash
npm run dev                                          # http://localhost:3000 (backend: php artisan serve on :8000)
npx tsc --noEmit
npm run lint
npm run build
node src/features/onboarding/room-numbers.check.ts   # room-number parser
node src/features/properties/room-plan.check.ts      # wizard room plan
```
Run tsc + lint after every change; check UI changes in the browser.

@AGENTS.md
