# IEEE INSAT SB App — Design System

The design system for the IEEE INSAT Student Branch app: one app for every subunit's events, tickets, attendance, points, open calls and admin tools.
Every value below is the one used in the design canvas. Build from these tokens; don't eyeball new values.

- **Platform:** mobile first. Frame 390 × 844 (iPhone 14/15 class).
- **Look:** clean light UI on a cool grey ground. IEEE blue is the action color. Deep navy marks "serious" surfaces (ticket, admin, hero). Each subunit's color appears only as a labelled accent.
- **Principles:** one branch first (the feed is shared and subunits are filters); every point is explainable (show where a number comes from); same facts for everyone (rankings and reviews show identical fields per person).

---

## 1. Color tokens

### 1.1 Brand

| Token | Hex | Use |
|---|---|---|
| `color.brand.primary` | `#00629B` | IEEE blue: primary buttons, links, active nav, selected states, focus border |
| `color.brand.primary-pressed` | `#004E7C` | Pressed primary, buttons on blue hero |
| `color.brand.primary-ring` | `#0A77B5` | Decorative ring on blue hero |
| `color.brand.sky` | `#38BDF8` | Progress fill on dark, ticket timeline, scanner check-out accent |
| `color.brand.tint` | `#E0F2FE` | Blue tint bg (SB tag, avatar bg, icon tiles) |
| `color.brand.tint-soft` | `#F0F9FF` | Info card bg, selected card bg, unread notification bg |
| `color.brand.tint-border` | `#BAE6FD` | Border of info cards |
| `color.brand.on-tint-strong` | `#0C4A6E` | Headline text on blue tint |
| `color.brand.on-tint` | `#075985` | Body text on blue tint |
| `color.brand.on-tint-icon` | `#0369A1` | Icons and initials on blue tint |

### 1.2 Navy (dark surfaces)

Used for the welcome screen, ticket screen, featured hero card, TSYP position card and every admin header.

| Token | Hex | Use |
|---|---|---|
| `color.navy.900` | `#071A2C` | Dark background, admin header, hero card |
| `color.navy.800` | `#0E2A42` | Card on dark (ticket attendance block) |
| `color.navy.700` | `#12304A` | Buttons and tiles on dark |
| `color.navy.600` | `#1E3A52` | Progress track on dark, secondary tag on dark |
| `color.navy.500` | `#24425E` | Inactive timeline bar |
| `color.navy.400` | `#2B4560` | Border / outline button on dark |
| `color.navy.dashed` | `#3B5B78` | Dashed demo button on dark |
| `color.on-navy.primary` | `#FFFFFF` | Primary text on dark |
| `color.on-navy.secondary` | `#CFE3F5` | Secondary text on dark |
| `color.on-navy.body` | `#B8C7D6` | Body copy on dark |
| `color.on-navy.muted` | `#9FB3C8` | Muted labels on dark |

### 1.3 Scanner (camera UI)

| Token | Hex |
|---|---|
| `color.scan.bg` | `#0B0F14` |
| `color.scan.viewfinder` | `#151B22` |
| `color.scan.surface` | `#1F2933` |
| `color.scan.border` | `#3E4C59` |
| `color.scan.muted` | `#9AA5B1` |
| `color.scan.body` | `#CBD2D9` |
| `color.scan.in` | `#22C55E` (check-in mode accent) |
| `color.scan.out` | `#38BDF8` (check-out mode accent) |
| `color.scan.ok-bg` / `ok` | `#14532D` / `#22C55E` |
| `color.scan.warn-bg` / `warn` | `#713F12` / `#FACC15` |
| `color.scan.err-bg` / `err` | `#7F1D1D` / `#F87171` |

### 1.4 Neutrals (slate)

| Token | Hex | Use |
|---|---|---|
| `color.ink` | `#0B1220` | Primary text, dark chips ("All" filter, reviewer chips) |
| `color.text.secondary` | `#334155` | Form labels, body on white, inactive chip text |
| `color.text.body` | `#475569` | Paragraph copy, secondary buttons |
| `color.text.muted` | `#64748B` | Meta lines, captions, inactive nav, overlines |
| `color.icon.muted` | `#94A3B8` | Chevrons, drag handles, dashed "add" borders |
| `color.border.input` | `#CBD5E1` | Inputs, outline buttons, dashed upload zones |
| `color.border.hairline` | `#E2E8F0` | Card borders, dividers, nav top border |
| `color.fill.subtle` | `#F1F5F9` | Date blocks, stat chips, segmented track, neutral pill |
| `color.bg.app` | `#F3F6F9` | App background |
| `color.fill.disabled` | `#F8FAFC` | Locked / read-only input |
| `color.surface` | `#FFFFFF` | Cards, sheets, nav, inputs |

### 1.5 Semantic

| Role | Text / solid | Strong text | Background | Border |
|---|---|---|---|---|
| Success | `#15803D` | `#166534`, `#14532D` | `#DCFCE7`, `#F0FDF4` | `#BBF7D0` |
| Warning | `#B45309` | `#92400E`, `#78350F` | `#FEF3C7`, `#FFFBEB` | `#FDE68A` (solid `#F59E0B`) |
| Danger | `#B91C1C` | — | `#FECACA` (border) | — |
| Badge (unread count) | `#DC2626` bg, `#FFFFFF` text, 2px white ring | | | |
| Quota line | `#9A3412` text | | `#FFF7ED` | `#FDBA74` dashed |

Rules:
- Points earned are always success (`+10`). Points lost are danger (`−5`). Points that didn't count are muted (`0`).
- Seats left: ≥10 → success, 1–9 → warning ("Only 4 seats left"), 0 → danger ("Full · join waitlist").

### 1.6 Subunit palette

Each host has a **solid** (chips, tiles, headers) and a **tint** (tag background). Tag text uses the solid on the tint. Never use a color without its name next to it.

| Host | Solid | Tint | Dark (on-solid buttons) |
|---|---|---|---|
| SB Board | `#00629B` | `#E0F2FE` | `#004E7C` |
| CS | `#C2410C` | `#FFEDD5` | `#9A3412` (ring `#EA580C`) |
| RAS | `#0F766E` | `#CCFBF1` | — |
| IAS | `#4338CA` | `#E0E7FF` | — |
| PES×PELS | `#A16207` | `#FEF3C7` | — |
| AESS | `#1D4ED8` | `#DBEAFE` | — |
| SIGHT | `#15803D` | `#DCFCE7` | — |
| EMBS | `#BE123C` | `#FFE4E6` | — |
| WIE | `#7E22CE` | `#F3E8FF` | — |

White text passes 4.5:1 on every solid. Solid-on-tint tag text passes for 10.5px bold labels.

---

## 2. Typography

### 2.1 Families

| Token | Family | Weights | Use |
|---|---|---|---|
| `font.display` | **Space Grotesk** | 500, 600, 700 | Screen titles, hero titles, big numbers (score, rank, dates, stats) |
| `font.ui` | **Inter** | 400, 500, 600, 700 | Everything else |
| `font.mono` | **JetBrains Mono** | 500 | Ticket codes (`TKT-7F3K-92QX`) |

Fallbacks: `system-ui, sans-serif` / `monospace`.
Google Fonts: `Inter:wght@400;500;600;700`, `Space+Grotesk:wght@500;600;700`, `JetBrains+Mono:wght@500`.

### 2.2 Type scale

| Token | Size / line height | Weight | Family | Letter-spacing | Used for |
|---|---|---|---|---|---|
| `type.score` | 46 / 1.0 | 700 | Display | 0 | Activity score |
| `type.rank` | 36 / 1.0 | 700 | Display | 0 | TSYP position |
| `type.hero` | 34 / 1.1 | 700 | Display | −0.5 | Welcome headline |
| `type.title-xl` | 30 / 1.2 | 700 | Display | −0.4 | Sign in |
| `type.title-l` | 28 / 1.1 | 700 | Display | −0.4 | Sign up, event detail hero |
| `type.call-title` | 26 / 1.12 | 700 | Display | 0 | Open call hero |
| `type.title-m` | 24 / 1.2 | 700 | Display | −0.3 | Home, Activity, admin dashboard greeting |
| `type.title-s` | 22 / 1.2 | 700 | Display | 0 | Notifications, TSYP, Profile, sheet title, hero card title |
| `type.title-xs` | 20 / 1.2 | 700 | Display | 0 | Form screen headers, ticket event title |
| `type.stat` | 18–24 / 1.1 | 700 | Display | 0 | Stat tiles, date block day |
| `type.section` | 16–17 / 1.3 | 700 | UI | 0 | Section headings ("Coming up across the branch") |
| `type.card-title` | 15 / 1.3 | 600 | UI | 0 | Event card title |
| `type.lead` | 15 / 1.5 | 400 | UI | 0 | Intro paragraphs |
| `type.body` | 14 / 1.55 | 400 | UI | 0 | Body copy, inputs (14–15) |
| `type.button` | 15–16 / 1 | 600 | UI | 0 | Primary buttons |
| `type.row` | 13.5 / 1.4 | 600 | UI | 0 | List rows, notification text |
| `type.label` | 13 / 1.3 | 600 | UI | 0 | Form labels, chip text, link buttons |
| `type.meta` | 12.5 / 1.45 | 400 | UI | 0 | Meta lines, helper copy |
| `type.small` | 12 / 1.45 | 400–600 | UI | 0 | Secondary meta, footnotes |
| `type.caption` | 11.5 / 1.3 | 600–700 | UI | 0 | Pills, stat captions |
| `type.nav` | 11 / 1 | 500 (active 700) | UI | 0 | Bottom nav labels |
| `type.overline` | 10.5–11 / 1 | 700 | UI | 0.5–0.6 | UPPERCASE tags and group labels ("CS · WORKSHOP", "TODAY") |
| `type.code` | 14 / 1 | 500 | Mono | 1.5 | Ticket code |

Text color pairs: titles `ink`, body `text.body`, meta `text.muted`, labels `text.secondary`.

---

## 3. Spacing

Base unit **2px** (the 4-step is preferred). Scale:

| Token | px | Typical use |
|---|---|---|
| `space.0.5` | 2 | Title → subtitle |
| `space.1` | 4 | Icon-to-label in nav, tight stacks |
| `space.1.5` | 6 | Chip gaps, label → input |
| `space.2` | 8 | Grid gaps, button stacks |
| `space.2.5` | 10 | Icon → text in rows |
| `space.3` | 12 | Card list gap, row gap |
| `space.3.5` | 14 | **Card padding**, form field gap |
| `space.4` | 16 | Section gap inside screens, form section gap |
| `space.4.5` | 18 | Card padding (hero), header bottom |
| `space.5` | 20 | **Screen side padding** |
| `space.5.5` | 22 | Section top margin |
| `space.6` | 24 | Onboarding side padding, hero padding |
| `space.7` | 28 | Bottom safe padding |
| `space.8` | 32 | Onboarding bottom padding, large title gap |
| `space.12` | 48 | Welcome headline offset |
| `space.14` | 56 | **Top safe area** (52 under a colored hero) |

Layout constants:
- Screen padding: **20** (onboarding: **24**).
- Top inset: **56**.
- Bottom inset: **28–32**. Sticky bottom bar padding is `14 20 30`.
- Bottom nav height **84** (includes 18 bottom padding). Scroll content gets **110** bottom padding under the nav.
- List rows: 10–12 vertical, 14 horizontal padding.

---

## 4. Radius

| Token | px | Use |
|---|---|---|
| `radius.xs` | 3 | Progress bars (5 for 10px bars) |
| `radius.sm` | 6 | Tags / overline labels |
| `radius.md` | 10 | Small buttons, segmented inner, stat chips |
| `radius.lg` | 12 | Inputs, icon buttons, list icon tiles |
| `radius.xl` | 14 | Primary buttons, stat tiles, date blocks, quick-action tiles |
| `radius.2xl` | 16 | Info banners, compact cards |
| `radius.3xl` | 18 | **Cards and form sections** |
| `radius.hero` | 20 | Hero / score cards |
| `radius.ticket` | 22 | Ticket |
| `radius.viewfinder` | 24 | Scanner camera area |
| `radius.sheet` | 26 | Bottom sheet top corners |
| `radius.pill` | 999 | Chips, status pills |
| `radius.avatar` | 50% / 20 | Round avatars. Profile avatar is a 64px squircle with r 20 |

---

## 5. Borders, elevation, effects

- **Card:** `1px solid #E2E8F0`, no shadow. The design is flat on purpose.
- **Input:** `1px solid #CBD5E1`. Focus: `1.5px solid #00629B`.
- **Selected card or option:** `2px solid #00629B` on a `#F0F9FF` background. Accepted / correct uses `2px solid #15803D` on `#F0FDF4`.
- **Dashed "add" / upload zones:** `1–1.5px dashed #CBD5E1` (upload) or `#94A3B8` (add chip).
- **Segmented active thumb:** white with `box-shadow: 0 1px 2px #CBD5E1`. This is the only shadow.
- **Underline tab:** `box-shadow: inset 0 -2px 0 #00629B`.
- **Hero decoration:** one large ring (border 18–28px) in a lighter shade of the hero color, partly off-canvas. No gradients.
- **Ticket perforation:** two 20px circles in the page color at the card edges, plus a `2px dashed #CBD5E1` line.
- **Disabled:** opacity 0.45 or a `#E2E8F0` fill with `#64748B` text. Declined items: opacity 0.6.

---

## 6. Sizing

| Element | Size |
|---|---|
| Minimum touch target | **44 × 44** |
| Primary button | h **54** (52 in sticky bars), full width or 2fr |
| Secondary / outline button | h 44–52 |
| Small action button | h 36–40 |
| Input / select | h **46** (48 sign-up, 52 sign-in) |
| Textarea | 2–4 rows, padding 10 12 |
| Filter chip | h **36**, padding 0 14 |
| Toggle chip (sign-up) | h 40 |
| Small chip | h 32–34, padding 0 11–12 |
| Icon button | **44 × 44**, r 12 |
| Icon tile in lists | 36–44, r 10–14 |
| Date block | 52 wide (44–46 compact), r 14 |
| Avatar | 32 / 36 / 38 / 40 / 64 |
| Icons | **18–22px**, viewBox 24, `stroke-width: 2` (2.5–3 for checkmarks), round caps and joins |
| Bottom nav | h 84, 4 equal columns, icon 22 |
| QR code | 190 × 190 with a 1-module quiet zone |
| Barcode | 300 × 96 |
| Progress bar | h 6 (light), h 10 (stacked / ranking) |

---

## 7. Components

### Buttons
- **Primary:** `#00629B` bg, white, 600, r 14, h 54.
- **Primary on dark:** `#FFFFFF` bg, `#071A2C` text.
- **Outline:** white bg, `1px #CBD5E1`, ink text, 600.
- **Outline on dark:** transparent, `1px #2B4560`, white text.
- **Destructive outline:** white bg, `1px #FECACA`, `#B91C1C` text.
- **Text link:** `#00629B`, 600, 13px.
- **Demo / prototype:** transparent, `1px dashed #3B5B78`, `#CFE3F5`.

### Inputs
- **Field:** label above (13/600 `#334155`, gap 6). Field h 46, r 12, padding 0 12–14, 14–15px text.
- **Leading icon:** 18px, `#64748B`, gap 10.
- **Helper text:** 11.5–12, `#64748B`.
- **Locked field:** `#F8FAFC` bg, `#E2E8F0` border, lock icon on the right.
- **Checkbox / radio:** 18–20px, `accent-color: #00629B`. Each row is a ≥44px label.

### Chips
- **Subunit filter:** inactive is white with a `#E2E8F0` border and `#334155` text. Active is the subunit solid with white text. "All" uses ink.
- **Multi-select toggle:** an active chip shows a 14px check before its label.
- **Type tabs:** text only, 13/600. Active is `#00629B` with an inset 2px underline.

### Tags (overline labels)
- 10.5/700, letter-spacing 0.5, padding 4 8, r 6.
- Subunit tint bg + solid text, e.g. `CS · WORKSHOP`.

### Status pills
11–11.5/700, padding 4 9, r 999.

| Status | Bg | Text |
|---|---|---|
| Confirmed / Accepted / Published / In room | `#DCFCE7` | `#166534` |
| Under review / Not arrived / New | `#FEF3C7` | `#92400E` |
| Shortlisted / Closed / Left early | `#E0F2FE` | `#075985` |
| Draft / Not selected / Declined | `#F1F5F9` | `#475569` |
| Live | dot `#DC2626` + `#B91C1C` text | — |

### Cards
- **Event card:** white, r 18, border hairline, padding 14, gap 14. Left: date block (`#F1F5F9`, month 11/700 muted, day 22/700 display). Right: tag → title (15/600) → meta (12.5 muted) → seats line (12/600, semantic color).
- **Achievement card:** same shell with a 52px amber award tile (`#FEF3C7` / `#92400E`).
- **Open call card:** white, `1.5px #00629B` border, 44px blue icon tile, overline in blue.
- **Featured hero:** navy, r 20, padding 18, decorative ring, two tags, 22px display title, progress bar (`#1E3A52` track, `#38BDF8` fill).
- **Info banner:** blue `#F0F9FF` / `#BAE6FD` or amber `#FFFBEB` / `#FDE68A`, r 14–16, padding 12–14, 18px leading icon.
- **Form section:** white, r 18, padding 14, gap 12–14, heading 14/700.

### Lists
- **Grouped list:** white container with r 18 and a hairline border. Rows are separated by `1px #E2E8F0` top borders, padding 11–12 × 14.
- **Group label:** overline, `#64748B`, margin 18–20 top, 8 bottom.

### Navigation
- **Member bottom nav:** Home · Tickets · Activity · Profile.
- **Admin bottom nav:** Dashboard · Events · Points · Team.
- **Nav styling:** active is `#00629B` 700, inactive `#64748B` 500, white bg, hairline top border.
- **Back button:** 44px square, r 12. On light screens it's white with a hairline border; on dark it's `#12304A`; on a colored hero it's the darker shade.
- **Admin header:** navy `#071A2C` band with a role pill (`ADMIN · CS CHAPTER`) in the host's solid color. This is how admins know they're in admin mode.

### Segmented control
- **Track:** `#F1F5F9`, r 12, padding 4, gap 4.
- **Thumb:** white, r 9, with the small shadow.
- **On dark:** track `#1F2933`, active thumb is the mode accent.

### Ticket
- **Screen:** navy page with a white card (r 22).
- **Top:** tag + "Confirmed", title, then a 3-column date / time / room grid.
- **Middle:** perforation, a QR / barcode toggle, the code, the mono ticket ID, and the hint "scan when you arrive and when you leave".
- **Below:** attendance block on `#0E2A42`, a 3-step bar (Registered → Checked in → Checked out) in sky / `#24425E`, and a status pill.

### Bottom sheet
- **Shape:** white, r 26 26 0 0, grab handle 40 × 5 in `#CBD5E1`, padding 10 20 30.
- **Behind it:** a dimmed backdrop in the host's dark shade.

### Timeline (application status)
- **Dots:** 22px. Done is solid success with a check; current is a 3px amber ring; future is a 2px `#CBD5E1` ring.
- **Connector:** 2px, 22px tall.

---

## 8. Iconography

- Line icons in the Lucide style: 24 viewBox, 2px stroke, round caps and joins, `currentColor`.
- Sizes: 22 (nav), 20 (buttons, headers), 18–19 (rows, tiles), 13–16 (inline).
- Core set: home, ticket, trophy, user, bell, search, calendar, map-pin, clock, users, user-plus, scan, log-in, log-out, check, chevron-left/right, share, bookmark, mail, lock, shield-check, info, zap, award, upload, image, grip, plus, x, layout-dashboard.
- Decorative icons get `aria-hidden="true"`. Icon-only buttons get an `aria-label`.
- No emoji anywhere.

---

## 9. Layout & screens

| # | Screen | Frame | Interactive |
|---|---|---|---|
| 01 | Welcome | 390 × 844 | — |
| 02 | Sign in | 390 × 844 | — |
| 03 | Create account | 390 × 1040 | subunit chips |
| 04 | Home feed | 390 × 844 (scrolls) | subunit + type filters |
| 05 | Event details | 390 × 1040 | — |
| 06 | Register (sheet) | 390 × 844 | — |
| 07 | Ticket | 390 × 844 | QR / barcode, scan demo |
| 08 | Notifications | 390 × 844 | — |
| 09 | My activity & points | 390 × 1000 | — |
| 10 | TSYP ranking | 390 × 1240 | — |
| 11 | Profile | 390 × 844 | — |
| 14 | Admin dashboard | 390 × 1040 | — |
| 15 | Create event | 390 × 2000 | type, co-hosts |
| 16 | Add contribution points | 390 × 1540 | members, category |
| 17 | Points rules & audit log | 390 × 1640 | — |
| 18 | Team & admin access | 390 × 1360 | — |
| 19 | Ticket scanner | 390 × 844 | mode, scan results |
| 20 | Live attendance | 390 × 844 | — |
| 21 | Open call | 390 × 1460 | position picker |
| 22 | Application form | 390 × 1440 | — |
| 23 | My applications | 390 × 880 | — |
| 24 | Admin: open a call | 390 × 2020 | — |
| 25 | Admin: review applicants | 390 × 1360 | tabs, accept / shortlist / decline |

Frames taller than 844 are scrolling screens shown at their full length.

Screen recipe (light):
1. 56 top inset.
2. Header row: back button + title, or greeting + bell.
3. Content in 20px gutters, sections 16–22 apart.
4. A sticky bottom bar (primary action) **or** the bottom nav, never both.

---

## 10. Points rules (shown in the UI)

| Source | Item | Points |
|---|---|---|
| Attendance (scans) | Workshop or training, ≥80% attended | +10 |
| | Hackathon or competition | +25 |
| | Branch gathering | +5 |
| | No-show without cancelling 24 h before | −5 |
| Contributions (admins) | Event lead or coordinator | +25 |
| | Trainer or speaker | +20 |
| | Organizing team member | +15 |
| | Design, media or communication | +10 |
| | Setup, logistics or cleaning the local | +5 |
| Positions (per semester: Aug–Dec, Jan–Jul; SB approval) | SB executive board | +40 |
| | Subunit chair or secretary | +30 |
| | Committee member | +20 |

TSYP tie-breakers: hours in the room, then show-up rate.

---

## 11. Accessibility

- Text contrast ≥ 4.5:1 (≥ 3:1 at 24px+). Muted text is `#64748B`, never lighter, on white or `#F3F6F9`.
- Subunit colors always come with their name. Status always comes with a word, never color alone.
- Real `<button>`, `<a href>`, `<input>` + `<label>`. Toggles use `aria-pressed`. Radios use `role="radio"` / `aria-checked`. Tabs use `role="tab"` / `aria-selected`.
- Touch targets ≥ 44px. Toggle rows are full-width labels.
- No fake status bars; the top inset reserves the space instead.

---

## 12. CSS variables

```css
:root {
  /* brand */
  --brand: #00629B; --brand-pressed: #004E7C; --sky: #38BDF8;
  --brand-tint: #E0F2FE; --brand-tint-soft: #F0F9FF; --brand-tint-border: #BAE6FD;
  --brand-on-tint-strong: #0C4A6E; --brand-on-tint: #075985;

  /* navy */
  --navy-900: #071A2C; --navy-800: #0E2A42; --navy-700: #12304A;
  --navy-600: #1E3A52; --navy-500: #24425E; --navy-400: #2B4560;
  --on-navy: #FFFFFF; --on-navy-2: #CFE3F5; --on-navy-3: #B8C7D6; --on-navy-muted: #9FB3C8;

  /* neutrals */
  --ink: #0B1220; --text-2: #334155; --text-body: #475569; --text-muted: #64748B;
  --icon-muted: #94A3B8; --border-input: #CBD5E1; --border: #E2E8F0;
  --fill-subtle: #F1F5F9; --bg: #F3F6F9; --fill-disabled: #F8FAFC; --surface: #FFFFFF;

  /* semantic */
  --success: #15803D; --success-strong: #166534; --success-bg: #DCFCE7; --success-border: #BBF7D0;
  --warning: #B45309; --warning-strong: #92400E; --warning-bg: #FEF3C7; --warning-border: #FDE68A;
  --danger: #B91C1C; --badge: #DC2626;

  /* subunits: solid / tint */
  --sb: #00629B;   --sb-tint: #E0F2FE;
  --cs: #C2410C;   --cs-tint: #FFEDD5;
  --ras: #0F766E;  --ras-tint: #CCFBF1;
  --ias: #4338CA;  --ias-tint: #E0E7FF;
  --pes: #A16207;  --pes-tint: #FEF3C7;
  --aess: #1D4ED8; --aess-tint: #DBEAFE;
  --sight: #15803D; --sight-tint: #DCFCE7;
  --embs: #BE123C; --embs-tint: #FFE4E6;
  --wie: #7E22CE;  --wie-tint: #F3E8FF;

  /* type */
  --font-display: 'Space Grotesk', system-ui, sans-serif;
  --font-ui: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  /* spacing */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-3-5: 14px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-7: 28px; --space-8: 32px;
  --inset-top: 56px; --gutter: 20px;

  /* radius */
  --r-sm: 6px; --r-md: 10px; --r-lg: 12px; --r-xl: 14px; --r-2xl: 16px;
  --r-card: 18px; --r-hero: 20px; --r-ticket: 22px; --r-sheet: 26px; --r-pill: 999px;

  /* sizes */
  --touch: 44px; --btn-h: 54px; --input-h: 46px; --chip-h: 36px; --nav-h: 84px;
}
```
