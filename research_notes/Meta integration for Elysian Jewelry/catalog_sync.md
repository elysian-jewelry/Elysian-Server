# Keeping a Meta Catalog in Sync from the Elysian Jewelry Backend (Shopify-style automatic sync)

Research date: 2026-11-28. Current Graph API / Marketing API version verified: **v27.0, introduced November 4, 2026** ([Graph API changelog](https://developers.facebook.com/docs/graph-api/changelog)). Meta's catalog pages were mid-migration during this research: some still show v23.0 or v25.0 in examples, while the newest pages (scheduled feeds, Feed API) use v27.0. Pin `v27.0` in code.

Elysian context, confirmed by reading this repo (not a web source): `src/models/product.js` (fields `name` max 255, `description`, `price`, `type`, `stock_quantity`, `is_new`, `option_type`, `images[]`, `product_variants[]`); `src/models/productVariant.js` (`attributes` Map keyed by the product's single `option_type`, `price` required, `stock_quantity`, `description` max 500); `src/models/productImage.js` (`image_url` at `https://storage.googleapis.com/elysian-images/...`, `is_primary`, `sort_order`); `src/models/sale.js` (one storewide sale at a time: `percent` 1–90, `starts_at`, `ends_at`, `price_overrides[{product_id, variant_id, price}]`); `src/utils/pricing.js` (a product with variants is priced only by its variants; sale price = admin override, otherwise percent off **rounded down to a whole pound**); `src/config/store.js` (`STORE_TIMEZONE = "Africa/Cairo"`); `app.yaml` (App Engine Standard F1, `min_instances: 1`, `max_instances: 1`, so in-process `node-cron` jobs already run, see `src/controllers/cron.controller.js`); `src/controllers/admin.controller.js` line 53 accepts `.webp` and `.gif` uploads as well as JPEG/PNG.

## 1. Sync methods (scheduled feed vs Catalog Batch API vs Pixel/microdata), and which to use

### Takeaway
Use the **Catalog Batch API (`POST /v27.0/{catalog_id}/items_batch`, `item_type=PRODUCT_ITEM`)**. Push changes from Express whenever a product, variant, stock level or sale changes, and run a nightly full reconcile from the existing `node-cron` setup. This is the closest match to Shopify's "changes appear within minutes." Scheduled feeds cannot refresh faster than hourly, and Meta asks commerce partners to sync price and inventory at least every 15 minutes. Pixel/microdata population depends on traffic and does not suit a client-rendered SPA. An hourly CSV feed URL is a valid simpler fallback if you accept up to an hour of lag.

### Cited Findings
**(a) Scheduled data feed**
- Feed formats: CSV, TSV, RSS XML and ATOM XML — [Feed API reference](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/feed-api). Commerce Manager also accepts Google Sheets, and TSV-style files may use TAB, PIPE or TILDE delimiters (search summary of Meta docs; the scheduled-feeds page links a "Scheduled Feeds Using Google Sheets" section) — [Scheduled feeds](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/scheduled-feeds).
- Create a feed with `POST https://graph.facebook.com/v27.0/<PRODUCT_CATALOG_ID>/product_feeds`, passing `name` and `schedule`, e.g. `{"interval": "DAILY", "url": "http://www.example.com/sample_feed.tsv", "hour": "22"}`. Other schedule fields include `day_of_week`, `minute`, `username`, `password` (basic auth on HTTP/FTP). Requires `catalog_management` — [Scheduled feeds](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/scheduled-feeds).
- `schedule` is a full **replace** (items missing from the file are deleted). `update_schedule` only creates and updates. Both can be combined, e.g. hourly update plus daily replace — [Scheduled feeds](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/scheduled-feeds).
- "Scheduled feeds don't support uploads more frequently than once per hour." For faster updates Meta points to the Direct Upload API / Catalog Batch API — [Scheduled feeds](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/scheduled-feeds); [Feed API reference](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/feed-api).
- Direct (push) upload: `POST /v27.0/{PRODUCT_FEED_ID}/uploads` with `url` or `file`. `update_only=true` sends a partial update that needs only `id` plus the changed fields. Upload sessions are listed at `GET /{PRODUCT_FEED_ID}/uploads` and their errors at `GET /{UPLOAD_SESSION_ID}/errors` (severity `fatal` or `warning`) — [Feed API reference](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/feed-api).
- Feeds fetched by Meta's crawler must show current prices and stock: "Do not cache feed files on your server or CDN." — [Commerce inventory best practices](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/best-practices/inventory).
- Meta warns against mixing item-level API changes with item feeds, because Meta does not track API-created items through the feed — [Scheduled feeds](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/scheduled-feeds). Meta's partner guide, however, recommends a replace feed **plus** Batch API updates, provided the two never touch the same product at overlapping times — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration). These two pages conflict.
- Feed size limits: third-party sources cite 100 MB for one-time uploads, 5,242,880 characters per line, and 8 GB (or 4 GB) for scheduled feeds. I could not confirm any of these on a primary Meta page — [GoDataFeed help (third-party)](https://help.godatafeed.com/hc/en-us/articles/115003751671).

**(b) Catalog Batch API**
- `POST /{product_catalog_id}/items_batch` with `item_type` (required, e.g. `PRODUCT_ITEM`), `requests` (array of `{method: CREATE|UPDATE|DELETE, data: {...}}`), `allow_upsert` (default `true`, so UPDATE creates missing items), and `item_sub_type` (default `EMPTY`). CREATE must include every required field, UPDATE may send any subset, and DELETE sends only `id` for PRODUCT_ITEM — [Catalog Batch API reference](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference).
- Limits: up to **5,000 items per call (fewer than 3,000 recommended)**, payload ≤ **28 MB** — [Catalog Batch API reference](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference). Processing "is usually ~2 minutes" — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).
- Response: `handles` (0 or 1 string, empty means nothing ingested) and `validation_status[]` (`retailer_id`, `errors[].message`, `warnings[].message`). Failures use the standard Graph error payload. Error codes: `80014` (too many batch calls to this catalog), `100`, `200`, `190` — [Catalog Batch API reference](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference).
- Status polling: `GET /{product-catalog-id}/check_batch_request_status?handle=…` with optional `load_ids_of_invalid_requests=true` (otherwise `ids_of_invalid_requests` comes back empty). The response has `data[0].status` (example shows `finished`), `warnings[]` (line, id, message), `errors_total_count` and `ids_of_invalid_requests` — [check_batch_request_status reference (v25.0 page)](https://developers.facebook.com/docs/marketing-api/reference/product-catalog/check_batch_request_status/). The partner guide adds `error_priority=HIGH` to get fatal errors and lists `status, errors, warnings, errors_total_count, ids_of_invalid_requests` — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).
- Rate limit ("Catalog Batch" business use case): **calls per minute = 8 + 8 × log2(DA impressions + PDP visits)**. This is a rolling one-minute window per catalog, counted over the last 28 days, and applies to `items_batch`, `localized_items_batch` and `batch`. Error `80014`. "Catalog Management" is 20,000 + 20,000 × log2(...) per hour per business, error `80009`. Check the `X-Business-Use-Case-Usage` header — [Graph API rate limiting](https://developers.facebook.com/docs/graph-api/overview/rate-limiting).
- Endpoint choice: "Use the `/items_batch` endpoint as it supports the latest features." Meta does not say the older `/batch` is deprecated; it still appears in the rate-limit doc — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration); [Graph API rate limiting](https://developers.facebook.com/docs/graph-api/overview/rate-limiting). `localized_items_batch` exists (named in the rate-limit doc) and handles per-language/country overrides, which a single-currency, single-country store does not need.
- Within one batch, combine all updates for one product, because execution order is not guaranteed. Never let feeds and batch calls touch the same item at overlapping times. Avoid "value flapping" — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).
- Recommended cadence for commerce partners: full sync at least every 24 h and a delta sync every 1 h for non-volatile fields; **inventory and pricing near real-time, at least every 15 minutes** — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).
- Meta's partner guide advises *against* creating items via the Batch API, to avoid catalog drift (inserts should also appear in the replace feed). It also prefers marking items out of stock over deleting them, deleting only once an item has not been sold for about 3 months, because "item learnings are vital for ads performance" — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).
- The app needs the `catalog_management` permission — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).

**(c) Pixel-based (microdata) catalog population**
- Meta can build or update an e-commerce catalog from Open Graph `og:`/`product:` tags, schema.org microdata, or JSON-LD (`@type: Product`, `offers`, `additionalProperty` for `item_group_id`). Updates reach Commerce Manager only after the Pixel fires on that product's page: "If the product doesn't receive any traffic… it won't be updated in your catalog." Only e-commerce catalogs can be created this way — [Microdata tags guide](https://developers.facebook.com/docs/marketing-api/catalog/guides/microdata-tags).
- The guide does not mention SPAs, client-side rendering or dynamically inserted tags — [Microdata tags guide](https://developers.facebook.com/docs/marketing-api/catalog/guides/microdata-tags).

### Inferences
- **Why microdata is unreliable for Elysian:** catalog freshness depends on a shopper visiting each product (and each variant state) after every change. A sale that ends never reaches Meta until someone views the page. There is no delete path. In a React SPA the JSON-LD/OG tags only exist after React renders the product, and the Pixel's `PageView`/`ViewContent` may fire on route change before the product data has loaded. React Router navigation also does not reload `<head>`. Rare products could stay stale for weeks. None of these mechanisms is documented by Meta, so treat microdata as an optional helper at most.
- **Why the Batch API beats a feed here:** the store has one admin and a small catalog (each `items_batch` call carries far below the 3,000 recommended items), and the App Engine instance is always on (`min_instances: 1`). The Express backend already knows exactly when a price, stock level or sale changes, so it can push the affected items within seconds of the Mongo write. That meets Meta's 15-minute guidance, which a scheduled feed (hourly at best) cannot.
- **Proposed architecture:**
  1. `services/metaCatalog.service.js` contains a pure `toMetaItems(product, variants, images, activeSale)` that returns one item per variant (or one item for a product with no variants). It must use the same `salePriceOf()` from `src/utils/pricing.js`, so the catalog price is byte-for-byte the price the site charges.
  2. Mongoose post-save hooks or controller calls enqueue changed product IDs, covering admin product, variant, image, sale and override edits plus stock decrements after orders and cancellations. A 5–10 s debounced flush coalesces them into one `items_batch` UPDATE call (`allow_upsert=true`), staying far below the 8 calls/min floor.
  3. Store the returned `handle`. A follow-up job a few minutes later calls `check_batch_request_status?handle=…&load_ids_of_invalid_requests=true&error_priority=HIGH`, logs errors and surfaces them in the admin UI.
  4. A nightly `node-cron` job (timezone `Africa/Cairo`, e.g. 03:30) re-sends **every** active item in one call, then pages through `GET /v27.0/{catalog_id}/products?fields=retailer_id` and sets items no longer in Mongo to `out of stock`. Items are deleted only after about 90 days, following Meta's guidance. This replaces the partner guide's daily replace feed and removes drift.
  5. Store a System User access token with `catalog_management` for a Business-owned app in Secret Manager, alongside the existing secrets (`src/config/loadSecrets.js`).
- **Simpler fallback (feed-only):** expose `GET /meta/catalog.csv`, generated live from Mongo with `Cache-Control: no-store` and optional basic auth, and register it in Commerce Manager on an hourly replace schedule. No token or app is needed, and sale start and end are still exact because `sale_price_effective_date` travels with the item. Stock can lag by up to an hour. This also works as a Phase-1 step before the Batch API is built. Do not run both on the same items at the same time.

### Gaps
- No primary Meta page found stating feed file-size or item-count limits for scheduled feeds; third-party figures conflict (8 GB vs 4 GB).
- The full `status` value list for `check_batch_request_status` (beyond `finished`) is not documented on the page I could read.
- Whether `localized_items_batch` or `/batch` are formally deprecated: no deprecation notice found; `/batch` is only steered away from.
- The rate-limit formula with zero dynamic-ad impressions and PDP visits (log2(0)) is undefined in the docs. Presumably a floor of 8 calls/min applies, but this is unconfirmed.

## 2. Required and recommended fields, exact EGP price format, and the Elysian field mapping

### Takeaway
Every item needs `id, title, description, availability, condition, price, link, image (batch) or image_link (feed), brand`. For EGP the price is a number with a period decimal, then a space, then the ISO code: **`"390.00 EGP"`**. Add `google_product_category` (Google jewelry IDs 188/189/191/194/196/200), `item_group_id`, `size`/`color`, `additional_image_link`, `sale_price`, `sale_price_effective_date`, `gender`, `age_group`, `material`, `custom_label_0-4`, `product_type`. Watch two gotchas: the Batch API uses an `image` array, not `image_link`, and admin-uploaded **WebP/GIF images are not on Meta's JPEG/PNG list**.

### Cited Findings
- The current field reference marks these as "Recommended", not hard-required. Advantage+ catalog ads need at least one of `gtin`, `mpn` or `brand` (or `identifier_exists=no`) — [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference). The Batch API reference lists these as **required for PRODUCT_ITEM CREATE**: `id, title, description, availability, condition, price, link, brand, image` — [Catalog Batch API reference](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference).
- `id`: string, max 100 chars, unique within the catalog. `title`: max 200 chars. `description`: plain text, max 9,999 chars, no HTML, links or all-caps, and should differ from the title. `availability`: `in stock`, `out of stock`, `preorder`. `condition`: `new` (and others). `link`: http(s) URL on the business's own domain. `brand`: max 100 chars — [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference).
- **Price format:** "Number, a space, then a three-letter ISO 4217 code. Period as decimal point. No currency symbols. One currency per feed." Example `9.99 USD`. So Elysian sends `390.00 EGP` — [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference). Meta's troubleshooting page shows `10 USD` rather than `$10`, with rules able to map `45$` to `45.00 USD` — [Troubleshoot your data feed](https://developers.facebook.com/documentation/ads-commerce/catalog/support). The Batch API example sends prices as strings with a code (`"14 GBP"`), not integer minor units — [Catalog Batch API reference](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference).
- `google_product_category` or `fb_product_category`: provide one or both, using the most specific name or ID — [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference). Google taxonomy jewelry IDs: **188** Apparel & Accessories > Jewelry; **189** > Anklets; **190** > Body Jewelry; **191** > Bracelets; **192** > Charms & Pendants; **194** > Earrings; **196** > Necklaces; **197** > Brooches & Lapel Pins; **200** > Rings; **6463** > Jewelry Sets; **201** > Watches — [Google product taxonomy with IDs](https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt).
- Optional fields and formats: `additional_image_link` (up to 50 URLs, comma- or space-separated, quoted in CSV); `video[0..19].url` (direct file links, ≤200 MB, 4:5 preferred); `rich_text_description` (sanitized HTML ≤ 9,999 bytes, keep `description` as the plain fallback); `item_group_id` (≤100 chars, case-sensitive); `color` (name, not hex, ≤200); `size` (≤200, don't include the word "size"); `material` (≤200); `pattern`; `gender` (`female|male|unisex`); `age_group` (`adult|all ages|teen|kids|toddler|infant|newborn`); `additional_variant_attribute` (≤3); `custom_label_0..4` (≤100 chars each); `custom_number_0..4` (integers); `internal_label`; `product_type` (≤1,000 chars); `quantity_to_sell_on_facebook` (integer, "relevant only for Shops"); `status` (`active` default or `archived`); `shipping` (`Country:Region:Service:Price`); `disabled_capabilities` — [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference).
- **Deprecated field names (still accepted):** `inventory` → `quantity_to_sell_on_facebook`; `product_tags` → `internal_label`; `visibility` → `status` — [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference); [Catalog Batch API reference](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference).
- **Batch-vs-feed naming:** for PRODUCT_ITEM, the Batch API's required image field is `image`, an array of `{url, tag[]}`. `image_link` and `additional_image_link` are accepted but **ignored when `image` is present**, and Meta recommends `image`. `id` is the identifier; `retailer_id` appears only in the response. `status` is not listed among the PRODUCT_ITEM batch fields, even though the general field reference lists it for products — [Catalog Batch API reference](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference); [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference).
- High-impact optional fields that Meta calls out for commerce partners: `price` and `quantity_to_sell_on_facebook`, a category, `additional_image_link`, `size`, `sale_price` and `sale_price_effective_date`, `gender`, `age_group`, `material`, `pattern`, `rich_text_description` (if the description exceeds 200 chars), `video` — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).

### Inferences
**Elysian → Meta mapping (one Meta item per sellable SKU)**

| Meta field | Product **without** variants | Product **with** variants (one item per `ProductVariant`) |
|---|---|---|
| `id` | `String(product._id)` | `String(variant._id)` |
| `item_group_id` | omit | `String(product._id)` |
| `title` | `product.name` (truncate to 200) | `` `${product.name} - ${variantLabel}` `` e.g. "Layla Hand Chain - Standard" (≤200) |
| `description` | `product.description`, plain text with HTML stripped. If empty, fall back to e.g. `Handmade ${type singular} by Elysian Jewelry, made in Egypt.` (must not equal the title) | the product description + `variant.description` (≤500) if present |
| `availability` | `stock_quantity > 0 ? "in stock" : "out of stock"` | same, on `variant.stock_quantity` |
| `condition` | `new` | `new` |
| `price` | `${product.price.toFixed(2)} EGP` | `${variant.price.toFixed(2)} EGP` (the parent price is never used, matching `pricing.js`) |
| `sale_price` | `salePriceOf(price, sale, productId).toFixed(2) + " EGP"`, only when lower than `price` | `salePriceOf(variant.price, sale, productId, variantId)` |
| `sale_price_effective_date` | `sale.starts_at/sale.ends_at` (see Q4) | same |
| `link` | `https://elysian-jewelry.com/item/${productId}` | `https://elysian-jewelry.com/item/${productId}?variant=${variantId}` (the SPA should preselect the variant so the landing price matches) |
| `image` (batch) / `image_link` (feed) | `is_primary` image first, then the rest by `sort_order` | same images (or variant-specific ones if added later) |
| `additional_image_link` (feed only) | remaining `ProductImage.image_url`s | same |
| `brand` | `Elysian Jewelry` | same |
| `google_product_category` | from `product.type`: Necklaces→196, Bracelets→191, Rings→200, Earrings→194, Anklets→189, Hand Chains→191 (closest; 190 "Body Jewelry" is for piercing jewelry), Sets→6463, Charms/Pendants→192, fallback 188 | same |
| `product_type` | `Jewelry > ${product.type}` | same |
| `size` / `color` | from `option_type` if no variants exist: omit | `variant.attributes.get(option_type)` → `size` when `option_type === "size"` (e.g. `Standard`, `Custom`), `color` when `"color"` (e.g. `Gold`). Other types (e.g. `charm`) → `additional_variant_attribute` or `pattern` |
| `material` | needs a new optional `Product.material` field (e.g. "Stainless Steel", "Sterling Silver", "Gold Plated") | same |
| `gender` / `age_group` | `female` / `adult` (admin-overridable; `unisex` where it applies) | same |
| `custom_label_0` | `product.type` (for per-category product sets) | same |
| `custom_label_1` | `on_sale` / `full_price` | same |
| `custom_label_2` | `new_arrival` if `product.is_new` | same |
| `custom_label_3` | price band, e.g. `under_500`, `500_1000`, `over_1000` | same |
| `quantity_to_sell_on_facebook` | `stock_quantity` (harmless, and only relevant if Shops checkout ever applies) | `variant.stock_quantity` |

- Format money as `(Math.round(x * 100) / 100).toFixed(2) + " EGP"` (or `toPounds(toPiastres(x)).toFixed(2)`) so float artifacts like `559.9745` never reach Meta. `pricing.js` already rounds sale prices down to whole pounds, giving `312.00 EGP`.
- **Image format risk:** the admin upload allowlist includes `.webp` and `.gif` (`admin.controller.js:53`), but Meta's spec lists only JPEG and PNG. Generate a JPEG copy (e.g. 1080×1080) for catalog use, or confirm WebP is accepted before relying on it.
- Use the domain without `www.`, or whichever is canonical, consistently in `link`. Meta requires the link to be on the business's own domain.

### Gaps
- I could not verify Meta's own `fb_product_category` IDs for jewelry; use `google_product_category` (verified IDs above).
- No primary source on whether Meta accepts WebP for catalog images today. The field reference says "JPEG or PNG".
- The documented way to *clear* a single field such as `sale_price` via an `items_batch` UPDATE (empty string vs null) was not found.

## 3. Variants: item_group_id semantics, one item per variant, and Pixel content_ids matching

### Takeaway
Send **one catalog item per variant** (`id = variant._id`) with **`item_group_id = product._id`**, plus `size`/`color` populated. Do not send the parent product as its own item, since `pricing.js` never sells at the parent price. Products without variants are a single item with `id = product._id` and no `item_group_id`. On the site, send the **variant ID with `content_type: 'product'`** whenever a specific variant is known (ViewContent of the preselected variant, AddToCart, Purchase). Send the **product ID with `content_type: 'product_group'`** only when no variant is selected.

### Cited Findings
- `item_group_id`: "Same value for all variants of a product," ≤100 chars, case-sensitive — [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference).
- Variants are SKUs, each with its own child ID. `item_group_id` groups them, and variant attributes such as size and color must be populated. `previous_id` links a new variant ID to the original product ID to keep ad learnings. Moving from a non-variant to a variant feed without `previous_id` deletes the original item, and recovery "can take days to weeks" — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).
- Pixel `content_type` is `product` or `product_group`, depending on whether the IDs in `content_ids`/`contents` are product IDs or product group IDs. "If no content_type is provided, Meta will match the event to every item that has the same ID, independent of its type." For Advantage+ catalog ads: ViewContent needs `contents` or `content_ids`; AddToCart needs `contents`; Purchase needs `currency` and `value` plus `contents` or `content_ids` — [Meta Pixel reference](https://developers.facebook.com/documentation/meta-pixel/reference). The get-started page says ViewContent, AddToCart and Purchase each need either `content_ids` or `contents`, and "IDs must match the IDs found in your product catalog" — [Pixel for Advantage+ catalog ads](https://developers.facebook.com/documentation/meta-pixel/get-started/advantage-catalog-ads). (These two pages differ on whether AddToCart accepts `content_ids` alone. Send `contents` to satisfy both.)
- A common cause of low match rates is the Pixel sending parent IDs while the catalog is keyed by variant ID. Shopify merchants report 0% match when the app sends the parent product ID but the catalog uses variant IDs (anecdotal) — [Shopify Community thread](https://community.shopify.com/t/0-catalog-match-rate-facebook-instagram-app-sends-parent-product-id-as-content-ids-but-catalog-uses-variant-id/653321). A Magento guide states the rule as "simple products have to match id, and parents have to match item_group_id" (secondary) — [WeltPixel guide](https://weltpixel.com/blogs/magento/how-to-fix-a-low-meta-catalog-match-rate-on-magento-2-pixel-product-ids-vs-your-catalog).
- Shopify's own error table: each variant needs its own size/color information, or the product shows "Fix product variant errors" — [Shopify Help: Publishing products](https://help.shopify.com/manual/sell-online/facebook/posting-products).

### Inferences
- Pixel/CAPI payload rules for the React SPA:
  - Product page, variant preselected (e.g. "Standard"): `fbq('track','ViewContent',{content_ids:[variantId],content_type:'product',contents:[{id:variantId,quantity:1}],value:<sale-or-regular price>,currency:'EGP'})`.
  - Product page with no variant selected: `content_ids:[productId], content_type:'product_group'`.
  - AddToCart / Purchase: always variant IDs (or product IDs for no-variant products) with `content_type:'product'`, `contents` with quantities, `currency:'EGP'`, and `value` = the charged total.
  - Fire a fresh ViewContent when the shopper switches variant.
  - Use the same IDs in server-side Conversions API events, with shared `event_id`s for deduplication.
- Never change the ID scheme after launch (e.g. from product IDs to variant IDs) without `previous_id`. Mongo ObjectIds are stable, so this is mainly a launch-time decision.
- "Custom" size options on Hand Chains are a normal variant (`size: "Custom"`), priced by the variant. The customer's free-text size note in the cart is irrelevant to Meta.

### Gaps
- I could not find a primary Meta page that spells out "content_type product_group must match item_group_id". The Pixel reference only says the type must match the ID kind; the item_group_id link comes from secondary sources.

## 4. Sales: sale_price and sale_price_effective_date, sync speed, and what happens when a sale ends

### Takeaway
Send the computed sale price as `sale_price` (e.g. `"312.00 EGP"`) along with the regular `price`, plus `sale_price_effective_date = "<starts_at>/<ends_at>"` with an explicit offset. Because the window is in the data, Meta switches to and from the sale price on schedule without a push at the exact moment. Format the offset in **UTC (`+00:00`)** or compute it from `Africa/Cairo` for the date in question, because Egypt observes DST (+03:00 from the last Friday of April to the last Thursday of October). Push an update immediately whenever the admin edits, ends early or creates a sale, or changes an override.

### Cited Findings
- `sale_price`: lower than `price`, same format. `sale_price_effective_date` format: `YYYY-MM-DDTHH:MM±HH:MM/YYYY-MM-DDTHH:MM±HH:MM` (24-hour time, UTC offset −12:00 to +14:00), example `2026-11-24T09:30-08:00/2026-11-30T23:59-08:00`. "If omitted, the sale price stays until removed." — [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference).
- The Batch API sample sends `"sale_price": "11 GBP"` and `"sale_price_effective_date": "2025-11-01T12:00-0300/2025-12-01T00:00-0300"` (offset without a colon). The batch PRODUCT_ITEM spec has no `sale_price_start_date`/`end_date` fields — [Catalog Batch API reference](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference).
- Meta asks commerce partners to sync volatile fields (pricing, inventory) in near real-time, at least every 15 minutes, to protect buyers from oversell and price disparity — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).
- Egypt DST (Law No. 34 of 2023): clocks moved to UTC+3 on Friday, April 24, 2026 and back to UTC+2 at the end of Thursday, October 29, 2026 — [timeanddate.com: Egypt 2026](https://www.timeanddate.com/time/change/egypt?year=2026); [Ahram Online](https://english.ahram.org.eg/NewsContentP/1/566547/Egypt/Egypt-to-move-clocks-forward-one-hour-on-Friday-fo.aspx).
- Google Merchant Center (the closest documented analogue, using the same attribute names) disapproves items whose feed price does not match the landing page, flags wrong timezones or effective dates as a cause, and requires `sale_price` and `sale_price_effective_date` to be sent together — [Google: inaccurate price](https://support.google.com/merchants/answer/9773429); [Google: submit both sale attributes](https://support.google.com/merchants/answer/9726492).

### Inferences
- **Elysian sale logic → Meta:**
  - While a `Sale` exists with `ends_at > now` (current or scheduled), emit `sale_price = salePriceOf(price, sale, productId, variantId)` only if it is strictly lower than `price`, with `sale_price_effective_date = toIso(starts_at) + "/" + toIso(ends_at)`.
  - Use `toIso = d => d.toISOString().slice(0,16) + "+00:00"`, i.e. minute precision in UTC. This avoids Egypt DST bugs and is valid per the −12:00…+14:00 rule. If a Cairo-looking string is wanted, compute the offset per date with `Intl.DateTimeFormat('en', {timeZone:'Africa/Cairo', timeZoneName:'longOffset'})` instead of hard-coding `+02:00`.
  - Example (winter): a 20% sale from 27 Nov 2026 00:00 to 1 Dec 2026 23:59 Cairo becomes `2026-11-26T22:00+00:00/2026-12-01T21:59+00:00`, equivalently `2026-11-27T00:00+02:00/2026-12-01T23:59+02:00`.
- **When the sale ends naturally,** the effective window has passed, so Meta should fall back to `price`. The nightly reconcile then removes `sale_price` and flips `custom_label_1` to `full_price`.
- **When the admin ends a sale early** (`sale.controller` moves `ends_at` to now), push immediately with the new end time. Otherwise Meta keeps showing the sale price until the old end date, which creates a landing-page price mismatch.
- **Scheduling a future sale ahead of time** is safe because the effective-date window gates it. Push as soon as it is saved so Meta has it before `starts_at`.
- **Override prices** (`price_overrides`) are per item. Push the affected product's items whenever overrides change.
- Never send a `sale_price` without `sale_price_effective_date`, because it would stick ("stays until removed").

### Gaps
- No Meta-specific page found describing ad rejection or catalog-item disapproval for price mismatches, or a required maximum sync delay for price changes beyond the partner guide's 15-minute guidance.
- Not confirmed whether Meta accepts `Z` as the offset. Use `+00:00`.

### Example `items_batch` request (product with two variants, storewide sale)
Example values: product `665a1f0c2b3d4e5f60718291` "Layla Hand Chain" (type Hand Chains, option_type `size`), variants Standard `665a1f0c2b3d4e5f607182a1` (390 EGP, stock 7) and Custom `665a1f0c2b3d4e5f607182a2` (450 EGP, stock 3), 20% storewide sale → 312 and 360 EGP. Field names follow the [Catalog Batch API reference](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference) and the [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference). The IDs and image paths are illustrative.

```http
POST https://graph.facebook.com/v27.0/{CATALOG_ID}/items_batch
Content-Type: application/json
Authorization: Bearer {SYSTEM_USER_TOKEN}

{
  "item_type": "PRODUCT_ITEM",
  "allow_upsert": true,
  "requests": [
    {
      "method": "UPDATE",
      "data": {
        "id": "665a1f0c2b3d4e5f607182a1",
        "item_group_id": "665a1f0c2b3d4e5f60718291",
        "title": "Layla Hand Chain - Standard",
        "description": "Handmade gold-tone hand chain with a delicate ring link, crafted in Egypt by Elysian Jewelry. Standard size fits most hands.",
        "availability": "in stock",
        "condition": "new",
        "price": "390.00 EGP",
        "sale_price": "312.00 EGP",
        "sale_price_effective_date": "2026-11-27T00:00+02:00/2026-12-01T23:59+02:00",
        "link": "https://elysian-jewelry.com/item/665a1f0c2b3d4e5f60718291?variant=665a1f0c2b3d4e5f607182a1",
        "image": [
          { "url": "https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/1.jpg", "tag": ["primary"] },
          { "url": "https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/2.jpg", "tag": ["on-hand"] }
        ],
        "brand": "Elysian Jewelry",
        "google_product_category": "191",
        "product_type": "Jewelry > Hand Chains",
        "size": "Standard",
        "material": "Stainless Steel",
        "gender": "female",
        "age_group": "adult",
        "quantity_to_sell_on_facebook": 7,
        "custom_label_0": "Hand Chains",
        "custom_label_1": "on_sale"
      }
    },
    {
      "method": "UPDATE",
      "data": {
        "id": "665a1f0c2b3d4e5f607182a2",
        "item_group_id": "665a1f0c2b3d4e5f60718291",
        "title": "Layla Hand Chain - Custom",
        "description": "Handmade gold-tone hand chain with a delicate ring link, crafted in Egypt by Elysian Jewelry. Custom size made to your measurements.",
        "availability": "in stock",
        "condition": "new",
        "price": "450.00 EGP",
        "sale_price": "360.00 EGP",
        "sale_price_effective_date": "2026-11-27T00:00+02:00/2026-12-01T23:59+02:00",
        "link": "https://elysian-jewelry.com/item/665a1f0c2b3d4e5f60718291?variant=665a1f0c2b3d4e5f607182a2",
        "image": [
          { "url": "https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/1.jpg", "tag": ["primary"] },
          { "url": "https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/2.jpg", "tag": ["on-hand"] }
        ],
        "brand": "Elysian Jewelry",
        "google_product_category": "191",
        "product_type": "Jewelry > Hand Chains",
        "size": "Custom",
        "material": "Stainless Steel",
        "gender": "female",
        "age_group": "adult",
        "quantity_to_sell_on_facebook": 3,
        "custom_label_0": "Hand Chains",
        "custom_label_1": "on_sale"
      }
    }
  ]
}
```
Note: Meta's own curl example sends `requests` as a form field holding a JSON string (`-F 'requests=[...]'`) along with `item_type` and `access_token`. If a JSON body is rejected, send it as form-encoded fields instead. Expect `{"handles":["…"],"validation_status":[…]}`, then poll `GET /v27.0/{CATALOG_ID}/check_batch_request_status?handle=…&load_ids_of_invalid_requests=true`.

### Example feed row (CSV, same product, for the feed fallback)
Fields per the [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference). The feed uses `image_link` and `additional_image_link`, not `image`.

```csv
id,item_group_id,title,description,availability,condition,price,sale_price,sale_price_effective_date,link,image_link,additional_image_link,brand,google_product_category,product_type,size,material,gender,age_group,quantity_to_sell_on_facebook,custom_label_0,custom_label_1
665a1f0c2b3d4e5f607182a1,665a1f0c2b3d4e5f60718291,Layla Hand Chain - Standard,"Handmade gold-tone hand chain with a delicate ring link, crafted in Egypt by Elysian Jewelry. Standard size fits most hands.",in stock,new,390.00 EGP,312.00 EGP,2026-11-27T00:00+02:00/2026-12-01T23:59+02:00,https://elysian-jewelry.com/item/665a1f0c2b3d4e5f60718291?variant=665a1f0c2b3d4e5f607182a1,https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/1.jpg,"https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/2.jpg,https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/3.jpg",Elysian Jewelry,191,Jewelry > Hand Chains,Standard,Stainless Steel,female,adult,7,Hand Chains,on_sale
665a1f0c2b3d4e5f607182a2,665a1f0c2b3d4e5f60718291,Layla Hand Chain - Custom,"Handmade gold-tone hand chain with a delicate ring link, crafted in Egypt by Elysian Jewelry. Custom size made to your measurements.",in stock,new,450.00 EGP,360.00 EGP,2026-11-27T00:00+02:00/2026-12-01T23:59+02:00,https://elysian-jewelry.com/item/665a1f0c2b3d4e5f60718291?variant=665a1f0c2b3d4e5f607182a2,https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/1.jpg,"https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/2.jpg,https://storage.googleapis.com/elysian-images/Hand%20Chains/Layla%20Hand%20Chain/3.jpg",Elysian Jewelry,191,Jewelry > Hand Chains,Custom,Stainless Steel,female,adult,3,Hand Chains,on_sale
```
A product **without** variants is one row with `id = product._id`, an empty `item_group_id`, `size`, and the product's own `price` and stock.

## 5. Image requirements, landing-page requirements, and common rejection reasons for jewelry

### Takeaway
Images must be **JPEG or PNG, at least 500×500 px, under 8 MB**, show the actual product, and not be a placeholder. Third-party guides recommend 1024×1024 at 1:1 with no text overlays or watermarks; I could not confirm those last points against Meta's own policy text. The landing page at `link` must show the same price (regular or sale) and the same availability as the catalog item. The common documented failures are missing fields, malformed price strings, wrong enum values, all-caps text, missing images and incomplete variant attributes.

### Cited Findings
- `image_link`: JPEG or PNG, at least 500 × 500 px, under 8 MB, the current product image (not a placeholder). `additional_image_link` uses the same specs — [Catalog fields reference](https://developers.facebook.com/docs/marketing-api/catalog/reference).
- A 2026 third-party specs guide gives 1024×1024 as recommended and 1:1 square, with cropping set in Commerce Manager per catalog ("Fill frame" default, "Show entire image") — [Vizup: Meta catalog ads specs 2026 (third-party)](https://www.tryvizup.com/blog/meta-catalog-ads-specs-2026). "No text overlays or watermarks" appears only in third-party best-practice guides — [Plytix: Meta Commerce best practices (third-party)](https://www.plytix.com/connection/meta-commerce/meta-commerce-best-practices-guide/).
- Meta's Business Help article "Product image specifications for catalogs" exists, but its body could not be retrieved — [Meta Business Help 686259348512056](https://www.facebook.com/business/help/686259348512056).
- Documented feed errors and fixes: missing required field (e.g. price); price without an ISO code; invalid GTIN; unrecognized column names or enum values (`InStock` vs `in stock`); all-caps titles or descriptions; and events whose `content_id` matches no catalog item — [Troubleshoot your data feed](https://developers.facebook.com/documentation/ads-commerce/catalog/support).
- Shopify's common sync errors: missing product image, missing Google product category, incomplete variant information. Products must not be free and must meet Meta's title, description and image specs and Commerce Policy — [Shopify Help: Publishing products](https://help.shopify.com/manual/sell-online/facebook/posting-products).
- Out-of-stock items do not appear in Advantage+ catalog ads. Ads don't use the inventory field. A low-stock threshold can mark items out of stock before they hit zero to avoid overselling — [Commerce inventory best practices](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/best-practices/inventory).
- Analogue: Google disapproves items when the price on the landing page "when it loaded" differs from the feed — [Google: inaccurate price](https://support.google.com/merchants/answer/9773429).

### Inferences
- Jewelry-specific risks for Elysian:
  - Small pieces such as rings and earrings photographed small in a large frame. Crop tight, 1:1, at least 1080 px.
  - Collage or "lookbook" images with prices or "SALE" text burned in. Keep those for Stories, not the catalog's first image.
  - WebP/GIF uploads (not on Meta's JPEG/PNG list).
  - A GCS object whose `Content-Type` is `application/octet-stream`. `gcsImageUpload.service.js` falls back to that when there is no image mimetype, and Meta may fail to read it.
  - Descriptions identical to titles, or empty.
  - Vague metal claims (e.g. "gold" on gold-plated steel). Use `material` honestly to avoid misleading-claims reviews.
- The SPA product page must render the **same sale-adjusted price** (rounded-down whole-pound result from `pricing.js`) and must honor `?variant=` so the variant's price is the one shown. Otherwise Custom (450) and Standard (390) both land on a page showing the default variant's price.
- Use a stock threshold of 1 for one-off handmade pieces only if overselling risk is acceptable.

### Gaps
- Meta's official image-policy text (text overlays, borders, watermarks, minimum product fill) was not retrievable. The 1024×1024 and "no overlays" points are third-party.
- No Meta-published list of jewelry-specific rejection reasons was found.
- Whether Meta's landing-page crawler (for catalog ads review) renders JavaScript is undocumented.

## 6. Product sets, catalog diagnostics, and connecting the catalog to the Pixel

### Takeaway
Create product sets with `POST /v27.0/{catalog_id}/product_sets` and a JSON `filter`, e.g. per category on `custom_label_0` or `product_type`, "On sale" on `custom_label_1`, and "In stock". Check health with Commerce Manager Diagnostics plus the error endpoints. Link the Pixel as the catalog's event data source in Commerce Manager (allow up to 24 h), and keep the catalog match rate high by sending the exact catalog IDs.

### Cited Findings
- `POST /{product_catalog_id}/product_sets` takes `name` (required), `filter` (JSON; empty means the whole catalog), `metadata`, `publish_to_shops` and `retailer_id`. Operators: `eq`, `neq`, `is_any`, `is_not_any`, `contains`, `not_contains`, `i_contains` etc., `lt/lte/gt/gte`, `and`, `or`. Filterable fields include `product_type`, `category`, `brand`, `color`, `size`, `material`, `custom_label_0..4`, `availability`, `price`/`sale_price` (with `price_amount`/`sale_price_amount` = value × 100 for numeric comparison), and `retailer_id`. Example body `name=Test+Set&filter={"product_type":{"i_contains":"shirt"}}`. An empty set means ads won't deliver. Error `10803` means a set with identical filters already exists (examples shown at v25.0) — [Product sets reference](https://developers.facebook.com/docs/marketing-api/reference/product-catalog/product_sets/).
- Deleting a live product set requires `allow_live_product_set_deletion=true` — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).
- Diagnostics: Commerce Manager → Diagnostics after each upload. `GET /{product-feed-id}/uploads`, `GET /{upload-session-id}/errors` (fatal = rejected, warning = accepted but missing or malformed recommended attributes), `POST /{upload_session_id}/error_report`, `/suggested_rules`. Rules cannot be used with the Batch API — [Troubleshoot your data feed](https://developers.facebook.com/documentation/ads-commerce/catalog/support). More endpoints: `GET /catalog_all_errors?locale=en_US`, `GET /{catalog_id}/products` with `error_priority`/`error_type` filters, `GET /{item_id}?fields=errors`, and the Pixel check at `catalog_id/external_event_sources` — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).
- Pixel ↔ catalog: set up ViewContent, AddToCart and Purchase, then in Commerce Manager verify the catalog recognizes the Pixel as a data source. It can take up to 24 h for the Events Data Sources tab to recognize events — [Pixel for Advantage+ catalog ads](https://developers.facebook.com/documentation/meta-pixel/get-started/advantage-catalog-ads).
- Catalog match rate is reported in Commerce Manager under Events. A secondary guide reports Meta's target as above 90%, measured over 28 days with up to 48 h delay — [WeltPixel guide (secondary)](https://weltpixel.com/blogs/magento/how-to-fix-a-low-meta-catalog-match-rate-on-magento-2-pixel-product-ids-vs-your-catalog).

### Inferences
- Starter sets for Advantage+ catalog ads:
  - "All in stock": `{"availability":{"eq":"in stock"}}`.
  - One per category: `{"and":[{"custom_label_0":{"eq":"Necklaces"}},{"availability":{"eq":"in stock"}}]}`.
  - "On sale": `{"custom_label_1":{"eq":"on_sale"}}`, which needs the label flipped at sale end by the nightly job.
  - "New arrivals": `{"custom_label_2":{"eq":"new_arrival"}}`.
  - "Under 500 EGP": `{"price_amount":{"lt":50000}}`.
- Create the sets once (script or Commerce Manager), not on every sync, to avoid `10803` duplicates.
- After launch, check Commerce Manager → Catalog → Events (match rate) and Diagnostics weekly. Surface batch-status errors in the admin dashboard.

### Gaps
- I did not verify the API call that *attaches* a Pixel to a catalog (presumably `POST /{catalog_id}/external_event_sources`). Use the Commerce Manager UI.
- Meta's newer catalog Diagnostics API page (`/documentation/ads-commerce/catalog/guides/diagnostics-api`) appeared in search but was not read.
- Whether Facebook/Instagram Shops onsite checkout (where `quantity_to_sell_on_facebook` matters) is available to Egyptian merchants was not checked. Advantage+ catalog ads to the website do not depend on it.

## 7. Do SPAs need server-rendered Open Graph tags for Meta's crawler? Netlify options (brief)

### Takeaway
For **catalog sync, no**: the feed or Batch API delivers all product data, so Meta never needs to render the SPA. For **link previews** (WhatsApp, Facebook and Instagram DMs, organic posts), and for the microdata/Pixel method, yes. `facebookexternalhit` reads OG tags from the HTML it fetches, so `/item/{id}` needs per-product OG tags in the initial response. On Netlify, use the **Prerender extension** (GA December 2025) or a small **Edge Function** that, for crawler user agents, fetches product JSON from the API and injects `og:title`, `og:image`, `og:description` and `product:price:*` into `index.html`.

### Cited Findings
- `facebookexternalhit` fetches shared links to cache title, description and thumbnail. OG tags must sit within the first 1 MB, content must be crawlable "within a few seconds", the server must handle `Range` requests and gzip/deflate, and you re-scrape via the Sharing Debugger. The page does **not** say whether the crawler executes JavaScript. `facebookexternalhit` may bypass robots.txt — [Meta web crawlers](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers).
- Netlify's Prerender extension became GA for all users on December 16, 2025 and replaces the deprecated legacy prerendering — [Netlify changelog](https://www.netlify.com/changelog/2025-12-16-prerender-extension-ga/). It rewrites bot requests to a Netlify Function running headless Chromium. The extension is free, and function invocations and bandwidth bill normally — [Netlify blog](https://www.netlify.com/blog/prerendering-an-old-trick-new-again/). Whether its bot list matches `facebookexternalhit/1.1` was questioned on Netlify's forum without an official answer — [Netlify forum](https://answers.netlify.com/t/new-prerender-extension-recognized-user-agents/157166).
- Prerender.io is also available as a Netlify extension (an Edge Function that routes crawler traffic to Prerender's service) as of January 2026 — [Netlify changelog: Prerender.io](https://www.netlify.com/changelog/2026-01-08-prerenderio-support-updates/).

### Inferences
- The lightest option is an Edge Function on `/item/*`. For UAs matching `facebookexternalhit|meta-externalagent|WhatsApp|Twitterbot`, it calls the Express API (`/products/{id}`), rewrites the `<head>` of the built `index.html`, and returns it. It costs one API call per crawl, needs no headless browser, and keeps the price in OG tags identical to the catalog because both come from the same backend.
- The Prerender extension is the zero-code option. Verify with the Sharing Debugger that `facebookexternalhit/1.1` actually receives the prerendered HTML.

### Gaps
- Meta does not document whether `facebookexternalhit` runs JavaScript. It is widely assumed not to, but no primary source in this research confirms it.

## 8. Benchmark: what Shopify's Facebook & Instagram app syncs

### Takeaway
After setup, Shopify pushes products automatically to one shared catalog, and edits "usually" appear on Facebook within a few minutes. Merchants choose which products are available, and products need a Google product category, an image, complete variant data, shipping and a return policy. Meta's partner guidance behind this kind of integration is a daily full sync, hourly deltas, and price and inventory within 15 minutes. Compare-at price reportedly becomes `sale_price` (community reports only).

### Cited Findings
- Products start syncing after setup. The merchant controls availability per product or in bulk. All Facebook and Instagram features share one catalog. Changes to product details sync automatically and "usually" appear within a few minutes. Collections sync only for U.S. stores. A product must be available to the Facebook channel, require shipping, have a return policy, meet Meta's title, description and image specs, comply with Commerce Policy, have a Google Product Category and not be free. Metafields can supply channel-specific data (e.g. shorter titles) — [Shopify Help: Publishing products](https://help.shopify.com/manual/sell-online/facebook/posting-products).
- Shopify's help page does not document the full field list (compare-at price, inventory, vendor/brand, tags) or a fixed sync interval — [Shopify Help: Publishing products](https://help.shopify.com/manual/sell-online/facebook/posting-products).
- Community reports say compare-at price maps to Meta's `sale_price`, with sync glitches (anecdotal) — [Shopify Community: compare-at price not syncing](https://community.shopify.com/t/compare-at-price-isnt-syncing-from-shopify/273278). They also report the native app sending parent IDs in Pixel events while the catalog uses variant IDs, causing 0% match rates (anecdotal) — [Shopify Community thread](https://community.shopify.com/t/0-catalog-match-rate-facebook-instagram-app-sends-parent-product-id-as-content-ids-but-catalog-uses-variant-id/653321).
- Meta's commerce-partner standard: full sync ≥ every 24 h, delta every 1 h, volatile fields (price, inventory) ≥ every 15 min, with the Batch API recommended for high-frequency updates — [Catalog integration (partners)](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration).

### Inferences
- The recommended design (push-on-change via `items_batch` plus a nightly full reconcile, one item per variant, `item_group_id` = product, Pixel sending the same variant IDs) matches or beats Shopify's behavior. It also avoids Shopify's documented parent-vs-variant ID mismatch, because the same backend generates both catalog IDs and the IDs the Pixel sends.
- Shopify-equivalent admin controls to consider: a per-product "Show on Facebook/Instagram" toggle (send `out of stock` or archive when off), a per-product Google category override, and a channel-specific short title.

### Gaps
- No official Shopify document lists exactly which fields the Meta app syncs (e.g. compare-at → sale_price, inventory → quantity_to_sell_on_facebook, vendor → brand) or its exact cadence. The details above come from Shopify's help center (partial) and community posts (anecdotal).
