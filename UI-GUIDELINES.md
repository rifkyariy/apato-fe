# Apato UI guidelines

One rulebook so every screen uses the same sizes, type, spacing and corners.
**Grid:** everything sits on a **4px base, 8px rhythm**. Every size, gap, padding, radius and line height is a multiple of 4; prefer multiples of 8.
**Rule zero:** use a shared component or token (`src/styles/tokens.css`, `src/styles/components.css`). Any number not in the scales below is a bug.

---

## 1. Foundations

### 1.1 Type scale (7 steps)

| Token | Size / line height | Weight | Use |
|---|---|---|---|
| `xs` | **12 / 16** | 500–600 | captions, labels, table heads (uppercase +0.08em), chips, tags, badges |
| `sm` | **14 / 20** | 400–600 | body, rows, buttons, inputs, nav, form labels |
| `md` | **16 / 24** | 600 | card titles, dock titles, emphasized values |
| `lg` | **20 / 28** | 600 | section titles (`.h2`) |
| `xl` | **24 / 32** | 300 | panel headline, report numbers |
| `2xl` | **32 / 40** | 300 | page title on mobile, hero on mobile |
| `3xl` | **40 / 48** | 300 | page title, stat numbers, hero |

- Only 4 weights: **300** (big numbers and titles), **400** (body), **500** (nav, captions), **600** (labels, buttons, titles). Bold 700 is for tags only.
- Letter spacing: -0.04em at 32–40px, -0.01em at 16–20px, +0.08em on uppercase 12px. 0 otherwise.
- Units next to big numbers ("jt", "hari") use `sm` 14 in muted.
- Font: Plus Jakarta Sans. The "apato" wordmark only uses Intel One Mono. Use tabular numbers for money and tables.

### 1.2 Spacing scale (7 steps)

| Token | px | Use |
|---|---|---|
| `1` | **4** | icon ↔ tiny text, caption under a title |
| `2` | **8** | icon ↔ text in controls, chip rows, button groups, list items |
| `3` | **12** | field label ↔ input, table cell padding, tile padding |
| `4` | **16** | between fields, inside small cards, between cards in a grid |
| `6` | **24** | card padding, between page sections, dock padding |
| `8` | **32** | large card padding, auth panels |
| `12` | **48** | page hero padding, empty-state breathing room |

No 2, 6, 10, 14, 18, 20 or 22.

### 1.3 Radius scale (5 steps + round)

| Token | px | Use |
|---|---|---|
| `xs` | **4** | chart swatches, `kbd`, bar ends |
| `sm` | **8** | small icon buttons, menu options, chart bars |
| `md` | **12** | inputs, tiles, choice tiles, nav items, alerts, table rows on hover |
| `lg` | **16** | inner cards and tiles, dropdowns, toasts, empty states, kanban cards |
| `xl` | **24** | cards, sidebar, docks, hero, kanban columns |
| `pill` | 999 | buttons, chips, tags, segmented, search, toggles, progress bars |
| round | 50% | avatars, icon buttons, status dots |

**Nesting rule:** inner radius = outer radius − padding, rounded to the scale. For example card 24 → tile 16 → input 12.

### 1.4 Color

| Role | Token | Use |
|---|---|---|
| Primary | `--ap-primary` #3A4AFF | main buttons, active tab underline, links, selected, chart "masuk" |
| Primary soft | `--ap-primary-soft` #ECEEFF | selected tile bg, info alert |
| Ink | `--ap-ink` #141633 | text, dark buttons, active nav/segment, tags |
| Ink 2 | `--ap-ink-2` #4A4F63 | secondary text, inactive nav |
| Muted | `--ap-muted` #6B7087 | captions, labels, axis text |
| Background | `--ap-bg` #E7E9F2 | app background only |
| Surface | `--ap-surface` #FFF | cards, sidebar, docks, top-bar pills |
| Soft | `--ap-soft` #EEF1FA | inputs, chips, soft buttons, tiles |
| Subtle | `--ap-subtle` #F5F7FC | rows and tiles inside a card, hover |
| Line / strong | `--ap-line` · `--ap-line-strong` | dividers, tab rails |
| Success / warning / danger | `--ap-success*` · `--ap-warning*` · `--ap-danger*` (orange) | paid · due · late or destructive |
| Neutral | `--ap-neutral` | empty or inactive |

- Status colors are fixed: **lunas = success, belum = warning, telat = danger, kosong = neutral, perbaikan = primary**, always dot + text.
- Apato has no red; "bad" is the orange `--ap-danger`. Text contrast must be at least 4.5:1.

### 1.5 Elevation, icons, motion

- Cards are flat on `--ap-bg`. Shadow offsets and blurs sit on the 4/8 grid, and floating layers add a 1px hairline so their edge shows over white:

  | Token | Value | Use |
  |---|---|---|
  | `--ap-shadow-card` | `0 8px 24px` @ 8% | hover lift (cards, kanban), report pages, wizard sheets |
  | `--ap-shadow-pop` | 1px hairline + `0 8px 24px` @ 16% | toasts, small popovers, compact payout card |
  | `--ap-shadow-modal` | 1px hairline + `0 24px 64px` @ 22% | dropdowns, overlay docks, mobile drawer, payout card |

  No raw `box-shadow` values in feature CSS, except `inset` rings and 1–2px control bevels.
- Selected = `inset 0 0 0 2px var(--ap-primary)`.
- Icons: stroke 1.8 at **16** (inline), **20** (buttons, nav, icon buttons) and **24** (choice tiles, empty states).
- Motion: 150–250ms `ap-rise` for popovers; 800ms `growX` for bars; honor `prefers-reduced-motion`.

---

## 2. Component sizes

Control heights use 4 steps: **32 · 40 · 48 · 56**. Touch targets are at least 40px on desktop and 48px on mobile.

| Component | Height | Padding (y x) | Radius | Text | Notes |
|---|---|---|---|---|---|
| Button sm | 32 | 0 12 | pill | sm 14 / 600 | in tables, cards, docks |
| Button md | 40 | 0 16 | pill | sm 14 / 600 | default; primary · dark · ghost · soft · danger |
| Button lg | 48 | 0 24 | pill | md 16 / 600 | auth/wizard CTA |
| Dashed add | 40 | 0 16 | md 12 | sm 14 / 600 | "+ Tambah" inside lists |
| Icon button | 40 × 40 | – | round | icon 20 | small: 32 × 32, radius sm 8 |
| Input / select | 48 | 0 12 | md 12 | md 16 | label `sm` 14/600 above (gap 8), hint or error `xs` below (gap 4) |
| Select (`SelectField`) | 48 (pill 40) | 0 12 0 16 | md 12 · list lg 16 | md 16 · options sm 14 | custom listbox, never native `<select>`; options 40 high; check on selected; search box auto-on above 7 options (`searchable` to force); `variant="pill"` for toolbar filters |
| Textarea | min 96 | 12 12 | md 12 | md 16 | – |
| Search (top bar) | 48 | 0 16 | pill | sm 14 | fills the row; bell 40, avatar 40 |
| Toggle | 24 × 44 | – | pill | – | row: 12 vertical, divider on top |
| Choice tile | 72 | 12 8 | md 12 | xs 12 / 600 | icon 24; checked = primary-soft + 2px ring |
| Chip | 24 | 0 8 | pill | xs 12 / 600 | gap 4 to icon or dot |
| Tag | 24 | 0 8 | pill | xs 12 / 700 | ink, danger, accent |
| Badge "Data contoh" | 20 | 0 8 | pill | xs 12 / 600 | on every sample value |
| Status dot | 8 | – | round | – | always with text |
| Avatar | 40 (sm 32) | – | round | xs 12 / 600 | initials |
| Segmented | 40 (items 32) | 4 | pill | sm 14 / 600 | active = ink + white |
| Underline tabs | 40 | 8 0 | – | sm 14 / 600 | gap 24; active 2px primary |
| Property tab | 48 | 0 16 | lg 16 top | sm 14 / 600 | active = surface |
| Card | – | 24 | xl 24 | – | large: 32 |
| Stat card | – | 24 | xl 24 | label xs, value 3xl 40/300 | icon tile 32 × 32, radius sm 8 |
| Tile | – | 12–16 | md 12 / lg 16 | sm 14 | soft or subtle inside a card |
| Table row | 48 | 12 8 | – | sm 14 | head row 32, `xs` uppercase muted |
| Key–value row | 40 | 8 0 | – | sm 14 | label muted, value 600 |
| Alert | – | 12 16 | md 12 | sm 14 / 20 | 4 tones |
| Toast | – | 12 16 | lg 16 | sm 14 | ink, bottom center, max 440 |
| Empty state | min 200 (sm 144) | 24 | lg 16 | title md 16, text sm 14 | icon tile 48, radius md 12 |
| Dropdown | – | 8 | lg 16 | sm 14 | option 40, radius sm 8 |
| Dock | full | 24 | xl 24 | title md 16 | width 344; head = title + pin + close |
| Sidebar | full | 24 16 | xl 24 | sm 14 / 500 | width 248 (collapsed 80); item 40, radius md 12 |
| Kanban column / card | – | 12 / 16 | xl 24 / lg 16 | – | column width 280 |

---

## 3. Layout

- **Shell:** sidebar 248 · content · dock 344, gap **24**, outer padding **24** (16 under 900px).
- **Page order:** property tabs → `PageHead` (tag · title 3xl · caption · underline tabs | actions) → stats → main cards → lists. Sections are 24 apart.
- **Grids:** 4 → 2 → 1 columns by container width; gutter 16.
- **Content widths** snap to 8: max text measure 640, dropdown 360/560, toast 440.
- **Breakpoints:** 1600 (dock inline) · 900 (drawer sidebar) · 768 (page title 2xl 32) · 560 (cards stack).
- One primary button per area. Secondary actions are ghost on the page background and soft on white.

---

## 4. Empty states

- Every list, chart and stat that can be empty has a first-use state: `EmptyState` (icon · title · one sentence on what will appear · one action), or `–` for a stat.
- Positive "nothing to do" lists (no late bills, no open repairs) use `EmptyState tone="success"` with a calm icon (`BadgeCheckIcon`, `ShieldCheckIcon`): good news, not a missing feature.
- Empty states sit on `--ap-subtle`; the icon is a tilted tile on a soft halo with two sparkles (built in). Paired cards share height (`align-items: stretch`) and similar-length copy.
- Stat cards with no data: `StatCard empty="…"`, which shows a light-grey 0 with a one-line caption saying why (e.g. "Belum ada tagihan bulan ini").
- Charts with no data draw a ghost chart (faint grid + dashed sample line) with a small "Belum ada data" note (`LineChart emptyText`); donuts show an empty ring. Hide totals, legends and footers that would only read 0.
- Sample numbers exist only behind `NEXT_PUBLIC_SAMPLE_DATA=1` and always carry the "Data contoh" badge.

## 4b. Focus, selection and motion

- Never use a black (`--ap-ink`) outline or border for focus, hover or "selected". Use a soft blue ring: `box-shadow: inset 0 0 0 2px var(--ap-primary), 0 0 0 4px rgba(58, 74, 255, .18)` (selected) or `0 0 0 3px rgba(58, 74, 255, .25)` (focus-visible).
- Hover = subtle lift (shadow `0 4px 12px rgba(20, 22, 51, .08)` or slight brightness), not a border.
- Motion is smooth and short: transitions .15–.25s ease; attention pulses fade in and out with `cubic-bezier(.4, 0, .2, 1)`, never a hard blink.

## 5. Copy

- Indonesian, sentence case, short. Buttons are verbs: Simpan, Kirim pengingat, Tambah kamar; Batal to cancel.
- Money `Rp 1.250.000` (`formatRupiah`), stats `27,6 jt` (`formatJuta`), dates `1 Des 2026` (`formatDate`).
- Errors say the fix and sit under the field. Toasts are for results only.
- Sample data always has the "Data contoh" badge. Unbuilt actions use `SampleAction` ("Segera hadir").

## 6. Accessibility

Real `<button>`, `<a>` and `<label>`. Icon-only controls need `aria-label`. Keep a visible focus ring (2px). Never use color as the only signal. Use `aria-current` for active nav and `aria-pressed` for toggles such as pin.

## 7. Merge checklist

- [ ] Built from `components/ui`; no look-alike markup.
- [ ] Every font size is in **12 · 14 · 16 · 20 · 24 · 32 · 40**.
- [ ] Every gap or padding is in **4 · 8 · 12 · 16 · 24 · 32 · 48**.
- [ ] Every radius is in **4 · 8 · 12 · 16 · 24 · pill · round**.
- [ ] Every control height is in **32 · 40 · 48 · 56**.
- [ ] Every color is a token; inner radius < outer.
- [ ] Checked at 1440 · 1024 · 768 · 390.

## 8. Migration status

All CSS is migrated (2026-12-01). Every font size, radius, gap and padding is on the scales above, and colors use tokens.
The table below stays as the mapping for any old value that comes back.
Deliberate exceptions, all decorative:
- hatch/stripe pattern shades (`#5563ff`, `#e8ecf7`, `#f4f6fc`, `#f7f8fc`)
- the payout card's EMV chip gold
- toast icon tints on the dark toast
- the dark-button hover `#262a52`
- 1px borders and the −1px tab underline offset



| Now | Becomes |
|---|---|
| font 9, 10, 11 | 12 |
| font 12.5, 13 | 12 (meta) or 14 (body) |
| font 15 | 16 (inputs, emphasis) or 14 (body) |
| font 17, 18 | 16 (card title) or 20 (section) |
| font 22, 26, 28, 30 | 24 |
| font 34, 48, 56 | 32 or 40 |
| spacing 2, 6 | 4 or 8 |
| spacing 10, 14 | 8 or 12 / 16 |
| spacing 18, 20, 22 | 16 or 24 |
| radius 2, 3, 6, 7, 9, 10 | 4 or 8 |
| radius 14 | 12 or 16 |
| radius 18, 20 | 16 |
| radius 22, 28 | 24 |
| heights 26, 36, 44, 52 | 24, 32, 40, 48 |
| hard-coded hex (`#ff6a1a`, `#17a05a`, `#f2f4fa`, `#dce1f1`, `#c3c8dc`, `#fff1ea` …) | the matching token |
