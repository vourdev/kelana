# Kelana Rebrand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand the Tripzo site to **Kelana**: new name, palette, typography, photos, video, avatar and copy. The layout structure stays exactly as it is.

**Architecture:** This is a content and token swap on the existing vanilla site. Colors and fonts change only through the `:root` tokens and the Google Fonts links. Photos are swapped file-for-file under the same filenames, so no markup paths change (except the avatar). A Node check script locks the body DOM structure to the current commit and fails on any leftover brand strings, missing assets, oversized files or assets with no license record.

**Tech Stack:** HTML/CSS/JS (no build), Node 22 (check script only, no npm deps), ffmpeg / sips / cwebp for media, ego-browser for sourcing and QA, Pexels for licensed stock, ChatGPT image generation (through ego-browser, the user's logged-in session) for the fictional avatar.

**Spec:** The user's request (2026-12-08): rebrand everything — name (my recommendation), images (web search, or ChatGPT generation through ego-browser), colors, etc. — and **do not change the layout structure**. The Brand Spec below is the design decision this plan implements.

## Brand Spec

| Item | Value |
|---|---|
| Name | **Kelana** (from Indonesian *berkelana*, "to wander") |
| Tagline | "Wander further." |
| Logo | Text wordmark `Kelana` in the display font (same `.nav-logo` / `.footer-logo` elements) plus `assets/images/favicon.svg`: a 64×64 rounded square in `--color-accent` with a white "K" |
| Display font | **Bricolage Grotesque** 700/800 (replaces Boldonse) |
| Body font | **Plus Jakarta Sans** 400–700 (replaces Inter) |
| Quote font | **Fraunces** italic 400 (replaces Georgia) |
| `--color-accent` | `#0B7A6B` lagoon teal (white text contrast 5.3:1) |
| `--color-accent-hover` | `#075E53` |
| `--color-background-secondary` | `#F6F2EA` sand |
| `--color-text-primary` | `#142320` |
| `--color-text-secondary` | `#4B5754` |
| `--color-muted` | `#8A948F` |
| `--color-border` | `#DDE3DE` |
| `--color-chip` | `#EEF1EC` |
| `--color-star` | `#E8A33D` |
| `--color-placeholder` | `#E3E7E1` |
| `--shadow-accent` | `0 4px 15px rgba(11, 122, 107, 0.3)` |
| Photo direction | Warm natural light, golden hour, people small in frame, no watermarks, no visible brand logos |
| Testimonial | Fictional client **Nadia Putri**, "Bali Traveler". Avatar is AI-generated (not a stock face), so no real person appears to endorse the brand. |

The destinations stay the same (Kashmir, Manali, Ooty, Puducherry, Tokyo, Bali, Berlin, London, Wuhan). Only their photos change, so the filters, `data-category`, `data-place`, `data.json` keys and the layout stay untouched.

## Global Constraints

- The layout structure must not change. The body tag/class/id sequence of `index.html` and `destination.html` must equal the baseline taken from commit `b95be2a`. The only exception is the avatar `src`, which is not part of the fingerprint.
- No new runtime dependencies. Only the font CDN URLs change. Remix Icon stays.
- Every shipped image and video has a source, author and license row in `docs/ASSETS.md`. Stock comes from Pexels only (free commercial use, no attribution required).
- No identifiable real person may appear as a reviewer or endorser.
- Size budget: each `.jpg` ≤ 450 KB, `hero-video.mp4` ≤ 6 MB, longest image edge ≤ 1920 px.
- Shipped files contain no "Tripzo", "Zuno" or "Adom" (case-insensitive) and none of the old accent values `#3d61fb`, `#2a4ec7`, `61, 97, 251`.
- The GitHub push, GitHub description edit, and Vercel redeploy/rename all wait for an explicit "yes" from the user (Task 8).

## Review Focus

1. **Display-font metrics:** Bricolage is narrower and shorter than Boldonse, so the h1 can lose its 3-line shape or spacing can look off. Expected: the hero still fits in one viewport at 1440×900 and 390×844. Pinned in Task 7, check 4.
2. **Photo crops:** new photos are cropped by `object-fit: cover` in the bento grid (wide 4-span and narrow 2-span cards). Expected: the subject stays visible in both. Pinned in Task 4, Step 3 (focal-point rule) and the Task 7 screenshots.
3. **Video weight on mobile:** a new hero clip could exceed the budget or start on a black frame. Expected: ≤ 6 MB, with a `poster` shown before playback. Pinned by the check script size rule and Task 5, Step 4.
4. **Leftover brand strings in places a grep can miss:** `document.title` set in JS, the `og:` / `twitter:` meta tags, alt text, the footer "Why …?" link. Expected: zero hits. Pinned by the check script `brandStrings` rule, which scans HTML, JS, CSS and JSON.
5. **Contrast of the new palette:** the teal CTA on white, the muted text on sand, and the white text on the scrolled CTA. Expected: ≥ 4.5:1 for text. Pinned in Task 7, check 5.

---

## File Map

| File | Change |
|---|---|
| `scripts/check-rebrand.mjs` | **Create.** Static guard (structure fingerprint, brand strings, assets, sizes, license rows) |
| `scripts/structure-baseline.json` | **Create.** Fingerprint hashes from `b95be2a` |
| `assets/css/style.css` | `:root` color, font and shadow tokens only (lines 4–6, 9–20, 60) |
| `index.html`, `destination.html` | `<title>`, meta, font link, favicon link, logo text, copy, alt text, avatar `src`, video `poster` |
| `assets/js/main.js`, `assets/js/destination.js` | Brand strings in comments, logs and `document.title` |
| `assets/data/data.json` | Replace 2 Picsum URLs (kashmir) with Pexels URLs |
| `assets/images/*` | Replace all photos and the video under the same names. Add `favicon.svg`, `hero-poster.jpg`, `social-preview.jpg`, `client-nadia.jpg`. Delete `client-adom.jpg` and `kshmir.jpg` |
| `docs/ASSETS.md` | **Create.** License ledger |
| `docs/BRAND.md` | **Create.** Brand guide (Brand Spec table + usage) |
| `README.md`, `docs/REFINEMENT.md` | Rename to Kelana, link BRAND/ASSETS |
| `docs/screenshots/rebrand/` | **Create.** Desktop/tablet/mobile captures |

---

### Task 1: Rebrand guard script

**Files:**
- Create: `scripts/check-rebrand.mjs`, `scripts/structure-baseline.json`

**Interfaces:**
- Produces: `node scripts/check-rebrand.mjs` exits 0 when every rule passes, and 1 otherwise, printing one `FAIL <rule>: <detail>` line per violation. `node scripts/check-rebrand.mjs --write-baseline <git-ref>` writes the baseline. Rules: `structure`, `brandStrings`, `oldAccent`, `missingAsset`, `unreferencedAsset`, `size`, `license`.

- [ ] **Step 1: Write the script.** The fingerprint algorithm (the only part the rules don't determine):

```js
// Body only; ignore text, src, alt, href, aria-label, style, data-* values.
function fingerprint(html) {
  const body = html.slice(html.indexOf("<body"), html.lastIndexOf("</body>"));
  const tags = [...body.matchAll(/<([a-z0-9-]+)([^>]*)>/gi)].map(([, tag, attrs]) => {
    const cls = /\sclass="([^"]*)"/.exec(attrs)?.[1].trim().split(/\s+/).sort().join(".") ?? "";
    const id = /\sid="([^"]*)"/.exec(attrs)?.[1] ?? "";
    return `${tag.toLowerCase()}.${cls}#${id}`;
  });
  return createHash("sha256").update(tags.join("\n")).digest("hex");
}
```

Rule details:
- `brandStrings`: scans `index.html`, `destination.html`, `assets/**/*.{css,js,json}` and `README.md` for `/tripzo|zuno|adom/i`.
- `oldAccent`: scans `style.css` for `/#3d61fb|#2a4ec7|61,\s*97,\s*251/i`.
- `missingAsset`: every `assets/…` path in the HTML, JS and `data.json` exists on disk.
- `unreferencedAsset`: every file in `assets/images` is referenced somewhere.
- `size`: `.jpg` ≤ 460800 bytes, `.mp4` ≤ 6291456 bytes.
- `license`: every `assets/images` file name appears in `docs/ASSETS.md`, except `favicon.svg`.

- [ ] **Step 2: Write the baseline from the unchanged commit**

Run: `node scripts/check-rebrand.mjs --write-baseline b95be2a` (reads the files with `git show b95be2a:<path>`)
Expected: `scripts/structure-baseline.json` has two 64-char hex hashes, keyed `index.html` and `destination.html`.

- [ ] **Step 3: Run the check, expect failures**

Run: `node scripts/check-rebrand.mjs`
Expected: exit 1. `structure` passes. `FAIL brandStrings` appears (≥ 30 hits), plus `FAIL oldAccent`, `FAIL unreferencedAsset: kshmir.jpg`, `FAIL size: hero-video.mp4` and `FAIL license`.

- [ ] **Step 4: Commit**

```bash
git add scripts/ && git commit -m "chore: add rebrand guard script and structure baseline"
```

### Task 2: Brand tokens (color + type)

**Files:**
- Modify: `assets/css/style.css:4-6,9-20,60`, `index.html:28-32`, `destination.html:12-16`

- [ ] **Step 1:** Set the tokens to the exact Brand Spec values.
  - `--font-heading: "Bricolage Grotesque", sans-serif`
  - `--font-primary: "Plus Jakarta Sans", sans-serif`
  - `--font-quote: "Fraunces", Georgia, serif`
- [ ] **Step 2:** In both HTML files, replace the Google Fonts URL with `https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..800&family=Fraunces:ital,opsz,wght@1,9..144,400&family=Plus+Jakarta+Sans:wght@400..700&display=swap`.
- [ ] **Step 3:** Grep `style.css` for hard-coded colors outside `:root` (`/#[0-9a-f]{3,6}|rgba?\(/i` after line 70). Move any brand-tinted ones to tokens. Leave neutral black/white overlays alone.
- [ ] **Step 4:** Run `node scripts/check-rebrand.mjs`. Expected: `oldAccent` and `structure` pass.
- [ ] **Step 5:** Load `http://127.0.0.1:5173/` in ego-browser at 1440×900. Expected: the h1 is still 3 lines, and the hero form and bottom info are fully visible above the fold. If the h1 wraps differently, adjust only `--fs-h1` and the h1 `line-height`/`letter-spacing`, never markup.
- [ ] **Step 6:** Commit `feat(brand): Kelana color and type tokens`.

### Task 3: Name, copy and identity marks

**Files:**
- Modify: `index.html` (lines 9–25, 54, 391–404, 447, 543, 561, 595 and any other hits), `destination.html` (8–10, 28, 97, 115, 149), `assets/js/main.js:2`, `assets/js/destination.js:2,17,22,33,60`
- Create: `assets/images/favicon.svg`

- [ ] **Step 1: Exact copy**
  - `<title>`: `Kelana - Find The Perfect Place For You`
  - Meta description: `Discover and book tours, travel packages and destinations with Kelana. Wander further.`
  - Keywords: replace `Tripzo` with `Kelana`.
  - The og/twitter title and description use the same strings.
  - `og:url` and `og:image`: `https://tripzo-eta.vercel.app/` and `…/assets/images/social-preview.jpg` for now (Task 8 updates the domain).
  - Testimonial quote: `"Kelana made my trip planning simple and stress-free. Great deals, easy booking, and excellent support. Highly recommend!"`
  - Client name: `NADIA PUTRI`. Location: `Bali Traveler`. Avatar `src`: `assets/images/client-nadia.jpg`. Alt: `Portrait of Nadia Putri`.
  - Every other `Tripzo` becomes `Kelana`: logos, FAQ answer, "Why Kelana?", the copyright line, JS comments, the `[Kelana]` log prefix, and `Kelana - ${title}` / `Kelana - Destination not found`.
- [ ] **Step 2:** In both HTML files, add `<link rel="icon" href="assets/images/favicon.svg" type="image/svg+xml">` to `<head>`. The SVG is `viewBox="0 0 64 64"`: a `rect rx="14"` filled `#0B7A6B`, and a "K" path or `<text>` in white, bold, centered.
- [ ] **Step 3:** Run `node scripts/check-rebrand.mjs`. Expected: `brandStrings` and `structure` pass. `missingAsset` may still fail on `client-nadia.jpg` (fixed in Task 6).
- [ ] **Step 4:** Commit `feat(brand): rename to Kelana, favicon and copy`.

### Task 4: Destination and testimonial photography

**Files:**
- Replace: `assets/images/{kashmir,manali,ooty,puducherry,tokyo,bali,berlin,london,wuhan,testimonial-place-tokyo}.jpg`
- Modify: `assets/data/data.json:18-19`
- Create: `docs/ASSETS.md`
- Delete: `assets/images/kshmir.jpg`

- [ ] **Step 1:** For each place, search Pexels in ego-browser (`https://www.pexels.com/search/<place>/`) for a landscape photo that follows the photo direction. Download the "Original" size into the scratchpad (one folder per file), never straight into the repo.
- [ ] **Step 2: Process each photo.** Resize, strip metadata and compress in one command: `ffmpeg -i in.jpg -vf "scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease" -map_metadata -1 -q:v 4 out.jpg`. If the file is over 450 KB, raise `-q:v` by 1 and re-encode until it fits.
- [ ] **Step 3: Check crops.** Cards crop through `object-fit: cover` with `object-position: center`. Choose photos whose subject sits in the central 50% horizontally, because the 2-span bento card shows about 45% of the width. `testimonial-place-tokyo.jpg` must be **portrait** (4:5), a Tokyo street scene with no recognizable faces.
- [ ] **Step 4:** In `data.json`, replace the two `picsum.photos` Kashmir URLs with two more Kashmir photos from Pexels (`https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg`). Delete `kshmir.jpg`.
- [ ] **Step 5:** Create `docs/ASSETS.md` with the columns `| File | Subject | Source URL | Author | License |`, one row per file. License text: `Pexels License (free commercial use, no attribution required)`.
- [ ] **Step 6:** Run `node scripts/check-rebrand.mjs`. Expected: `size`, `unreferencedAsset` and `missingAsset` pass for these files, and the `license` rows exist.
- [ ] **Step 7:** Commit `feat(brand): new destination photography with license ledger`.

### Task 5: Hero video, poster and social preview

**Files:**
- Replace: `assets/images/hero-video.mp4`
- Create: `assets/images/hero-poster.jpg`, `assets/images/social-preview.jpg`
- Modify: `index.html` (hero `<video>`: add `poster="assets/images/hero-poster.jpg"`), `docs/ASSETS.md`

- [ ] **Step 1:** Find a Pexels video (`https://www.pexels.com/search/videos/travel%20aerial/`): landscape, 8–20 s, slow camera movement, no text overlays, reads well behind white text (darker sky or sea). Download HD 1920×1080.
- [ ] **Step 2:** Encode it with `ffmpeg -i in.mp4 -t 12 -vf "scale=1920:-2,fps=30" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -an -movflags +faststart -map_metadata -1 hero-video.mp4`. If it is over 6 MB, raise `-crf` by 1 and re-encode until it fits.
- [ ] **Step 3:** Create the poster with `ffmpeg -ss 0 -i hero-video.mp4 -frames:v 1 -q:v 4 hero-poster.jpg` (≤ 450 KB).
- [ ] **Step 4:** Create the social preview: crop a 1200×630 frame from the same clip (`-vf "scale=1200:-2,crop=1200:630"`). Add a row for each new file to ASSETS.md.
- [ ] **Step 5:** Run `node scripts/check-rebrand.mjs`. Expected: `size: hero-video.mp4` passes, and `structure` still passes (an attribute doesn't change the fingerprint).
- [ ] **Step 6:** Commit `feat(brand): new hero video, poster and social preview`.

### Task 6: Testimonial avatar (AI-generated)

**Files:**
- Create: `assets/images/client-nadia.jpg`
- Delete: `assets/images/client-adom.jpg`
- Modify: `docs/ASSETS.md`

- [ ] **Step 1:** In ego-browser, open `https://chatgpt.com/` (the user's own logged-in session). If it isn't logged in, stop and ask the user to log in. Don't enter credentials. Prompt: `Square portrait photo of a fictional Indonesian woman in her late 20s, smiling, natural daylight, soft blurred tropical background, head and shoulders, realistic travel-photo style, no text, no watermark.`
- [ ] **Step 2:** Download the result into the scratchpad, crop it square and resize to 400×400, then save as `client-nadia.jpg` (≤ 80 KB). Delete `client-adom.jpg`.
- [ ] **Step 3:** Add an ASSETS.md row: Source `ChatGPT image generation (OpenAI)`, Author `AI-generated for this project`, License `Generated by the project owner, depicts no real person`.
- [ ] **Step 4:** Run `node scripts/check-rebrand.mjs`. Expected: **exit 0** (all rules pass).
- [ ] **Step 5:** Commit `feat(brand): AI-generated testimonial avatar`.

### Task 7: Docs, browser QA and screenshots

**Files:**
- Create: `docs/BRAND.md`, `docs/screenshots/rebrand/{desktop,tablet,mobile}-{00-fullpage.jpg,01-hero.png…06-app-footer.png}`
- Modify: `README.md` (title and name, links to BRAND.md / ASSETS.md, `node scripts/check-rebrand.mjs` under Run), `docs/REFINEMENT.md` (header note: "Rebranded to Kelana on 2026-12-08, see BRAND.md")

- [ ] **Step 1:** Write `docs/BRAND.md`: the Brand Spec table, logo usage (minimum 24 px favicon, wordmark only in the display font), the palette with contrast ratios, font roles, and the photo direction.
- [ ] **Step 2:** Run ego-browser QA at 1440×900, 820×1180 and 390×844 on `index.html`, plus `destination.html?place=kashmir` and `?place=xyz`. Each check must pass:
  1. 0 images with `naturalWidth === 0` after scrolling to the bottom, on both pages.
  2. `document.documentElement.scrollWidth === innerWidth`.
  3. Logo left x = booking form x = `#about .container` content x (same values as before: 152 / 32 / 16).
  4. The hero (`.hero-section`) height equals the viewport height at 1440×900 and 390×844 (within 10 px), and `.booking-form-container` sits fully inside the hero.
  5. Contrast ≥ 4.5:1 computed in the page for: the `.cta-button` scrolled state, `.btn` primary, `.section-text` on `--color-background-secondary`, and `.filter-btn.active`.
  6. The Kashmir gallery shows 15 images with 0 error tiles. `?place=xyz` shows the error state with the title `Kelana - Destination not found`.
  7. The console has no errors. The network shows no 404s, including the favicon and the poster.
- [ ] **Step 3:** Capture the screenshots with the existing helper `/private/tmp/claude-501/s/211441363238/scratchpad/capture.mjs` (recreate it if the scratchpad was cleared: `goto`, `scrollTo(0,0)`, `Emulation.setDeviceMetricsOverride`, full-page `captureBeyondViewport`) into `docs/screenshots/rebrand/`.
- [ ] **Step 4:** Run `node scripts/check-rebrand.mjs`. Expected: exit 0.
- [ ] **Step 5:** Commit `docs(brand): Kelana brand guide, QA screenshots`.

### Task 8: Publish (only after the user says yes)

- [ ] **Step 1:** Ask the user in one message:
  - Push to `vourdev/Tripzo` `main`?
  - Rename the GitHub repo to `Kelana`?
  - Create a new Vercel project `kelana` or keep `tripzo`?
  - Update the GitHub description and homepage?
- [ ] **Step 2:** On a yes, run `git push`. If the rename is approved, run `gh repo rename Kelana -R vourdev/Tripzo` and `git remote set-url origin https://github.com/vourdev/Kelana.git`.
- [ ] **Step 3:** Deploy with `vercel project add kelana && vercel link --yes --project kelana && vercel deploy --prod --yes`, or `vercel deploy --prod --yes` on the existing project. Then curl `/`, `/assets/images/favicon.svg`, `/assets/images/hero-video.mp4` and `/assets/images/social-preview.jpg` on the production alias. Expected: all return 200.
- [ ] **Step 4:** Point `og:url` / `og:image` at the final production alias. Commit `chore: point social meta at production URL`, push, redeploy.
- [ ] **Step 5:** Run `gh repo edit` with a description that has "Kelana" in place of "Tripzo" (the rest of the current sentence unchanged) and `--homepage <alias>`. Add the topic `indonesia`.
