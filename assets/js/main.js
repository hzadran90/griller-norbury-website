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
    // labels that should only promise "now" while the kitchen is actually open
    $$("[data-live-label]").forEach((el) => (el.textContent = st.open ? el.dataset.open : el.dataset.closed));
    // closing / order banner at the bottom of each page
    $$("[data-cta]").forEach((band) => {
      const title = $("[data-cta-title]", band), call = $("[data-cta-call]", band), hrs = $("[data-cta-hours]", band), menu = $("[data-cta-menu]", band);
      const soon = st.open && st.minsLeft <= 45;
      band.classList.toggle("is-open", st.open);
      band.classList.toggle("is-closed", !st.open);
      if (title) title.textContent = !st.open
        ? (st.opensAt ? `We're closed right now. Back ${st.opensLabel === "today" ? "today" : st.opensLabel === "tomorrow" ? "tomorrow" : "on " + st.opensLabel} at ${fmt(st.opensAt)}.` : "We're closed right now.")
        : soon ? `Last orders soon. We close at ${fmt(st.closesAt)}.` : "Hungry? We're on the grill now.";
      if (call) call.hidden = !st.open;
      if (hrs) hrs.hidden = st.open;
      if (menu) menu.className = st.open ? "btn btn-outline-light" : "btn btn-light";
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
  window.GrillerHours = { getStatus, fmt, DAYS, render: () => renderStatus() };

  /* ---------------- Header: mobile nav + order dropdown ---------------- */
  const toggle = $(".menu-toggle"), nav = $(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
    const closeNav = () => { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", false); };
    $$("a", nav).forEach((a) => a.addEventListener("click", closeNav));
    document.addEventListener("click", (e) => { if (nav.classList.contains("open") && !nav.contains(e.target) && !toggle.contains(e.target)) closeNav(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { closeNav(); toggle.focus(); } });
    addEventListener("resize", () => { if (innerWidth > 1180) closeNav(); }, { passive: true });
  }
  $$(".order-wrap").forEach((w) => {
    const btn = $("button", w), menu = $(".order-menu", w);
    btn.addEventListener("click", (e) => { e.stopPropagation(); const o = menu.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });
    document.addEventListener("click", (e) => { if (!w.contains(e.target)) { menu.classList.remove("open"); btn.setAttribute("aria-expanded", false); } });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { menu.classList.remove("open"); btn.setAttribute("aria-expanded", false); btn.focus(); } });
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
  /* look up a dish (and its menu section) by name, so prices on the home page always match the menu */
  const findItem = (name) => { for (const sec of G.menu) { const it = sec.items.find((i) => i.n === name); if (it) return { it, sec }; } return null; };
  const price = (it) => `${it.from ? "from " : ""}£${it.p.toFixed(2)}`;
  const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  $$("[data-price]").forEach((el) => { const f = findItem(el.dataset.price); if (f) el.textContent = price(f.it); });
  const popEl = $("#popular");
  if (popEl) {
    popEl.innerHTML = popEl.dataset.items.split("|").map(findItem).filter(Boolean).map(({ it, sec }, i) => `
      <a class="dish reveal" href="menu.html#${sec.id}" style="--d:${i * 0.06}s">
        <span class="dish-img"><img src="${G.photo(it.img)}" alt="${escH(it.n)}" loading="lazy" width="600" height="450"></span>
        <span class="dish-body"><span class="dish-name">${escH(it.n)}</span><span class="dish-price">${price(it)}</span></span>
        <span class="dish-desc">${escH(it.d)}</span>
      </a>`).join("");
  }
  const quoteEl = $("#visit-quote");
  if (quoteEl && G.reviews.length) {
    const pool = G.reviews.slice(0, 5); const r = pool[new Date().getDate() % pool.length];
    quoteEl.innerHTML = `<p>“${escH(r.text)}”</p><cite>${escH(r.name)}</cite>`;
  }
  const algEl = $("#allergen-grid");
  if (algEl) {
    algEl.innerHTML = Object.values(G.allergenNames).map((n) => `<div class="allergen"><b>${n.slice(0, 2)}</b>${n}</div>`).join("");
  }

  /* ---------------- Motion ---------------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  // direction variants
  $$(".about-media, .find-info").forEach((el) => el.classList.add("from-left"));
  $$(".about-copy").forEach((el) => el.classList.add("from-right"));
  $$(".phone-stage").forEach((el) => el.classList.add("zoom"));
  // stagger siblings
  $$(".cats, .reviews, .visit-grid, .hours-grid, .ratings").forEach((g) => $$(".reveal", g).forEach((el, i) => el.style.setProperty("--d", `${i * 0.09}s`)));

  // reveal on scroll
  // once an element has finished revealing, drop the .reveal class so its stagger delay
  // and reveal transition no longer slow down its own hover effects
  const settle = (el) => {
    const d = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
    setTimeout(() => { el.classList.remove("reveal"); el.style.removeProperty("--d"); }, reduce ? 0 : 950 + d * 1000);
  };
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); settle(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }) : null;
  $$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  // count-up numbers in stats
  function countUp(root) {
    if (reduce) return;
    $$(".stat strong", root).forEach((el) => {
      const m = el.textContent.match(/^([\d.]+)(.*)$/); if (!m || el.dataset.done) return;
      el.dataset.done = 1;
      const end = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, suffix = m[2];
      if (end > 1000) return; // years stay as-is
      const t0 = performance.now(), dur = 1400;
      const tick = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = (end * e).toFixed(dec) + suffix; if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }

  // header shrink + reading progress + gentle hero parallax
  const header = $(".site-header"), bar = $(".progress");
  let ticking = false;
  function onScroll() {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    const small = y > 30;
    header && header.classList.toggle("scrolled", small);
    document.documentElement.classList.toggle("hdr-small", small);
    if (bar) bar.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  // live London clock on the phone mock-up
  const clock = $("[data-clock]");
  if (clock) {
    const setClock = () => (clock.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "numeric", minute: "2-digit", hour12: false }).format(new Date()));
    setClock(); setInterval(setClock, 15000);
  }

  // page transitions: native cross-document View Transitions where supported, fade fallback elsewhere
  const nativeVT = "onpagereveal" in window && CSS.supports && CSS.supports("view-transition-name: a");
  if (!nativeVT && !reduce) {
    document.documentElement.classList.add("no-vt");
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]"); if (!a) return;
      const url = new URL(a.href, location.href);
      if (a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || url.origin !== location.origin || url.pathname === location.pathname || !/\.html$|\/$/.test(url.pathname)) return;
      e.preventDefault();
      document.documentElement.classList.add("leaving");
      setTimeout(() => (location.href = a.href), 260);
    });
    addEventListener("pageshow", (e) => { if (e.persisted) document.documentElement.classList.remove("leaving"); });
  }

  renderStatus();
  setInterval(renderStatus, 30000);
})();
