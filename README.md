# BeyondChats — Content Automation Platform (Prototype)

A three-phase prototype for automating blog content: store articles behind a REST API, run an automation job that produces SEO-optimised versions with references, and show original and updated versions side by side in a React front end. Built as a take-home assignment.

![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-storage-003B57?logo=sqlite&logoColor=white)
![React](https://img.shields.io/badge/React-18%20(CDN)-61DAFB?logo=react&logoColor=black)

## Architecture

```text
┌──────────────┐  REST   ┌────────────────────┐  REST   ┌──────────────────┐
│  Automation  │ ──────> │  Express API       │ <────── │  React frontend  │
│  automate.js │ <────── │  + SQLite articles │         │  index.html      │
└──────────────┘         └────────────────────┘         └──────────────────┘
   phase 2                  phase 1                        phase 3
```

| Phase | Component | What it does |
|---|---|---|
| 1 | `backend/server.js` | Express API on port 4000 with a SQLite `articles` table (`id`, `title`, `content`, `version`); `GET /articles`, `POST /articles` |
| 2 | `automation/automate.js` | Reads every article, creates an "SEO optimised" version with a references section, and publishes it back as `version: "updated"` |
| 3 | `frontend/index.html` | React app (loaded from a CDN, no build step) that lists every article with its version |

In this prototype the search-and-rewrite step is **mocked**: the automation appends placeholder references instead of calling a search API and an LLM. The interfaces are in place to plug in real services (e.g. a search API for competitor articles, Cheerio for scraping, and an LLM for the rewrite).

## Run it

```bash
git clone https://github.com/SumitDendage/beyondchats_professional_project-new.git
cd beyondchats_professional_project-new/beyondchats_professional_project

cd backend && npm install && node server.js      # http://localhost:4000
# new terminal: add an article
curl -X POST localhost:4000/articles -H "Content-Type: application/json" \
     -d '{"title":"Chatbots for support","content":"..."}'
cd ../automation && npm install axios && node automate.js
# then open frontend/index.html in a browser
```

## Author

**Sumit Dendage** · [GitHub](https://github.com/SumitDendage) · [LinkedIn](https://www.linkedin.com/in/sumit-dendage-636a50201) · [Medium](https://dendagesumitbalkrishna123.medium.com)
