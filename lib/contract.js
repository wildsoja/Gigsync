// Invoices and client emails for DJ bookings. No signature: sending the deposit means
// the client agrees to the Booking Terms (edit them in lib/terms.js).
const crypto = require("crypto");
const { q } = require("./db");
const CFG = require("../public/assets/js/booking-config.js");
const K = CFG.contract;

const money = (n) => "$" + Number(n || 0).toLocaleString("en-CA", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const { terms } = require("./terms"); // plain-language terms, shared with the public Booking Terms page

function nextInvoiceNo() {
  const y = new Date().getFullYear();
  const n = q.get(`SELECT COUNT(*) n FROM bookings WHERE invoice_no LIKE ?`, `INV-${y}-%`).n + 1;
  return `INV-${y}-${String(n).padStart(4, "0")}`;
}
const newToken = () => crypto.randomBytes(18).toString("base64url");

function invoiceRowsHtml(f) {
  const rows = f.lines.filter((l) => l.amount !== 0 || l.dj).map((l) => `<tr><td style="padding:6px 0;color:#ccc">${esc(l.label)}</td><td style="padding:6px 0;text-align:right;color:${l.amount < 0 ? "#d6fb51" : "#fff"}">${l.amount < 0 ? "−" : ""}${money(Math.abs(l.amount))}</td></tr>`).join("");
  return `<table width="100%" cellspacing="0" style="font-size:14px">${rows}
    ${f.hst ? `<tr><td style="padding:6px 0;color:#ccc">HST (${K.hst.rate}%)</td><td style="padding:6px 0;text-align:right">${money(f.hst)}</td></tr>` : ""}
    <tr><td style="padding:10px 0;border-top:1px solid #333;font-weight:bold;color:#fff;font-size:16px">Total</td><td style="padding:10px 0;border-top:1px solid #333;text-align:right;font-weight:bold;color:#d6fb51;font-size:18px">${money(f.grandTotal)}</td></tr>
    <tr><td style="padding:4px 0;color:#ccc">Deposit${f.depositPaidAt ? " (received)" : " due now"}</td><td style="padding:4px 0;text-align:right;color:#fff">${money(f.deposit)}</td></tr>
    <tr><td style="padding:4px 0;color:#ccc">Balance${f.paidAt ? " (paid)" : ` due ${esc(K.balanceDue)}`}</td><td style="padding:4px 0;text-align:right;color:#fff">${money(f.balance)}</td></tr></table>`;
}

function wrapEmail(title, inner, base) {
  return `<div style="background:#08060d;padding:24px 12px"><table width="100%" cellspacing="0" style="max-width:560px;margin:auto;background:#16131f;border-radius:18px;color:#ddd6ec;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55">
    <tr><td style="padding:24px 24px 0"><img src="${base}/img/icon.png" width="44" height="44" alt="Wild Nation" style="border-radius:8px"></td></tr>
    <tr><td style="padding:12px 24px 24px"><h1 style="font-family:Impact,Arial Black,sans-serif;font-weight:400;text-transform:uppercase;font-size:30px;line-height:1.05;margin:0 0 14px;color:#fff">${esc(title)}</h1>${inner}</td></tr>
    <tr><td style="padding:16px 24px 22px;border-top:1px solid #2a2238;color:#8a839c;font-size:12px">${esc(K.businessName)} · ${esc(CFG.bookingEmail)} · ${esc(CFG.brand.phone)}</td></tr></table></div>`;
}
const button = (url, label) => `<p style="margin:20px 0"><a href="${url}" style="display:inline-block;background:#d6fb51;color:#0b0a10;padding:13px 24px;border-radius:999px;text-decoration:none;font-weight:bold;text-transform:uppercase;letter-spacing:1px;font-size:14px">${esc(label)}</a></p>`;
const summary = (b, f) => `<p style="margin:0 0 14px"><b style="color:#fff">${esc(b.event_type)}</b><br>${esc(f.dateText)}${f.timeText ? " · " + esc(f.timeText) : ""}<br>${esc(f.whereText)}</p>`;

function contractEmail(b, f, url, base) {
  const first = String(b.name || "").split(/\s+/)[0];
  const html = wrapEmail("Your quote & invoice", `
    <p>Hi ${esc(first)}, thanks for booking Wild Soja! Here's everything for your event.</p>${summary(b, f)}
    ${invoiceRowsHtml(f)}
    <p style="margin-top:18px"><b style="color:#fff">To lock in your date,</b> send the <b style="color:#fff">${money(f.deposit)} deposit</b> by Interac e-Transfer to <b style="color:#fff">${esc(CFG.bookingEmail)}</b> and put <b style="color:#fff">${esc(f.invoiceNo)}</b> in the message. There's nothing to sign: sending the deposit means you agree to the booking terms. The balance of <b style="color:#fff">${money(f.balance)}</b> is due ${esc(K.balanceDue)}.</p>
    ${button(url, "View booking, invoice & terms")}
    <p style="font-size:13px;color:#8a839c">Invoice ${esc(f.invoiceNo)}. Questions? Just reply to this email.</p>`, base);
  return { subject: `Your Wild Soja quote & invoice (${f.invoiceNo})`, html,
    text: `Hi ${first}, here's your quote and invoice ${f.invoiceNo}: ${url}\nTotal ${money(f.grandTotal)}. To book, send the ${money(f.deposit)} deposit by Interac e-Transfer to ${CFG.bookingEmail} (sending it means you agree to the booking terms).` };
}
function receiptEmail(b, f, url, base, kind) {
  const title = kind === "deposit" ? "Deposit received: you're booked!" : "Paid in full: thank you!";
  const body = kind === "deposit"
    ? `<p>We received your ${money(f.deposit)} deposit. Your date is locked in. 🎉</p>${summary(b, f)}<p>The balance of <b style="color:#fff">${money(f.balance)}</b> is due ${esc(K.balanceDue)}. We'll be in touch to plan the music.</p>`
    : `<p>We received your final payment. Thanks for booking Wild Soja!</p>${summary(b, f)}`;
  return { subject: `${kind === "deposit" ? "Deposit received" : "Payment received"}: ${f.invoiceNo}`, html: wrapEmail(title, body + invoiceRowsHtml(f) + button(url, "View invoice"), base),
    text: `${title}\n${url}` };
}

module.exports = { terms, nextInvoiceNo, newToken, contractEmail, receiptEmail, money };
