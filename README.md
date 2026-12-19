# RRR Fashions — Apparel & Dress Shopping Website

Apparel & clothing e-commerce web application built with **Next.js + Tailwind CSS + JSON File Database** (`data/db.json`).
**Note:** Strictly Clothing & Dresses only — Footwear is not available.

## Features
- **Dress Categories**: Women Ethnic, Kurtis & Sets, Sarees, Western Dresses, Men's Wear, Kids Wear (No Footwear).
- **Dress Sizes & Size Chart**: Size-wise stock (`S`, `M`, `L`, `XL`, `XXL`, `Free Size`) + Measurement Size Chart modal.
- **Wishlist**: Save dresses from product cards or product details; saved items stay on the same device.
- **Cart & Checkout**: Pincode delivery checker, Cash on Delivery (COD), and verified Razorpay payments (UPI / cards / netbanking).
- **Order Tracking & Cancellation**: Look up an order using its ID and checkout mobile number, refresh delivery status (`PLACED` → `PACKED` → `SHIPPED` → `OUT_FOR_DELIVERY` → `DELIVERED`), and cancel before shipping.
- **Admin / Seller Panel (Password Protected)**:
  - Local development uses `admin123` by default. Production requires a custom `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`.
  - Upload real dress photos from phone gallery or PC (`/api/upload`).
  - Add new dresses, edit prices/details, restock sizes, delete dresses, and update order shipping status.

## Razorpay Online Payments

1. Create a Razorpay merchant account and complete its activation/KYC steps. Add your settlement bank account and merchant UPI details in the Razorpay Dashboard; the customer's delivery phone number is not the payment receiving number. Enable automatic payment capture.
2. Copy your **test** API Key ID and Key Secret from the Dashboard, then add these to `.env.local` (do not add `NEXT_PUBLIC_` to the secret):
   ```env
   RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_SECRET=your_test_key_secret
   ```
3. Restart the Next.js server. Test payments with Razorpay's test mode before switching to live keys. For live payments, use the live keys from the activated account and deploy over HTTPS.

The app creates payment orders on the server and verifies Razorpay's signature, captured status, amount, and currency before marking an order as paid. Never commit `.env.local` or share your Key Secret.

## Supabase Production Data

The Supabase project `vastra-bazaar-prod` is in the Mumbai region. The product catalog is initialized there; no customer orders were migrated. Copy the Supabase settings from `.env.example` into `.env.local` for local testing and into the deployment host's server-side environment:

- `SUPABASE_URL`: `https://rurdcayarerhabcfibye.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY`: retrieve the service-role secret in Supabase Dashboard → Project Settings → API Keys. Keep it server-only; never prefix it with `NEXT_PUBLIC_` or commit it.
- `ADMIN_PASSWORD`: set a strong password of at least 12 characters.
- `ADMIN_SESSION_SECRET`: set a random secret of at least 32 characters.
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`: use the corresponding test or live credentials from the Razorpay Dashboard.

Production order/product data uses the private `shop_state` table, while admin-uploaded product images use the `product-images` storage bucket.

## Install as an App and Publish to Google Play

- The site is an installable PWA. Deploy it to an HTTPS domain, then on Android open it in Chrome and choose **Install app** (or **Add to Home screen**).
- A Play Store release needs a Trusted Web Activity (TWA) Android package, a live HTTPS domain you control, a Google Play Console developer account, a signed Android App Bundle (AAB), and a Digital Asset Links file at `https://<your-domain>/.well-known/assetlinks.json`.
- The selected Android package ID is `com.rrrfashions.shop`. The asset links file must contain this package ID and the final signing-certificate fingerprint. Generate and publish it when the TWA signing key and domain are known; do not use placeholder values in a Play Store submission.
- Keep Razorpay live credentials and both Supabase settings in the deployment host's server-side environment before opening the store to customers.

## VS Code Terminal Commands

1. Go to project folder & start server (also accessible on your phone over the same Wi-Fi):
   ```powershell
   cd "C:\Users\JONNALAGADDA KEERTHI\.gemini\antigravity\scratch\vastra-bazaar"
   npm run dev -- -H 0.0.0.0
   ```
2. Open on Laptop: `http://localhost:3000`
3. Open on Phone (same Wi-Fi): Use the `Network: http://<IPv4>:3000` URL printed in the terminal.
