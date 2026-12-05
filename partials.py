"""Shared header/footer for the static pages.
Run `python3 partials.py` after editing to rebuild index.html and menu.html
from the *.src.html templates. Netlify serves the generated files directly."""
from pathlib import Path

ROOT = Path(__file__).parent

ICON = {
    "phone": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    "bag": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/></svg>',
    "pin": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    "clock": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    "chev": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px"><path d="m6 9 6 6 6-6"/></svg>',
}

HEAD = """<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#161310">
<link rel="icon" href="favicon.png" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/styles.css">
<meta name="view-transition" content="same-origin">
<meta property="og:site_name" content="Griller Norbury">
<meta name="twitter:card" content="summary_large_image">"""


def header(active):
    def link(href, label, key):
        cur = ' aria-current="page"' if key == active else ""
        return f'<a href="{href}"{cur}>{label}</a>'
    return f"""<div class="progress" aria-hidden="true"></div>
<a class="skip" href="#main">Skip to content</a>
<div class="statusbar">
  <div class="container">
    <a href="hours.html" class="status-pill" data-status><span class="status-dot"></span><span class="status-label">Checking…</span><span class="status-detail hide-sm"></span></a>
    <span class="halal hide-sm">100% HMC Halal</span>
    <a href="#" data-phone class="status-pill">{ICON['phone'].replace('<svg', '<svg width="14" height="14"')}<span data-phone-text></span></a>
  </div>
</div>
<header class="site-header">
  <div class="container">
    <a class="brand brand-logo" href="index.html" aria-label="Griller Norbury London, home">
      <img src="assets/img/griller-lockup.webp" alt="Griller" width="183" height="54">
      <span class="brand-meta"><span class="brand-sub">Norbury London</span><span class="brand-est">EST. 2003</span></span>
    </a>
    <nav class="nav" id="site-nav" aria-label="Main">
      {link("index.html", "Home", "home")}
      {link("menu.html", "Menu", "menu")}
      {link("about.html", "About", "about")}
      {link("hours.html", "Hours", "hours")}
      {link("reviews.html", "Reviews", "reviews")}
      {link("allergens.html", "Allergens", "allergens")}
      {link("find-us.html", "Find Us", "find")}
    </nav>
    <div class="header-cta">
      <div class="order-wrap">
        <button class="btn btn-red btn-sm" aria-haspopup="true" aria-expanded="false">{ICON['bag']}<span class="btn-order-text">Order Online</span>{ICON['chev']}</button>
        <div class="order-menu" role="menu">
          <a role="menuitem" href="#" data-phone>Call to collect <small data-phone-text></small></a>
          <a role="menuitem" href="#" data-justeat target="_blank" rel="noopener">Just Eat <small>Delivery</small></a>
          <a role="menuitem" href="#" data-deliveroo target="_blank" rel="noopener">Deliveroo <small>Delivery</small></a>
        </div>
      </div>
      <button class="menu-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
      </button>
    </div>
  </div>
</header>"""


def footer(home):
    return f"""<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div>
        <a class="brand brand-logo" href="index.html" style="align-items:flex-start">
          <img src="assets/img/griller-logo-dark.webp" alt="Griller, the healthier option" width="170" height="157" loading="lazy">
          <span class="brand-meta"><span class="brand-sub">Norbury London</span><span class="brand-est">EST. 2003</span></span>
        </a>
        <p style="margin-top:18px;max-width:320px">Charcoal-grilled peri peri chicken, gourmet burgers and Grillo® stone-baked pizza. Family run on London Road since 2003. 100% HMC halal.</p>
      </div>
      <div>
        <h4>Visit</h4>
        <ul>
          <li>1420 London Road</li>
          <li>Norbury, London SW16 4BZ</li>
          <li><a href="find-us.html">Map &amp; directions →</a></li>
        </ul>
      </div>
      <div>
        <h4>Order</h4>
        <ul>
          <li><a href="#" data-phone><span data-phone-text></span></a></li>
          <li><a href="#" data-justeat target="_blank" rel="noopener">Just Eat</a></li>
          <li><a href="#" data-deliveroo target="_blank" rel="noopener">Deliveroo</a></li>
          <li><a href="menu.html">Full menu</a></li>
        </ul>
      </div>
      <div>
        <h4>Info</h4>
        <ul>
          <li><a href="allergens.html">Allergens</a></li>
          <li><a href="hours.html">Opening hours</a></li>
          <li><a href="about.html">Our story</a></li>
          <li><a href="reviews.html">Reviews</a></li>
          <li><button class="linkish" data-cookie-settings>Cookie settings</button></li>
          <li><a href="admin.html" rel="nofollow">Staff login</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span data-year></span> Griller Norbury. All rights reserved.</span>
      <span>Eat Griller, Eat Healthy™</span>
    </div>
  </div>
</footer>

<a class="fab-call" href="#" data-phone aria-label="Call Griller">{ICON['phone']} <span data-live-label data-open="Call now" data-closed="Call us">Call us</span></a>

<div class="cookie" id="cookie" role="dialog" aria-labelledby="ck-title" aria-live="polite">
  <h3 id="ck-title">We use cookies </h3>
  <p>Essential cookies keep this site working. With your OK we'll also use functional cookies (the Google map) and analytics cookies to see which dishes people look at. You can change this any time from the footer.</p>
  <div class="cookie-prefs">
    <div class="toggle-row"><div>Essential<small>Always on: remembers your cookie choice.</small></div><label class="switch"><input type="checkbox" checked disabled><span></span></label></div>
    <div class="toggle-row"><div>Functional<small>Loads the embedded Google map.</small></div><label class="switch"><input id="ck-functional" type="checkbox"><span></span></label></div>
    <div class="toggle-row"><div>Analytics<small>Anonymous visit statistics.</small></div><label class="switch"><input id="ck-analytics" type="checkbox"><span></span></label></div>
  </div>
  <div class="cookie-actions">
    <button class="btn btn-red btn-sm" id="ck-accept">Accept all</button>
    <button class="btn btn-ghost btn-sm" id="ck-reject">Essential only</button>
    <button class="btn btn-ghost btn-sm" id="ck-manage">Manage</button>
  </div>
</div>

<script src="assets/js/data.js"></script>
<script src="assets/js/main.js"></script>
<script src="assets/js/chat.js"></script>"""


def cta():
    # Text is filled in from the live opening hours by main.js; the defaults are safe at any time of day.
    return f"""<section class="cta-band" data-cta aria-label="Order from Griller">
    <div class="container">
      <div class="cta-copy">
        <p class="cta-kicker" data-status><span class="status-dot"></span><span class="status-label">Opening hours</span><span class="status-detail"></span></p>
        <h2 data-cta-title>Hungry? Order for collection or delivery.</h2>
      </div>
      <div class="cta-actions">
        <a class="btn btn-light" href="#" data-phone data-cta-call>{ICON['phone']} <span data-phone-text></span></a>
        <a class="btn btn-outline-light" href="menu.html" data-cta-menu>See the menu</a>
        <a class="btn btn-outline-light" href="hours.html" data-cta-hours hidden>Opening times</a>
      </div>
    </div>
  </section>"""


def build(src, out, active):
    html = (ROOT / src).read_text(encoding="utf-8")
    home = "" if active == "home" else "index.html"
    html = (html.replace("<!--HEAD-->", HEAD)
                .replace("<!--HEADER-->", header(active))
                .replace("<!--FOOTER-->", footer(home))
                .replace("<!--CTA-->", cta()))
    for k, v in ICON.items():
        html = html.replace(f"<!--ICON:{k}-->", v)
    (ROOT / out).write_text(html, encoding="utf-8", newline=chr(10))
    print("built", out)


if __name__ == "__main__":
    for src, out, key in [
        ("index", "index.html", "home"), ("menu", "menu.html", "menu"), ("about", "about.html", "about"),
        ("hours", "hours.html", "hours"), ("reviews", "reviews.html", "reviews"),
        ("allergens", "allergens.html", "allergens"), ("find-us", "find-us.html", "find"),
    ]:
        build(f"src/{src}.src.html", out, key)
