# Cravely — Food Discovery & Ordering Web App

**Live Demo:** [nimble-frangipane-f07d7f.netlify.app](https://nimble-frangipane-f07d7f.netlify.app)  
**Backend API:** [cravely-api-us84.onrender.com](https://cravely-api-us84.onrender.com)

> **Note:** The backend runs on Render's free tier and spins down after 15 minutes of inactivity. The first sign-in or order request after an idle period may take ~45–50 seconds while the server wakes up.

Cravely is a responsive full-stack food discovery and ordering application featuring neighbourhood-based browsing, interactive Leaflet delivery maps with GPS reverse-geocoding, Zod schema validation, and persistent MongoDB-backed cart/order history.

## Key Features
- **Discovery & Filtering:** Browse curated local kitchens and dishes by neighbourhood, cuisine, dietary preference, and search query.
- **Interactive Maps & GPS:** Pin exact delivery coordinates on a Leaflet map with OpenStreetMap reverse-geocoding and a live kitchen-to-table route view on order confirmation.
- **Authentication & Persistence:** JWT-based Sign In and Account Registration with persistent MongoDB Atlas order and profile history.
- **Form Validation:** Field-level schema validation powered by Zod for account registration, sign-in, and Indian mobile/address checkout inputs.
- **Cart, Reorder & Theme Support:** Multi-kitchen bag management with promo code support, one-click reorder from past receipts, and a Light/Dark editorial theme switcher.

## Tech Stack
- **Frontend:** React, React Router, Vite, CSS3 (Custom Properties)
- **Maps & Geolocation:** Leaflet, OpenStreetMap Nominatim API
- **Validation & Icons:** Zod, Lucide React
- **Backend:** Node.js, Express.js, JWT, CORS
- **Database & Hosting:** MongoDB Atlas, Mongoose, Netlify, Render

## Run Locally

### 1. Start the Backend (`server/`)
```bash
cd server
npm install
