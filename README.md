# ElectroHome

> **Electronics & Household Shop** — A modern, full-featured e-commerce storefront built with Next.js 16 App Router, Tailwind CSS, and a clean component architecture. Designed for real-world deployment on Vercel with Supabase as the future backend.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Pages Overview](#pages-overview)
- [Component Descriptions](#component-descriptions)
- [Dummy Data](#dummy-data)
- [Future Roadmap](#future-roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Product Catalog** — Browse 15+ products across 3 categories (Electronics, Home Appliances, Kitchen)
- **Product Detail Pages** — Dynamic routes with image gallery, features list, pricing, ratings, and related products
- **Category Filtering** — Filter products by category with URL query parameter support (`?category=electronics`)
- **Search & Sort** — Live client-side search by name/description, sortable by price (asc/desc), rating, and alphabetical order
- **Admin Dashboard** — Full CRUD interface to add, edit, and delete products (client-side state, no auth required currently)
- **Hero Section** — Animated landing page hero with call-to-action buttons
- **Newsletter Signup** — Email capture section in the footer area
- **Contact Page** — Contact form with business address and support details
- **Responsive Design** — Mobile-first layout with hamburger nav, responsive grids (1 → 2 → 3 → 4 columns)
- **SEO Metadata** — Per-page Open Graph and title/description metadata via Next.js App Router `metadata` exports
- **Performance** — Next.js `<Image>` with remote pattern config for optimized image loading
- **INR Pricing** — Prices formatted in Indian Rupees using `Intl.NumberFormat`
- **Sticky Navbar** — Scroll-aware navbar with active route highlighting
- **Badge System** — Product badges: Best Seller, New Arrival, Hot Deal, Sale, Premium, Value Pick, etc.

---

## Tech Stack

```
[Next.js 16]        App Router, SSR/SSG, Image Optimization, Metadata API
[React 18]          Hooks (useState, useMemo, useEffect), Client Components
[Tailwind CSS 3]    Utility-first CSS, custom color palette (primary/accent), Inter font
[Inter Font]        Google Fonts — weights 300/400/500/600/700/800
[ESLint]            next/eslint-config-next for code quality
[Vercel]            Hosting (planned/current target)
[Supabase]          PostgreSQL + Storage + Auth (planned — see Roadmap)
```

**Color Palette (Tailwind custom theme):**

| Token       | Base Color      | Usage                        |
|-------------|-----------------|------------------------------|
| `primary`   | Blue (#2563eb)  | Buttons, links, active states |
| `accent`    | Orange (#f97316)| CTAs, badges, highlights      |

---

## Project Structure

```
cc_proj/
├── src/
│   ├── app/                          # Next.js App Router pages
│   │   ├── globals.css               # Global styles + Tailwind directives
│   │   ├── layout.js                 # Root layout: Navbar + Footer wrapper, metadata, viewport
│   │   ├── page.js                   # Home page: Hero, Categories, Featured Products, Promo, Newsletter
│   │   ├── products/
│   │   │   └── page.js               # Product catalog: search, filter, sort, grid display
│   │   ├── products/[id]/
│   │   │   ├── page.js               # Server component: fetch product by ID, pass to client
│   │   │   └── ProductDetailClient.js# Client component: image gallery, add to cart UI, related products
│   │   ├── contact/
│   │   │   └── page.js               # Contact form + business info
│   │   └── admin/
│   │       └── page.js               # Admin dashboard: product CRUD, stats overview, search
│   ├── components/                   # Shared UI components
│   │   ├── Navbar.js                 # Sticky header: logo, nav links, mobile hamburger menu
│   │   ├── Footer.js                 # Site footer: links, social icons, copyright
│   │   ├── ProductCard.js            # Product tile: image, name, price, rating, badge, link
│   │   ├── HeroSection.js            # Landing hero: headline, subtext, CTA buttons, background
│   │   ├── CategoryCard.js           # Category tile with icon, name, description, and link
│   │   └── NewsletterSection.js      # Email signup banner with input and submit button
│   └── lib/
│       └── data.js                   # Dummy product/category data + helper functions
├── jsconfig.json                     # Path alias: @/ → src/
├── next.config.mjs                   # Next.js config: remote image patterns (picsum.photos)
├── tailwind.config.js                # Tailwind config: custom colors, font family, content paths
├── postcss.config.mjs                # PostCSS config for Tailwind
├── package.json                      # Dependencies and npm scripts
└── package-lock.json                 # Lockfile
```

### File-by-file descriptions

| File | Role |
|------|------|
| `src/app/layout.js` | Root layout shared across all pages. Imports `globals.css`, renders `<Navbar>` and `<Footer>`, loads Inter font from Google Fonts, sets global `metadata` and `viewport` exports. |
| `src/app/page.js` | Home page (Server Component). Renders `<HeroSection>`, category grid, featured product grid (first 8 products), promo banner, "Why Choose Us" section, and `<NewsletterSection>`. |
| `src/app/products/page.js` | Products catalog (Client Component inside `<Suspense>`). Reads `?category` URL param, manages search/sort/filter state with `useMemo`. |
| `src/app/products/[id]/page.js` | Dynamic product detail page (Server Component). Uses `getProductById()` to find the product, returns 404 via `notFound()` if missing, renders `<ProductDetailClient>`. |
| `src/app/products/[id]/ProductDetailClient.js` | Client-side product detail UI. Image gallery with thumbnail navigation, feature list, stock badge, pricing with discount %, related products row. |
| `src/app/contact/page.js` | Static contact page with a form and business contact details. |
| `src/app/admin/page.js` | Admin dashboard (Client Component). Displays stat cards (total products, in/out of stock, categories), searchable product table, and an add/edit form. All state is in-memory — resets on page refresh. |
| `src/components/Navbar.js` | Sticky navigation bar. Uses `usePathname` for active link highlighting. Scroll listener adds shadow on scroll. Mobile menu animates open/close with CSS `max-height` transition. |
| `src/components/ProductCard.js` | Reusable product card. Displays thumbnail via `next/image`, product name, category, star rating, review count, current/original price, discount badge, and optional product badge. Links to `/products/[id]`. |
| `src/components/HeroSection.js` | Full-width hero with gradient background and animated text. Includes "Shop Now" and "View Catalog" CTA buttons. |
| `src/components/CategoryCard.js` | Card linking to `/products?category=[id]`. Shows category icon (emoji), name, and description. |
| `src/components/Footer.js` | Three-column footer with brand info, quick links, and social links. Copyright line at the bottom. |
| `src/components/NewsletterSection.js` | Email input with submit button. Currently UI-only (no backend integration). |
| `src/lib/data.js` | Single source of truth for all product and category data while Supabase is not yet integrated. See [Dummy Data](#dummy-data) section. |

---

## Prerequisites

Before running this project locally, ensure you have the following installed:

- **Node.js** version 18.17.0 or later ([download](https://nodejs.org/))
- **npm** version 9+ (bundled with Node.js) or **yarn** / **pnpm**
- **Git** for cloning the repository

Verify your versions:

```bash
node --version   # Should output v18.x.x or higher
npm --version    # Should output 9.x.x or higher
git --version
```

---

## Local Development Setup

Follow these steps to get the project running on your local machine:

**Step 1: Clone the repository**

```bash
git clone https://github.com/your-username/electrohome.git
cd electrohome
```

**Step 2: Install dependencies**

```bash
npm install
```

**Step 3: Create environment file (optional for now)**

```bash
# Create an empty .env.local — no variables needed until Supabase is integrated
touch .env.local
```

> Currently the project runs entirely on dummy data and requires no environment variables to start. The `.env.local` file will be needed once Supabase is integrated. See the [Environment Variables](#environment-variables) section for the required values.

**Step 4: Start the development server**

```bash
npm run dev
```

**Step 5: Open in browser**

Navigate to [http://localhost:3000](http://localhost:3000)

The development server supports Hot Module Replacement (HMR) — changes to source files are reflected instantly in the browser without a full page reload.

---

## Environment Variables

The project currently uses no environment variables (all data comes from `src/lib/data.js`).

Once Supabase is integrated, create a `.env.local` file in the project root with the following variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Optional: Supabase service role key (server-side only — never expose to browser)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

> **Important:** Never commit `.env.local` to version control. It is already listed in `.gitignore` by default in Next.js projects.

| Variable | Description | Required | Exposed to Browser |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes (future) | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous/public key | Yes (future) | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key for admin ops | Optional | No |

---

## Available Scripts

All scripts are defined in `package.json` and run via `npm run <script>`:

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `next dev` | Starts the development server on port 3000 with HMR |
| `build` | `next build` | Creates an optimized production build in `.next/` |
| `start` | `next start` | Runs the production server (requires `build` first) |
| `lint` | `next lint` | Runs ESLint with `eslint-config-next` rules |

**Usage examples:**

```bash
# Development
npm run dev

# Production build + run
npm run build
npm run start

# Lint check
npm run lint

# Lint and auto-fix
npm run lint -- --fix
```

---

## Pages Overview

| Route | File | Type | Description |
|-------|------|------|-------------|
| `/` | `src/app/page.js` | Server Component | Home page with hero, categories, featured products, promo banner, trust signals |
| `/products` | `src/app/products/page.js` | Client Component | Full product catalog with search, category filter, and sort controls |
| `/products?category=electronics` | `src/app/products/page.js` | Client Component | Pre-filtered catalog for Electronics category |
| `/products?category=home-appliances` | `src/app/products/page.js` | Client Component | Pre-filtered catalog for Home Appliances |
| `/products?category=kitchen` | `src/app/products/page.js` | Client Component | Pre-filtered catalog for Kitchen category |
| `/products/[id]` | `src/app/products/[id]/page.js` | Server + Client | Individual product detail page (e.g., `/products/1`) |
| `/contact` | `src/app/contact/page.js` | Server Component | Contact form and business information |
| `/admin` | `src/app/admin/page.js` | Client Component | Admin dashboard for product management |

### Category IDs

| Display Name | URL Slug |
|---|---|
| Electronics | `electronics` |
| Home Appliances | `home-appliances` |
| Kitchen | `kitchen` |

---

## Component Descriptions

### `Navbar.js`
- **Type:** Client Component (`'use client'`)
- **State:** `menuOpen` (boolean), `scrolled` (boolean)
- **Behavior:** Sticky top navigation. Adds drop shadow when page is scrolled past 20px. Hamburger menu on mobile with CSS height transition. Active route highlighted using `usePathname()`. Closes mobile menu automatically on route change.
- **Links:** Home, Products, Contact, Admin + "Shop Now" CTA button

### `Footer.js`
- **Type:** Server Component (no client state)
- **Content:** Brand logo + tagline, quick navigation links, social media icons (linked), legal/copyright

### `ProductCard.js`
- **Type:** Server or Client Component (no hooks, renders static JSX)
- **Props:** `product` object (from `data.js` schema)
- **Features:** Next.js `<Image>` for optimized thumbnails, star rating display, formatted INR price, strikethrough original price, discount percentage badge, optional product badge (e.g., "Best Seller"), "Out of Stock" overlay

### `HeroSection.js`
- **Type:** Server Component
- **Content:** Full-width gradient banner, animated headline, subtitle, dual CTA buttons (Shop Now → `/products`, Explore Categories → `#categories`)

### `CategoryCard.js`
- **Type:** Server Component
- **Props:** `category` object `{ id, name, icon, description }`
- **Behavior:** Links to `/products?category=[id]`, shows emoji icon, category name, description, and a "Shop Now" arrow link

### `NewsletterSection.js`
- **Type:** Client Component (for form interaction)
- **State:** `email` (string), `submitted` (boolean)
- **Behavior:** Email input with subscribe button, shows success state after submit. No backend connected currently.

---

## Dummy Data

All product and category data lives in a single file:

**`src/lib/data.js`**

### Data Shape

**Category object:**
```js
{
  id: 'electronics',           // URL slug used in query params
  name: 'Electronics',         // Display name
  icon: '📱',                  // Emoji icon for CategoryCard
  description: 'TVs, Phones, Laptops & more'
}
```

**Product object:**
```js
{
  id: '1',                     // String ID (used in dynamic route /products/[id])
  name: 'Samsung 55" 4K QLED Smart TV',
  category: 'electronics',     // Must match a category id
  price: 74999,                // Current price in INR (integer)
  originalPrice: 89999,        // MRP / original price (for discount display)
  rating: 4.5,                 // Float 0–5
  reviews: 238,                // Integer review count
  image: 'https://picsum.photos/seed/tv-samsung/400/300',   // Thumbnail (400x300)
  images: [                    // Gallery images (800x600)
    'https://picsum.photos/seed/tv-samsung/800/600',
    'https://picsum.photos/seed/tv-samsung-2/800/600',
    'https://picsum.photos/seed/tv-samsung-3/800/600',
  ],
  description: 'Full product description text...',
  features: ['4K QLED Display', '120Hz Refresh Rate', ...],  // Array of feature strings
  inStock: true,               // Boolean
  badge: 'Best Seller',        // String or null
}
```

### Helper Functions

| Function | Signature | Description |
|---|---|---|
| `getFeaturedProducts` | `() => Product[]` | Returns first 8 products (used on home page) |
| `getProductById` | `(id: string) => Product \| undefined` | Finds product by string ID |
| `getProductsByCategory` | `(category: string) => Product[]` | Returns all products or filtered by category |
| `getRelatedProducts` | `(id: string, category: string) => Product[]` | Up to 4 products in same category, excluding current |
| `formatPrice` | `(price: number) => string` | Formats number as `₹74,999` using `Intl.NumberFormat` with `en-IN` locale |

### Product Inventory (15 products)

| # | Name | Category | Price |
|---|------|----------|-------|
| 1 | Samsung 55" 4K QLED Smart TV | Electronics | ₹74,999 |
| 2 | Apple iPhone 15 Pro Max 256GB | Electronics | ₹1,59,900 |
| 3 | Dell XPS 15 Laptop (i9, 32GB) | Electronics | ₹1,89,990 |
| 4 | Sony WH-1000XM5 Headphones | Electronics | ₹29,990 |
| 5 | LG 8kg Front Load Washing Machine | Home Appliances | ₹42,999 |
| 6 | Samsung 253L Double Door Refrigerator | Home Appliances | ₹32,490 |
| 7 | Dyson V15 Detect Cordless Vacuum | Home Appliances | ₹52,900 |
| 8 | Voltas 1.5 Ton 5 Star Inverter AC | Home Appliances | ₹38,990 |
| 9 | Philips HL7756 750W Mixer Grinder | Kitchen | ₹4,299 |
| 10 | Morphy Richards 2-Slice Pop-Up Toaster | Kitchen | ₹2,199 |
| 11 | Nescafe Dolce Gusto Coffee Maker | Kitchen | ₹9,999 |
| 12 | Prestige Iris 750W Induction Cooktop | Kitchen | ₹1,999 |
| 13 | OnePlus 12 5G (512GB) | Electronics | ₹69,999 |
| 14 | IFB 6kg Fully Automatic Top Load Washer | Home Appliances | ₹18,990 |
| 15 | Butterfly Smart 750W Hand Blender | Kitchen | ₹1,349 |

> **Note:** Product images use [picsum.photos](https://picsum.photos) with seeded URLs for consistent placeholder images. The `next.config.mjs` file includes `picsum.photos` as an allowed remote image hostname. When switching to Supabase Storage, replace these URLs and update `remotePatterns` accordingly.

---

## Future Roadmap

The project is architected for a smooth transition from dummy data to a full Supabase backend. Below are the planned integration steps:

### Phase 1: Supabase Database Integration

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Create the `products` and `categories` tables (see `docs/DEPLOYMENT.md` for full SQL)
3. Seed the tables with data from `src/lib/data.js`
4. Install the Supabase client: `npm install @supabase/supabase-js`
5. Create `src/lib/supabase.js` with the client initialization
6. Replace `getProductById()`, `getFeaturedProducts()`, etc. with Supabase queries
7. Update `next.config.mjs` to allow your Supabase Storage bucket hostname

### Phase 2: Supabase Storage for Images

1. Create a `product-images` storage bucket in Supabase
2. Upload product images to the bucket
3. Update product records with Supabase Storage public URLs
4. Add the Supabase Storage domain to `remotePatterns` in `next.config.mjs`

### Phase 3: Authentication for Admin

1. Enable Supabase Auth (Email/Password provider)
2. Create an admin user in the Supabase dashboard
3. Add a login page at `/admin/login`
4. Protect the `/admin` route with middleware (`src/middleware.js`)
5. Use Supabase Row Level Security (RLS) to restrict write operations

### Phase 4: Cart & Orders (Future)

- Shopping cart with `localStorage` or Supabase-backed sessions
- Order management table in Supabase
- Email notifications via Supabase Edge Functions

### Phase 5: Search & Performance

- Full-text search using Supabase `textsearch` or Algolia
- Incremental Static Regeneration (ISR) for product pages
- Image CDN (Cloudflare Images or Supabase Storage CDN)

---

## Contributing

Contributions are welcome! To contribute:

1. **Fork** the repository on GitHub
2. **Create a branch** for your feature or fix:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes** and test locally with `npm run dev`
4. **Run the linter** before committing:
   ```bash
   npm run lint
   ```
5. **Commit** your changes with a clear message:
   ```bash
   git commit -m "feat: add product review system"
   ```
6. **Push** to your fork:
   ```bash
   git push origin feature/your-feature-name
   ```
7. **Open a Pull Request** against the `main` branch

### Code Style Guidelines

- Use **functional components** with React hooks — no class components
- Prefer **Server Components** wherever client interactivity is not needed
- Keep components **single-responsibility** — split large components into smaller ones
- Use `@/` path aliases (configured in `jsconfig.json`) — avoid relative `../../` imports
- All Tailwind classes should follow **mobile-first** ordering (base → sm → md → lg → xl)
- Product data changes should be made in `src/lib/data.js` until Supabase is integrated

---

## License

This project is licensed under the **MIT License**.

```
MIT License

Copyright (c) 2025 ElectroHome

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

*Built with Next.js 16 and Tailwind CSS. Designed for deployment on Vercel with Supabase.*
