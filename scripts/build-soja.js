// Builds dist-soja/: the Wild Soja booking site, ready for Netlify (drag-and-drop or Git).
// Uses only Node's built-ins, so it runs anywhere (including Netlify's build).
//   - pages and styles from soja/
//   - shared price settings + pricing engine from public/assets/js/ (same as the calculator and admin)
//   - the phone gig calculator at /calc/
//   - the Booking Terms page, written from lib/terms.js (same terms as on invoices)
// Run: npm run build:soja
const fs = require("fs");
const path = require("path");
const { terms } = require("../lib/terms");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "dist-soja");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (e.name === "netlify.toml") continue;
    const a = path.join(from, e.name), b = path.join(to, e.name);
    e.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b);
  }
}

if (!OUT.endsWith("dist-soja")) throw new Error("Refusing to clean an unexpected folder");
fs.rmSync(OUT, { recursive: true, force: true });
copyDir(path.join(ROOT, "soja"), OUT);
for (const f of ["booking-config.js", "pricing.js"]) fs.copyFileSync(path.join(ROOT, "public", "assets", "js", f), path.join(OUT, "assets", "js", f));
copyDir(path.join(ROOT, "public", "calc"), path.join(OUT, "calc"));

// Booking Terms page
const tFile = path.join(OUT, "terms.html");
const list = `<ol>${terms().map(([h, p]) => `\n        <li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}\n      </ol>`;
const updated = `Last updated ${new Date().toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" })}.`;
fs.writeFileSync(tFile, fs.readFileSync(tFile, "utf8").replace("<!--TERMS-->", list).replace("<!--UPDATED-->", updated));

fs.writeFileSync(path.join(OUT, "_redirects"), `/book    /book.html    200
/terms   /terms.html   200
/calc    /calc/        301
`);
fs.writeFileSync(path.join(OUT, "_headers"), `/calc/*
  X-Robots-Tag: noindex, nofollow
/calc/sw.js
  Cache-Control: no-cache
/assets/js/*
  Cache-Control: public, max-age=0, must-revalidate
/assets/css/*
  Cache-Control: public, max-age=0, must-revalidate
`);

const count = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0);
console.log(`Built dist-soja/ (${count(OUT)} files). Deploy: drag the dist-soja folder onto your Wild Soja site's Deploys page on Netlify.`);
