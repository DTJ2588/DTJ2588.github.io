# Changelog

Add a line here each time you publish a change, newest first.

## 2026-12-12 · Version 0.3.1 (go-live settings)

- Domain set to danieljoseph.uk (CNAME, share tags, canonical links); GitHub link added (DTJ2588).
- The iBMS case study is hidden (`show: false`); the portfolio now has five case studies.
- The warping-defect research video (YouTube D4pOtsXvhko) opens case study 1, shown at its own square shape beside the rig photo.
- The IWAEM 2024 abstract was replaced with the original one-page PDF (the earlier export had a stray outline page).

## 2026-12-12 · Version 0.3 (portfolio for review)

- **Portfolio** (`portfolio/`): one page for applications, with a header (pitch, LinkedIn, email, CV and PDF version) and six case studies:
  - fringe-projection 3D measurement, with its research outputs (the IWAEM 2024 abstract and Outstanding Oral Presentation award, the DIA 2025 paper and the M.Eng thesis), photos of the rig, point clouds and a 3D model viewer;
  - iBMS AIoT, with a system diagram;
  - industrial product design;
  - grid instrumentation;
  - film;
  - music.

  It ends with "Now and next" (the SHINDO short film and a Media Lab concept sketch) and contact.
- 3D models (`assets/models/*.glb`) converted from the original STL test artefacts and parts; research PDFs in `assets/docs/research/`.
- A CV PDF and a portfolio PDF, generated from the pages (`tools/go-live.ps1` rebuilds them).
- Review mode: links without a URL and the empty Writing page are hidden, and the Studio link is off. The 3D landing page's Writing build now opens the portfolio.
- Pages can now live in sub-folders (`data-base`), so the portfolio has the clean address `/portfolio/`.

## 2026-11-19 · Version 0.2 (career platform)

- **3D landing page** (`index.html`): a blue brick baseplate built with Three.js. Five brick builds link to the platform's pages; bricks drop in on load, the plate turns when dragged, and clicking the plate adds a brick. Works in light and dark themes, respects reduced motion, and falls back to a static picture without WebGL.
- **One-page profile** (`profile.html`): the minimalist, shareable page. It carries v0.1's design and fringe-projection banner, now with links for LinkedIn, GitHub, Substack, Medium, SoundCloud, DeviantArt and Instagram.
- **Industrial design** (`design.html`): the prototype case study, with an interactive exploded view, the six-step process, design decisions, gallery and outcome.
- **Visual CV** (`cv.html`): CV numbers shown as bricks, a brick timeline from 2012 to now, detailed experience, competencies, toolbox, education, awards and languages. "Save as PDF" prints it cleanly.
- **Creative technology** (`creative.html`): BODMAS and HER play on demand, the score player, the film credits, and DeviantArt and SoundCloud.
- **Writing** (`writing.html`): the public blog index, read from `content/posts.js`.
- **Writing Studio** (`studio.html`, private): a board and calendar planner, Markdown editor, platform previews, publishing helpers, a career positioning workspace, and export, import and cloud sync.
- **Connector** (`../connector/`): a Cloudflare Worker for one-click publishing to the site (GitHub), LinkedIn (Posts API) and Medium (legacy token), plus cloud sync.
- A light/dark theme toggle on every page; a 404 page; `robots.txt` keeps the Studio out of search engines.

## 2026-11-17 · Version 0.1 (first mock-up)

- One-page site built from `content.js`: profile card, About, Featured, industrial product design case study, creative technology, visual CV, projects, writing and contact.
- Writing studio at `#studio` with a content plan, a draft editor and publish helpers.

## Ideas for next versions

- Add the GitHub, Substack and Medium links in `content/site.js`.
- Add a general master CV as `assets/docs/cv.pdf` and set `profile.cvPdf`.
- Scheduled posting: let the connector publish "Scheduled" posts at a set time (Cloudflare Cron Triggers).
- Show the real device CAD model in 3D (export to GLB and use `<model-viewer>`).
- Japanese and German versions of the profile for applications in Japan and Germany.
- A second industrial design case study.
