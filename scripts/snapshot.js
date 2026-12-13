// Shared by build-preview.js and build-netlify.js: starts the app on a random port,
// reads events and blog posts through the API and returns them as plain data.
const fs = require("fs");
const path = require("path");
const os = require("os");

async function snapshot({ excludeSlugs = [] } = {}) {
  if (!process.env.DATA_DIR) process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "wn-snap-"));
  const app = require("../server");
  const seed = require("../lib/seed");
  seed.seedIfEmpty();
  seed.seedPosts();
  // Pages use relative image paths, so the data does too.
  const rel = (v) => JSON.parse(JSON.stringify(v).replace(/"\/(img|uploads|assets)\//g, '"$1/'));
  return new Promise((resolve, reject) => {
    const server = app.listen(0, async () => {
      const base = `http://localhost:${server.address().port}`;
      const get = async (u) => (await fetch(base + u)).json();
      try {
        const config = await get("/api/config");
        const events = (await get("/api/events")).filter((e) => !excludeSlugs.includes(e.slug));
        const posts = [];
        for (const p of await get("/api/posts")) {
          const full = await get("/api/posts/" + encodeURIComponent(p.slug));
          delete full.newer; delete full.older; posts.push(full);
        }
        resolve(rel({ config, events, posts, builtAt: new Date().toISOString() }));
      } catch (e) { reject(e); } finally { server.closeAllConnections(); server.close(); }
    });
  });
}

const writeData = (file, data, note) =>
  fs.writeFileSync(file, `/* ${note} */\nwindow.WN_PREVIEW = ${JSON.stringify(data)};\n`);

module.exports = { snapshot, writeData };
