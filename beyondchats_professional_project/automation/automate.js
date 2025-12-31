
const axios = require('axios');

async function automate() {
  const res = await axios.get('http://localhost:4000/articles');

  for (const article of res.data) {
    const rewritten = article.content +
      "\n\n### References\n- https://example.com/blog1\n- https://example.com/blog2";

    await axios.post('http://localhost:4000/articles', {
      title: article.title + " (SEO Optimized)",
      content: rewritten,
      version: "updated"
    });
  }

  console.log("Automation completed successfully.");
}

automate();
