# Kelana brand guide

**Kelana** comes from the Indonesian *berkelana*, "to wander". Tagline: **Wander further.**

The site was rebranded from the Tripzo template on 2026-12-08. The layout structure is unchanged. `scripts/check-rebrand.mjs` compares the HTML element tree (tags, classes, ids, nesting) of both pages with commit `b95be2a`. It does not check CSS.

## Logo

- **Wordmark:** `Kelana` set in Bricolage Grotesque 800, used in `.nav-logo` and `.footer-logo`. White over the hero video, `--color-text-primary` everywhere else. Use the wordmark only in the display font, never in body type.
- **Mark:** `assets/images/favicon.svg`, a white "K" on a rounded `#0B7A6B` square (64×64 grid, 14 px radius). The minimum size is 24 px. Below that it is only used as the browser-tab icon.

## Color

All colors are tokens in `assets/css/style.css` `:root`. Don't hard-code brand colors anywhere else.

| Token | Value | Use |
|---|---|---|
| `--color-accent` | `#0B7A6B` lagoon teal | Buttons, active chips, links, focus |
| `--color-accent-hover` | `#075E53` | Hover / pressed |
| `--color-accent-soft` | `rgba(11,122,107,.08)` | Tinted backgrounds |
| `--color-accent-ring` | `rgba(11,122,107,.12)` | Focus ring on inputs |
| `--color-background` | `#FFFFFF` | Default sections |
| `--color-background-secondary` | `#F6F2EA` sand | Alternate sections |
| `--color-text-primary` | `#142320` | Headings, body |
| `--color-text-secondary` | `#4B5754` | Supporting copy |
| `--color-muted` | `#68736E` | Placeholders and icons |
| `--color-border` / `--color-border-strong` | `#DDE3DE` / `#C9D3CD` | Dividers, hovered FAQ items |
| `--color-chip` | `#EEF1EC` | Filter chips |
| `--color-star` | `#E8A33D` | Rating stars |
| `--color-hero-fallback` | `#1F2E2B` | Hero background before the video loads |

Contrast (WCAG 2.x):

| Pair | Ratio |
|---|---|
| White on accent (buttons, scrolled CTA) | 5.24:1 |
| White on accent-hover | 7.68:1 |
| Text primary on white / on sand | 16.27:1 / 14.57:1 |
| Text secondary on white / on sand | 7.53:1 / 6.74:1 |
| Accent on sand | 4.69:1 |
| Muted on white / on sand (placeholders) | 4.92:1 / 4.41:1 |
| White nav links over the hero video (95th-percentile backdrop) | ≥ 5.3:1 |

## Type

| Role | Family | Token |
|---|---|---|
| Display / headings | Bricolage Grotesque 600–800 | `--font-heading`, weight `--fw-heading` (800) |
| Body / UI | Plus Jakarta Sans 400–700 | `--font-primary` |
| Testimonial quote | Fraunces italic 400 | `--font-quote` |

Headings use `--lh-heading` (1.1). The hero and gallery h1 use `--lh-display` (1.05). Hero size is `--fs-h1: clamp(2.75rem, min(7vw, 11svh), 6rem)`.

## Photography

- Warm natural light and golden hour. People stay small in the frame.
- No watermarks, overlaid text or visible brand logos.
- Keep the subject in the central 50% of the width, because the narrow bento cards show about 45% of it.
- Stock comes from Pexels only. Every file gets a row in [ASSETS.md](ASSETS.md).
- Never present a real, identifiable person as a reviewer. The testimonial client "Nadia Putri" is fictional and her portrait is AI-generated.

## Voice

Short, warm, and confident. Talk about wandering and discovery, not deals. Use "Kelana" as the brand name, never "the Kelana" and never in all caps in running text.
