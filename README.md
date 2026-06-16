# 📊 Monetizely Quote Builder System

A full-stack SaaS-style **Quote Builder & Pricing Engine** built with **Next.js, Prisma, TypeScript, and Playwright**.

This system allows you to create products, define pricing tiers, configure features, and generate dynamic quotes with add-ons and discounts.

---

# 🚀 Features

## 📦 Product Catalog
- Create and manage products
- Each product can have multiple pricing tiers

## 💰 Tier System
- Define tiers under products (Basic, Growth, Pro, etc.)
- Set base price per seat

## ⚙️ Feature System
- Create reusable features (e.g. SSO, Analytics)
- Attach features to tiers

## 🔧 Tier Feature Configuration
- Configure feature behavior per tier:
  - INCLUDED
  - ADDON
  - NOT_AVAILABLE
- Pricing models:
  - FIXED
  - PER_SEAT
  - PERCENTAGE

## 🧾 Quote Builder
- Select Product → Tier
- Enter seats, term, discount
- Select add-ons
- Auto price calculation
- Line-item breakdown

## 📄 Quote Management
- Store quotes in database
- View quote details
- Subtotal, discount, total breakdown

---


# 🧠 Database Schema (Prisma)

## Models

### Product
- id
- name

### Tier
- id
- name
- basePricePerSeat
- productId

### Feature
- id
- name

### TierFeature
- id
- tierId
- featureId
- availability
- pricingModel
- price

### Quote
- id
- name
- productId
- tierId
- seats
- term
- discount
- subtotal
- total

### QuoteItem
- id
- quoteId
- label
- formula
- amount

---

## Enums

### Availability
- INCLUDED
- ADDON
- NOT_AVAILABLE

### PricingModel
- FIXED
- PER_SEAT
- PERCENTAGE

### Term
- MONTHLY
- ANNUAL
- TWO_YEAR

---

# 📡 API Routes

## Products
- GET /api/products
- POST /api/products

## Features
- GET /api/features
- POST /api/features

## Tiers
- GET /api/tiers
- POST /api/tiers

## Tier Features
- GET /api/tier-features
- POST /api/tier-features

## Quotes
- GET /api/quotes
- POST /api/quotes

---

# 🧮 Pricing Engine

- Base price × seats × term multiplier
- Add-ons calculation:
  - Fixed
  - Per seat
  - Percentage
- Discount applied on subtotal
- Final total + line items generated

---

# 🖥️ UI Flow

1. Create Product
2. Create Feature
3. Create Tier
4. Configure Tier Features
5. Open Quote Builder
6. Select Product → Tier
7. Enter seats, term, discount
8. Select Add-ons
9. Generate Quote
10. View Quote

---

# 🧪 Testing (Playwright)

## What is tested:
- Full catalog setup flow
- Product → Tier → Feature creation
- Tier feature configuration
- Quote creation flow
- Quote view validation

## Run tests:
```bash
npx playwright test