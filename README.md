# Griller Norbury website

Static website for Griller, 1420 London Road, Norbury SW16 4BZ. No framework, no build tools needed.

## What's in it
- `index.html` home: hero, food categories, sauce heat scale, links to every page
- `menu.html` full menu with search, filters and allergen filter
- `about.html`, `hours.html` (live Open/Closed + contact), `reviews.html`, `allergens.html`
- `find-us.html` map shown inside an iPhone-style frame (loads after cookie consent or a tap)
- `admin.html` staff login page (UI only, not connected to anything yet)
- Food guide chatbot on every page (`assets/js/chat.js`)

## Editing content
Almost everything lives in **`assets/js/data.js`**: phone number, opening hours, menu items and prices, allergens, reviews and image links.

Logo: `assets/img/griller-logo.png` (taken from their 100px Just Eat logo; swap in a high-res file when the client sends one).

Header and footer are shared. Edit `src/*.src.html` or `partials.py`, then run `python3 partials.py` to rebuild `index.html` and `menu.html` and commit the result.

## Deploy
Netlify: "Add new site → Import from GitHub", pick this repo. `netlify.toml` already sets everything up.

## Sources
Menu and prices from the restaurant's Just Eat listing (pizzas and loaded fries from Deliveroo), Dec 2026. Photos are from Unsplash (free licence) until the restaurant's own photos are ready.
