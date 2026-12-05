/* GRILLER NORBURY — guided food assistant
   Asks a few quick questions, then recommends dishes from the real menu in data.js. */
(function () {
  const G = window.GRILLER;
  const B = G.business;
  const H = window.GrillerHours;
  const inMenuPage = /menu(\.html)?$/.test(location.pathname);
  const menuUrl = inMenuPage ? "#" : "menu.html";

  /* ---------- UI ---------- */
  const launch = document.createElement("button");
  launch.className = "chat-launch";
  launch.setAttribute("aria-label", "Open the Griller food guide");
  launch.innerHTML = `<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c1 3-1 4.5-1 7a3 3 0 0 0 6 0c0-1-.3-2-.8-2.8C18 7.5 20 10.5 20 14a8 8 0 0 1-16 0c0-4 3-6.5 5-8 .5 2 1.5 3 3-4z"/></svg></span><span class="lbl">What should I eat?</span>`;
  const box = document.createElement("section");
  box.className = "chat";
  box.setAttribute("aria-label", "Griller food guide");
  box.innerHTML = `
    <header class="chat-head">
      <div class="chat-avatar">G</div>
      <div><h3>Griller Food Guide</h3><p>Answers in seconds · picks from the real menu</p></div>
      <button class="x" aria-label="Close chat">×</button>
    </header>
    <div class="chat-log" role="log" aria-live="polite"></div>
    <form class="chat-input" autocomplete="off">
      <label class="sr-only" for="chat-text">Type a message</label>
      <input id="chat-text" placeholder="Ask about food, hours, halal…" />
      <button aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
    </form>`;
  document.body.append(launch, box);
  const log = box.querySelector(".chat-log");
  const form = box.querySelector("form");
  const input = box.querySelector("input");

  let started = false;
  launch.addEventListener("click", () => { box.classList.add("open"); launch.style.display = "none"; if (!started) { started = true; greet(); } setTimeout(() => input.focus(), 50); });
  box.querySelector(".x").addEventListener("click", () => { box.classList.remove("open"); launch.style.display = ""; });
  document.querySelectorAll("[data-open-chat]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); launch.click(); }));

  const scroll = () => (log.scrollTop = log.scrollHeight);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function user(text) { const d = document.createElement("div"); d.className = "msg user"; d.textContent = text; log.appendChild(d); scroll(); }
  function bot(html, delay = 450) {
    return new Promise((res) => {
      const t = document.createElement("div"); t.className = "msg bot typing"; t.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(t); scroll();
      setTimeout(() => { t.className = "msg bot"; t.innerHTML = html; scroll(); res(t); }, delay);
    });
  }
  function chips(options, { multi = false, onDone } = {}) {
    const wrap = document.createElement("div"); wrap.className = "chips";
    const chosen = new Set();
    options.forEach((o) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "chip" + (o.go ? " go" : ""); b.textContent = o.label;
      b.addEventListener("click", () => {
        if (o.href) { window.open(o.href, o.href.startsWith("tel:") ? "_self" : "_blank"); return; }
        if (multi && !o.final) { b.classList.toggle("on"); b.classList.contains("on") ? chosen.add(o.value) : chosen.delete(o.value); return; }
        wrap.remove();
        if (multi) { user(chosen.size ? [...chosen].map((k) => G.allergenNames[k]).join(", ") : o.label); onDone([...chosen], o); }
        else { user(o.label); o.run ? o.run() : onDone && onDone(o.value, o); }
      });
      wrap.appendChild(b);
    });
    log.appendChild(wrap); scroll();
  }
  const clearChips = () => log.querySelectorAll(".chips").forEach((c) => c.remove());

  /* ---------- Flow ---------- */
  let A = {};
  const mainOptions = () => [
    { label: "🔥 Help me choose", run: startQuiz, go: true },
    { label: "Are you open?", run: answerHours },
    { label: "Where are you?", run: answerLocation },
    { label: "Allergens", run: answerAllergens },
    { label: "Is it halal?", run: answerHalal },
    { label: "📞 Call to order", href: B.phoneHref },
  ];
  async function greet() {
    await bot(`Hey 👋 Welcome to <strong>Griller</strong>, charcoal grilling in Norbury since ${B.established}.`, 300);
    await bot("Not sure what to order? Answer a few quick questions and I'll pick dishes for you from our menu.");
    chips(mainOptions());
  }
  async function anythingElse() { await bot("Anything else I can help with?", 350); chips(mainOptions()); }

  async function startQuiz() {
    A = {};
    await bot("Love it. First up, <strong>who's eating?</strong>");
    chips([
      { label: "Just me", value: 1 }, { label: "Two of us", value: 2 },
      { label: "Family (3–4)", value: 4 }, { label: "Big group (5+)", value: 6 },
    ], { onDone: (v) => { A.people = v; qCraving(); } });
  }
  async function qCraving() {
    await bot(A.people > 2 ? "Feeding a crowd, nice. <strong>What are you craving?</strong>" : "<strong>What are you in the mood for?</strong>");
    chips([
      { label: "Peri peri chicken", value: "chicken" }, { label: "A burger", value: "burger" },
      { label: "Pizza", value: "pizza" }, { label: "Lamb chops & grills", value: "grill" },
      { label: "A wrap", value: "wrap" }, { label: "Something veggie", value: "veg" },
      { label: "Surprise me", value: "any" },
    ], { onDone: (v) => { A.craving = v; v === "veg" ? qHunger() : qHeat(); } });
  }
  async function qHeat() {
    await bot("How much <strong>heat</strong> can you handle? 🌶️");
    chips([
      { label: "None, keep it fresh", value: 0 }, { label: "Mild & fruity", value: 1 },
      { label: "Medium", value: 2 }, { label: "Hot", value: 4 }, { label: "Extra hot, bring it", value: 5 },
    ], { onDone: (v) => { A.heat = v; qHunger(); } });
  }
  async function qHunger() {
    await bot("And <strong>how hungry</strong> are you?");
    chips([
      { label: "Just a snack", value: 1 }, { label: "Proper meal", value: 2 }, { label: "Starving", value: 3 },
    ], { onDone: (v) => { A.hunger = v; qBudget(); } });
  }
  async function qBudget() {
    await bot(A.people > 1 ? "Roughly what's the <strong>budget per person</strong>?" : "Roughly what do you want to <strong>spend</strong>?");
    chips([
      { label: "Under £8", value: 8 }, { label: "£8–£15", value: 15 }, { label: "£15+", value: 99 }, { label: "Not fussed", value: 999 },
    ], { onDone: (v) => { A.budget = v; qAllergy(); } });
  }
  async function qAllergy() {
    await bot("Last one. <strong>Any allergies or things to avoid?</strong> Tap all that apply, then Done.");
    const keys = ["gluten", "milk", "egg", "sesame", "mustard", "fish", "crustaceans", "nuts", "soya"];
    chips([
      ...keys.map((k) => ({ label: G.allergenNames[k], value: k })),
      { label: "None / Done ✓", value: "done", final: true, go: true },
    ], { multi: true, onDone: (list) => { A.avoid = list; recommend(); } });
  }

  /* ---------- Recommendation engine ---------- */
  const FIXED_SPICY = /(hot|dynamite|tikka|jalape|spice|masala|chilli)/i;
  function score(item, section) {
    const t = item.t;
    if (t.includes("drink") || t.includes("dessert") || item.n === "Sauce Pots") return -1e9;
    if (A.avoid.some((a) => item.a.includes(a))) return -1e9;
    if (A.craving === "veg" && !t.includes("veg")) return -1e9;
    if (A.craving !== "any" && A.craving !== "veg" && !t.includes(A.craving)) return -1e9;
    let s = 0;
    const tags = item.tags;
    if (tags.includes("popular")) s += 2;
    if (A.craving === "any" && tags.includes("popular")) s += 3;
    // sides only for snack mode
    const isSide = t.includes("sides") && !t.includes("chicken");
    if (isSide) s += A.hunger === 1 ? 1 : -6;
    // group size
    const serves = item.s || 1;
    if (A.people === 1) s += serves === 1 ? 3 : serves === 2 ? -1 : -8;
    else {
      const diff = Math.abs(serves - A.people);
      s += serves >= 2 ? 5 - diff * 1.5 : -2;
    }
    // hunger
    const meal = /meal|box|platter|bucket|combo|mixed grill/i.test(item.n);
    if (A.hunger === 1) s += meal ? -2 : 2;
    if (A.hunger === 2) s += meal ? 3 : 0;
    if (A.hunger === 3) s += (meal ? 3 : 0) + (/double|mega|tower|half pounder|6 lamb|whole/i.test(item.n) ? 3 : 0);
    // budget per person
    const pp = item.p / Math.max(1, A.people > 1 ? serves : 1);
    if (pp > A.budget) s -= 4 + (pp - A.budget);
    else if (A.budget < 99) s += 1;
    // heat
    if (A.heat !== undefined) {
      const fixedHot = tags.includes("spicy") && (FIXED_SPICY.test(item.n + " " + item.d) || !t.includes("chicken"));
      if (A.heat <= 1 && fixedHot) s -= 5;
      if (A.heat >= 4 && tags.includes("spicy")) s += 2;
    }
    if (tags.includes("kids") && A.people > 1) s -= 3;
    return s + Math.random() * 0.6; // tiny shuffle so repeat visits vary
  }
  function sauceTip() {
    if (A.craving === "veg" || A.craving === "pizza") return "";
    const h = A.heat ?? 2;
    const pick = h === 0 ? "Lemon & Herb" : h === 1 ? "Mango & Lime (or Garlic & Herb)" : h === 2 ? "Medium" : h === 4 ? "Hot, or Roasted Chilli for a smoky kick" : "Extra Hot";
    return `<br><br>🌶️ Sauce tip: ask for <strong>${pick}</strong>.`;
  }
  async function recommend() {
    const scored = [];
    G.menu.forEach((sec) => sec.items.forEach((it) => scored.push({ it, sec, s: score(it, sec) })));
    const ok = scored.filter((x) => x.s > -1e8).sort((a, b) => b.s - a.s);
    const picks = []; const usedSec = new Set();
    for (const x of ok) { if (picks.length >= 3) break; if (usedSec.has(x.sec.id) && ok.length > 6 && picks.length < 2) continue; picks.push(x); usedSec.add(x.sec.id); }
    for (const x of ok) { if (picks.length >= 3) break; if (!picks.includes(x)) picks.push(x); }

    if (!picks.length) {
      await bot("Hmm, nothing on the menu matches all of that. Our team can check ingredients and suggest something safe for you, so give us a quick call.");
      chips([{ label: `📞 Call ${B.phoneDisplay}`, href: B.phoneHref, go: true }, { label: "Start again", run: startQuiz }, { label: "Something else", run: anythingElse }]);
      return;
    }
    await bot(`Here's what I'd go for${A.people > 1 ? ` for ${A.people === 6 ? "your group" : A.people === 4 ? "the family" : "the two of you"}` : ""}:`, 650);
    picks.forEach((x, i) => {
      const it = x.it;
      const why = [];
      if (it.tags.includes("popular")) why.push("a regulars' favourite");
      if ((it.s || 1) >= 2 && A.people > 1) why.push(`feeds about ${it.s}`);
      if (A.avoid.length) why.push(`no ${A.avoid.map((a) => G.allergenNames[a].toLowerCase()).join(" / ")} listed`);
      if (it.tags.includes("veg")) why.push("vegetarian");
      const card = document.createElement("div");
      card.className = "rec";
      card.innerHTML = `<img src="${G.images[x.sec.image]}" alt="" loading="lazy"><div class="rec-body"><h4>${i === 0 ? "★ " : ""}${esc(it.n)}<span>${it.from ? "from " : ""}£${it.p.toFixed(2)}</span></h4><p>${esc(it.d)}</p>${why.length ? `<div class="why">Why: ${why.join(" · ")}</div>` : ""}</div>`;
      setTimeout(() => { log.appendChild(card); scroll(); }, 750 + i * 220);
    });
    setTimeout(async () => {
      const side = A.hunger >= 2 && A.craving !== "veg" ? "<br>Add <strong>Peri Peri Fries</strong> or <strong>Corn on the Cob</strong> on the side." : "";
      const alg = A.avoid.length ? `<br><br><small>⚠️ Allergen info is a guide only. Please tell the team about your allergy when you order so they can check sauces and cross-contact.</small>` : "";
      await bot(`Good choices all round.${side}${sauceTip()}${alg}`, 500);
      chips([
        { label: `📞 Call to order`, href: B.phoneHref, go: true },
        { label: "Order on Just Eat", href: B.order.justEat },
        { label: "See full menu", href: menuUrl === "#" ? "#top" : menuUrl },
        { label: "Try again", run: startQuiz },
      ]);
    }, 750 + picks.length * 220 + 200);
  }

  /* ---------- Quick answers ---------- */
  async function answerHours() {
    const st = H.getStatus();
    const today = G.hours[new Date().getDay()];
    const line = st.open ? `✅ <strong>We're open right now</strong>, until ${H.fmt(st.closesAt)}.` : `🔴 <strong>We're closed right now.</strong> We open ${st.opensLabel} at ${H.fmt(st.opensAt)}.`;
    const all = [1, 2, 3, 4, 5, 6, 0].map((d) => G.hours[d] ? `${H.DAYS[d].slice(0, 3)} ${H.fmt(G.hours[d].open)}–${H.fmt(G.hours[d].close)}` : `${H.DAYS[d].slice(0, 3)} closed`).join("<br>");
    await bot(`${line}<br><br>${all}`);
    anythingElse();
  }
  async function answerLocation() {
    await bot(`📍 ${B.address.join(", ")}.<br>On London Road near Norbury station. Dine in, collect or get it delivered.`);
    chips([
      { label: "Get directions", href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(B.mapsQuery)}`, go: true },
      { label: "See the map", href: "find-us.html" },
      { label: "Something else", run: anythingElse },
    ]);
  }
  async function answerAllergens() {
    await bot("We list the main allergens next to every dish on the menu page, and you can filter out anything you need to avoid. Sauces can contain mustard, milk or egg, and we cook in a shared kitchen, so always tell us about allergies when you order.");
    chips([
      { label: "Open the menu with filters", href: (inMenuPage ? "" : "menu.html") + "#allergens", go: true },
      { label: "Find a dish for my allergy", run: startQuiz },
      { label: "Something else", run: anythingElse },
    ]);
  }
  async function answerHalal() {
    await bot("Yes. Everything we serve is <strong>100% HMC halal</strong>, including all pizza toppings and our turkey rashers.");
    anythingElse();
  }
  async function answerDelivery() {
    await bot("We deliver across South London through Just Eat and Deliveroo, or you can call us and collect in about 15 minutes.");
    chips([
      { label: "Just Eat", href: B.order.justEat, go: true },
      { label: "Deliveroo", href: B.order.deliveroo },
      { label: "📞 Call to collect", href: B.phoneHref },
    ]);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = input.value.trim(); if (!q) return;
    input.value = ""; clearChips(); user(q);
    const t = q.toLowerCase();
    if (/(open|close|hour|time|today|tonight|late)/.test(t)) return answerHours();
    if (/(where|address|location|direction|find you|postcode|park)/.test(t)) return answerLocation();
    if (/(allerg|gluten|nut|dairy|milk|egg|sesame|coeliac|celiac|intoleran)/.test(t)) return answerAllergens();
    if (/(halal|hmc|haram|pork)/.test(t)) return answerHalal();
    if (/(deliver|uber|deliveroo|just ?eat|collect)/.test(t)) return answerDelivery();
    if (/(phone|call|number|contact|book|reserv|cater|party)/.test(t)) {
      await bot(`📞 Call us on <a href="${B.phoneHref}">${B.phoneDisplay}</a>. For catering and big orders, give us a ring and we'll sort it.`);
      return anythingElse();
    }
    const quick = [["pizza", "pizza"], ["burger", "burger"], ["lamb", "grill"], ["chop", "grill"], ["grill", "grill"], ["wrap", "wrap"], ["rolo", "wrap"], ["veg", "veg"], ["vegan", "veg"], ["chicken", "chicken"], ["wing", "chicken"], ["peri", "chicken"]];
    const hit = quick.find(([k]) => t.includes(k));
    if (hit || /(recommend|suggest|hungry|eat|food|choose|what should|menu|order)/.test(t)) {
      A = { craving: hit ? hit[1] : undefined };
      if (A.craving) {
        await bot(`Good shout. Let me narrow down the best ${A.craving === "grill" ? "grills" : A.craving === "veg" ? "veggie options" : A.craving} for you. <strong>Who's eating?</strong>`);
        return chips([{ label: "Just me", value: 1 }, { label: "Two of us", value: 2 }, { label: "Family (3–4)", value: 4 }, { label: "Big group (5+)", value: 6 }], { onDone: (v) => { A.people = v; A.craving === "veg" ? qHunger() : qHeat(); } });
      }
      return startQuiz();
    }
    await bot(`I'm best at food picks and quick questions. For anything else, the team is on <a href="${B.phoneHref}">${B.phoneDisplay}</a>.`);
    chips(mainOptions());
  });
})();
