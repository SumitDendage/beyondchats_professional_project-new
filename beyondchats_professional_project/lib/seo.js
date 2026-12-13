// Phase 2 logic, shared by the CLI job (automation/automate.js), the Express
// API (backend/server.js) and the serverless API (netlify/functions/api.mjs).
//
// It produces an "SEO optimised" version of an article without external
// services: keyword extraction, a meta description, a structured outline,
// reading time and a references section. The rewrite step is where a search
// API and an LLM would plug in for a production system.

const STOP = new Set(("a an and are as at be but by can do for from has have how i if in into is it its " +
  "just more most not of on or our so than that the their them then there these they this to too " +
  "up us was we were what when which who why will with you your").split(" "));

function keywords(text, count = 5) {
  const freq = new Map();
  for (const word of String(text).toLowerCase().match(/[a-z][a-z'-]{2,}/g) || []) {
    if (!STOP.has(word)) freq.set(word, (freq.get(word) || 0) + 1);
  }
  return [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, count).map(([w]) => w);
}

function sentences(text) {
  return String(text).replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+/).filter(Boolean);
}

function optimise(article) {
  const keys = keywords(`${article.title} ${article.content}`);
  const sents = sentences(article.content);
  const words = String(article.content).split(/\s+/).filter(Boolean).length;
  const meta = sents.join(" ").slice(0, 155).replace(/\s+\S*$/, "") + (sents.join(" ").length > 155 ? "…" : "");
  const half = Math.ceil(sents.length / 2) || 1;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const primary = keys[0] ? cap(keys[0]) : "Overview";

  const content = [
    `**Meta description:** ${meta}`,
    `**Focus keywords:** ${keys.join(", ") || "n/a"} · **Reading time:** ${Math.max(1, Math.round(words / 200))} min`,
    `## ${primary}: the essentials`,
    sents.slice(0, half).join(" "),
    sents.length > 1 ? `## Key takeaways` : "",
    sents.slice(half).join(" "),
    `## References`,
    ...keys.slice(0, 3).map((k) => `- [Further reading: ${k}](https://www.google.com/search?q=${encodeURIComponent(k + " " + article.title)})`),
  ].filter(Boolean).join("\n\n");

  return {
    title: `${article.title} | ${keys.slice(0, 2).map(cap).join(" & ") || "Guide"}`.slice(0, 200),
    content,
    version: "updated",
    sourceId: article.id,
  };
}

module.exports = { keywords, optimise };
