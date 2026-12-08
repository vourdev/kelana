# Tripzo: Reconstruction & Layout Refinement

> **Rebranded to Kelana on 2026-12-08.** This document records the original Tripzo reconstruction. For the current identity see [BRAND.md](BRAND.md); for image sources see [ASSETS.md](ASSETS.md).

This rebuild recreates the reference site, https://tripzo-yt.netlify.app/, from the supplied assets. The visual identity is unchanged. The work went into layout proportions, consistency and behaviour.

**Category A (kept as-is):** brand, theme, color palette, typography (Boldonse + Inter + Georgia quote), original photos and video, content hierarchy, component identity.
**Category B (refined):** spacing, container widths, section and card heights, alignment, breakpoints, interaction bugs.

Stack: vanilla HTML/CSS/JS, no build step, no new dependencies. To run it: `python3 -m http.server 5173`, then open http://127.0.0.1:5173/. The destination page loads `data.json` with `fetch`, so it needs to be served over http, not opened as a `file://` URL.

---

## 1. Defects found in the reference and how they were fixed

| # | Reference issue | Fix |
|---|---|---|
| 1 | The nav container used `padding: 0 2rem` while content used `1rem`, so the logo sat 16px left of every content edge | One `.container` (max 1200px, gutter `clamp(1rem,4vw,2rem)`) is shared by the nav, hero form, hero info and all sections. Measured result: logo x = form x = section x at all 3 viewports |
| 2 | On the scrolled (white) navbar, the "Contact Us" pill was white on white | The scrolled CTA switches to accent background with white text |
| 3 | At 769–992px the desktop menu was hidden but the mobile menu was unstyled: the hamburger opened nothing and "Contact Us" floated mid-bar | The bottom-sheet menu applies at ≤992px. It has a backdrop, Esc / backdrop / link close, body scroll lock, `aria-expanded`, and a `<button>` hamburger |
| 4 | The h1 started 12px below the 80px nav. The hero top was cramped and the bottom loose | The hero is a flex column with the nav offset plus a 48px gap. The h1 size also scales with viewport height (`min(6vw, 9.5svh)`), so short laptop screens stay balanced |
| 5 | `-webkit-line-clamp` cut real copy short with "…" (popular intro, section intros, the testimonial quote) | Clamps removed from all copy. A 2-line clamp is kept only on card descriptions over photos |
| 6 | Collapsed FAQ items kept about 24px of hidden padding, and the question text sat off-centre next to the icon | `min-height:0` on the answer wrapper makes the `0fr` row collapse fully. The question is centred. Collapsed items are 86px, and the open item expands smoothly |
| 7 | Nav anchors `#home #places #about #faq #app #contact`, `#explore` and `#main-content` pointed to IDs that don't exist | IDs added. Automated check: 0 unresolved `href="#…"` links |
| 8 | On mobile, "Show More" was visible because a `:has()` rule beat the hide rule, but the carousel already showed every card, so the button did nothing | Hidden on mobile. Desktop toggles Show More / Show Less with `aria-expanded` |
| 9 | The footer divider was 90% wide and didn't line up with the container | Replaced with a full-width border on the footer bottom row |
| 10 | Uneven rhythm: 5rem everywhere, but a 5rem gap above the testimonial CTA and 1rem + 2.5rem between filters and search | Spacing scale plus `--section-y`, `--header-gap` and `--title-gap` tokens (see §3) |
| 11 | "Zuno" in the testimonial, undefined `--color-text` variable, 404 favicon links | Changed to "Tripzo", the variable replaced, and the dead favicon links removed |
| 12 | Filter / card mismatch: Indonesia and China cards had no filter | Indonesia and China chips added. Australia, UAE, Russia and USA are kept as in the reference and show the "No Places Found" state (per the client's decision) |
| 13 | Popular bento rows had different heights | `grid-auto-rows: clamp(260px, 24vw, 320px)`: every row is 320px at desktop |
| 14 | Centered section intros ended in single-word orphan lines, and long h2s left orphan words ("SAYING") | `text-wrap: balance` on h2 and on centered intros, which are 680px max |
| 15 | Destination gallery downloaded full-size Pexels originals (several MB each) | `destination.js` requests `?auto=compress&cs=tinysrgb&w=900` from the Pexels CDN. `data.json` is unchanged |

Other improvements:
- Cards are real links (`destination.html?place=…`, with a `data-place` key), so they work without JS and open in a new tab.
- Place and popular cards use `<img loading="lazy" alt>` with `object-fit: cover` instead of inline `background-image`.
- Focus-visible outlines, `aria-pressed` on the filter chips, ARIA wiring on the FAQ, and a visually hidden label for the search field.
- `prefers-reduced-motion` support: bounce, fades and video autoplay stop.
- Drag-scrolling the filter chips no longer triggers a click on release. The edge fade only shows when the chips overflow.

## 2. Asset map

| Asset | Used in |
|---|---|
| `hero-video.mp4` (1920×1080) | Hero background |
| `kashmir`, `manali`, `ooty`, `puducherry`, `tokyo`, `bali` .jpg | Popular bento (4 shown, 6 after Show More) |
| `bali`, `berlin`, `london`, `tokyo`, `wuhan`, `kashmir`, `manali`, `ooty` .jpg | Places grid (6 shown, 8 after View More) |
| `testimonial-place-tokyo.jpg` + `client-adom.jpg` | Testimonial |
| `data.json` (9 destinations; local jpg + remote Pexels/Picsum) | `destination.html` gallery |
| `kshmir.jpg` (1920×2400) | **Unused.** The reference doesn't use it either. Kept in place |

## 3. Design tokens (`assets/css/style.css` `:root`)

| Group | Tokens |
|---|---|
| Color | `--color-accent #3d61fb`, `--color-accent-hover #2a4ec7`, `--color-background #fff`, `--color-background-secondary #f4f7fa`, `--color-text-primary #1a1a1a`, `--color-text-secondary #555`, `--color-muted #999`, `--color-border #e0e0e0`, `--color-chip #f0f0f0`, `--color-star #ffa500` |
| Layout | `--container-width 1200px`, `--gutter clamp(1rem,4vw,2rem)`, `--navbar-height 80px` (64px ≤768) |
| Spacing | `--space-1…9` = 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96px. `--section-y clamp(4rem,8vw,6rem)`, `--header-gap 3rem` (2rem ≤768), `--title-gap 1rem`, `--grid-gap 1rem` |
| Type | `--fs-h1 clamp(2.5rem, min(6vw,9.5svh), 5rem)`, `--fs-h2 clamp(1.75rem,3.2vw,2.5rem)`, `--fs-h3-card clamp(1.5rem,2.4vw,2rem)` |
| Radius | `--radius-sm .75rem` (FAQ, gallery), `--radius-md 1.25rem` (cards), `--radius-lg 1.5rem` (form, menu), `--radius-pill 2rem` |
| Shadow | `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--shadow-accent` |

Shared primitives: `.container`, `.section`, `.section-header`, `.section-title`, `.section-text`, `.section-actions`, `.btn`, `.card-img`, `.card-overlay`, `.card-arrow`, `.store-btn`.

Breakpoints:
- **≤992**: hamburger menu, 2×2 booking form, 2-column places, stacked testimonial, 6-column footer.
- **≤768**: stacked booking form, popular carousel, 2-column footer.
- **≤600**: 1-column places, full-width store buttons, 1-column gallery.

## 4. Screenshot comparison

All screenshots are in `docs/screenshots/{reference,build}/`, with matching names at 1440×900 (`desktop-*`), 820×1180 (`tablet-*`) and 390×844 (`mobile-*`). `*-00-fullpage.jpg` is the whole page, and `01`–`06` are the sections. `build/state-*` and `build/destination-*` show interaction states.

Section heights in px (reference → build):

| Section | Desktop 1440 | Tablet 820 | Mobile 390 |
|---|---|---|---|
| Hero | 900 → 900 | 1180 → 1180 | 1144 → 1153 |
| Popular | 1085 → 1191 | 1085 → 979 | 896 → 837 |
| Places | 1367 → 1482 | 1733 → 1799 | 2885 → 2501 |
| Testimonial | 1067 → 1060 | 1402 → 1045 | 1248 → 1169 |
| FAQ | 779 → 805 | 779 → 676 | 732 → 703 |
| App | 392 → 409 | 392 → 332 | 508 → 480 |
| Footer | 418 → 442 | 619 → 636 | 1256 → 981 |
| **Page** | **6009 → 6287** | **7189 → 6647** | **8669 → 7823** |

- **Desktop** grows slightly. Section padding goes from 80px to 96px, the popular intro is no longer cut off, and place cards are slightly portrait (1:1.05) to show the photos better.
- **Tablet** shrinks by 542px: section padding scales with `--section-y`, and the testimonial uses a 5:4 image when stacked.
- **Mobile** shrinks by 846px: place cards are 4:3.4 instead of a 350px fixed height, and the footer uses 2 columns instead of 1.

Horizontal overflow is 0 at all three viewports.

## 5. QA performed (ego-browser, local build)

- Nav: transparent over the hero, then solid after 50px of scroll with the accent CTA visible. Hamburger at 820px and 390px opens the sheet, and Esc closes it. A menu link closes the sheet and lands at the section top under the nav.
- Filters: all 11 chips checked. India → Kashmir, Manali, Ooty. Indonesia → Bali. China → Wuhan. Australia, UAE, Russia and USA → empty state.
- Search: "tok" → Tokyo. "india" → 3 cards.
- View More reveals 8 cards and hides the button. Show More / Show Less toggles 4 ↔ 6 cards.
- FAQ: only one item is open at a time and `aria-expanded` stays in sync.
- Booking form: "India" → fills the places search, filters to 3 cards and scrolls to Places.
- Newsletter: an invalid address shows an error. A valid one shows a status message that no backend is connected.
- Cards: the Kashmir card opens `destination.html?place=kashmir` (15 images, 0 errors). `?place=bali` loads 21 images on mobile. `?place=xyz` shows the error state.
- 0 broken images on the home page. 0 unresolved in-page anchors.

## 6. Known limitations

- **No backend.** The booking form searches and filters destinations on the page. The newsletter only validates the address and says plainly that nothing was sent. "Write Yours" links to the Contact/footer section.
- **Placeholder links.** App Store / Google Play, the social icons and the footer links Features / News / Plans / Partner / Blog / Account / Support Center / Feedback point to `#`, as in the reference.
- **Remote images.** `data.json` galleries depend on remote Pexels and Picsum images, so they need a network connection. Two Kashmir entries are random Picsum placeholders that came with the supplied data.
- **Empty filters.** Australia, UAE, Russia and USA have no destination cards, so they intentionally show the empty state.
- **Date fields.** Check In / Check Out swap from text to a native date input on focus (the reference pattern). The date picker looks different in each browser.
