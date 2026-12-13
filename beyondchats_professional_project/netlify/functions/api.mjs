// Serverless version of the articles API for the hosted demo.
//   GET  /api/articles   list articles
//   POST /api/articles   add an article { title, content }
//   POST /api/automate   create SEO-optimised versions of articles that have none yet
//   POST /api/reset      restore the sample articles
// Data lives in Netlify Blobs (no database to run).
import { getStore } from "@netlify/blobs";
import seo from "../../lib/seo.js";

const MAX_ARTICLES = 60;
const SAMPLES = [
  { title: "How AI chatbots cut support costs", content: "Customer support teams spend most of their time answering the same questions. An AI chatbot trained on your help centre can resolve routine queries instantly, any time of day. Human agents then focus on complex cases that need empathy and judgement. Companies that deploy chatbots well report faster response times and higher customer satisfaction." },
  { title: "Choosing a live chat tool for your website", content: "Live chat turns website visitors into conversations. Look for a tool that loads quickly, works on mobile and hands over smoothly from bot to human. Integrations with your CRM and ticketing system matter more than flashy widgets. Finally, measure response time and conversion rate to see whether chat is paying off." },
];

const store = () => getStore({ name: "beyondchats", consistency: "strong" });
const json = (body, status = 200) => Response.json(body, { status });

async function load() {
  const rows = await store().get("articles", { type: "json" });
  if (Array.isArray(rows)) return rows;
  return save(SAMPLES.map((a, i) => ({ id: i + 1, ...a, version: "original", createdAt: new Date().toISOString() })));
}
async function save(rows) {
  await store().setJSON("articles", rows);
  return rows;
}
const nextId = (rows) => rows.reduce((m, r) => Math.max(m, r.id), 0) + 1;

export default async (req) => {
  const route = new URL(req.url).pathname.replace(/^\/(\.netlify\/functions\/api|api)/, "");
  try {
    if (route === "/articles" && req.method === "GET") return json(await load());

    if (route === "/articles" && req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      const title = String(body.title || "").trim().slice(0, 200);
      const content = String(body.content || "").trim().slice(0, 5000);
      if (!title || !content) return json({ error: "Title and content are required." }, 400);
      const rows = await load();
      if (rows.length >= MAX_ARTICLES) return json({ error: "The demo is full. Reset it to start again." }, 409);
      const row = { id: nextId(rows), title, content, version: "original", createdAt: new Date().toISOString() };
      await save([...rows, row]);
      return json(row, 201);
    }

    if (route === "/automate" && req.method === "POST") {
      const rows = await load();
      const done = new Set(rows.filter((r) => r.version === "updated").map((r) => r.sourceId));
      const created = [];
      for (const article of rows.filter((r) => r.version === "original" && !done.has(r.id))) {
        if (rows.length + created.length >= MAX_ARTICLES) break;
        created.push({ id: nextId([...rows, ...created]), ...seo.optimise(article), createdAt: new Date().toISOString() });
      }
      await save([...rows, ...created]);
      return json({ created: created.length });
    }

    if (route === "/reset" && req.method === "POST") {
      await store().delete("articles");
      return json({ articles: (await load()).length });
    }

    return json({ error: "Not found" }, 404);
  } catch (error) {
    console.error(error);
    return json({ error: "Server error" }, 500);
  }
};
