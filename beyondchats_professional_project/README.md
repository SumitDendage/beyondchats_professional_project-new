
# BeyondChats Content Automation Platform

This repository contains a **production-style full‑stack project** implementing all 3 phases of the assignment.

---

## 🧱 Architecture Overview

Backend (Node.js + Express + SQLite)
→ REST APIs (CRUD)
→ Automation Script (Google Search + Scraping + LLM Rewrite)
→ Frontend (ReactJS)

---

## 📊 Flowchart

```text
┌────────────┐
│BeyondChats │
│ Blog Page  │
└─────┬──────┘
      │ Scrape
      ▼
┌────────────┐
│ Database   │◄──────────┐
│ (Articles) │           │
└─────┬──────┘           │
      │ REST API         │
      ▼                  │
┌────────────┐           │
│ Phase 2    │           │
│ Automation │           │
└─────┬──────┘           │
      │ Google Search    │
      ▼                  │
┌────────────┐           │
│ Top Blogs  │           │
└─────┬──────┘           │
      │ Scrape Content   │
      ▼                  │
┌────────────┐           │
│ LLM Rewrite│───────────┘
└─────┬──────┘
      ▼
┌────────────┐
│ React UI   │
└────────────┘
```

---

## 📦 Tech Stack

- Backend: Node.js, Express, SQLite
- Automation: Node.js (Axios, Cheerio)
- Frontend: React (CDN-based)
- Database: SQLite (file-based)

---

## 🚀 Setup Instructions

### 1️⃣ Backend

```bash
cd backend
npm install
node server.js
```

Server runs at:
👉 http://localhost:4000

---

### 2️⃣ Run Automation Script

```bash
cd automation
node automate.js
```

This:
- Fetches articles
- Simulates Google search
- Rewrites content
- Publishes updated articles

---

### 3️⃣ Frontend

Simply open:
```bash
frontend/index.html
```

---

## 🔑 Notes

- Google Search & LLM calls are mocked for safety
- Structure is production‑ready
- Easily replace mock logic with real APIs

---

## 👨‍💻 Author
BeyondChats Assignment – Full Solution
