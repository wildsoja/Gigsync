// Builds dist-netlify/: the site as plain files for Netlify (drag-and-drop or Git deploy).
//
// What works on Netlify without a server:
//   - every page, the blog and past events (from a snapshot taken at build time)
//   - DJ booking requests, contact messages and mailing-list sign-ups (Netlify Forms;
//     turn on email notifications in Netlify → Forms → Form notifications)
//   - the estimate shown after a booking request, and the phone gig calculator at /calc/
// Needs the Node server (not included here): ticket checkout, door scanner, contracts, /admin.
//
// Run: npm run build:netlify     Options (env vars):
//   INCLUDE_SAMPLE=1   keep the "Sample Night" demo event
//   DATA_DIR=./data    take events/blog from your local database (after editing in /admin)
const fs = require("fs");
const path = require("path");
const { snapshot, writeData } = require("./snapshot");

// Optional: address of the hosted Node server. When set, Netlify forwards ticketing,
// contracts and /admin to it and the site runs in full mode instead of static mode.
const API = (process.env.API_URL || "").replace(/\/+$/, "");
const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "public");
const OUT = path.join(ROOT, "dist-netlify");
// Pages that only make sense with the server are left out.
const SKIP = new Set(["admin", "vendor", "order.html", "ticket.html", "booking.html", "unsubscribe.html",
  // DJ booking lives on the separate Wild Soja site now (see npm run build:soja), as does the calculator.
  "book.html", "wildsoja.html", "calc"]);
const SOJA = require("../public/assets/js/booking-config.js").sojaSiteUrl.replace(/\/$/, "");

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (from === SRC && SKIP.has(e.name)) continue;
    const a = path.join(from, e.name), b = path.join(to, e.name);
    e.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b);
  }
}

// Netlify finds forms by reading the HTML at deploy time, so every field the site sends is listed here.
function formsHtml() {
  const form = (name, fields) => `<form name="${name}" data-netlify="true" netlify-honeypot="_gotcha" hidden>
  <input name="_gotcha">${fields.map((f) => `\n  <input name="${f}">`).join("")}
  <textarea name="message"></textarea>
</form>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Forms</title></head>
<body>
<!-- Netlify Forms definitions. The site submits these with JavaScript; this page just tells Netlify they exist. -->
${form("booking", ["ref", "name", "email", "phone", "contactPref", "eventType", "date", "startTime", "hours", "guests", "city", "location", "venue", "venueSound", "mics", "extras", "referral", "notes", "estimate", "suggestedQuote", "noUpdates"])}
${form("contact", ["name", "email", "subject"])}
${form("signup", ["name", "email", "phone", "city"])}
</body></html>
`;
}

const REDIRECTS = `# Pages opened at nested addresses load their files from the site root.
/blog/assets/*   /assets/:splat   200
/blog/img/*      /img/:splat      200
/event/assets/*  /assets/:splat   200
/event/img/*     /img/:splat      200

# Pretty addresses for blog posts and events.
/blog/*    /post.html    200
/event/*   /event.html   200
/tickets   /events       301

# DJ booking moved to the Wild Soja site.
/book            ${SOJA}/book.html   301!
/book.html       ${SOJA}/book.html   301!
/wildsoja        ${SOJA}/            301!
/wildsoja.html   ${SOJA}/            301!
/calc/*          ${SOJA}/calc/:splat 301!

` + (API ? `
# Everything that needs the Node server goes to it.
/api/*        ${API}/api/:splat        200
/admin/*      ${API}/admin/:splat      200
/admin        ${API}/admin/            200
/order/*      ${API}/order/:splat      200
/t/*          ${API}/t/:splat          200
/booking/*    ${API}/booking/:splat    200
/unsubscribe  ${API}/unsubscribe       200
/uploads/*    ${API}/uploads/:splat    200
` : `
# Ticketing, contracts and /admin need the Node server. Once it's hosted (e.g. on Render),
# rebuild with its address:  API_URL=https://your-server.onrender.com npm run build:netlify
`);

const HEADERS = `/calc/*
  X-Robots-Tag: noindex, nofollow
/calc/sw.js
  Cache-Control: no-cache
/assets/js/booking-config.js
  Cache-Control: public, max-age=0, must-revalidate
/assets/js/pricing.js
  Cache-Control: public, max-age=0, must-revalidate
/assets/js/preview-data.js
  Cache-Control: public, max-age=0, must-revalidate
`;

(async () => {
  if (!OUT.endsWith("dist-netlify")) throw new Error("Refusing to clean an unexpected folder");
  fs.rmSync(OUT, { recursive: true, force: true });
  copyDir(SRC, OUT);
  if (API) { // full mode: the server handles these pages, Netlify forwards to it
    for (const f of ["order.html", "ticket.html", "booking.html", "unsubscribe.html"]) fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));
  }

  const data = await snapshot({ excludeSlugs: process.env.INCLUDE_SAMPLE ? [] : ["sample-night"] });
  data.static = !API;
  data.config = { ...data.config, demo: false, ticketsOffline: !API };
  writeData(path.join(OUT, "assets", "js", "preview-data.js"), data, "Generated by scripts/build-netlify.js. Events and blog posts for the Netlify site.");

  fs.writeFileSync(path.join(OUT, "netlify-forms.html"), formsHtml());
  fs.writeFileSync(path.join(OUT, "_redirects"), REDIRECTS);
  fs.writeFileSync(path.join(OUT, "_headers"), HEADERS);

  const count = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0);
  console.log(`Built ${path.relative(process.cwd(), OUT) || "dist-netlify"}/ (${count(OUT)} files): ${data.events.length} event(s), ${data.posts.length} blog post(s).`);
  console.log("Deploy: drag the dist-netlify folder onto app.netlify.com/drop (or your site's Deploys page).");
})().catch((e) => { console.error(e); process.exit(1); });
