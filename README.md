# DIU MCT Department Website

Official multi-page website for the **Department of Multimedia and Creative Technology (MCT)**, Faculty of Science and Information Technology (FSIT), **Daffodil International University (DIU)**.

Built as a fast, zero-framework, bilingual (**English / বাংলা**), Dark/Light-themed static web application using pure HTML5, CSS3, and vanilla JavaScript. Works both when served over HTTP/HTTPS (including GitHub Pages) and directly from `file://`.

## Pages

| Page | File | Description |
|---|---|---|
| Home | `index.html` | Auto-advancing hero showcase, 4 program stat cards, Featured Best Works, Faculty intro carousel, 7 Studio Labs preview, and Fall-2026 notices |
| About Us | `about.html` | Department history, Vision & Mission, 4 Major Specializations, Career Paths, and Student Testimonials |
| Faculty & Labs | `faculty-labs.html` | Searchable directory of 15 Academic & Industrial facilitators + 7 Studio Labs with room locations |
| Courses & Curriculum | `academics.html` | Filterable 60-course, 147-credit curriculum catalog with instant tool/code search and group/type filters (`academics.html#course-MCT221`) |
| Best Works / Showcase | `showcase.html` | 8 original student projects (`3ds Max`, `Autodesk Maya`, `Illustrator & Photoshop`) with category filters and full-fit Lightbox modal |
| News & Events | `events-news.html` | Upcoming/recent seminars, workshops, and Fall-2026 academic notices with detail modal |
| Blog & Articles | `blog.html` | Creative-tech articles on 3D architectural visualization, Bangla typography, and animation/game pipelines |
| Resources & Tuition Fees | `resources.html` | Student portals, interactive Tuition Fee Calculator, Local (BDT) & International (USD) fees & waivers (`#fees`), and software toolkit |
| Contact | `contact.html` | Department & Dean FSIT office contacts, Knowledge Tower DSC campus address, embedded Google Map, and validated contact form |

## Directory Structure

```text
.
├── assets/
│   ├── css/style.css          # Theme tokens (Light/Dark), layout, responsive navigation, carousels & modals
│   ├── images/hero-campus.png # Hero visual banner
│   └── js/
│       ├── app.js             # Multi-page renderer, dropdown navigation, search/filter logic, modals, i18n
│       └── data.js            # Auto-generated bundle built from /data/*.json & /faculty_images/
├── data/                      # Structured JSON datasets (curriculum, faculty, labs, showcase, fees, translations)
├── faculty_images/            # 15 faculty & industry expert portraits
├── logo/                      # DIU header logo and favicon
├── showcase_images/           # 8 student showcase artworks
├── tools/
│   └── build-data.mjs         # Bundles /data/*.json and resolved portraits into assets/js/data.js
├── *.html                     # 9 semantic HTML5 pages
├── .nojekyll                  # Disables Jekyll processing for GitHub Pages
└── README.md
```

## Features

- **Bilingual (EN / বাংলা):** Persistent toggle (`localStorage` key `mct-lang`) switching navigation, headings, UI controls, `_en`/`_bn` fields, and localized Bengali numerals/dates.
- **Dark & Light Mode:** Persistent toggle (`localStorage` key `mct-theme`) with OS `prefers-color-scheme` fallback and accessible contrast tokens.
- **Responsive & Accessible:** Desktop dropdown bar with mobile accordion drawer, semantic HTML5 landmarks, skip link, `aria-pressed` filter controls, keyboard Esc/arrow Lightbox navigation, and `:focus-visible` indicators.

## Local Development & Rebuilding Data

- Open `index.html` directly in any modern browser, or serve locally:
  ```bash
  npx serve .
  ```
- After editing any JSON file inside `data/` or adding portraits to `faculty_images/`, rebuild `assets/js/data.js`:
  ```bash
  node tools/build-data.mjs
  ```

## GitHub Pages Deployment

This repository includes `.nojekyll` and uses relative paths across all HTML pages and assets, so it deploys cleanly from the `main` branch root on **GitHub Pages** (`Settings → Pages → Deploy from branch → main / (root)`).
