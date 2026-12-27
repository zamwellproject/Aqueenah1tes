# AQUEENAH EXCLUSIVE — Frontend

Luxury editorial storefront frontend for GitHub Pages, built with semantic HTML, modular CSS and vanilla JavaScript.

## Architecture
- `index.html` — editorial brand homepage: campaign hero, category discovery, brand story, values, payment information and contact. The product grid is intentionally not embedded here.
- `katalog.html` — standalone product catalog with category filters, search, sorting, saved items, comparison, cart drawer and quick view. Supports category deep links such as `katalog.html?category=abaya`.
- `product.html` — dedicated product detail page, opened with `product.html?id=<product-id>` and linked back to the catalog.
- `home.js` — homepage-only hero carousel, mobile navigation and editorial scroll interactions.
- `product-page.js` — renders product information, variant selector (when available), quantity control, accordions, related products, and an image/video-ready media gallery.
- `styles.css` — responsive editorial design system, accessibility states, motion and reduced-motion rules.
- `products.js` — catalog data model, separated from UI logic.
- `app.js` — catalog filters, sorting, search, pagination, wishlist, product comparison, variant selection, quantity controls, local cart persistence and campaign controls.

## Current interaction scope
- Catalog filtering, sorting and pagination.
- Search, dedicated product detail page, wishlist and comparison (up to three products).
- Product detail pages share the same `products.js` data source and the same local browser cart as the storefront.
- Variant selector appears when verified variants exist in a product record.
- Cart persists in the current browser and supports quantity changes/removal.
- Product price and subtotal remain explicitly unconfirmed when no verified price exists.

## Run locally
Open `index.html` in a browser, or serve the repository root with a static server. GitHub Pages can publish directly from `main / (root)`.

## Production requirements — not yet connected
The eight product records are **illustrative placeholders**, not verified Aqueenah SKUs. Replace names, descriptions, product imagery, price, stock, variants, materials, construction details, size charts and tolerance notes with approved catalog data before accepting orders.

The cart is a frontend demonstration. It does not reserve inventory, create orders, process payments, authenticate customers or store orders on a server. Newsletter submission provides local UI feedback only. Connect a trusted backend/provider before production.

Payment methods and the H+2 dispatch target are informational only. Actual account details, payment links, international shipping availability, terms, returns, customer-care contact details and policy URLs must be confirmed by the store owner. Never publish unverified bank details.

## Accessibility and performance
Semantic controls, keyboard dismissal, visible state labels, lazy-loaded catalog imagery and reduced-motion handling are included. Verify image licensing, image quality, mobile Safari behavior, keyboard navigation and contrast before launch.


## Admin dashboard — planned, not available yet
There is currently **no admin dashboard or admin login route** in this frontend. Product records in `products.js` are static demo data. The next admin phase requires a backend with authenticated admin accounts and role checks, a protected database for products and orders, and server-side validation. A frontend-only password or hidden URL is not secure. Once implemented, the dashboard will be reached from a dedicated route such as `/admin/` (the exact public URL will be documented after deployment); admin credentials will be created through the backend provider, not hard-coded in this repository.


## Product media presentation
A product may optionally define a `media` array in `products.js`. Each item uses `{ type: "image" | "video", src: "...", poster?: "...", alt?: "..." }`. Use HTTPS media URLs (or same-origin relative paths). For video, prefer MP4 (H.264/AAC) for broad mobile-browser compatibility; WebM may be supplied as an alternative item in the gallery. The gallery uses native controls, `playsinline`, metadata-only preload, poster thumbnails, keyboard navigation, touch swipe for images, and loading/error feedback. It intentionally does not autoplay. Keep video files reasonably compressed and provide a poster image; verify playback on real iOS Safari and Android devices before launch.
