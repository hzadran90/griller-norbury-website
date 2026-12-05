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

Logo: the Griller rooster mascot. Files in `assets/img/`:
- `griller-lockup.webp`: rooster + wordmark side by side, used in the header
- `griller-logo-dark.webp`: full logo recoloured for dark backgrounds (hero, footer, 404)
- `griller-logo.webp`: full logo in its original colours, for light backgrounds
- `og-griller.jpg`: 1200x630 share image; `favicon.png` and `apple-touch-icon.png` are made from the mascot

Header and footer are shared. Edit `src/*.src.html` or `partials.py`, then run `python3 partials.py` to rebuild all the public pages and commit the result.

## Deploy
Netlify: "Add new site → Import from GitHub", pick this repo. `netlify.toml` already sets everything up.

## Sources
Menu and prices from the restaurant's Just Eat listing (pizzas and loaded fries from Deliveroo), Dec 2026. Food photos are the restaurant's own dish photos from its Deliveroo listing, saved in `assets/img/food/` (square thumbnails in `assets/img/food/thumb/`). To swap a photo, replace the file with the same name, or add a new one and point the dish's `img` field in `assets/js/data.js` at it.
