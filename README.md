# AQUEENAH EXCLUSIVE — Frontend

Luxury editorial storefront frontend for GitHub Pages, built with semantic HTML, modular CSS and vanilla JavaScript.

## Architecture
- `index.html` — semantic storefront layout, navigation, campaign, catalog, payment information, newsletter, cart, search and Quick View shells.
- `styles.css` — responsive editorial design system, accessibility states, motion and reduced-motion rules.
- `products.js` — catalog data model, separated from UI logic.
- `app.js` — filtering, sorting, search, wishlist, Quick View, local cart persistence, subtotal calculation, hero controls and newsletter feedback.

## Run locally
Open `index.html` in a browser, or serve the repository root with a static server. GitHub Pages can publish directly from `main / (root)`.

## Important production checklist
The eight product records retained from the prototype are **illustrative placeholders**, not verified Aqueenah SKUs. Their price, discount, rating, stock, variants, materials, construction details, size charts and tolerance notes are intentionally unset. Replace these with approved catalog records and licensed product photographs before accepting orders.

The cart and subtotal are frontend demonstrations; no inventory reservation, order creation, payment processing or customer data service is connected. Newsletter submission currently provides local UI feedback only. Connect a trusted backend/provider before production.

Payment information describes supported methods and the stated H+2 dispatch target, but actual account details, payment links, international shipping availability, terms, returns, CS phone/WhatsApp and policy URLs must be confirmed by the store owner. Never publish unverified bank details.
