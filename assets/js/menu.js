/* GRILLER NORBURY — menu page rendering, search and filters */
(function () {
  const G = window.GRILLER;
  const root = document.getElementById("menu-root");
  if (!root) return;
  const tabs = document.getElementById("menu-tabs");
  const search = document.getElementById("menu-search");
  const empty = document.getElementById("menu-empty");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const TAG_LABEL = { popular: "Popular", spicy: "Spicy", veg: "Vegetarian", share: "Sharing", value: "Value", kids: "Kids" };

  root.innerHTML = G.menu.map((sec) => `
    <section class="menu-section" id="${sec.id}" data-section>
      <div class="menu-section-head">
        <img src="${G.images[sec.image]}" alt="" loading="lazy">
        <div><h2>${esc(sec.title)}</h2><p>${esc(sec.blurb)}</p></div>
      </div>
      <div class="menu-items">
        ${sec.items.map((it) => `
          <article class="item${it.img ? " has-img" : ""}" data-item data-tags="${it.tags.join(" ")}" data-allergens="${it.a.join(" ")}" data-text="${esc((it.n + " " + it.d + " " + sec.title).toLowerCase())}">
            ${it.img ? `<img class="item-thumb" src="${G.thumb(it.img)}" alt="${esc(it.n)}" loading="lazy" width="120" height="120">` : ""}
            <h3>${esc(it.n)}</h3>
            <div class="price">${it.from ? "<small>from</small>" : ""}£${it.p.toFixed(2)}</div>
            <p>${esc(it.d)}</p>
            <div class="meta">
              ${it.tags.filter((t) => TAG_LABEL[t] && t !== "value").map((t) => `<span class="tag ${t}">${TAG_LABEL[t]}</span>`).join("")}
              ${it.a.map((a) => `<span class="tag al" title="Contains ${G.allergenNames[a]}">${G.allergenNames[a]}</span>`).join("")}
            </div>
          </article>`).join("")}
      </div>
    </section>`).join("");

  tabs.innerHTML = G.menu.map((s) => `<a href="#${s.id}" data-tab="${s.id}">${esc(s.title.replace(/ &.*| Peri Peri$/, ""))}</a>`).join("");

  /* allergen chips */
  const chipsEl = document.getElementById("allergen-chips");
  chipsEl.innerHTML = Object.entries(G.allergenNames).map(([k, n]) => `<button class="chip" data-allergen="${k}" aria-pressed="false">${n}</button>`).join("");
  const panel = document.getElementById("allergen-panel");
  const alToggle = document.getElementById("allergen-toggle");
  alToggle.addEventListener("click", () => { const o = panel.classList.toggle("open"); alToggle.setAttribute("aria-pressed", o); });
  if (location.hash === "#allergens") { panel.classList.add("open"); alToggle.setAttribute("aria-pressed", true); }

  const state = { q: "", tags: new Set(), avoid: new Set() };
  function apply() {
    let shown = 0;
    document.querySelectorAll("[data-section]").forEach((sec) => {
      let n = 0;
      sec.querySelectorAll("[data-item]").forEach((el) => {
        const tags = el.dataset.tags.split(" "), al = el.dataset.allergens.split(" ");
        const ok = (!state.q || el.dataset.text.includes(state.q)) &&
          [...state.tags].every((t) => tags.includes(t)) &&
          ![...state.avoid].some((a) => al.includes(a));
        el.style.display = ok ? "" : "none"; if (ok) n++;
      });
      sec.style.display = n ? "" : "none";
      const tab = tabs.querySelector(`[data-tab="${sec.id}"]`); if (tab) tab.style.display = n ? "" : "none";
      shown += n;
    });
    empty.style.display = shown ? "none" : "block";
  }
  search.addEventListener("input", () => { state.q = search.value.trim().toLowerCase(); apply(); });
  document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => {
    const t = b.dataset.filter; const on = !state.tags.has(t);
    on ? state.tags.add(t) : state.tags.delete(t); b.setAttribute("aria-pressed", on); apply();
  }));
  chipsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-allergen]"); if (!b) return;
    const k = b.dataset.allergen; const on = !state.avoid.has(k);
    on ? state.avoid.add(k) : state.avoid.delete(k); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); apply();
  });

  /* active tab on scroll */
  const links = [...tabs.querySelectorAll("a")];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("active", l.dataset.tab === en.target.id));
      const a = tabs.querySelector(`[data-tab="${en.target.id}"]`);
      a && tabs.scrollTo({ left: a.offsetLeft - 20, behavior: "smooth" });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("[data-section]").forEach((s) => io.observe(s));

  // honour #section links from the homepage after render
  if (location.hash && location.hash !== "#allergens") { const t = document.querySelector(location.hash); t && setTimeout(() => t.scrollIntoView(), 50); }
})();
