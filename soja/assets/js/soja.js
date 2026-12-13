/* Wild Soja site: header/footer, Book Now bar, sections drawn from the settings, booking form. */
(function () {
  const C = window.WN_CONFIG, P = window.WNPricing, S = window.SOJA;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => "$" + Number(n || 0).toLocaleString("en-CA", { maximumFractionDigits: 0 });
  const FILE = location.protocol === "file:";
  const page = document.body.dataset.page || "";
  const IG = `https://www.instagram.com/${S.instagram}/`;
  const TT = `https://www.tiktok.com/@${S.tiktok}`;
  const YT = `https://www.youtube.com/@${S.youtube}`;
  const icon = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 7l9 6 9-6"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  };

  // ---- header, drawer, footer, Book Now bar (same on every page) ----
  const links = [["index.html#services", "Services"], ["index.html#packages", "Packages"], ["index.html#how", "How it works"], ["index.html#events", "Events"], ["index.html#faq", "FAQ"]];
  const header = document.createElement("header");
  header.className = "top";
  header.innerHTML = `<div class="wrap">
    <a class="mark" href="index.html" aria-label="Wild Soja home">Wild <span>Soja</span><small>Wild Nation Entertainment</small></a>
    <nav aria-label="Main">${links.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</nav>
    <div class="right">${page === "book" ? "" : '<a class="btn sm" href="book.html">Book Now</a>'}<button class="menu-btn" aria-expanded="false" aria-controls="drawer">Menu</button></div></div>`;
  const drawer = document.createElement("div");
  drawer.className = "drawer"; drawer.id = "drawer";
  drawer.innerHTML = links.map(([h, t]) => `<a href="${h}">${t}</a>`).join("") + '<a href="terms.html">Booking terms</a>';
  document.body.prepend(drawer); document.body.prepend(header);
  const mb = $(".menu-btn", header);
  mb.onclick = () => { const o = drawer.classList.toggle("open"); mb.setAttribute("aria-expanded", o); mb.textContent = o ? "Close" : "Menu"; };
  drawer.addEventListener("click", (e) => { if (e.target.closest("a")) { drawer.classList.remove("open"); mb.textContent = "Menu"; } });

  if (page !== "book") {
    const bar = document.createElement("div");
    bar.className = "mobile-book";
    bar.innerHTML = '<a class="btn" href="book.html">Book Now</a>';
    document.body.append(bar); document.body.classList.add("has-mobile-book");
  }

  const foot = document.createElement("footer");
  foot.className = "foot";
  foot.innerHTML = `<div class="wrap">
    <span>© ${new Date().getFullYear()} Wild Nation Entertainment · DJ Wild Soja · Hamilton, ON</span>
    <nav aria-label="Footer"><a href="book.html">Book Now</a><a href="terms.html">Booking terms</a><a href="mailto:${esc(S.email)}">${esc(S.email)}</a><a href="${IG}" target="_blank" rel="noopener">Instagram @${esc(S.instagram)}</a><a href="${TT}" target="_blank" rel="noopener">TikTok @${esc(S.tiktok)}</a><a href="${YT}" target="_blank" rel="noopener">YouTube</a><a href="${esc(S.wildNationUrl)}" target="_blank" rel="noopener">Wild Nation events</a></nav></div>`;
  document.body.append(foot);

  // Values from the settings, wherever the page asks for them.
  const cfgText = { depositPercent: C.depositPercent + "%", replyTime: C.replyTime, hourlyRate: money(C.hourlyRate), email: S.email, instagram: "@" + S.instagram, tiktok: "@" + S.tiktok, youtube: "@" + S.youtube,
    years: S.yearsExperience, areas: S.areas, balanceDue: C.contract.balanceDue, arrive: C.contract.arriveMinutesBefore, reschedule: C.contract.rescheduleNoticeDays };
  $$("[data-cfg]").forEach((el) => { if (cfgText[el.dataset.cfg] != null) el.textContent = cfgText[el.dataset.cfg]; });
  $$("[data-href=email]").forEach((a) => (a.href = "mailto:" + S.email));
  $$("[data-href=ig]").forEach((a) => (a.href = IG));
  $$("[data-href=tt]").forEach((a) => (a.href = TT));
  $$("[data-href=yt]").forEach((a) => (a.href = YT));
  $$("[data-href=wn]").forEach((a) => (a.href = S.wildNationUrl));

  // ---- homepage sections ----
  const genres = $("#genres");
  if (genres) genres.innerHTML = S.genres.map((g) => `<li>${esc(g)}</li>`).join("");
  if (S.heroPhoto && $("#heroPhoto")) { $("#heroPhoto").innerHTML = `<img src="${esc(S.heroPhoto)}" alt="Wild Soja on the decks" width="800" height="1000">`; $("#heroPhoto").hidden = false; $(".hero").classList.add("has-photo"); }

  const soon = $("#soon");
  if (soon) soon.innerHTML = "<b>Coming soon</b>" + C.comingSoon.map((x) => `<span>${esc(x)}<i>Soon</i></span>`).join("");

  const extraPrice = (n) => (C.extras.find((x) => x.name === n) || {}).price;
  $$("[data-extra-price]").forEach((el) => { const p = extraPrice(el.dataset.extraPrice); if (p) el.textContent = "+" + money(p); });

  const pk = $("#pkgs");
  if (pk) {
    const keys = Object.keys(C.packages).filter((k) => !C.packages[k].hidden);
    pk.innerHTML = keys.map((k) => {
      const p = C.packages[k];
      return `<article class="slab pkg ${p.popular ? "pop" : ""}">${p.popular ? '<span class="tag">Most booked</span>' : ""}
        <h3>${esc(p.label)}</h3><p class="tl">${esc(p.tagline)}</p>
        <span class="from">Starting at</span><div class="amt">${money(P.packageFrom(C, k))}</div>
        <ul>${p.includes.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
        <a class="btn ${p.popular ? "" : "ghost"} block" href="book.html?package=${k}">Book ${esc(p.label)}</a></article>`;
    }).join("");
    const rows = [["DJ (Wild Soja)", () => true], ["Speakers sized to your crowd", () => true], ["Dance floor lighting", (p) => p.extras.includes("Lighting")],
      ["MC / hype man", (p) => p.extras.includes("MC / hype man")], ["Promo flyer design", (p) => p.extras.includes("Flyer & promo design")]];
    $("#compare").innerHTML = `<thead><tr><th><span class="sr-only">Included</span></th>${keys.map((k) => `<th scope="col">${esc(C.packages[k].label)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(([l, f]) => `<tr><td>${l}</td>${keys.map((k) => f(C.packages[k]) ? '<td class="y" aria-label="Included">✓</td>' : '<td class="n" aria-label="Not included">–</td>').join("")}</tr>`).join("")}
      <tr><td>Starting at</td>${keys.map((k) => `<td class="gold"><b>${money(P.packageFrom(C, k))}</b></td>`).join("")}</tr></tbody>`;
  }

  const steps = $("#steps");
  if (steps) {
    const st = [
      ["Send your inquiry", "Fill out the booking form: date, venue, guests and what you need. Takes about two minutes."],
      ["Get your quote", `I reply within <b>${esc(C.replyTime)}</b> with your quote and confirm I'm available.`],
      ["Send the deposit", `A <b>${C.depositPercent}% deposit</b> by e-Transfer to <b>${esc(S.email)}</b> confirms your booking.`],
      ["No signing needed", `Sending the deposit means you agree to the <a class="gold" href="terms.html">booking terms</a>. That's it.`],
      ["Pay the balance", `The balance is due <b>${esc(C.contract.balanceDue)}</b>. Then we party.`],
    ];
    steps.innerHTML = st.map(([h, p], i) => `<li class="slab"><div class="n">0${i + 1}</div><h3>${h}</h3><p>${p}</p></li>`).join("");
  }

  const quotes = $("#quotes");
  if (quotes) {
    const t = (S.testimonials || []).filter((x) => x && x.quote);
    quotes.innerHTML = t.length
      ? t.map((x) => `<figure class="slab quote"><blockquote>${esc(x.quote)}</blockquote><figcaption><b>${esc(x.name)}</b>${x.event ? " · " + esc(x.event) : ""}</figcaption></figure>`).join("")
      : `<div class="slab quote empty" style="grid-column:1/-1"><h3>Reviews coming soon</h3><p>Only real reviews from real clients go here.</p>
         <a class="btn ghost sm" href="${S.reviewLink ? esc(S.reviewLink) : `mailto:${esc(S.email)}?subject=${encodeURIComponent("My Wild Soja review")}`}" ${S.reviewLink ? 'target="_blank" rel="noopener"' : ""}>Booked with us? Leave a review</a></div>`;
  }

  const evs = $("#evs");
  if (evs) evs.innerHTML = S.events.map((e) => `<a class="slab ev" href="${esc(S.wildNationUrl.replace(/\/$/, "") + "/" + (e.link || ""))}" target="_blank" rel="noopener">
      <div class="pic ${e.image ? "" : "pool"}" ${e.image ? `style="background-image:url('${esc(e.image)}')"` : ""}>${e.image ? "" : `<span>${esc(e.name)}</span>`}</div>
      <div class="body"><span class="when">${esc(e.when)}</span><h3>${esc(e.name)}</h3><p>${esc(e.text)}</p><span class="go">See Wild Nation events →</span></div></a>`).join("");

  // ---- booking form ----
  const form = $("#booking");
  if (form) bookingForm(form);

  function bookingForm(form) {
    const f = form.elements;
    f.eventType.insertAdjacentHTML("beforeend", Object.entries(C.eventTypes).map(([k, t]) => `<option value="${k}">${esc(t.label)}</option>`).join(""));
    f.city.insertAdjacentHTML("beforeend", C.travel.cities.map((c) => `<option>${esc(c.name)}</option>`).join(""));
    f.mics.innerHTML = C.mics.map((m) => `<option value="${m.count}">${esc(m.label)}</option>`).join("");
    const tmr = new Date(Date.now() + 864e5); f.date.min = tmr.toISOString().slice(0, 10);

    // URL like book.html?package=party preselects a package.
    const want = new URLSearchParams(location.search).get("package");
    if (want) $$('input[name="package"]', form).forEach((r) => (r.checked = r.value === want));

    const addOns = { add_mc: "MC / hype man", add_lighting: "Lighting", add_flyer: "Flyer & promo design" };
    function syncPackage() {
      const pkg = C.packages[f.package.value];
      const inc = (pkg && pkg.extras) || [];
      for (const [name, label] of Object.entries(addOns)) {
        const box = f[name], included = inc.includes(label);
        box.disabled = included; if (included) box.checked = true; else if (box.dataset.auto) box.checked = false;
        box.dataset.auto = included ? "1" : "";
        box.closest(".choice").querySelector("small").textContent = included ? `Included in ${pkg.label}` : box.dataset.note;
      }
    }
    $$("[name^=add_]", form).forEach((b) => (b.dataset.note = b.closest(".choice").querySelector("small").textContent));
    function hours() {
      const a = f.startTime.value, b = f.endTime.value;
      if (!a || !b) return null;
      const [ah, am] = a.split(":").map(Number), [bh, bm] = b.split(":").map(Number);
      let h = (bh * 60 + bm - (ah * 60 + am)) / 60; if (h <= 0) h += 24;
      return Math.round(h * 2) / 2;
    }
    function syncHours() {
      const h = hours();
      $("#hoursNote").textContent = h ? `That's ${h} hour${h === 1 ? "" : "s"}${h > C.defaultHours ? ` (extra hours are ${money(C.hourlyRate)}/hr)` : ""}.` : "";
    }
    const toggles = () => {
      $("#otherCity").hidden = !/else/i.test(f.city.value);
      $("#referralWrap").hidden = f.heardFrom.value !== "Friend or family";
    };
    form.addEventListener("change", (e) => { if (e.target.name === "package") syncPackage(); syncHours(); toggles(); clearErr(e.target); });
    form.addEventListener("input", (e) => { syncHours(); clearErr(e.target); });
    syncPackage(); syncHours(); toggles();

    function clearErr(el) { const fl = el.closest && el.closest(".field"); if (fl) fl.classList.remove("bad"); }
    function validate() {
      let first = null;
      const need = [["name", (v) => v.trim()], ["email", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())], ["phone", (v) => v.replace(/\D/g, "").length >= 7],
        ["eventType", (v) => v], ["date", (v) => v && v >= f.date.min], ["startTime", (v) => v], ["endTime", (v) => v], ["city", (v) => v], ["guests", (v) => Number(v) > 0]];
      for (const [n, ok] of need) {
        const bad = !ok(f[n].value || ""); f[n].closest(".field").classList.toggle("bad", bad);
        if (bad && !first) first = f[n];
      }
      const pkgOk = !!$('input[name="package"]:checked', form);
      $("#pkgField").classList.toggle("bad", !pkgOk); if (!pkgOk && !first) first = $("#pkgField");
      if (first) { first.scrollIntoView({ behavior: "smooth", block: "center" }); if (first.focus) first.focus({ preventScroll: true }); }
      return !first;
    }

    function quote() {
      const pkgKey = f.package.value === "unsure" ? "" : f.package.value;
      return P.calculate(C, {
        type: f.eventType.value, hours: hours() || C.defaultHours, city: f.city.value, location: f.location.value, guests: f.guests.value,
        venueSound: f.venueSound.value, mics: f.mics.value, package: pkgKey,
        extras: Object.entries(addOns).filter(([n]) => f[n].checked).map(([, l]) => l),
        referral: f.heardFrom.value === "Friend or family" ? f.referral.value : "",
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = $("#formErr"); err.textContent = "";
      if (f["bot-field"].value) return;
      if (!validate()) return;
      if (FILE) { err.textContent = "This is a preview on your computer. The form sends once the site is on Netlify."; return; }
      const q = quote(), h = hours();
      f.hours.value = h || "";
      f.eventTypeLabel.value = (C.eventTypes[f.eventType.value] || {}).label || "";
      f.ref.value = "WS-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      f.estimate.value = q.customType ? "Custom quote" : money(q.total) + (q.custom ? " + travel" : "");
      f.suggestedQuote.value = q.customType ? "Custom quote: sound rental / full production"
        : q.lines.map((l) => `${l.label}: ${l.amount < 0 ? "-" : ""}${money(Math.abs(l.amount))}`).join("\n") +
          `\nTOTAL ${money(q.total)}${q.custom ? " + travel (quote it yourself)" : ""}${q.minApplied ? ` (minimum ${money(q.minimum)} applied)` : ""}` +
          `\nDeposit (${C.depositPercent}%): ${money(q.deposit)}`;
      const btn = $("#sendBtn"); btn.disabled = true; btn.textContent = "Sending…";
      try {
        const body = new URLSearchParams(new FormData(form));
        const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
        if (!r.ok) throw new Error(String(r.status));
        showDone(q, f.ref.value);
      } catch (ex) {
        btn.disabled = false; btn.textContent = "Send booking inquiry";
        err.innerHTML = `Couldn't send right now. Please try again, or email <a class="gold" href="mailto:${esc(S.email)}">${esc(S.email)}</a>.`;
      }
    });

    function showDone(q, ref) {
      form.hidden = true; $("#intro") && ($("#intro").hidden = true);
      const d = $("#done"); d.hidden = false;
      $("#doneName").textContent = f.name.value.trim().split(/\s+/)[0];
      $("#doneRef").textContent = ref;
      if (C.showEstimate !== "never") {
        $("#doneEst").hidden = false;
        if (q.customType) { $("#estAmt").textContent = "Custom quote"; $("#estNote").textContent = "Sound rental and full-event production depend on the setup. I'll put a price together for you."; }
        else {
          $("#estAmt").textContent = money(q.total) + (q.custom ? " + travel" : "");
          $("#estNote").textContent = `Estimate for ${q.hours} hours${q.discount ? `, including your ${q.discountPct}% referral discount` : ""}. Your final quote comes from me. The ${C.depositPercent}% deposit would be about ${money(q.deposit)}.`;
        }
      }
      scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (FILE) {
    const n = document.createElement("div"); n.className = "preview-note";
    n.textContent = "Preview from your computer. The booking form sends once the site is on Netlify.";
    document.body.append(n);
  }
})();
