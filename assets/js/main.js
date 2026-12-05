/* GRILLER NORBURY — shared site behaviour */
(function () {
  const G = window.GRILLER;
  const B = G.business;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  /* ---------------- Opening hours (Europe/London) ---------------- */
  function londonNow() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false,
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { day, mins: (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10) };
  }
  const toMins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const fmt = (t) => {
    const [h, m] = t.split(":").map(Number);
    const ampm = h >= 12 && h < 24 ? "pm" : "am";
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}${m ? ":" + String(m).padStart(2, "0") : ""}${ampm}`;
  };
  const span = (d) => { // returns [start, end] minutes relative to that day's midnight
    const h = G.hours[d]; if (!h) return null;
    const s = toMins(h.open); let e = toMins(h.close); if (e <= s) e += 1440; return [s, e];
  };

  function getStatus() {
    const { day, mins } = londonNow();
    const today = span(day);
    const yday = span((day + 6) % 7);
    if (yday && mins + 1440 < yday[1]) return { open: true, closesAt: G.hours[(day + 6) % 7].close, minsLeft: yday[1] - (mins + 1440) };
    if (today && mins >= today[0] && mins < today[1]) return { open: true, closesAt: G.hours[day].close, minsLeft: today[1] - mins };
    // closed: find next opening
    for (let i = 0; i < 8; i++) {
      const d = (day + i) % 7; const s = span(d);
      if (!s) continue;
      if (i === 0 && mins >= s[0]) continue;
      const label = i === 0 ? "today" : i === 1 ? "tomorrow" : DAYS[d];
      return { open: false, opensAt: G.hours[d].open, opensLabel: label, minsUntil: i * 1440 + s[0] - mins };
    }
    return { open: false };
  }
  const human = (m) => { const h = Math.floor(m / 60), mm = m % 60; return h ? `${h}h ${mm}m` : `${mm} min`; };

  function renderStatus() {
    const st = getStatus();
    $$("[data-status]").forEach((el) => {
      el.classList.toggle("is-open", st.open);
      el.classList.toggle("is-closed", !st.open);
      const label = $(".status-label", el), detail = $(".status-detail", el), big = $(".big", el);
      const text = st.open ? "Open now" : "Closed";
      if (label) label.textContent = text;
      if (big) big.textContent = text;
      if (detail) detail.textContent = st.open
        ? `· closes ${fmt(st.closesAt)}`
        : st.opensAt ? `· opens ${st.opensLabel} at ${fmt(st.opensAt)}` : "";
    });
    const cd = $("#countdown");
    if (cd) cd.textContent = st.open
      ? (st.minsLeft <= 60 ? `Last orders soon: we close in ${human(st.minsLeft)}.` : `Kitchen is firing. We close at ${fmt(st.closesAt)} tonight.`)
      : st.opensAt ? `We open ${st.opensLabel} at ${fmt(st.opensAt)}, in ${human(st.minsUntil)}.` : "";
    const tbl = $("#hours-table");
    if (tbl) {
      const { day } = londonNow();
      const order = [1, 2, 3, 4, 5, 6, 0];
      tbl.innerHTML = order.map((d) => {
        const h = G.hours[d];
        return `<tr class="${d === day ? "today" : ""}"><td>${DAYS[d]}</td><td>${h ? `${fmt(h.open)} – ${fmt(h.close)}` : "Closed"}</td></tr>`;
      }).join("");
    }
  }
  window.GrillerHours = { getStatus, fmt, DAYS };

  /* ---------------- Header: mobile nav + order dropdown ---------------- */
  const toggle = $(".menu-toggle"), nav = $(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
    $$("a", nav).forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", false); }));
  }
  $$(".order-wrap").forEach((w) => {
    const btn = $("button", w), menu = $(".order-menu", w);
    btn.addEventListener("click", (e) => { e.stopPropagation(); const o = menu.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });
    document.addEventListener("click", (e) => { if (!w.contains(e.target)) { menu.classList.remove("open"); btn.setAttribute("aria-expanded", false); } });
  });

  /* fill phone / links everywhere */
  $$("[data-phone]").forEach((a) => { a.href = B.phoneHref; if (!a.children.length && !a.textContent.trim()) a.textContent = B.phoneDisplay; });
  $$("[data-phone-text]").forEach((el) => (el.textContent = B.phoneDisplay));
  $$("[data-justeat]").forEach((a) => (a.href = B.order.justEat));
  $$("[data-deliveroo]").forEach((a) => (a.href = B.order.deliveroo));
  $$("[data-directions]").forEach((a) => (a.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(B.mapsQuery)}`));
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  $$("[data-img]").forEach((img) => { const k = img.dataset.img; if (G.images[k]) img.src = G.images[k]; });
  $$("[data-bg]").forEach((el) => { const k = el.dataset.bg; if (G.images[k]) el.style.backgroundImage = `url("${G.images[k]}")`; });

  /* ---------------- Cookie consent ---------------- */
  const KEY = "griller-consent-v1";
  const listeners = [];
  const readConsent = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const consent = {
    get: readConsent,
    has: (cat) => { const c = readConsent(); return !!(c && c[cat]); },
    onChange: (fn) => listeners.push(fn),
    save(c) {
      const v = { necessary: true, functional: !!c.functional, analytics: !!c.analytics, ts: new Date().toISOString() };
      localStorage.setItem(KEY, JSON.stringify(v));
      listeners.forEach((fn) => fn(v));
      hideBanner();
    },
  };
  window.GrillerConsent = consent;

  const banner = $("#cookie");
  function showBanner(withPrefs) {
    if (!banner) return;
    const c = readConsent();
    $("#ck-functional").checked = c ? c.functional : true;
    $("#ck-analytics").checked = c ? c.analytics : false;
    $(".cookie-prefs", banner).classList.toggle("open", !!withPrefs);
    banner.classList.add("show");
  }
  function hideBanner() { banner && banner.classList.remove("show"); }
  if (banner) {
    $("#ck-accept").addEventListener("click", () => consent.save({ functional: true, analytics: true }));
    $("#ck-reject").addEventListener("click", () => consent.save({ functional: false, analytics: false }));
    $("#ck-manage").addEventListener("click", () => {
      const p = $(".cookie-prefs", banner);
      if (p.classList.contains("open")) consent.save({ functional: $("#ck-functional").checked, analytics: $("#ck-analytics").checked });
      else { p.classList.add("open"); $("#ck-manage").textContent = "Save choices"; }
    });
    $$("[data-cookie-settings]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); $("#ck-manage").textContent = "Save choices"; showBanner(true); }));
    if (!readConsent()) setTimeout(() => showBanner(false), 900);
  }
  /* Analytics hook: drop your analytics snippet inside this function. It only runs after consent. */
  function startAnalytics() { /* e.g. load Google Analytics / Plausible here */ }
  if (consent.has("analytics")) startAnalytics();
  consent.onChange((c) => c.analytics && startAnalytics());

  /* ---------------- Map (loads only with functional cookies or on click) ---------------- */
  const mapFrame = $("#map");
  function loadMap() {
    if (!mapFrame || $("iframe", mapFrame)) return;
    const f = document.createElement("iframe");
    f.title = "Map showing Griller, 1420 London Road, Norbury";
    f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade";
    f.src = `https://maps.google.com/maps?q=${encodeURIComponent(B.mapsQuery)}&ll=${B.lat},${B.lng}&z=17&output=embed`;
    mapFrame.innerHTML = "";
    mapFrame.appendChild(f);
  }
  if (mapFrame) {
    if (consent.has("functional")) loadMap();
    consent.onChange((c) => c.functional && loadMap());
    const btn = $("#load-map"); btn && btn.addEventListener("click", loadMap);
  }

  /* ---------------- Home page renderers ---------------- */
  const reviewsEl = $("#reviews");
  if (reviewsEl) {
    reviewsEl.innerHTML = G.reviews.map((r) => `
      <figure class="review reveal">
        <div class="stars" aria-label="${r.stars} out of 5 stars">${"★".repeat(r.stars)}</div>
        <blockquote>“${r.text}”</blockquote>
        <cite>${r.name}</cite>
      </figure>`).join("");
  }
  const ratingsEl = $("#ratings");
  if (ratingsEl) {
    ratingsEl.innerHTML = G.ratings.map((r) => `
      <a class="rating-chip" href="${r.url}" target="_blank" rel="noopener">
        <strong>${r.score}★</strong><span>${r.source}<br>${r.count}</span>
      </a>`).join("");
  }
  const heatEl = $("#heat-scale");
  if (heatEl) {
    heatEl.innerHTML = G.sauces.map((s) => `<li><span>${s.name}</span><span class="heat-bar"><i style="width:${8 + s.heat * 18.4}%"></i></span></li>`).join("");
  }
  const algEl = $("#allergen-grid");
  if (algEl) {
    algEl.innerHTML = Object.values(G.allergenNames).map((n) => `<div class="allergen"><b>${n.slice(0, 2)}</b>${n}</div>`).join("");
  }

  /* ---------------- Reveal on scroll ---------------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 }) : null;
  $$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  renderStatus();
  setInterval(renderStatus, 30000);
})();
