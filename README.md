# AQUEENAH EXCLUSIVE — Frontend

Luxury editorial storefront prototype for GitHub Pages.

## Current implementation
- Responsive editorial homepage with a black, warm-white, and champagne-gold visual system.
- Refined serif/sans-serif typography, cinematic hero, editorial campaign section, and restrained motion.
- Product collection with category filters and responsive product cards.
- Shopping-bag drawer, add/remove interactions, live item count, and search panel.
- Mobile navigation, newsletter preview feedback, scroll reveals, keyboard dismissal, and reduced-motion support.
- Inline CSS and JavaScript in `index.html` are the live GitHub Pages implementation. This keeps the published page from breaking when a separate asset path is misconfigured.

## Files
- `index.html` — current self-contained published storefront.
- `styles.css` — standalone stylesheet retained for future modular development.
- `app.js` — standalone interaction script retained for future modular development.

## Publish on GitHub Pages
1. Open Settings → Pages.
2. Under Build and deployment, choose Deploy from a branch.
3. Select `main` and `/(root)`, then save.
4. Wait for the Pages deployment to complete.

## Important before production
This is a frontend prototype, not a live transactional shop. Product names, imagery, descriptions, prices, and stock are illustrative placeholders. Replace them with approved AQUEENAH EXCLUSIVE product data and licensed brand photography.

Checkout, payment gateway, inventory, customer accounts, order tracking, and admin dashboard are not connected. The newsletter form only displays frontend feedback. Do not accept real orders or payments through this prototype.

Google Fonts and Unsplash images are external dependencies. For production, use approved brand assets, optimize images to WebP/AVIF, and consider self-hosting fonts and images.
