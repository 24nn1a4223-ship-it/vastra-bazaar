# VastraBazaar — Meesho-Style Apparel & Dress Shopping Website

Apparel & clothing e-commerce web application built with **Next.js + Tailwind CSS + JSON File Database** (`data/db.json`).
**Note:** Strictly Clothing & Dresses only — Footwear is not available.

## Features
- **Dress Categories**: Women Ethnic, Kurtis & Sets, Sarees, Western Dresses, Men's Wear, Kids Wear (No Footwear).
- **Dress Sizes & Size Chart**: Size-wise stock (`S`, `M`, `L`, `XL`, `XXL`, `Free Size`) + Measurement Size Chart modal.
- **Cart & Checkout**: Pincode delivery checker, Cash on Delivery (COD), and Online Payment (UPI / Card Demo Gateway).
- **Order Tracking & Cancellation**: Track order status (`PLACED` → `PACKED` → `SHIPPED` → `OUT_FOR_DELIVERY` → `DELIVERED`) and cancel orders before shipping (automatically restores size stock & initiates refund for online payments).
- **Admin / Seller Panel (Password Protected)**:
  - Default PIN/Password: `admin123` (override by setting `ADMIN_PASSWORD=...` in `.env.local`).
  - Upload real dress photos from phone gallery or PC (`/api/upload`).
  - Add new dresses, edit prices/details, restock sizes, delete dresses, and update order shipping status.

## VS Code Terminal Commands

1. Go to project folder & start server (also accessible on your phone over the same Wi-Fi):
   ```powershell
   cd "C:\Users\JONNALAGADDA KEERTHI\.gemini\antigravity\scratch\vastra-bazaar"
   npm run dev -- -H 0.0.0.0
   ```
2. Open on Laptop: `http://localhost:3000`
3. Open on Phone (same Wi-Fi): Use the `Network: http://<IPv4>:3000` URL printed in the terminal.
