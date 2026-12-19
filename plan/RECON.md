# boAt recon (curl, 2026-12-19; sections/filters from curl only, NOT visually checked; collection HTML got 429 so filter/sort labels UNVERIFIED)

## 1. Platform: CONFIRMED Shopify (Metropolis theme-ish, jQuery, Judge.me reviews)
- `/products.json?limit=250` 200 OK, public, 250 items/page (use `&page=N`). `/collections.json?limit=50` 200 (many collections, ~160KB; some products_count 0).
- `/collections/<handle>/products.json` works ONLY with real handles: `earbuds` returned empty; `true-wireless-earbuds` works. `/cart.js` works (token, items, item_count).
- `/search/suggest.json` and collection HTML pages: 429 rate limit (don't hammer; save JSON locally once).
- Product shape: id, title (long SEO: "boAt Airdopes Alpha | True Wireless Earbuds with 35 Hours Playback, 13mm Drivers..."), handle, body_html (often empty), vendor "boAtlifestylein", product_type (e.g. "Home Audio"), tags[] (e.g. "Audio-Category", "newlaunch", "meta-label-just launched", "allprod" - tags drive badges/categories), published_at.
- variants[]: id, title, option1/2/3, sku, available, price (string "5999.00"), compare_at_price ("20900.00"), featured_image{src,width,height,variant_ids}, grams.
- options: usually single `Color` (e.g. values ['Premium Black']); name/values from `options[]`. Variants are colour swatches only.
- images[]: id, position, src, width, height, variant_ids. Image URL: `https://cdn.shopify.com/s/files/1/0057/8938/4802/files/<name>.png?v=...` (1500x1500). Append `&width=400` for sized thumbs (Shopify CDN param).
- Discount % computed = (compare_at-price)/compare_at (e.g. Rs 999 vs 3,990 = "75% off").
- Rating/reviews/"Hours Playback" chips are NOT in products.json (Judge.me + metafields) -> synthesize: rating 4.x, review count, playback/feature chip from tags/title.

## 2. Section inventory (from homepage HTML text; order approximate)
Home:
1. Announcement bar slider (2 msgs): "Get Extra 5% Off On Prepaid Orders | Code: BOATHEAD | Shop Now!" / "Get additional 5% off on Prepaid Orders | Code: XMAS26 | Shop Now"
2. Header: logo "boAt Lifestyle", nav verbatim: `Categories`, `boAt Personalisation`, `Corporate Orders`, `Gifting Store`, `More`; search icon, "Hi boAthead!" / `Login`, cart with count badge.
   - Search drawer: "Most Searched And Bought" chips: True Wireless, Earphones, Personalized Products, Smart Watches, Nirvana, Wireless Neckbands, Bluetooth Speakers, Headphones, Powerbanks, Dashcams, Projectors, Trimmers, Wired, Soundbars.
   - Categories mega menu: True Wireless Earbuds, Smart Watches, Wireless Speakers, Party Speakers, Power Banks, Gaming Series, Chargers and Cables, Wired Earphones, Limited Edition, Wireless Headphones, Wired Headphones, Nirvana Series, Home Audio, Dashcams, Projectors, Trimmers, Mobile Accessories, Soundbars; "Expand More / Back / View All".
   - More: Daily Deals, Installation Services, Blogs, Refer & Earn, Careers, Store Locator, Track Your Order.
3. Shop-by-category (mobile tiles): wireless earphones, earbuds, headphones, smart watches, home audio.
4. Hero banner carousel (image banners).
5. Trust strip: "12+3 Months Warranty", "GST Billing", "Free Express Delivery*", "7-day Replacement".
6. Product rows (carousels) headed: `Exclusive Offers`, `Top Deals`, `Hot Picks For You`, `Best Of boAt`, `Shop by Lifestyle`, `Best Sellers`.
7. Product card: image, feature chip ("50 Hours Playback", "BT Calling"), rating pill "4.8 star | 246", gift badge ("Free Spotify"), "+2" colour dots, title, "Sale price Rs999", "Regular price Rs3,990", "75% off", coupon ("EXTRA Rs100 OFF").
8. Footer: newsletter, link columns, social, app badges (not verified).
Listing (UNVERIFIED, general Shopify): breadcrumb, title, product count, Filter (price, colour, rating, category/feature tags), Sort (Featured / Best selling / Alphabetical / Price low-high / Price high-low / Date new-old: Shopify defaults, confirm in browser), 2-col mobile grid.
PDP (UNVERIFIED): gallery thumbs + main, title, rating (Judge.me), price/MRP/% off, colour swatches, offers/coupons box, pincode delivery check, Add to Cart + Buy Now, feature icons (warranty, replacement), description/specs/FAQ/reviews.
Cart: right slide-out "Your Cart"; empty state "Your cart is feeling lonely" + `Start shopping`. Login: account drawer/page, "Hi boAthead!" greeting (phone/OTP likely - unverified).

## 3. Design tokens
- Font: `Metropolis, Arial, sans-serif` (also Montserrat loaded). Substitute Montserrat/Poppins.
- Colours (counts in HTML): #000000 (dominant, header/sections), #ffffff, text #1a2024, accent #db1313 (red, sale/badges), blues #24249c #0a3fa8 #1E69C4, grey #808080 #adacac, playbook says yellow #fcc50b / cyan #00aeb9 (not top in raw count; verify).
- Radii: 50% (dots/avatars), 8px, 10px, 4px, .25rem; cards ~8-10px.
- Container: breakpoints 768px, 1200px (container ~1200px), 1600px max on wide.
- Page is huge (2.7MB HTML), image-heavy carousels.

## 4. Six features: how real site does it
1. Listing: Shopify collection pages, grid of cards with chip/rating/colour dots/price/MRP/% off; handles like true-wireless-earbuds, smart-watches, wireless-speakers, home-audio, wired-and-wireless-headphones, dashcams, mobile-accessories.
2. Search/filter/sort: search drawer with "Most Searched And Bought" chips + predictive results; collection filter+sort sidebar/drawer (Shopify storefront filters; labels unverified); price-band collections ("Earbuds Under 1000..5000").
3. Product + variants: single `Color` option as swatches, per-variant featured_image swaps gallery; price/compare_at per variant.
4. Cart: AJAX slide-out mini-cart (cart.js), count badge, empty state text above, prepaid-discount coupons (BOATHEAD, XMAS26) advertised.
5. Auth+profile: "Hi boAthead!" + Login in header drawer; Shopify customer accounts (`/account`); addresses page exists (customers-addresses section).
6. Wishlist: not seen in homepage text; likely heart icon on cards via app (unverified). Implement heart on card+PDP+header count in localStorage.

## 5. Playbook verification (ecom-site-playbooks boAt card)
- Confirmed: Shopify; Metropolis; text #1a2024; nav items Categories / boAt Personalisation / Corporate Orders / Gifting Store; sections Exclusive Offers / Top Deals / Hot Picks For You / Best Of boAt; jQuery plausible.
- Correct/add: nav also has `More`; "Shop by Lifestyle", "Best Sellers" rows; yellow #fcc50b / cyan #00aeb9 NOT confirmed by hex frequency (red #db1313 and blues more frequent) - eyeball screenshot before trusting; variants confirmed colour-only (single `Color` option); INR formatted `Rs3,990` with Indian grouping.
- Not checked: PDP/listing visual layout, filter labels, sort labels, login flow (needs browser).
- Data plan: fetch `/products.json?limit=250` once into data file (real names, prices, images from cdn.shopify.com; hotlinking works).
