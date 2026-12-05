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
  const heatEl = $("#heat-scale");
  if (heatEl) {
    heatEl.innerHTML = G.sauces.map((s) => `<li><span>${s.name}</span><span class="heat-bar"><i style="width:${8 + s.heat * 18.4}%"></i></span></li>`).join("");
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
  $$(".phone-stage, .cat").forEach((el) => el.classList.add("zoom"));
  // stagger siblings
  $$(".cats, .reviews, .explore, .hours-grid, .ratings").forEach((g) => $$(".reveal", g).forEach((el, i) => el.style.setProperty("--d", `${i * 0.09}s`)));
  $$("#heat-scale li").forEach((li, i) => li.style.setProperty("--i", i));

  // reveal on scroll
  // once an element has finished revealing, drop the .reveal class so its stagger delay
  // and reveal transition no longer slow down its own hover effects
  const settle = (el) => {
    const d = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
    setTimeout(() => { el.classList.remove("reveal"); el.style.removeProperty("--d"); }, reduce ? 0 : 950 + d * 1000);
  };
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); countUp(e.target); settle(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }) : null;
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
  const header = $(".site-header"), bar = $(".progress"), heroImg = $(".hero-media img"), hero = $(".hero");
  let ticking = false;
  function onScroll() {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    const small = y > 30;
    header && header.classList.toggle("scrolled", small);
    document.documentElement.classList.toggle("hdr-small", small);
    if (bar) bar.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
    if (heroImg && !reduce && hero) { const hh = hero.offsetHeight; if (y < hh + 50) heroImg.style.translate = `0 ${Math.min(y, hh) * 0.1}px`; }
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  // drifting embers in the hero
  if (hero && !reduce) {
    const wrap = document.createElement("div"); wrap.className = "embers"; wrap.setAttribute("aria-hidden", "true");
    const count = innerWidth < 640 ? 9 : 16;
    for (let i = 0; i < count; i++) {
      const e = document.createElement("i");
      e.style.left = `${45 + Math.random() * 55}%`;
      e.style.setProperty("--dx", `${-60 + Math.random() * 120}px`);
      e.style.animationDuration = `${6 + Math.random() * 7}s`;
      e.style.animationDelay = `${Math.random() * 8}s`;
      const s = 2 + Math.random() * 3; e.style.width = e.style.height = `${s}px`;
      wrap.appendChild(e);
    }
    hero.appendChild(wrap);
  }

  // 3D tilt on food cards, spotlight on explore cards
  if (fine && !reduce) {
    $$(".cat").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
      });
      c.addEventListener("pointerleave", () => (c.style.transform = ""));
    });
    $$(".explore-card").forEach((c) => c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`); c.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));
    // phone follows the pointer a little
    const stage = $(".phone-stage"), phone = $(".iphone");
    if (stage && phone) {
      stage.addEventListener("pointermove", (e) => {
        const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        phone.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
      });
      stage.addEventListener("pointerleave", () => (phone.style.transform = ""));
    }
  }

  // ripple on buttons
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn"); if (!b || reduce) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
    const rip = document.createElement("span"); rip.className = "ripple";
    rip.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(rip); setTimeout(() => rip.remove(), 650);
  });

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
