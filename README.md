# BeyondChats — Content Automation Platform (Prototype)

A three-phase prototype for automating blog content: store articles behind a REST API, run an automation job that produces SEO-optimised versions, and review each original next to its rewrite in a React front end. Built as a take-home assignment.

<!-- live:start -->
[![Live demo](https://img.shields.io/badge/Live%20demo-sumitdendage--projects.netlify.app%2Fbeyondchats-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://sumitdendage-projects.netlify.app/beyondchats/)
[![CI](https://github.com/SumitDendage/beyondchats_professional_project-new/actions/workflows/ci.yml/badge.svg)](https://github.com/SumitDendage/beyondchats_professional_project-new/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Live demo: [sumitdendage-projects.netlify.app/beyondchats](https://sumitdendage-projects.netlify.app/beyondchats/)**

[![Screenshot of the live site](docs/screenshot.jpg)](https://sumitdendage-projects.netlify.app/beyondchats/)
<!-- live:end -->

![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-storage-003B57?logo=sqlite&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Netlify](https://img.shields.io/badge/Netlify-Functions%20%2B%20Blobs-00C7B7?logo=netlify&logoColor=white)

## Try it

On the live demo you can add an article, click **Run SEO automation**, and see the optimised version appear beside the original. **Reset demo** restores the two sample articles.

## Architecture

```text
┌──────────────┐  REST   ┌─────────────────────────┐  REST   ┌──────────────────┐
│  Automation  │ ──────> │  Articles API           │ <────── │  React frontend  │
│  automate.js │ <────── │  Express + SQLite       │         │  index.html      │
└──────────────┘         │  or Netlify Function    │         └──────────────────┘
   phase 2               │  + Netlify Blobs        │            phase 3
        │                └─────────────────────────┘
        └──── lib/seo.js (shared rewrite logic) ────┘   phase 1
```

| Phase | Component | What it does |
|---|---|---|
| 1 | `backend/server.js` | Express API with a SQLite `articles` table (`id`, `title`, `content`, `version`, `sourceId`, `createdAt`) |
| 1 | `netlify/functions/api.mjs` | The same API as a serverless function, storing data in Netlify Blobs (used by the live demo) |
| 2 | `lib/seo.js` | Builds the optimised version: focus keywords, meta description, outline headings, reading time and references |
| 2 | `automation/automate.js` | CLI job that optimises every article without an updated version, through the API |
| 3 | `frontend/index.html` | React UI (no build step): add articles, run the automation, compare original and optimised side by side |

### API

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/articles` | List articles |
| `POST` | `/api/articles` | Add an article `{ "title", "content" }` |
| `POST` | `/api/automate` | Create optimised versions of articles that have none yet |
| `POST` | `/api/reset` | Restore the sample articles (hosted demo only) |

The Express server also answers on the original un-prefixed paths (`/articles`, `/automate`).

### What is mocked

The rewrite is deterministic: it restructures the article and adds keyword-based reading links instead of searching for competitor articles and calling an LLM. `lib/seo.js` is the single place where a search API, a scraper (e.g. Cheerio) and an LLM would plug in.

## Run it locally

Prerequisites: Node.js 18+.

```bash
git clone https://github.com/SumitDendage/beyondchats_professional_project-new.git
cd beyondchats_professional_project-new/beyondchats_professional_project

# phase 1: API on http://localhost:4000
cd backend && npm install && npm start
```

```bash
# phase 2: add an article, then optimise everything (new terminal)
curl -X POST localhost:4000/articles -H "Content-Type: application/json" \
     -d '{"title":"Chatbots for support","content":"Chatbots answer routine questions instantly."}'
cd automation && npm install && API_URL=http://localhost:4000 npm start
```

Phase 3: serve `frontend/` with any static server and open it with `?api=http://localhost:4000`, for example `npx serve frontend` then http://localhost:3000/?api=http://localhost:4000.

### Tests

```bash
npm install && npm test     # unit tests for lib/seo.js (node:test)
```

## Deployment

The live demo runs on **Netlify** ([`netlify.toml`](netlify.toml)): `frontend/` is published as static files and `/api/*` is rewritten to the function in `netlify/functions/api.mjs`, which keeps its data in Netlify Blobs, so there is no database to host. GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs the unit tests and checks the API on every push.

## Project structure

```text
beyondchats_professional_project/
├── backend/            # Express + SQLite API
├── automation/         # phase 2 CLI job
├── lib/seo.js          # shared optimisation logic
├── netlify/functions/  # serverless API for the hosted demo
├── frontend/           # React UI (single HTML file)
└── tests/              # node:test unit tests
```

## Author

**Sumit Dendage** · [GitHub](https://github.com/SumitDendage) · [LinkedIn](https://www.linkedin.com/in/sumit-dendage-636a50201) · [Medium](https://dendagesumitbalkrishna123.medium.com)
