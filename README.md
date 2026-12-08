# Kelana — travel landing page

Kelana (from the Indonesian *berkelana*, "to wander") is a responsive travel agency site in vanilla HTML, CSS and JS. It has a video hero, a bento destination grid, live filtering and search, an FAQ accordion, and a destination gallery driven by JSON.

- Brand guide: [docs/BRAND.md](docs/BRAND.md)
- Image and video sources and licenses: [docs/ASSETS.md](docs/ASSETS.md)
- Layout refinement notes and QA: [docs/REFINEMENT.md](docs/REFINEMENT.md)

## 🚀 Recommended For
This project is built to be a production-ready codebase, ideal for:

- **Small Business Owners:** Launch a professional, high-trust travel website fast.

- **Students:** Master advanced CSS Grid, Flexbox, and complex vanilla JS logic.

- **Resellers/Freelancers:** A clean, organized, and functional template ready for client customization and resale. High-demand template for local business clients.

---

## 📌 Key Features

🎨 **Modern UI/UX**  
- **Immersive Hero Section:** Video background with a slick, transparent-to-solid navbar scroll effect.

- **Custom Layouts:** Asymmetrical CSS Grid for the Popular Places section, giving a bespoke look.

**Robust Interactivity**  

⚙️ **Dynamic Functionality (Vanilla JS)**

- **Live Search & Filtering:** Filter places by category (e.g., India, Japan) and live-search by city or country.

- **Drag-Scroll Filter Menu:** Enhanced UX for horizontal filtering buttons on desktop and mobile.

- **Dynamic Gallery:** A dedicated destination.html page that loads images dynamically based on URL parameters (?place=kashmir).

- **CSS Masonry Grid:** Images in the gallery are displayed using an attractive, Pinterest-style Masonry layout.

- **FAQ Accordion:** JavaScript logic ensures only one FAQ item is open at a time.

**Code & Structure** 

📱 **Fully Responsive**

- Optimized for mobile, tablet, and desktop, ensuring a professional look across all devices.

- Clean, well-organized file structure based on modern best practices.

---

## 📂 Project Structure

This structure helps you navigate the project files for customization.

```bash
Kelana/
├── index.html            # Main Landing Page
├── destination.html      # Dynamic Gallery Page (for specific destinations)
├── assets/
│   ├── css/
│   │   └── style.css     # All styling, variables, and responsive media queries
│   ├── js/
│   │   ├── main.js       # Homepage JS (Nav, Scroll, Filter, Search, FAQ, etc.)
│   │   └── destination.js# Logic for dynamic image loading on destination page
│   ├── data/
│   │   └── data.json     # Data file for all destination images
│   └── images/           # All project-specific images/videos
├── scripts/
│   └── check-rebrand.mjs # Guard: HTML structure, brand strings, asset sizes and licenses
└── docs/
    ├── BRAND.md          # Brand guide (logo, palette, type, photography)
    ├── ASSETS.md         # Source, author and license of every image/video
    ├── REFINEMENT.md     # Layout refinements, design tokens, QA, limitations
    └── screenshots/      # Reference, build and rebrand screenshots
```

Run locally with `python3 -m http.server 5173` and open http://127.0.0.1:5173/ (the destination page needs http to fetch `data.json`).

Check the brand and structure guard with `node scripts/check-rebrand.mjs`, and test the guard itself with `node --test 'scripts/*.test.mjs'` (Node 18+, no dependencies).
