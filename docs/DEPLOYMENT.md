# ElectroHome — Production Deployment Guide

> This guide covers the complete, production-grade deployment of ElectroHome to **Vercel** (frontend) with **Supabase** (PostgreSQL database + file storage + authentication) as the backend.

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Prerequisites](#2-prerequisites)
3. [Pre-Deployment Checklist](#3-pre-deployment-checklist)
4. [Supabase Setup](#4-supabase-setup)
5. [Vercel Deployment](#5-vercel-deployment)
6. [Environment Variables Reference](#6-environment-variables-reference)
7. [Database Migration](#7-database-migration)
8. [CI/CD Pipeline](#8-cicd-pipeline)
9. [Post-Deployment Verification](#9-post-deployment-verification)
10. [Monitoring & Maintenance](#10-monitoring--maintenance)
11. [Scaling Considerations](#11-scaling-considerations)
12. [Cost Estimation](#12-cost-estimation)
13. [Rollback Procedure](#13-rollback-procedure)
14. [Security Checklist](#14-security-checklist)

---

## 1. Architecture Overview

### Production Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER / BROWSER                             │
└──────────────────────────────┬──────────────────────────────────────┘
                               │ HTTPS Request
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         VERCEL EDGE NETWORK                         │
│                                                                     │
│   ┌─────────────────────┐        ┌──────────────────────────────┐  │
│   │   Edge CDN / Cache  │        │  Vercel Serverless Functions │  │
│   │  Static Assets      │        │  (Next.js API Routes /       │  │
│   │  - JS bundles       │        │   Server Components RSC)     │  │
│   │  - CSS files        │        └──────────────┬───────────────┘  │
│   │  - Public images    │                       │                  │
│   └─────────────────────┘                       │ DB Query / Auth  │
│                                                 ▼                  │
└─────────────────────────────────────────────────│───────────────────┘
                                                  │
                               ┌──────────────────▼──────────────────┐
                               │            SUPABASE                 │
                               │                                     │
                               │  ┌─────────────┐  ┌─────────────┐  │
                               │  │  PostgreSQL  │  │   Storage   │  │
                               │  │  Database   │  │   Bucket    │  │
                               │  │  - products │  │  - product  │  │
                               │  │  - categories│  │    images   │  │
                               │  │  - orders   │  │  - thumbnails│ │
                               │  └─────────────┘  └─────────────┘  │
                               │                                     │
                               │  ┌─────────────┐  ┌─────────────┐  │
                               │  │  Supabase   │  │  Row Level  │  │
                               │  │    Auth     │  │  Security   │  │
                               │  │  (Admin)    │  │  Policies   │  │
                               │  └─────────────┘  └─────────────┘  │
                               └─────────────────────────────────────┘
```

### Request Flow

1. User visits `electrohome.vercel.app` (or custom domain)
2. Vercel Edge Network serves cached static assets (JS, CSS, public files) instantly
3. For dynamic pages (product detail, catalog), Vercel runs Next.js Server Components
4. Server Components call Supabase REST API or PostgreSQL directly using the service role key
5. Supabase enforces Row Level Security (RLS) on all database operations
6. Product images are served from Supabase Storage via its public CDN URL
7. Admin authentication is handled by Supabase Auth (JWT tokens stored in HTTP-only cookies)

---

## 2. Prerequisites

### Required Software

| Tool | Minimum Version | Installation |
|------|-----------------|--------------|
| Node.js | 18.17.0 | [nodejs.org](https://nodejs.org/) |
| npm | 9.0.0 | Bundled with Node.js |
| Git | 2.30+ | [git-scm.com](https://git-scm.com/) |
| Vercel CLI | Latest | `npm install -g vercel` |
| Supabase CLI | Latest | `npm install -g supabase` |

**Install Vercel CLI:**

```bash
npm install -g vercel
vercel --version
```

**Install Supabase CLI:**

```bash
npm install -g supabase
supabase --version
```

### Required Accounts

| Service | Purpose | Free Tier |
|---------|---------|-----------|
| **GitHub** | Source code repository, CI/CD triggers | Free (unlimited public repos) |
| **Vercel** | Next.js hosting, CDN, serverless functions | Free (Hobby plan) |
| **Supabase** | PostgreSQL DB, file storage, authentication | Free (500MB DB, 1GB storage) |

> **Note:** All three services have generous free tiers sufficient for initial deployment and moderate traffic. See [Section 12](#12-cost-estimation) for cost details.

---

## 3. Pre-Deployment Checklist

Complete every item on this checklist before deploying to production.

### Code Quality Checks

```bash
# 1. Run ESLint — must pass with zero errors
npm run lint

# 2. Run production build locally to catch build-time errors
npm run build

# 3. Test the production build locally
npm run start
# Open http://localhost:3000 and test all pages manually
```

### Pages to Manually Verify Before Deployment

- [ ] `/` — Home page loads, hero renders, featured products show
- [ ] `/products` — All 15 products visible, search works, category filter works, sort works
- [ ] `/products?category=electronics` — Only electronics shown on load
- [ ] `/products/1` — Samsung TV detail page loads with images and features
- [ ] `/products/999` — Returns 404 page (not-found)
- [ ] `/contact` — Contact form renders
- [ ] `/admin` — Admin dashboard loads, CRUD operations work (in-memory)

### Build Verification Steps

```bash
# Step 1: Clean previous build
rm -rf .next

# Step 2: Run the build
npm run build

# Step 3: Expected output — verify no errors or warnings
# ✓ Compiled successfully
# ✓ Collecting page data
# ✓ Generating static pages
# Route (app)                  Size    First Load JS
# ┌ ○ /                        ...
# ├ ○ /contact                 ...
# ├ ○ /admin                   ...
# ├ ○ /products                ...
# └ ● /products/[id]           ...

# Step 4: Check bundle size — keep First Load JS < 200kB per page
```

### Environment Variable Checklist (Pre-Deployment)

- [ ] `NEXT_PUBLIC_SUPABASE_URL` is set and correct
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` is set and correct
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is set (never exposed to browser)
- [ ] `.env.local` is NOT committed to Git (check `.gitignore`)

---

## 4. Supabase Setup

### Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Fill in:
   - **Organization:** Your organization (or create one)
   - **Project Name:** `electrohome`
   - **Database Password:** Use a strong password and save it securely
   - **Region:** Choose the closest region to your users (e.g., `ap-south-1` for India)
4. Click **"Create new project"** — wait 2–3 minutes for provisioning

### Step 2: Get Connection Strings

After the project is created:

1. Go to **Settings → API**
2. Copy:
   - **Project URL** → This is your `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → This is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret** key → This is your `SUPABASE_SERVICE_ROLE_KEY`

> **Warning:** The `service_role` key bypasses Row Level Security. Never expose it in client-side code or commit it to Git. Only use it in server-side Next.js code (Server Components, API Routes, or Server Actions).

### Step 3: Create Database Schema

Go to **SQL Editor** in the Supabase dashboard and run the following SQL:

```sql
-- ============================================================
-- ElectroHome Database Schema
-- Run in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- CATEGORIES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id          TEXT PRIMARY KEY,               -- e.g. 'electronics'
  name        TEXT NOT NULL,                  -- e.g. 'Electronics'
  icon        TEXT,                           -- emoji or icon identifier
  description TEXT,
  sort_order  INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PRODUCTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.products (
  id             TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  name           TEXT NOT NULL,
  category       TEXT NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  price          INTEGER NOT NULL CHECK (price >= 0),    -- price in paise or rupees (integer)
  original_price INTEGER CHECK (original_price >= 0),   -- MRP / strikethrough price
  rating         NUMERIC(2,1) DEFAULT 4.0 CHECK (rating >= 0 AND rating <= 5),
  reviews        INTEGER DEFAULT 0 CHECK (reviews >= 0),
  image          TEXT NOT NULL,                          -- thumbnail URL (400x300)
  images         TEXT[] DEFAULT '{}',                   -- gallery URLs array
  description    TEXT,
  features       TEXT[] DEFAULT '{}',                   -- array of feature strings
  in_stock       BOOLEAN DEFAULT TRUE,
  badge          TEXT,                                   -- e.g. 'Best Seller', 'Sale', null
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- AUTO-UPDATE updated_at ON PRODUCTS
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_in_stock ON public.products(in_stock);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products(price);
CREATE INDEX IF NOT EXISTS idx_products_rating ON public.products(rating DESC);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

-- Full-text search index
CREATE INDEX IF NOT EXISTS idx_products_fts
  ON public.products
  USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));
```

### Step 4: Row Level Security (RLS) Policies

Enable RLS and create access policies:

```sql
-- ============================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.products   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- CATEGORIES POLICIES
-- Anyone can read categories (public catalog)
-- ============================================================
CREATE POLICY "categories_select_public"
  ON public.categories
  FOR SELECT
  USING (TRUE);

-- Only authenticated admins can insert/update/delete categories
CREATE POLICY "categories_insert_admin"
  ON public.categories
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "categories_update_admin"
  ON public.categories
  FOR UPDATE
  TO authenticated
  USING (auth.role() = 'authenticated');

CREATE POLICY "categories_delete_admin"
  ON public.categories
  FOR DELETE
  TO authenticated
  USING (auth.role() = 'authenticated');

-- ============================================================
-- PRODUCTS POLICIES
-- Anyone can read products (public catalog)
-- ============================================================
CREATE POLICY "products_select_public"
  ON public.products
  FOR SELECT
  USING (TRUE);

-- Only authenticated admins can insert new products
CREATE POLICY "products_insert_admin"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.role() = 'authenticated');

-- Only authenticated admins can update products
CREATE POLICY "products_update_admin"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING (auth.role() = 'authenticated');

-- Only authenticated admins can delete products
CREATE POLICY "products_delete_admin"
  ON public.products
  FOR DELETE
  TO authenticated
  USING (auth.role() = 'authenticated');
```

### Step 5: Supabase Storage Setup

1. Go to **Storage** in the Supabase dashboard
2. Click **"Create a new bucket"**
3. Configure:
   - **Bucket name:** `product-images`
   - **Public bucket:** Toggle ON (product images should be publicly readable)
4. Click **"Create bucket"**

Create storage access policies via SQL Editor:

```sql
-- ============================================================
-- STORAGE POLICIES FOR product-images BUCKET
-- ============================================================

-- Allow public read access to all files in the bucket
CREATE POLICY "product_images_public_read"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'product-images');

-- Allow only authenticated users (admins) to upload
CREATE POLICY "product_images_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images');

-- Allow only authenticated users (admins) to update/replace files
CREATE POLICY "product_images_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images');

-- Allow only authenticated users (admins) to delete files
CREATE POLICY "product_images_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images');
```

**Get your storage bucket's public URL base:**

Go to **Storage → product-images → Settings** — the public URL will be:
```
https://<project-ref>.supabase.co/storage/v1/object/public/product-images/
```

### Step 6: Auth Setup for Admin

1. Go to **Authentication → Providers**
2. Ensure **Email** provider is enabled
3. Go to **Authentication → Users**
4. Click **"Invite user"** or **"Add user"**
5. Enter the admin email address and a strong password
6. The admin can now log in at your `/admin/login` page (to be built)

**Optional: Disable public signups** (recommended for admin-only auth):

1. Go to **Authentication → Settings**
2. Under **"User Signups"**, disable **"Allow new users to sign up"**
3. This means only manually invited users can log in

---

## 5. Vercel Deployment

### Step 1: Push Code to GitHub

```bash
# Initialize git if not already done
git init
git add .
git commit -m "initial commit: ElectroHome v1.0"

# Create repository on GitHub (via gh CLI or github.com)
gh repo create electrohome --public --source=. --remote=origin --push

# Or manually:
git remote add origin https://github.com/your-username/electrohome.git
git branch -M main
git push -u origin main
```

### Step 2: Connect GitHub Repo to Vercel

**Option A: Via Vercel Dashboard (Recommended)**

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"Add New... → Project"**
3. Select **"Import Git Repository"**
4. Find and select your `electrohome` repository
5. Vercel auto-detects **Next.js** — keep the defaults:
   - **Framework Preset:** Next.js
   - **Root Directory:** `./` (project root)
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next` (auto-detected)
   - **Install Command:** `npm install`

**Option B: Via Vercel CLI**

```bash
# Login to Vercel
vercel login

# Deploy from the project directory
cd /path/to/electrohome
vercel

# Follow the prompts:
# ? Set up and deploy? Yes
# ? Which scope? Your-Username
# ? Link to existing project? No
# ? Project name: electrohome
# ? In which directory is your code located? ./
# Auto-detected Next.js — use default settings
```

### Step 3: Configure Environment Variables in Vercel

**Via Vercel Dashboard:**

1. Go to your project → **Settings → Environment Variables**
2. Add each variable below for the **Production** environment:

| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJ...` | Production, Preview, Development |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` | Production only |

**Via Vercel CLI:**

```bash
# Add production environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production

# Pull env vars to local .env.local for development
vercel env pull .env.local
```

### Step 4: Deploy to Production

**Trigger a production deploy:**

```bash
# Push to main branch — Vercel auto-deploys
git push origin main

# Or manually trigger via CLI
vercel --prod
```

### Step 5: Custom Domain Setup

1. Go to your Vercel project → **Settings → Domains**
2. Click **"Add Domain"**
3. Enter your domain: `electrohome.com` (or `www.electrohome.com`)
4. Vercel provides the required DNS records — add them at your domain registrar:

| Type | Name | Value |
|------|------|-------|
| `A` | `@` | `76.76.21.21` (Vercel IP) |
| `CNAME` | `www` | `cname.vercel-dns.com` |

5. Wait for DNS propagation (up to 48 hours, usually under 30 minutes)
6. Vercel automatically provisions a **Let's Encrypt SSL certificate** — no manual steps required

> **Note:** For apex domains (electrohome.com without www), use the Vercel A record. For subdomains (www.electrohome.com), use the CNAME record. Vercel handles both configurations automatically.

### Step 6: SSL Certificate (Automatic)

Vercel automatically:
- Provisions a TLS/SSL certificate via Let's Encrypt on domain connection
- Renews the certificate before expiry
- Enforces HTTPS by redirecting all HTTP traffic to HTTPS

No manual certificate management is required.

---

## 6. Environment Variables Reference

Complete reference for all environment variables used by ElectroHome:

| Variable | Description | Example Value | Required | Where Used | Exposed to Browser |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project API URL | `https://abcdefgh.supabase.co` | Yes | Supabase client init | Yes (`NEXT_PUBLIC_` prefix) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key (public) | `eyJhbGciOiJIUzI1NiIsInR5cCI6...` | Yes | Supabase client init | Yes (`NEXT_PUBLIC_` prefix) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (admin) | `eyJhbGciOiJIUzI1NiIsInR5cCI6...` | For admin ops | Server Components, API Routes | **No — server-side only** |

### Where to Find These Values

```
Supabase Dashboard → Settings → API

Project URL:        NEXT_PUBLIC_SUPABASE_URL
anon (public):      NEXT_PUBLIC_SUPABASE_ANON_KEY
service_role:       SUPABASE_SERVICE_ROLE_KEY
```

### Environment Variable Rules

- Variables prefixed with `NEXT_PUBLIC_` are embedded into the browser JavaScript bundle at build time. They are **visible to anyone** who inspects the page source.
- Variables **without** the `NEXT_PUBLIC_` prefix are only available server-side (Server Components, API Routes, `getServerSideProps`). They are never sent to the browser.
- Never use `SUPABASE_SERVICE_ROLE_KEY` in client components or any file with `'use client'` at the top.

### Local Development `.env.local` Template

```env
# ============================================================
# ElectroHome — Local Development Environment
# Copy this to .env.local and fill in your values
# NEVER commit .env.local to Git
# ============================================================

# Supabase Project (required for Supabase integration)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Supabase Service Role (server-side only — never expose to browser)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

---

## 7. Database Migration

### Step 1: Install Supabase JS Client

```bash
npm install @supabase/supabase-js
```

### Step 2: Create Supabase Client

Create the file `src/lib/supabase.js`:

```js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

For server-side admin operations (`src/lib/supabaseAdmin.js`):

```js
import { createClient } from '@supabase/supabase-js'

// Only use this in Server Components or API Routes
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)
```

### Step 3: Seed Categories

Run in **Supabase SQL Editor**:

```sql
-- ============================================================
-- Seed Categories
-- ============================================================
INSERT INTO public.categories (id, name, icon, description, sort_order) VALUES
  ('electronics',     'Electronics',     '📱', 'TVs, Phones, Laptops & more',        1),
  ('home-appliances', 'Home Appliances', '🏠', 'Washing Machines, Fridges & more',   2),
  ('kitchen',         'Kitchen',         '🍳', 'Mixers, Toasters, Coffee Makers',    3)
ON CONFLICT (id) DO NOTHING;
```

### Step 4: Seed Products

```sql
-- ============================================================
-- Seed Products from src/lib/data.js
-- ============================================================
INSERT INTO public.products
  (id, name, category, price, original_price, rating, reviews, image, images, description, features, in_stock, badge)
VALUES
  ('1', 'Samsung 55" 4K QLED Smart TV', 'electronics', 74999, 89999, 4.5, 238,
   'https://picsum.photos/seed/tv-samsung/400/300',
   ARRAY['https://picsum.photos/seed/tv-samsung/800/600','https://picsum.photos/seed/tv-samsung-2/800/600','https://picsum.photos/seed/tv-samsung-3/800/600'],
   'Experience breathtaking picture quality with the Samsung 55" QLED 4K Smart TV.',
   ARRAY['4K QLED Display','120Hz Refresh Rate','Built-in Alexa','Multiple HDMI Ports','Dolby Atmos Sound'],
   TRUE, 'Best Seller'),

  ('2', 'Apple iPhone 15 Pro Max 256GB', 'electronics', 159900, 169900, 4.8, 512,
   'https://picsum.photos/seed/iphone15/400/300',
   ARRAY['https://picsum.photos/seed/iphone15/800/600','https://picsum.photos/seed/iphone15-2/800/600','https://picsum.photos/seed/iphone15-3/800/600'],
   'The iPhone 15 Pro Max features a titanium design, the powerful A17 Pro chip, and a pro camera system.',
   ARRAY['A17 Pro Chip','Titanium Build','5x Telephoto Camera','USB-C Connectivity','Action Button'],
   TRUE, 'New Arrival'),

  ('3', 'Dell XPS 15 Laptop (Intel i9, 32GB RAM)', 'electronics', 189990, 209990, 4.6, 178,
   'https://picsum.photos/seed/dell-xps/400/300',
   ARRAY['https://picsum.photos/seed/dell-xps/800/600','https://picsum.photos/seed/dell-xps-2/800/600','https://picsum.photos/seed/dell-xps-3/800/600'],
   'The Dell XPS 15 is the ultimate performance laptop for professionals and creators.',
   ARRAY['Intel Core i9 Processor','32GB DDR5 RAM','1TB NVMe SSD','3.5K OLED Display','Thunderbolt 4'],
   TRUE, 'Top Rated'),

  ('4', 'Sony WH-1000XM5 Wireless Headphones', 'electronics', 29990, 34990, 4.7, 445,
   'https://picsum.photos/seed/sony-headphones/400/300',
   ARRAY['https://picsum.photos/seed/sony-headphones/800/600','https://picsum.photos/seed/sony-headphones-2/800/600'],
   'Industry-leading noise cancellation headphones with exceptional sound quality.',
   ARRAY['30hr Battery Life','Industry-Leading ANC','LDAC Hi-Res Audio','Multipoint Connection','Quick Charge'],
   TRUE, 'Hot Deal'),

  ('5', 'LG 8kg Front Load Washing Machine', 'home-appliances', 42999, 52999, 4.4, 302,
   'https://picsum.photos/seed/lg-washing/400/300',
   ARRAY['https://picsum.photos/seed/lg-washing/800/600','https://picsum.photos/seed/lg-washing-2/800/600'],
   'LG 8kg Front Load Washing Machine with AI Direct Drive technology.',
   ARRAY['8kg Capacity','AI Direct Drive','Steam Wash','1400 RPM Spin','Inverter Motor'],
   TRUE, 'Sale'),

  ('6', 'Samsung 253L Double Door Refrigerator', 'home-appliances', 32490, 38490, 4.3, 189,
   'https://picsum.photos/seed/samsung-fridge/400/300',
   ARRAY['https://picsum.photos/seed/samsung-fridge/800/600','https://picsum.photos/seed/samsung-fridge-2/800/600'],
   'Samsung 253L Double Door Refrigerator with Digital Inverter Technology.',
   ARRAY['253L Capacity','Digital Inverter','All-Around Cooling','5 Star Energy Rating','Toughened Glass Shelves'],
   TRUE, NULL),

  ('7', 'Dyson V15 Detect Cordless Vacuum', 'home-appliances', 52900, 59900, 4.8, 276,
   'https://picsum.photos/seed/dyson-vacuum/400/300',
   ARRAY['https://picsum.photos/seed/dyson-vacuum/800/600','https://picsum.photos/seed/dyson-vacuum-2/800/600'],
   'The Dyson V15 Detect uses a laser to reveal microscopic dust on hard floors.',
   ARRAY['Laser Dust Detection','60min Battery Life','HEPA Filtration','230 AW Suction','LCD Screen'],
   TRUE, 'Premium'),

  ('8', 'Voltas 1.5 Ton 5 Star Inverter AC', 'home-appliances', 38990, 44990, 4.2, 421,
   'https://picsum.photos/seed/voltas-ac/400/300',
   ARRAY['https://picsum.photos/seed/voltas-ac/800/600','https://picsum.photos/seed/voltas-ac-2/800/600'],
   'Voltas 1.5 Ton 5 Star Inverter Split AC with 100% copper condenser coil.',
   ARRAY['5 Star Rating','Inverter Compressor','100% Copper Coil','Anti-Microbial Filter','Auto Restart'],
   FALSE, NULL),

  ('9', 'Philips HL7756 750W Mixer Grinder', 'kitchen', 4299, 5999, 4.5, 634,
   'https://picsum.photos/seed/philips-mixer/400/300',
   ARRAY['https://picsum.photos/seed/philips-mixer/800/600','https://picsum.photos/seed/philips-mixer-2/800/600'],
   'Philips HL7756 750W Mixer Grinder with Turbo technology for faster and better grinding.',
   ARRAY['750W Motor','3 Stainless Steel Jars','ProBlend 6 Technology','Turbo Function','2 Year Warranty'],
   TRUE, 'Value Pick'),

  ('10', 'Morphy Richards 2-Slice Pop-Up Toaster', 'kitchen', 2199, 2799, 4.3, 287,
   'https://picsum.photos/seed/morphy-toaster/400/300',
   ARRAY['https://picsum.photos/seed/morphy-toaster/800/600','https://picsum.photos/seed/morphy-toaster-2/800/600'],
   'Morphy Richards 2-Slice Pop-Up Toaster with 7 browning settings.',
   ARRAY['7 Browning Settings','Cancel Function','Reheat & Defrost','Removable Crumb Tray','Cord Storage'],
   TRUE, NULL),

  ('11', 'Nescafe Dolce Gusto Coffee Maker', 'kitchen', 9999, 12999, 4.6, 198,
   'https://picsum.photos/seed/nescafe-coffee/400/300',
   ARRAY['https://picsum.photos/seed/nescafe-coffee/800/600','https://picsum.photos/seed/nescafe-coffee-2/800/600'],
   'Nescafe Dolce Gusto Coffee Maker with 15 bar pressure pump for café-quality drinks.',
   ARRAY['15 Bar Pressure','30+ Beverage Options','Pod System','0.8L Water Tank','Auto-Off Function'],
   TRUE, 'Hot Deal'),

  ('12', 'Prestige Iris 750W Induction Cooktop', 'kitchen', 1999, 2799, 4.1, 892,
   'https://picsum.photos/seed/prestige-induction/400/300',
   ARRAY['https://picsum.photos/seed/prestige-induction/800/600','https://picsum.photos/seed/prestige-induction-2/800/600'],
   'Prestige Iris 750W Induction Cooktop with feather touch controls.',
   ARRAY['750W Power','7 Preset Menus','Sensor Touch Panel','Auto-Off Safety','Crystal Glass Plate'],
   TRUE, 'Budget Pick'),

  ('13', 'OnePlus 12 5G (512GB, Flowy Emerald)', 'electronics', 69999, 74999, 4.6, 341,
   'https://picsum.photos/seed/oneplus12/400/300',
   ARRAY['https://picsum.photos/seed/oneplus12/800/600','https://picsum.photos/seed/oneplus12-2/800/600'],
   'OnePlus 12 5G with Snapdragon 8 Gen 3 processor, 512GB storage, and Hasselblad camera system.',
   ARRAY['Snapdragon 8 Gen 3','512GB Storage','Hasselblad Camera','100W Fast Charging','5400mAh Battery'],
   TRUE, 'New Arrival'),

  ('14', 'IFB 6kg Fully Automatic Top Load Washer', 'home-appliances', 18990, 22990, 4.0, 156,
   'https://picsum.photos/seed/ifb-washer/400/300',
   ARRAY['https://picsum.photos/seed/ifb-washer/800/600','https://picsum.photos/seed/ifb-washer-2/800/600'],
   'IFB 6kg Fully Automatic Top Load Washing Machine with Aqua Energie device.',
   ARRAY['6kg Capacity','Aqua Energie','3D Wash System','Tub Clean','Express Wash'],
   TRUE, 'Sale'),

  ('15', 'Butterfly Smart 750W Hand Blender', 'kitchen', 1349, 1799, 4.2, 423,
   'https://picsum.photos/seed/butterfly-blender/400/300',
   ARRAY['https://picsum.photos/seed/butterfly-blender/800/600','https://picsum.photos/seed/butterfly-blender-2/800/600'],
   'Butterfly Smart 750W Hand Blender for making smoothies, soups, and sauces.',
   ARRAY['750W Motor','Stainless Steel Shaft','2 Speed Settings','Detachable Design','Easy Clean'],
   TRUE, NULL)

ON CONFLICT (id) DO NOTHING;
```

### Step 5: Migrate from Dummy Data to Supabase Queries

Replace the functions in `src/lib/data.js` with Supabase equivalents in a new `src/lib/queries.js`:

```js
// src/lib/queries.js
import { supabase } from './supabase'

export async function getFeaturedProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('in_stock', true)
    .order('rating', { ascending: false })
    .limit(8)

  if (error) throw error
  return data
}

export async function getProductById(id) {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return null
  return data
}

export async function getProductsByCategory(category) {
  let query = supabase.from('products').select('*').order('created_at', { ascending: false })
  if (category !== 'all') {
    query = query.eq('category', category)
  }
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getRelatedProducts(id, category) {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('category', category)
    .neq('id', id)
    .limit(4)

  if (error) throw error
  return data
}

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) throw error
  return data
}
```

Then update imports in your pages from:
```js
import { getFeaturedProducts, categories } from '@/lib/data'
```
to:
```js
import { getFeaturedProducts, getCategories } from '@/lib/queries'
```

Also update `next.config.mjs` to allow Supabase Storage images:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',  // Add Supabase Storage
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
}

export default nextConfig
```

---

## 8. CI/CD Pipeline

### GitHub Actions Workflow

Create the file `.github/workflows/deploy.yml` in your repository:

```yaml
# ============================================================
# ElectroHome — CI/CD Pipeline
# GitHub Actions workflow for automated testing and deployment
# ============================================================

name: CI/CD Pipeline

on:
  push:
    branches:
      - main          # Triggers production deployment
      - develop       # Triggers staging deployment
  pull_request:
    branches:
      - main          # Triggers preview deployment + quality checks

jobs:
  # ============================================================
  # JOB 1: Quality Checks (runs on all pushes and PRs)
  # ============================================================
  quality:
    name: Code Quality
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: Run build check
        run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}

  # ============================================================
  # JOB 2: Deploy to Production (on push to main)
  # ============================================================
  deploy-production:
    name: Deploy to Production
    runs-on: ubuntu-latest
    needs: quality          # Only runs if quality checks pass
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'

    environment:
      name: production
      url: https://electrohome.vercel.app  # Update with your domain

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Vercel CLI
        run: npm install -g vercel

      - name: Pull Vercel environment info
        run: vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}

      - name: Build project artifacts
        run: vercel build --prod --token=${{ secrets.VERCEL_TOKEN }}

      - name: Deploy to Vercel production
        run: vercel deploy --prebuilt --prod --token=${{ secrets.VERCEL_TOKEN }}

  # ============================================================
  # JOB 3: Deploy Preview (on pull requests to main)
  # ============================================================
  deploy-preview:
    name: Deploy Preview
    runs-on: ubuntu-latest
    needs: quality
    if: github.event_name == 'pull_request'

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Vercel CLI
        run: npm install -g vercel

      - name: Pull Vercel environment info
        run: vercel pull --yes --environment=preview --token=${{ secrets.VERCEL_TOKEN }}

      - name: Build project artifacts
        run: vercel build --token=${{ secrets.VERCEL_TOKEN }}

      - name: Deploy to Vercel preview
        id: deploy
        run: |
          url=$(vercel deploy --prebuilt --token=${{ secrets.VERCEL_TOKEN }})
          echo "preview_url=$url" >> $GITHUB_OUTPUT

      - name: Comment preview URL on PR
        uses: actions/github-script@v7
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: '### Preview Deployment\n\nYour preview is ready:\n\n${{ steps.deploy.outputs.preview_url }}\n\nBuilt from commit `${{ github.sha }}`'
            })

  # ============================================================
  # JOB 4: Deploy to Staging (on push to develop branch)
  # ============================================================
  deploy-staging:
    name: Deploy to Staging
    runs-on: ubuntu-latest
    needs: quality
    if: github.ref == 'refs/heads/develop' && github.event_name == 'push'

    environment:
      name: staging
      url: https://electrohome-staging.vercel.app  # Update with your staging URL

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Vercel CLI
        run: npm install -g vercel

      - name: Pull Vercel environment info
        run: vercel pull --yes --environment=preview --token=${{ secrets.VERCEL_TOKEN }}

      - name: Build project artifacts
        run: vercel build --token=${{ secrets.VERCEL_TOKEN }}

      - name: Deploy to Vercel staging
        run: vercel deploy --prebuilt --token=${{ secrets.VERCEL_TOKEN }}
```

### GitHub Secrets to Configure

Go to your GitHub repository → **Settings → Secrets and variables → Actions** → **"New repository secret"**:

| Secret Name | How to Get |
|-------------|------------|
| `VERCEL_TOKEN` | Vercel Dashboard → Account Settings → Tokens → Create Token |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API → anon key |

### Environment Separation

| Branch | Vercel Environment | Supabase Project | Purpose |
|--------|--------------------|-----------------|---------|
| `main` | Production | `electrohome-prod` | Live site |
| `develop` | Preview (Staging) | `electrohome-staging` | QA testing |
| `feature/*` | PR Preview | `electrohome-staging` | Feature review |

> **Recommendation:** Create a separate Supabase project for staging to avoid polluting production data during testing.

---

## 9. Post-Deployment Verification

### Page-by-Page Test Checklist

After each deployment, verify the following:

**Home Page (`/`)**
- [ ] Page loads without errors (check browser console)
- [ ] Hero section displays correctly
- [ ] Category cards render with correct icons and links
- [ ] Featured products grid shows 8 products
- [ ] "View All Products" link navigates to `/products`
- [ ] Promo banner renders with working CTA
- [ ] "Why Choose Us" section cards render
- [ ] Newsletter section renders

**Products Catalog (`/products`)**
- [ ] All 15 products load
- [ ] Category filter buttons work (Electronics, Home Appliances, Kitchen)
- [ ] Search input filters products in real-time
- [ ] Sort dropdown works (Price asc, desc, Rating, Name)
- [ ] `?category=electronics` URL param pre-selects the filter
- [ ] "No Products Found" state shows when search has no results

**Product Detail (`/products/1`)**
- [ ] Product name, price, rating render correctly
- [ ] Main image loads (from picsum.photos or Supabase Storage)
- [ ] Image gallery thumbnails work
- [ ] Features list renders
- [ ] "Out of Stock" products show disabled state
- [ ] Related products section shows up to 4 products
- [ ] Related product cards link to correct detail pages

**404 Page**
- [ ] Navigate to `/products/999` — 404 page shows
- [ ] Navigate to `/nonexistent-page` — 404 page shows

**Admin (`/admin`)**
- [ ] Stat cards show correct totals
- [ ] Product table renders all 15 products
- [ ] Search within admin table works
- [ ] Edit button opens the edit form with pre-filled values
- [ ] Add Product form submits and shows new product
- [ ] Delete confirmation modal appears and works

**Contact (`/contact`)**
- [ ] Contact form renders
- [ ] Form fields accept input

### Performance Checks

Run [PageSpeed Insights](https://pagespeed.web.dev/) on your production URL and verify:

| Metric | Target | Description |
|--------|--------|-------------|
| **LCP** (Largest Contentful Paint) | < 2.5s | Hero image / heading load time |
| **FID** (First Input Delay) | < 100ms | Time to first interactive element |
| **CLS** (Cumulative Layout Shift) | < 0.1 | Visual stability score |
| **TTFB** (Time to First Byte) | < 800ms | Server response time |
| **Performance Score** | > 85 | Overall PageSpeed score |

**Run Lighthouse CLI locally:**

```bash
# Install Lighthouse
npm install -g lighthouse

# Run audit on production URL
lighthouse https://electrohome.vercel.app --output=html --output-path=./lighthouse-report.html

# Open the report
open ./lighthouse-report.html
```

### Mobile Responsiveness Test

Test on the following viewport widths:

| Device | Width | Breakpoint |
|--------|-------|------------|
| iPhone SE | 375px | `sm` (640px-) |
| iPhone 14 Pro | 393px | `sm` |
| iPad Mini | 768px | `md` |
| iPad Pro | 1024px | `lg` |
| Desktop | 1280px | `xl` |
| Wide Desktop | 1536px | `2xl` |

Verify at each breakpoint:
- [ ] Navbar: Desktop nav links visible above 768px, hamburger menu below
- [ ] Product grid: 1 column (mobile) → 2 columns (sm) → 3 columns (lg) → 4 columns (xl)
- [ ] Category grid: 1 column → 2 columns → 3 columns
- [ ] Admin table: Horizontal scroll on mobile
- [ ] No horizontal overflow on any page

---

## 10. Monitoring & Maintenance

### Vercel Analytics Setup

1. Go to your Vercel project → **Analytics** tab
2. Click **"Enable Analytics"**
3. Analytics are automatically injected — no code changes needed
4. View metrics: page views, unique visitors, top pages, geographic distribution

For more detailed analytics, add the `@vercel/analytics` package:

```bash
npm install @vercel/analytics
```

Add to `src/app/layout.js`:

```js
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {/* ... existing content ... */}
        <Analytics />
      </body>
    </html>
  )
}
```

### Error Monitoring

**Option A: Vercel Log Drains (built-in)**

1. Go to Vercel project → **Settings → Log Drains**
2. Connect to Datadog, Axiom, or Logtail for structured log storage and alerting

**Option B: Sentry (recommended for production)**

```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

This wizard creates `sentry.client.config.js`, `sentry.server.config.js`, and `sentry.edge.config.js` automatically.

Add to `.env.local`:
```env
NEXT_PUBLIC_SENTRY_DSN=https://xxxx@o0.ingest.sentry.io/0000000
SENTRY_ORG=your-org
SENTRY_PROJECT=electrohome
```

### Database Backup Strategy

Supabase provides automatic daily backups on the **Pro plan** and above. For the free tier:

**Manual backup via pg_dump:**

```bash
# Get your database connection string from:
# Supabase Dashboard → Settings → Database → Connection string → URI

pg_dump "postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres" \
  --no-acl \
  --no-owner \
  -f electrohome_backup_$(date +%Y%m%d).sql
```

**Automated weekly backup with GitHub Actions:**

```yaml
# Add to .github/workflows/backup.yml
name: Database Backup

on:
  schedule:
    - cron: '0 2 * * 0'  # Every Sunday at 2:00 AM UTC

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - name: Install PostgreSQL client
        run: sudo apt-get install -y postgresql-client

      - name: Backup Supabase database
        run: |
          pg_dump "${{ secrets.DATABASE_URL }}" \
            --no-acl --no-owner \
            -f backup_$(date +%Y%m%d).sql

      - name: Upload backup as artifact
        uses: actions/upload-artifact@v4
        with:
          name: db-backup-${{ github.run_number }}
          path: backup_*.sql
          retention-days: 30
```

### Log Monitoring

**View Vercel function logs:**

```bash
# Live log streaming
vercel logs --follow

# Logs for a specific deployment
vercel logs <deployment-url>
```

**View Supabase logs:**
- Go to Supabase Dashboard → **Logs → API Logs**
- Filter by status code, path, method
- Set up alerts for 5xx error rates

---

## 11. Scaling Considerations

### When to Upgrade Supabase Plan

| Trigger | Action |
|---------|--------|
| Database > 400MB (approaching 500MB free limit) | Upgrade to Pro ($25/month) |
| Storage > 800MB (approaching 1GB free limit) | Upgrade to Pro |
| > 50,000 monthly active users | Evaluate Pro plan bandwidth |
| Need Point-in-Time Recovery (PITR) for backups | Pro plan required |
| Need read replicas for performance | Pro plan required |

### Image Optimization Strategy

**Current:** External `picsum.photos` URLs (placeholder images)

**Production with Supabase Storage:**
1. Upload images to Supabase Storage `product-images` bucket
2. Use Supabase Storage image transformation for responsive sizes:
   ```
   https://[project].supabase.co/storage/v1/render/image/public/product-images/tv.jpg?width=400&quality=80
   ```
3. Configure Next.js `<Image>` with `sizes` prop for proper responsive loading:
   ```jsx
   <Image
     src={product.image}
     sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
     width={400}
     height={300}
     alt={product.name}
   />
   ```

**For high traffic (> 10,000 visits/day):**
- Move images to **Cloudflare R2** (zero egress fees) with **Cloudflare Images** for transformation
- Or use **AWS S3 + CloudFront** for global CDN delivery

### Caching Strategy

**Next.js caching (currently used):**
- Static pages (Home, Contact) are pre-rendered at build time — served from Vercel CDN edge instantly
- Dynamic pages (`/products/[id]`) are server-rendered on first request, then cached

**Add ISR (Incremental Static Regeneration) for product pages** once Supabase is integrated:

```js
// src/app/products/[id]/page.js
export const revalidate = 3600  // Revalidate every hour

export async function generateStaticParams() {
  const products = await getAllProductIds()  // Supabase query
  return products.map((p) => ({ id: p.id }))
}
```

**Supabase query caching:**

For frequently-read data (categories, featured products), cache responses in Next.js:

```js
import { unstable_cache } from 'next/cache'

export const getCachedCategories = unstable_cache(
  async () => getCategories(),
  ['categories'],
  { revalidate: 86400 }  // Cache for 24 hours
)
```

---

## 12. Cost Estimation

### Monthly Cost Breakdown (INR and USD)

| Service | Tier | Monthly Cost | Included Limits |
|---------|------|-------------|-----------------|
| **Vercel** | Hobby (Free) | $0 / ₹0 | 100GB bandwidth, unlimited deployments, custom domain |
| **Vercel** | Pro | $20 / ~₹1,670 | 1TB bandwidth, team access, advanced analytics |
| **Supabase** | Free | $0 / ₹0 | 500MB DB, 1GB storage, 50,000 MAU, 2GB bandwidth |
| **Supabase** | Pro | $25 / ~₹2,085 | 8GB DB, 100GB storage, unlimited MAU, daily backups |
| **Domain** | .com | ~$15/year / ~₹1,250/year | Custom domain (one-time/annual) |
| **Google Fonts** | Free | $0 | Inter font — served by Google CDN |
| **Total (Free Tier)** | | **$0–$15/year** | Suitable for up to ~5,000 visitors/month |
| **Total (Paid)** | | **~$45/month** | Suitable for up to ~50,000 visitors/month |

### Free Tier Limits Summary

| Resource | Vercel Free | Supabase Free |
|----------|-------------|---------------|
| Bandwidth | 100 GB/month | 2 GB/month |
| Serverless function executions | 100,000/day | — |
| Database storage | — | 500 MB |
| File storage | — | 1 GB |
| Monthly active auth users | — | 50,000 |
| Deployments | Unlimited | — |
| Custom domains | 1 | — |

### When Costs Start

- **Free → Paid transition:** When your site exceeds ~5,000–10,000 monthly visitors OR database/storage approaches free tier limits
- **Domain cost:** Immediate — ~$10–15/year for a `.com` domain
- **No surprise charges:** Both Vercel and Supabase require manual upgrade to paid plans — they do not auto-charge when free limits are exceeded (they may throttle or disable the service instead)

> **Recommendation for launch:** Start on the free tiers of both Vercel and Supabase. Monitor usage in both dashboards. Upgrade Supabase to Pro when database approaches 400MB or storage approaches 800MB.

---

## 13. Rollback Procedure

### Rollback a Vercel Deployment

Vercel keeps a full history of all deployments. To rollback:

**Via Vercel Dashboard:**

1. Go to your project → **Deployments** tab
2. Find the last known-good deployment (look at the timestamp and commit hash)
3. Click the three-dot menu (⋮) on that deployment
4. Click **"Promote to Production"**
5. The previous deployment is instantly promoted — zero downtime

**Via Vercel CLI:**

```bash
# List recent deployments
vercel ls

# Get deployment URL of a previous version (e.g., electrohome-abc123.vercel.app)
# Promote it to production
vercel promote electrohome-abc123.vercel.app --scope your-team
```

**Via Git (recommended for tracked rollbacks):**

```bash
# Find the commit hash to roll back to
git log --oneline -10

# Create a revert commit (safe — preserves history)
git revert HEAD
git push origin main
# Vercel auto-deploys the revert commit

# Or: reset to a specific commit (destructive — use with caution)
git reset --hard <commit-hash>
git push --force origin main
```

### Database Rollback Strategy

> **Warning:** Database rollbacks are more complex than code rollbacks. Always back up before making schema changes.

**For data changes (accidental deletes or updates):**

```sql
-- If using Supabase Pro (Point-in-Time Recovery):
-- Restore to a specific timestamp from the Supabase dashboard
-- Settings → Database → Backups → Point-in-Time Recovery

-- If on free tier (manual backup restore):
-- 1. Connect to your database
-- 2. Restore from your most recent pg_dump backup:
psql "postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres" \
  < electrohome_backup_20250101.sql
```

**For schema changes (migration rollback):**

Always write rollback SQL alongside your migration SQL:

```sql
-- migration_001_add_discount_field.sql (forward)
ALTER TABLE public.products ADD COLUMN discount_percent NUMERIC(5,2);

-- migration_001_rollback.sql (backward)
ALTER TABLE public.products DROP COLUMN IF EXISTS discount_percent;
```

**Safe migration pattern:**

1. Run migration on staging Supabase first
2. Test thoroughly
3. Take a production backup: `pg_dump ... > backup_pre_migration.sql`
4. Run migration on production
5. Verify
6. Keep rollback SQL ready for 24 hours after migration

---

## 14. Security Checklist

### Environment Variables Security

- [ ] `.env.local` is in `.gitignore` — verify with `git status` that it never appears as a tracked file
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is **never** in any `'use client'` component or any file that could be bundled for the browser
- [ ] All `NEXT_PUBLIC_` variables contain only public/safe values — they are visible to all users
- [ ] Vercel environment variables for `SUPABASE_SERVICE_ROLE_KEY` are set to **Production only** (not Preview/Development if using shared Supabase projects)
- [ ] GitHub repository secrets are used in CI/CD — never hardcoded in workflow YAML files

### Row Level Security (RLS) Policies

- [ ] RLS is enabled on `public.products` table: `ALTER TABLE products ENABLE ROW LEVEL SECURITY`
- [ ] RLS is enabled on `public.categories` table
- [ ] RLS is enabled on `storage.objects`
- [ ] Public SELECT policy allows unauthenticated reads (product catalog is public)
- [ ] INSERT/UPDATE/DELETE policies require `authenticated` role
- [ ] Verify RLS with the Supabase SQL Editor:

```sql
-- Test that anon user cannot insert products (should return error)
SET LOCAL role = anon;
INSERT INTO public.products (id, name, category, price, image)
VALUES ('test', 'Test', 'electronics', 100, 'http://example.com');
-- Expected: ERROR: new row violates row-level security policy

-- Test that anon user can read products (should succeed)
SET LOCAL role = anon;
SELECT COUNT(*) FROM public.products;
-- Expected: returns a count
```

### API Route Protection

Once you add Next.js API Routes for admin operations:

```bash
# Install the modern Supabase SSR package (replaces deprecated auth-helpers-nextjs)
npm install @supabase/ssr @supabase/supabase-js
```

```js
// src/app/api/products/route.js
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request) {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )

  // Verify the user is authenticated before allowing mutations
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  // Proceed with authenticated operation
  const body = await request.json()
  const { data, error } = await supabase.from('products').insert(body)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data, { status: 201 })
}
```

### CORS Configuration

Next.js handles CORS for API routes via response headers. Add CORS headers to API routes if needed:

```js
// src/app/api/products/route.js
export async function OPTIONS() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': 'https://electrohome.vercel.app',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  })
}
```

For Supabase, configure allowed origins in:
**Supabase Dashboard → Settings → API → CORS allowed origins**

Add your production domain:
```
https://electrohome.vercel.app
https://www.electrohome.com
```

### Additional Security Hardening

Add security headers to `next.config.mjs`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https://picsum.photos https://*.supabase.co",
              "connect-src 'self' https://*.supabase.co",
            ].join('; ')
          },
        ],
      },
    ]
  },
}

export default nextConfig
```

### Security Checklist Summary

- [ ] RLS enabled on all Supabase tables
- [ ] `service_role` key only in server-side code
- [ ] `.env.local` not committed to git
- [ ] Admin routes protected by authentication (once implemented)
- [ ] Security headers set in `next.config.mjs`
- [ ] CORS origins restricted to your domains in Supabase
- [ ] Supabase auth signups disabled (admin-only access)
- [ ] Database password is strong (20+ characters, mixed case + symbols)
- [ ] All API mutations require authentication check
- [ ] Dependency audit passing: `npm audit` returns no critical vulnerabilities

---

*Last updated: March 2026 | ElectroHome v1.0 | Next.js 16 + Supabase + Vercel*
