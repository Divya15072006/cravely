# Cravely — Food Discovery & Ordering Web App

**Live Demo:** [nimble-frangipane-f07d7f.netlify.app](https://nimble-frangipane-f07d7f.netlify.app)

Cravely is a responsive food discovery and ordering application featuring neighbourhood-based browsing, interactive Leaflet delivery maps with GPS reverse-geocoding, Zod schema validation, and persistent cart/order history.

## Key Features
- **Discovery & Filtering:** Browse curated local kitchens and dishes by neighbourhood, cuisine, dietary preference, and search query.
- **Interactive Maps & GPS:** Pin exact delivery coordinates on a Leaflet map with OpenStreetMap reverse-geocoding and a live kitchen-to-table route view on order confirmation.
- **Authentication & Guest Access:** Sign In, Create Account, or use one-click Guest Demo Access with persistent session state.
- **Form Validation:** Field-level schema validation powered by Zod for account registration, sign-in, and Indian mobile/address checkout inputs.
- **Cart, Reorder & Theme Support:** Multi-kitchen bag management with promo code support, one-click reorder from past receipts, and a Light/Dark editorial theme switcher.

## Tech Stack
- **Frontend:** React, React Router, Vite, CSS3 (Custom Properties)
- **Maps & Geolocation:** Leaflet, OpenStreetMap Nominatim API
- **Validation & Icons:** Zod, Lucide React

## Run Locally
```bash
npm install
npm run dev
