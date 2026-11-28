# Meta Pixel + Conversions API (CAPI) for Elysian Jewelry (React 19/Vite SPA on Netlify + Express ESM on App Engine)

Research date: 2026-11-28. Primary sources: Meta developer docs (fetched on the research date), Shopify Help Center, Google Cloud/Netlify docs. Third-party sources are labelled. Stack facts about the existing server (`src/app.js`, `src/utils/geo.js`) were read from this repository.

---

## Q0. What Shopify's "Maximum" data sharing actually does (the target to replicate)

### Takeaway
Shopify's Enhanced and Maximum settings both mean "Meta Pixel in the browser plus Conversions API from the server, sharing customer name, location, email and phone". Shopify only says the server sends the **Purchase** event. Maximum adds "Facebook's latest advertising technology", which Shopify does not define. Replicating Maximum on Elysian therefore means a Pixel with advanced matching, a server-side Purchase with full hashed PII, and deduplication. Meta's own best practice goes further and sends the *same* events from both channels.

### Cited Findings
- Standard: "a Meta pixel collects data from customer browsing behavior in your online store"; "A browser-based ad blocker can prevent the Meta pixel from sharing data." — [Shopify Help: Facebook data sharing](https://help.shopify.com/en/manual/promoting-marketing/analyze-marketing/meta-data-sharing)
- Enhanced: "your store uses Facebook's Conversions API as well as the Meta pixel"; the shared data "includes your customer's name, location, email address, and phone number"; "The Conversions API sends the purchase event between Shopify and Facebook servers"; "Data sent from server to server can't be blocked by browser-based ad blockers." — [Shopify Help](https://help.shopify.com/en/manual/promoting-marketing/analyze-marketing/meta-data-sharing)
- Maximum: "your store uses Facebook's Conversions API, Meta pixel, and is updated with Facebook's latest advertising technology". It shares the same customer data categories as Enhanced. — [Shopify Help](https://help.shopify.com/en/manual/promoting-marketing/analyze-marketing/meta-data-sharing)
- Shopify's page does not mention deduplication or a consent mechanism. It tells merchants to tell customers how data is shared and to keep the privacy policy current. — [Shopify Help](https://help.shopify.com/en/manual/promoting-marketing/analyze-marketing/meta-data-sharing)
- Meta: "Use the Conversions API in addition to the Meta Pixel, and share the same events using both tools." — [Meta CAPI Best Practices](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)
- Merchants on Shopify's forums report Event Match Quality of about 4.6 to 7.9 even on Shopify's CAPI integration. This is anecdotal. — [Shopify Community thread](https://community.shopify.com/t/facebook-conversions-api-event-match-quality/30502)

### Inferences
- A custom stack can do *better* than Shopify Maximum. Shopify documents server-side Purchase only. Elysian can also send InitiateCheckout, AddPaymentInfo, AddToCart and ViewContent server-side, which raises Meta's "event coverage" metric (see Q8). Recommended scope: **Phase 1** is Pixel (all standard events, advanced matching) plus CAPI Purchase with full user_data. **Phase 2** relays the other e-commerce events through CAPI with shared event_ids.
- Customer PII (email, phone, name, city/governorate) is shared with Meta in hashed form. The privacy policy on elysian-jewelry.com should say so, as Shopify advises its merchants.

### Gaps
- Shopify does not define "latest advertising technology" for Maximum. Third-party guides speculate, but I found no authoritative breakdown of what Maximum adds over Enhanced.
- Egypt-specific consent requirements (for example, Egypt's personal data protection law) were out of scope and not researched.

---

## Q1. Pixel: installation in a React SPA, PageView on route changes, standard events and parameters, advanced matching

### Takeaway
Put the standard base code (`fbq('init')` + `fbq('track','PageView')`) in Vite's `index.html`. Meta's SPA doc says the Pixel **already sends PageView on history state changes by default**, so react-router navigations (which use `pushState`) are tracked without extra code. Firing PageView manually as well would double-count. Use `fbq.disablePushState = true` only if you need to control PageView yourself, for example to attach an eventID. Required parameters: Purchase needs `value` + `currency`. Catalog (Advantage+ catalog) ads need `contents`/`content_ids` on ViewContent, AddToCart, Search and Purchase.

### Cited Findings
**SPA behavior**
- Setting `fbq.disablePushState = true` will "stop sending `PageView` events on history state changes" and is "not recommended". This implies PageView on pushState is the default. — [Meta Pixel: Single Page Applications](https://developers.facebook.com/docs/meta-pixel/implementation/tag_spa)
- Meta: there is "no one one-size fits all solution", and "Hooking it into the routing system of the framework or application is required" for tracking actions on URL changes. — [Meta Pixel SPA](https://developers.facebook.com/docs/meta-pixel/implementation/tag_spa)
- Third-party React wrappers report that PageView is NOT auto-tracked on SPA navigation and fire it manually. This conflicts with Meta's doc, so verify on the live site with Pixel Helper or Test Events. — [Web search summary of third-party packages; see Meta Pixel SPA doc](https://developers.facebook.com/docs/meta-pixel/implementation/tag_spa)

**Standard events and parameters**

Source for this subsection: [Meta Pixel Reference](https://developers.facebook.com/docs/meta-pixel/reference).

| Event | Meta definition | Properties |
|---|---|---|
| ViewContent | "A visit to a web page you care about (for example, a product page or landing page)." | content_ids, content_type, contents, currency, value. contents or content_ids are required for Advantage+ catalog ads. |
| Search | "When a search is made." | content_ids, content_type, contents, currency, search_string, value. contents or content_ids are required for catalog ads. |
| AddToCart | "When a product is added to the shopping cart." | content_ids, content_type, contents, currency, value. contents is required for Advantage+ catalog ads. |
| InitiateCheckout | "When a person enters the checkout flow prior to completing the checkout flow." | content_ids, contents, currency, num_items, value |
| AddPaymentInfo | "When payment information is added in the checkout flow." | content_ids, contents, currency, value |
| Purchase | "When a purchase is made or checkout flow is completed." | **Required: currency and value.** contents or content_ids are required for catalog ads. Also: content_type, num_items. |
| CompleteRegistration | "When a registration form is completed." | currency, value, status (Boolean) |
| Lead | "When a sign up is completed." | currency, value |

- Object property definitions:
  - `content_ids` are "Product IDs associated with the event, such as SKUs".
  - `content_type` is "Either `product` or `product_group` based on the `content_ids` or `contents` being passed". If it is omitted, Meta "matches the event to every item with the same ID, regardless of type".
  - For `contents`, "`id` and `quantity` are the required fields".
  - `num_items` is "Used with `InitiateCheckout`".
  - `search_string` is used with Search.

  — [Meta Pixel Reference](https://developers.facebook.com/docs/meta-pixel/reference)
- CAPI `custom_data` adds `item_price` and `delivery_category` inside `contents`. It also adds:
  - `order_id` ("The order ID for this transaction as a string")
  - `delivery_category` (`in_store` | `curbside` | `home_delivery`, "Optional for purchase events")
  - `net_revenue` ("The margin value of a conversion event")
  - `predicted_ltv`

  `currency` must be an "ISO 4217 three-digit currency code". `content_type` uses `product_group` "when the `content_ids` represent product groups". — [Meta CAPI Custom Data / Standard Parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/custom-data)

**Deduplication hook in the Pixel call**
- Pass the event ID as the 4th argument: `fbq('track', 'Purchase', {value: 12, currency: 'USD'}, {eventID: 'EVENT_ID'});`. For events without value: `fbq('track', 'Lead', {}, {eventID: 'EVENT_ID'});`. — [Meta: Deduplicate Pixel and Server Events](https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events)

**Advanced matching (Pixel)**
- Manual advanced matching: "format the visitor's data as a JSON object and include it in the pixel base code". Supported keys are `em, fn, ln, ph, ge, db, ct, st, zp, country, external_id`. "Be sure to place advanced matching parameters in the pixel base code" or they won't be treated as manual advanced matching. — [Meta Pixel Advanced Matching](https://developers.facebook.com/docs/meta-pixel/advanced/advanced-matching)
- Formatting rules:
  - Email: "We accept both lowercase unhashed and normalized SHA-256 hashed email addresses". The init code comment says the pixel hashes email automatically.
  - Phone: digits only, including country code (example `16505554444`).
  - `fn`/`ln`: lowercase.
  - `ct`: lowercase with spaces removed (`menlopark`).
  - `st`: lowercase two-letter code.
  - `country`: lowercase two-letter code.

  — [Meta Pixel Advanced Matching](https://developers.facebook.com/docs/meta-pixel/advanced/advanced-matching)
- Automatic advanced matching can be turned on from Events Manager (the doc links to a help article). — [Meta Pixel Advanced Matching](https://developers.facebook.com/docs/meta-pixel/advanced/advanced-matching)
- Meta recommends applying "the same customer information parameters on the browser side as on the server side". — [Meta CAPI Customer Information Parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters)

### Inferences
**Installation**
- Paste Meta's standard base snippet (from Events Manager) into `index.html` `<head>` and put the literal (public) pixel ID in `fbq('init', '<PIXEL_ID>')`. `import.meta.env` is not available in inline index.html scripts. Vite's `%VITE_X%` HTML env replacement might work, but it was not verified in this research, so hard-coding the public pixel ID is simplest. Loading in index.html, rather than lazily in a React effect, gets `_fbp`/`_fbc` cookies set as early as possible, including capturing `fbclid` from the landing URL before react-router rewrites it.
- **Do not** add a `useEffect` PageView on `location` change unless you first set `fbq.disablePushState = true` (before init). Otherwise each navigation counts twice. Verify the default behavior with Test Events.
- React 19 `<StrictMode>` double-invokes effects in development. Guard event-firing effects (for example with a `useRef` flag) or expect duplicate dev events. Production is unaffected.

**Advanced matching after OTP login**
- Users log in after the base code has run. A widely used pattern is to call `fbq('init', PIXEL_ID, { em, ph, fn, ln, ct, st, country, external_id })` again once user data is known: on app boot when a session exists, and right after OTP verification. Meta's page does not document re-init (see Gaps), so verify in Pixel Helper that subsequent events carry the matching data. On page load for logged-in users, you can also render user data into the first init, since the SPA can read the session before calling init if you move init into a small script that runs after `/me`.

**Variants and content_type mapping (size/color)**
- The `id`s must equal the catalog item IDs (coordinate with the catalog-feed workstream).
- Product detail page before a variant is chosen: `content_type: 'product_group'`, `content_ids: [productId]`.
- Once a specific variant is added or bought: `content_type: 'product'`, `contents: [{ id: variantSku, quantity, item_price: salePrice }]`, `content_ids: [variantSku]`.
- Use the **sale price actually charged** for `value`/`item_price`. `currency: 'EGP'`.

**Suggested event map for Elysian**

| User action | Browser Pixel | Server CAPI | event_id |
|---|---|---|---|
| Any route | PageView (auto) | Optional / skip | n/a |
| Product page | ViewContent (product_group) | Phase 2 relay | Client `crypto.randomUUID()` |
| Search results | Search {search_string} | Phase 2 relay | Client UUID |
| Add to cart | AddToCart {contents, value, currency} | Phase 2 relay | Client UUID |
| Checkout page opened | InitiateCheckout {num_items, contents, value} | Phase 1/2 relay | Client UUID |
| Chooses COD / InstaPay | AddPaymentInfo | Optional | Client UUID |
| First OTP login (new account) | CompleteRegistration | Optional | `reg.<userId>` |
| POST /checkout success | Purchase on thank-you page | **Phase 1: from the /checkout handler** | `purchase.<orderId>` (server-generated) |

**Example browser Purchase**

```js
// after POST /checkout resolves with { orderId, total, items }
window.fbq?.('track', 'Purchase', {
  value: 2450.00, currency: 'EGP', content_type: 'product', num_items: 2,
  content_ids: ['RING-ROSE-7', 'NECK-SLV-45'],
  contents: [{ id: 'RING-ROSE-7', quantity: 1, item_price: 1450 }, { id: 'NECK-SLV-45', quantity: 1, item_price: 1000 }],
  order_id: '665f1c2ab3d4e5f6a7b8c9d0'
}, { eventID: 'purchase.665f1c2ab3d4e5f6a7b8c9d0' });
```

- Guard against refresh or back-navigation re-firing the thank-you Purchase, for example with a `sessionStorage` flag keyed by orderId. Meta's dedup doc describes browser-vs-server matching, not browser-vs-browser repeats.

### Gaps
- Meta's advanced-matching page does not say how to update user data after init in an SPA (re-calling `fbq('init')` or another method). It also does not say whether the pixel auto-hashes fields other than email.
- The Meta Pixel Reference table I retrieved did not list `delivery_category` or `order_id` as pixel properties (they are documented for CAPI custom_data). Sending them in the pixel is harmless but undocumented there.
- I could not confirm from Meta's primary docs whether pushState auto-PageView fires for every react-router navigation (for example `replace` navigations). Verify empirically.

---

## Q2. Conversions API: current version, endpoint, access token, payload structure, test_event_code

### Takeaway
Use **Graph/Marketing API v27.0** (introduced **November 4, 2026**, the latest on the changelog as of 2026-11-28): `POST https://graph.facebook.com/v27.0/{PIXEL_ID}/events` with `access_token`.
- Get the token from Events Manager: Pixel, then Settings, then Conversions API, then "Generate access token". No App Review is needed.
- Up to 1,000 events per request.
- `event_time` may be up to 7 days old. Older events fail the whole request.
- `test_event_code` sits at the top level, is used only while testing, and test events are *not* dropped.

### Cited Findings
**Versions**
- Changelog: "The latest Graph API version is: v27.0".
  - v27.0 was introduced November 4, 2026.
  - v26.0 was introduced July 29, 2026.
  - v25.0 was introduced February 18, 2026; Graph API v25.0 is available until July 29, 2028.
  - Marketing API v24.0 is available until October 6, 2026 (now expired).
  - "Marketing API version auto-upgrade will be released on July 29, 2026."

  — [Graph API Changelog](https://developers.facebook.com/docs/graph-api/changelog)
- "every version is supported for at least two years". The CAPI docs' curl example now uses `https://graph.facebook.com/v27.0/<PIXEL_ID>/events`. — [Meta CAPI: Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- The Dataset Quality API examples also use v27.0. — [Meta Dataset Quality API](https://developers.facebook.com/docs/marketing-api/conversions-api/dataset-quality-api)

**Endpoint, token and limits**
- Endpoint template: `https://graph.facebook.com/{API_VERSION}/{PIXEL_ID}/events?access_token={TOKEN}`. The curl sample sends `access_token` as a form field. — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- "You can send up to 1,000 events in `data`". Send events "as soon as they occur and ideally within an hour of the event occurring". — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- "The `event_time` can be up to 7 days before you send an event to Meta". If any event is older, "we return an error for the entire request and process no events". — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- If an event in a batch is invalid, "the request returns an error — but valid events with an `event_id` are still accepted". — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)

**test_event_code**
- `test_event_code` comes from the Test Events tool. "should be used only for testing. You need to remove it when sending your production payload." Also: "Events sent with `test_event_code` are not dropped. They flow into Events Manager and are used for targeting and ads measurement purposes." — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- Events should appear in Events Manager "within 20 minutes". — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)

**Access token**
- Events Manager: choose the Pixel, then **Settings**, then the Conversions API section, then **"Generate access token"** under "Set up manually". "The Generate access token link is only visible to users with developer privileges for the business."
- Alternative: Overview, then Manage Integrations, then Manage next to Conversions API. "automatically creates a Conversions API app and Conversions API system user for you".
- Or Business Settings: assign the Pixel to a system user, then **Generate Token**.
- "There is no need to go through App Review or request any permissions."
- Tokens from v12.0 onward work with all available versions. Requires a Pixel ID and Meta Business Suite.

— [Meta CAPI Get Started](https://developers.facebook.com/docs/marketing-api/conversions-api/get-started)

**Server event parameters**

Source for this subsection: [Meta CAPI Server Event Parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/server-event).

- `event_name` (required).
- `event_time` (required; Unix **seconds**, GMT).
- `user_data` (required).
- `custom_data` (optional).
- `event_source_url`: "required for website events shared using the Conversions API".
- `event_id`: optional but "recommended for event deduplication".
- `action_source` (required). Values: `email, website, app, phone_call, chat, physical_store, system_generated, business_messaging, other`. "By using the Conversions API, you agree that the `action_source` parameter is accurate".
- Also: `referrer_url`, `data_processing_options` (LDU), `original_event_data` ("We highly recommend using `original_event_data` when there's a delay"), and `customer_segmentation` (e.g. `new_customer_to_business`, `existing_customer_to_business`, `customer_in_loyalty_program`).

**Required for website events**
- `action_source` (all events), `event_source_url` (all website events) and `client_user_agent` (all website events). Also include `external_id` and `event_id` for all events. — [Meta CAPI Best Practices](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)

**Response format**
- The fetched "Using the API" page does not document the response body (see Gaps).

### Inferences
**Configuration**
- Keep `META_GRAPH_VERSION=v27.0`, `META_PIXEL_ID` and `META_CAPI_TOKEN` as App Engine env vars, or in Secret Manager. Never ship the token to the SPA. Plan a version bump at least every ~2 years.
- Gate `META_TEST_EVENT_CODE` behind an env var that is unset in production. Remember that test events still count toward targeting and measurement.
- Send the token as the `access_token` query parameter (the documented template) and the payload as a JSON body. The curl sample uses form fields (`-F`) instead.

**Example Purchase payload for Elysian** (all hashes are real SHA-256 hex of the shown normalized values; computed locally)

```json
{
  "data": [
    {
      "event_name": "Purchase",
      "event_time": 1795867200,
      "event_id": "purchase.665f1c2ab3d4e5f6a7b8c9d0",
      "action_source": "website",
      "event_source_url": "https://elysian-jewelry.com/checkout",
      "user_data": {
        "em": ["fe672066838b883040d9d0a12996effca4cabc79b9b5383130910d0a49d1556e"],
        "ph": ["b12a7c358b87131b5cef5a3e69a5d474532a78e4a3183971b2c70f67c8bb3c8f"],
        "fn": ["faf54c7b56a68006ed70ec1ce5157a9c3af79a958954270f686a12a0b3160e59"],
        "ln": ["16771578794e44505c9da8b3c2d5b4062bf0047580a1088d2b08a043ce5d2edc"],
        "ct": ["5b19474055b68de313f513707657cfd5cfd8f882c3c5144c1f7fb2760c346918"],
        "st": ["6d2805b8ba496887d08f75abd6607637a1213e60f259faa429fdb2d8585f9c5b"],
        "country": ["d8c59e8348e0c03f9d2105eed9791438f9aea9586381b79deadbc857eef89d78"],
        "external_id": ["af3d328d3f4a6b050650e624c70f427d3304f96b1902118e88109d4af2dded9a"],
        "client_ip_address": "197.34.12.88",
        "client_user_agent": "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
        "fbp": "fb.1.1794992400000.1234567890",
        "fbc": "fb.1.1795809600000.IwAR2F4-dbP0l7Mn1IawQQGCINEz7PYXQvwjNwB_qa2ofrHyiLjcbCRxTDMgk"
      },
      "custom_data": {
        "currency": "EGP",
        "value": 2450.00,
        "order_id": "665f1c2ab3d4e5f6a7b8c9d0",
        "content_type": "product",
        "content_ids": ["RING-ROSE-7", "NECK-SLV-45"],
        "contents": [
          { "id": "RING-ROSE-7", "quantity": 1, "item_price": 1450.00, "delivery_category": "home_delivery" },
          { "id": "NECK-SLV-45", "quantity": 1, "item_price": 1000.00, "delivery_category": "home_delivery" }
        ],
        "num_items": 2,
        "delivery_category": "home_delivery"
      },
      "customer_segmentation": "new_customer_to_business"
    }
  ],
  "test_event_code": "TEST12345"
}
```

Plaintext before hashing:

| Field | Normalized value |
|---|---|
| em | `nour.hassan@example.com` |
| ph | `201012345678` (entered as `010 1234 5678` or `+20 10 1234 5678`) |
| fn / ln | `nour` / `hassan` |
| ct | `newcairo` |
| st | `cairo` |
| country | `eg` |
| external_id | Mongo user `_id` `665f1c2ab3d4e5f6a7b8c9d0` (the example reuses it as the order id for brevity; in practice the two differ) |

- `num_items` is documented as "Use only with `InitiateCheckout` events" in CAPI custom_data, although the Pixel reference lists it for Purchase too. It is harmless, but drop it if you want strict conformance.
- `customer_segmentation` is documented as a server-event (top-level) parameter, as placed above.
- Omit `data_processing_options` for Egyptian traffic. LDU accepts only US/California values per the doc.
- The `event_source_url` on the Purchase should be the page the user was on (`window.location.href` sent from the SPA). A cross-origin fetch from elysian-jewelry.com to appspot.com usually only carries the origin in `Referer`, under the default `strict-origin-when-cross-origin` browser policy (general web-platform knowledge, not from Meta).

### Gaps
- The CAPI success response shape (commonly `{"events_received":1,"messages":[],"fbtrace_id":"..."}`, from prior knowledge) is not documented on the fetched page. Confirm with a test call.
- Whether Events Manager-generated system-user tokens expire is not stated on the Get Started page.
- The availability end-date for v26.0/v27.0 is "TBD" on the changelog.

---

## Q3. user_data: hashing, normalization (Egypt phone), and getting fbp/fbc when the API is on a different domain

### Takeaway
- **Hash with SHA-256 (after normalizing):** em, ph, fn, ln, ge, db, ct, st, zp, country. external_id is "Recommended" to hash.
- **Never hash:** client_ip_address, client_user_agent, fbc, fbp.
- **Egyptian phones:** strip non-digits and leading zeros, prefix `20`. `010 1234 5678` becomes `201012345678`.
- **Cookies:** `_fbp`/`_fbc` are first-party cookies on elysian-jewelry.com and are not sent to `elysian-api.oa.r.appspot.com`. The SPA must read them from `document.cookie`, build `fbc` from `fbclid` if `_fbc` is missing, and send them in the request body. The API takes IP and user agent from the request itself, since the browser calls it directly.

### Cited Findings
**Hashing and normalization**

Source for this subsection: [Meta CAPI Customer Information Parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters).

| Param | Hash | Normalization (Meta's words) |
|---|---|---|
| em | Required | trim, lowercase |
| ph | Required | "Remove symbols, letters, and leading zeros. Include the country code, even if all data is from one country." Example: US (650)555-1212 becomes 16505551212 |
| fn / ln | Required | lowercase, no punctuation; "Roman a-z recommended"; special characters must be UTF-8 (Valéry becomes valéry) |
| db | Required | YYYYMMDD |
| ge | Required | f / m |
| ct | Required | lowercase, "no punctuation, special characters, or spaces" (newyork) |
| st | Required | US uses the 2-letter lowercase code. Non-US: lowercase, "no punctuation, special characters, or spaces" |
| zp | Required | lowercase, no spaces/dashes |
| country | Required | lowercase ISO 3166-1 alpha-2; "Include even if all codes are the same country" |
| external_id | **Recommended** | any unique advertiser ID. "If sent through other channels, use the same format as the Conversions API" |
| client_ip_address | **Do not hash** | IPv4 or IPv6 (IPv6 preferred); "Must be the real IP address" |
| client_user_agent | **Do not hash** | "Required for website events sent via the Conversions API" |
| fbc | **Do not hash** | from `_fbc`: `fb.{subdomain_index}.{creation_time}.{fbclid}` |
| fbp | **Do not hash** | from `_fbp`: `fb.{subdomain_index}.{creation_time}.{random_number}` |

- "You must provide at least one of the following user_data parameters". "The Meta Business SDK hashes automatically." — [Customer Information Parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters)
- Invalid-only combinations (events are invalid if they contain only these or subsets): `ct+country+st+zp+ge+client_user_agent`, `db+client_user_agent`, `fn+ge`, `ln+ge`. — [Meta CAPI Best Practices](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)

**fbp / fbc**

Source for this subsection: [Meta: ClickID and the fbp and fbc Parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/fbp-and-fbc).

- With first-party cookies the Pixel "saves a unique identifier to an `_fbp` cookie for the website domain if one does not already exist". `_fbc` stores the formatted ClickID; the Pixel stores it automatically, or your server can set it.
- `subdomainIndex`: com = 0, example.com = 1, www.example.com = 2. `creationTime` is in **milliseconds**. Examples: `fb.1.1596403881668.1116446470` and `fb.1.1554763741205.IwAR2F4-...`.
- Building fbc when `_fbc` is absent but `fbclid` is in the URL: version `fb`; subdomainIndex (use 1 if generated on a server without saving a cookie); creationTime = ms when you first saw the fbclid; append fbclid **unchanged**. "ClickID value is case sensitive - do not apply any modifications before using, such as lower or upper case." If you set `_fbc` yourself, use a recommended 90-day expiry.
- Best practice: "If you send them as user parameters, you should regularly refresh their values." — [Meta CAPI Best Practices](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)

**Parameter Builder Library (Meta's helper)**
- Meta now ships a "Parameter Builder Library":
  - Client: npm `meta-capi-param-builder-clientjs`, with `processAndCollectAllParams(url, getIpFn)` to collect/save fbc and fbp.
  - Server: Node `capi-param-builder`, with `new ParamBuilder(["example.com"])`, `processRequest`, `getFbc()`, `getFbp()`, `getClientIpAddress()` and `getNormalizedAndHashedPII()`.
  - The server reads cookies `_fbc`, `_fbp` and `_fbi`. When the library builds fbc, "the format will contain an appendix at the end."
  - The client `getClientIpAddress()` is deprecated.

  — [Meta Parameter Builder Library](https://developers.facebook.com/docs/marketing-api/conversions-api/parameter-builder-library); [clientjs README v1.3.2](https://cdn.jsdelivr.net/npm/meta-capi-param-builder-clientjs@1.3.2/README.md); [Node README](https://cdn.jsdelivr.net/wp/plugins/official-facebook-pixel/trunk/vendor/facebook/capi-param-builder-php/nodejs/README.md)
- The Node Business SDK's UserData fields are "normalized and SHA-256 hashed automatically via the Parameter Builder". — [facebook-nodejs-business-sdk README](https://github.com/facebook/facebook-nodejs-business-sdk)

**Client IP and geography on App Engine**

Source for this subsection: [GAE Request Headers](https://docs.cloud.google.com/appengine/docs/standard/reference/request-headers).

- `X-Forwarded-For: CLIENT_IP,GLOBAL_FORWARDING_RULE_IP`. If the client already sent the header, it becomes `PREVIOUS_ENTRIES,CLIENT_IP,...`, and those earlier entries shouldn't be fully trusted.
- `X-Appengine-User-IP` is listed only as "for internal use by App Engine".
- `X-Appengine-Country` (ISO alpha-2; `ZZ` = unknown), `X-Appengine-Region` (ISO-3166-2) and `X-Appengine-City` (`?` if unknown) are available.

**Netlify proxying**
- Netlify can proxy `/api/*` to another origin with a 200 rewrite. Proxied requests time out after 26 seconds. The page does not say whether the client IP or cookies are forwarded. — [Netlify Rewrites and Proxies](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/)

### Inferences
**Existing code in this repo**
- `src/app.js` already sets `app.set("trust proxy", 1)` with a comment that this yields the real client IP for rate limiting, so `req.ip` is the natural `client_ip_address`.
- `src/utils/geo.js#getClientIp` prefers `x-appengine-user-ip`, which Google documents as internal-use, then falls back to the *first* `X-Forwarded-For` entry, which is client-spoofable. For CAPI, prefer `req.ip`. Log both once in production to confirm they match.
- The browser calls appspot directly, so `req.headers['user-agent']` is the real browser UA.

**Recommended client → server handoff (cross-domain)**

```js
// src/meta/fbParams.js (React SPA)
const getCookie = (n) => document.cookie.split('; ').find(c => c.startsWith(n + '='))?.split('=')[1];
export function captureFbclid() {          // call once at app boot (main.jsx), before router redirects
  const fbclid = new URLSearchParams(location.search).get('fbclid');
  if (fbclid) try { localStorage.setItem('elysian_fbc', `fb.1.${Date.now()}.${fbclid}`); } catch {}
}
export function getMetaBrowserParams() {
  let fbc = getCookie('_fbc');
  if (!fbc) try { fbc = localStorage.getItem('elysian_fbc') || undefined; } catch {}
  return { fbp: getCookie('_fbp'), fbc, eventSourceUrl: location.href };
}
// usage: fetch(`${API}/checkout`, { method:'POST', body: JSON.stringify({ ...order, meta: getMetaBrowserParams() }) })
```

- Prefer the Pixel-set `_fbc` cookie when present. The localStorage fallback covers ad-blocked Pixels: without the Pixel there is no `_fbp`, but `fbc` alone still carries the click. Never lowercase `fbclid`.
- A localStorage `fbc` should probably expire around 90 days to mirror Meta's cookie guidance. Overwrite it when a new `fbclid` arrives.
- Server-side, validate the formats with regexes and drop anything malformed rather than sending garbage:
  - fbp: `^fb\.\d\.\d{13}\.\d+$`
  - fbc: `^fb\.\d\.\d{13}\.[A-Za-z0-9_-]+`

**Node ESM normalization and hashing**

```js
// src/services/meta/normalize.js
import { createHash } from 'node:crypto';
export const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const clean = (s) => String(s ?? '').trim().toLowerCase();
export const normEmail = (e) => clean(e) || null;
export function normPhoneEG(raw) {
  let d = String(raw ?? '').replace(/\D/g, '');          // "+20 10-1234-5678" -> "201012345678"
  if (!d) return null;
  if (d.startsWith('00')) d = d.slice(2);                // 0020...
  if (d.startsWith('200')) d = '20' + d.slice(3);        // "+20 010..." typo form
  if (!d.startsWith('20')) d = '20' + d.replace(/^0+/, ''); // local "01012345678" -> "201012345678"
  return d.length >= 11 && d.length <= 12 ? d : null;    // EG mobile = 12 digits incl. 20
}
export const normName = (s) => clean(s).replace(/[\p{P}\p{S}\s]/gu, '') || null;  // keep UTF-8 letters
export const normCity = normName;                        // "New Cairo" -> "newcairo"
export const normState = normName;                       // governorate "Kafr El Sheikh" -> "kafrelsheikh"
export const h = (v) => (v ? [sha256(v)] : undefined);   // CAPI accepts arrays
export function buildUserData({ user, order, req, meta }) {
  return {
    em: h(normEmail(user?.email ?? order?.email)),
    ph: h(normPhoneEG(order?.phone ?? user?.phone)),
    fn: h(normName(order?.firstName)), ln: h(normName(order?.lastName)),
    ct: h(normCity(order?.city)), st: h(normState(order?.governorate)),
    country: h('eg'),
    external_id: user?._id ? h(String(user._id)) : undefined,
    client_ip_address: req.ip, client_user_agent: req.get('user-agent'),
    fbp: meta?.fbp, fbc: meta?.fbc,
  };
}
```

- Sending the **same hashed external_id** in the Pixel's advanced matching (`external_id: sha256(userId)` computed client-side, or returned by `/me`) satisfies "use the same format" across channels.
- Arabic-script names and cities are allowed (UTF-8), but Meta "recommends Roman a-z". If the checkout's city/governorate fields come from an English dropdown, prefer those values.
- **Alternative to body-passing:** proxy `/api/*` through Netlify so the API becomes first-party and receives `_fbp`/`_fbc` cookies. This is NOT recommended here:
  - It is undocumented whether Netlify forwards the real client IP to App Engine, so `client_ip_address` could become a Netlify edge IP.
  - Proxied requests have a 26 s timeout.
  - Responses may be CDN-cached if the API emits ETags.

  Passing the values in the request body is simpler and preserves the IP.

### Gaps
- Meta gives no Egypt-specific guidance for `st`. It is unclear whether to send the governorate name (`cairo`) or the ISO-3166-2 code (`c` from `EG-C`). The non-US rule ("lowercase, no punctuation...") suggests the name. App Engine's `X-Appengine-Region` returns ISO-3166-2 subdivision codes, which differ.
- Matching effectiveness of Arabic-script names is not documented.
- Whether Netlify proxies forward the client IP (`X-Forwarded-For`/`X-Nf-Client-Connection-Ip`) was not confirmed on the fetched Netlify page.

---

## Q4. Deduplication between Pixel and CAPI

### Takeaway
Send the same `event_name` and the same `event_id` (Pixel `eventID`) from both sides, within **48 hours**. Meta generally keeps the first-received copy.
- **Purchase:** generate the ID on the server from the order (`purchase.<orderId>`). Return it in the POST /checkout response, and fire the Pixel with it.
- **Browsing events:** generate a UUID in the browser, fire the Pixel with it, and send the same UUID to the API relay.
- Retries are safe, because duplicate `event_id`+`event_name` copies are discarded.

### Cited Findings
Source for this subsection unless noted: [Meta: Deduplicate Pixel and Server Events](https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events).

- "In corresponding events, a Meta Pixel's `eventID` must match the Conversion API's `event_id`". The Pixel `event` must match `event_name`.
- "events are only deduplicated if they are received within 48 hours."
- "we generally prefer the event that is received first."
- Alternative method: `event_name` + `fbp` and/or `external_id`. It "generally works only when the browser event is sent first". For fbp/external_id dedup: "Server events will not be discarded if a browser event has not been received in the past 48 hours."
- Dedup does not apply when only one channel sends the event.
- "if we receive the same `event_id` and `event_name` more than once, we keep only the first copy." — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- Best practices: "ensure that both events use the identical `event_name`" and that "either `event_id` or a combination of `external_id` and `fbp` are included." — [Best Practices](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)
- Dataset Quality API reports `dedupe_key_feedback` per key (`event_id`, `external_id`, `fbp`). "Share deduplication keys for all of your events – the higher the percentage, the better." — [Dataset Quality API](https://developers.facebook.com/docs/marketing-api/conversions-api/dataset-quality-api)

### Inferences
- **Purchase flow (server-generated ID):**
  1. POST /checkout creates the order.
  2. The server builds `eventId = 'purchase.' + order._id`, sends CAPI (async), and responds `{ orderId, metaEventId }`.
  3. The SPA fires `fbq('track','Purchase', {...}, { eventID: metaEventId })` on the confirmation screen.

  If the browser never fires (closed tab, ad blocker), the server event stands alone and still counts. This is the main benefit over Pixel-only tracking.
- **Browser-originated events (client-generated ID):** `const eventId = crypto.randomUUID(); fbq('track','AddToCart', data, {eventID: eventId}); navigator.sendBeacon(API + '/meta/event', JSON.stringify({ eventName:'AddToCart', eventId, data, ...getMetaBrowserParams() }))`.
  - `sendBeacon` survives navigation, but it sends `text/plain` for strings. Parse it server-side with `express.text()`, or use `fetch(..., {keepalive:true})` with JSON and CORS.
  - The relay endpoint must allowlist event names, cap payload size, and rate-limit, because anyone can call it.
- Always also send `external_id` (hashed user id) and `fbp` on both sides. This gives Meta the secondary dedup key and raises match quality.

### Gaps
- Meta's dedup doc does not clearly state which copy is kept when the *server* event arrives before the browser event under the event_id method. "Generally prefer the event received first" is the only guidance. That is fine either way, because the copies are equivalent.
- Whether repeated browser-only events with the same eventID (thank-you page refresh) are deduplicated is not documented.

---

## Q5. Event Match Quality (EMQ): what it is, targets, what raises it

### Takeaway
EMQ is a 0–10 score, calculated per web event in real time, that rates how well your server events' customer information can be matched to Meta accounts. Meta's docs give no numeric target. Third-party guides cite "Good"/"Great" labels and treat values under 4 as poor. The biggest levers for Elysian:
- hashed **email** and **phone** (with 20 prefix) on every server event for logged-in users;
- **fbc** (click ID) and **fbp**;
- `client_ip_address` + `client_user_agent`;
- **external_id**;
- name and city/governorate.

### Cited Findings
- "An event's EMQ score (out of 10) indicates how effective your server event's customer information may be"; "Event Match Quality is currently available only for web events." — [Meta CAPI Best Practices](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)
- High-quality parameters Meta lists: email (`em`), IP address (`client_ip_address`), name (`fn`, `ln`), phone (`ph`). Include `external_id` and `event_id` for all events. — [Best Practices](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)
- "Event match quality is calculated in real time". The API returns `composite_score` (examples: 6.2, 7.2) and `match_key_feedback` with per-identifier coverage percentages (examples: `user_agent`, `external_id`, `email`, `ip_address`). — [Meta Dataset Quality API](https://developers.facebook.com/docs/marketing-api/conversions-api/dataset-quality-api)
- Related metrics in the same API:
  - **Event coverage**: "7-day average percentage of Meta Pixel events that are covered by the Conversions API".
  - **Data freshness**: upload_frequency, e.g. `real_time`, `hourly`.
  - **ACR (Additional Conversions Reported)**: e.g. "about 37.9% more conversions reported".

  — [Dataset Quality API](https://developers.facebook.com/docs/marketing-api/conversions-api/dataset-quality-api)
- Third-party (vendor) guidance:
  - Pixel-only setups typically score about 3–5.
  - Email and click ID are the highest-priority keys.
  - IP/UA-only events score poorly.
  - Scores are based on roughly the last 48 hours.
  - Sources conflict on targets: some cite Meta recommending "Good"/"Great"; others say Meta publishes no minimum.

  — [Elevar](https://docs.getelevar.com/docs/what-is-event-match-quality-score-in-facebook); [Usercentrics](https://usercentrics.com/knowledge-hub/improve-meta-event-match-quality-score/); [Converge](https://docs.runconverge.com/docs/faq/meta-event-matching)

### Inferences
- **Purchase** for Elysian always has em (OTP login), ph, fn/ln, ct/st, country, external_id, IP, UA, and usually fbp/fbc. It should land in the top EMQ band.
- **Anonymous browsing events** (ViewContent/AddToCart before login) will have only IP/UA/fbp/fbc and score lower. Logged-in sessions should attach em/ph/external_id to every relayed event. Store the last checkout phone and name on the user document so they are available on later visits.
- Track EMQ per event in Events Manager, or programmatically via `GET /v27.0/dataset_quality`, after launch. Change one thing at a time.

### Gaps
- The official Meta Business Help Center EMQ article (facebook.com/business/help/765081237991954) did not render. The exact rating band thresholds (Poor/OK/Good/Great) and Meta's official per-parameter priority list could not be verified from a primary source.

---

## Q6. Node.js implementation: official SDK vs direct HTTPS; retries/timeouts; async after response; batching and rate limits

### Takeaway
For a single Express ESM app, a **direct `fetch`/axios call** (about 60 lines including normalization and hashing) is lighter and more transparent than `facebook-nodejs-business-sdk`. The SDK is npm v27.0.0, a CommonJS build (`main: ./dist/cjs.js`) autogenerated for the whole Marketing API, and it auto-hashes. Other points:
- Send one event per request in real time.
- Use a 3–5 s timeout and retry with the same event_id (idempotent).
- Do not block the checkout response. Because App Engine background behavior after the response is unverified, persist an "unsent" flag on the order and sweep it.
- Meta states no CAPI-specific rate limit, with a 1,000 events per request cap.

### Cited Findings
- SDK install: `npm install --save facebook-nodejs-business-sdk`. It ships as "CommonJS modules, IIFE, as UMD and as Browser Globals" and is "autogenerated from SDK Codegen". Example classes are `ServerEvent`, `EventRequest`, `UserData` and `CustomData`, called via `await (new EventRequest(token, pixelId)).setEvents([serverEvent]).execute()`. UserData PII is "normalized and SHA-256 hashed automatically via the Parameter Builder". — [facebook-nodejs-business-sdk README](https://github.com/facebook/facebook-nodejs-business-sdk)
- The npm registry's latest version is `27.0.0` with `"main": "./dist/cjs.js"`. No `type: module` or `exports` field was shown. — [npm registry: facebook-nodejs-business-sdk/latest](https://registry.npmjs.org/facebook-nodejs-business-sdk/latest)
- "There is no specific rate limit for the Conversions API". CAPI calls count as Marketing API calls. "You can send up to 1,000 events in `data`". — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- "You can share server events using the Conversions API in real time or in batches close to real time." — [Best Practices](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)
- Meta's Using-the-API page recommends sending "ideally within an hour". A search excerpt attributed to Meta's docs also warns that events delayed 24 hours or more "may experience significant issues with attribution and optimized ad delivery". I did not see that sentence in my fetch, so treat it as secondary. — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- Cloud Run (not App Engine) throttles CPU after a response completes unless CPU is "always allocated". I could not confirm equivalent behavior for App Engine Standard. — [Google Cloud blog: Cloud Run always-on CPU](https://cloud.google.com/blog/topics/developers-practitioners/use-cloud-run-always-cpu-allocation-background-work)

### Inferences
**Why direct HTTPS**
- One endpoint, one JSON shape, no CommonJS interop, and an easy-to-mock interface.
- The repo already depends on axios (`src/utils/geo.js`), and Node 18+ has global `fetch`.
- In ESM the SDK would still work via `import bizSdk from 'facebook-nodejs-business-sdk'` (Node's CJS-default interop), but it is a large dependency for one call.

**Client sketch**

```js
// src/services/meta/capi.js
const { META_PIXEL_ID, META_CAPI_TOKEN, META_GRAPH_VERSION = 'v27.0', META_TEST_EVENT_CODE } = process.env;
const URL_ = () => `https://graph.facebook.com/${META_GRAPH_VERSION}/${META_PIXEL_ID}/events` +
                   `?access_token=${encodeURIComponent(META_CAPI_TOKEN)}`;
export async function sendCapi(events, { retries = 2, timeoutMs = 4000 } = {}) {
  if (!META_PIXEL_ID || !META_CAPI_TOKEN) return { skipped: true };
  const body = JSON.stringify({ data: events,
                                ...(META_TEST_EVENT_CODE && { test_event_code: META_TEST_EVENT_CODE }) });
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(URL_(), { method: 'POST', headers: { 'Content-Type': 'application/json' },
                                        body, signal: AbortSignal.timeout(timeoutMs) });
      const json = await res.json().catch(() => ({}));
      if (res.ok) return json;                              // expect events_received
      if (res.status < 500 && res.status !== 429) throw Object.assign(new Error('CAPI 4xx'), { json, fatal: true });
      throw Object.assign(new Error(`CAPI ${res.status}`), { json });
    } catch (e) {
      if (e.fatal || attempt >= retries) throw e;          // 4xx = payload bug; don't retry
      await new Promise(r => setTimeout(r, 500 * 2 ** attempt));
    }
  }
}
```

**In POST /checkout (after the order is saved)**

```js
const eventId = `purchase.${order._id}`;
res.status(201).json({ orderId: order._id, metaEventId: eventId });   // respond first
sendCapi([buildPurchaseEvent({ order, user, req, meta: req.body.meta, eventId })])
  .then(() => Order.updateOne({ _id: order._id }, { 'meta.capiSentAt': new Date() }))
  .catch(err => console.error('CAPI purchase failed', order._id, err.json ?? err.message));
```

- Capture everything the event needs (`req.ip`, UA, body.meta) **before** responding. Do not read `req` inside a later callback after other middleware may have mutated it.
- **Durability on App Engine F1:** set `meta.capiSentAt` on success. Add a small protected endpoint called by App Engine cron every ~10 min that re-sends orders where `capiSentAt` is null and `createdAt` is more than 5 min ago and less than 6 days ago (inside the 7-day hard limit).
  - Re-sends are safe because of event_id dedup.
  - This covers instance shutdowns and Meta outages without adding Cloud Tasks.
- **Batching** is unnecessary at this volume. Use batches only for the cron sweep, chunked at 1,000 or fewer per request.
- **4xx errors** usually mean malformed data (wrong hash, stale `event_time`). Log Meta's error body, which includes a trace id, and don't retry.

### Gaps
- No source confirmed whether App Engine Standard (second-generation Node runtimes, automatic scaling F1) keeps allocating CPU to promises after the response is sent. Hence the sweep recommendation.
- The SDK's GitHub releases section did not render, so the release date of 27.0.0 is unknown. That it tracks API v27.0 is inferred from the version number.
- Meta does not document the exact HTTP status codes or retry semantics for CAPI errors on the fetched pages.

---

## Q7. Purchase for cash-on-delivery / InstaPay: when to send, value, cancellations

### Takeaway
Meta gives no COD-specific guidance. Its general guidance is to send events in real time or within an hour, with a 7-day hard limit on `event_time`. That favors sending **Purchase at order placement** with the full order value (EGP, sale prices), as an online checkout completion would. Meta's Purchase definition ("When a purchase is made or checkout flow is completed") supports this.
- **High refusal/cancellation rates:** the alternative some COD apps use is Lead (or a custom event) at placement, then Purchase at delivery, accepting slower signals.
- **Cancellations:** I found no standard "refund"/"cancel" event or retraction API in Meta's docs.

### Cited Findings
- Purchase definition: "When a purchase is made or checkout flow is completed." Requires `currency` and `value`. — [Meta Pixel Reference](https://developers.facebook.com/docs/meta-pixel/reference)
- Send "as soon as they occur and ideally within an hour". `event_time` can be at most 7 days old. — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- `original_event_data` exists for "associating a delayed event with a past acquisition event". `customer_segmentation` labels new vs existing customers. — [Server Event Parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/server-event)
- A Shopify COD app's approach: "When an order is placed, we send a Lead event to Meta. When you mark the order as delivered, we send the Purchase event." This is a vendor product description. — [COD Tracker (Shopify App Store)](https://apps.shopify.com/cod-tracker)
- A vendor blog notes manual payment methods (COD, bank transfer) create orders that are unpaid at creation. It describes a per-destination "When to send the Purchase event" choice: at order creation (that app's default) or when paid. It warns that a COD order paid on day 4 reaches Meta 4 days later. — [WeltPixel blog](https://weltpixel.com/blogs/news/how-to-track-cash-on-delivery-and-bank-transfer-orders-without-inflating-ad-conversions)

### Inferences
**Default for Elysian: Purchase at POST /checkout**
- `value` = order total charged in EGP, after sale prices and discounts. Include or exclude shipping consistently; Meta doesn't specify.
- `order_id` = Mongo id. `delivery_category: 'home_delivery'`.
- This matches how Shopify fires Purchase at checkout completion. It gives the ad algorithm the fastest signal.

**Optional quality signal (server-only, no Pixel twin)**
- When the admin marks an order delivered or paid (the new admin order-status management from commit `00bc713`), send a **custom event** such as `OrderDelivered` with the same value and `original_event_data` referencing the Purchase. Use `action_source: 'system_generated'` or `website` as accurate.
- Create a Custom Conversion on it in Events Manager for reporting, or for optimization if volumes allow. Delivery must happen within 7 days of `event_time`, or set `event_time` to the delivery time (it is a separate event).

**Alternative if COD refusal is high (e.g. more than 20–30%)**
- Optimize campaigns on a delivered-based custom conversion. Keep Purchase at placement for continuity.
- Switching to Lead at placement + Purchase at delivery (the COD Tracker model) reduces inflated ROAS but delays and thins the Purchase signal. Not recommended for a tiny store with low volume.

**InstaPay**
- Treat it the same as COD: Purchase at placement. Payment confirmation is manual, so there is no client-side payment step to hook.
- `AddPaymentInfo` can fire when the user selects the payment method on the checkout form.

**Cancellations**
- There is no standard event to retract a Purchase (see Gaps). Practical options are internal reporting adjustments and, optionally, a custom `OrderCancelled` event for analysis. Do not send negative-value Purchases (undocumented behavior).

### Gaps
- I found no Meta documentation on refunds, cancellations, or deleting/retracting previously sent conversion events via CAPI.
- I found no Meta guidance specific to COD markets (Egypt/MENA) on Purchase timing.
- Whether Meta supports EGP as an event currency was not explicitly verified. CAPI requires an ISO 4217 code, which EGP is. Confirm by checking that test Purchase events show the correct EGP value in Events Manager.

---

## Q8. Lower-engineering alternatives: Conversions API Gateway / Signals Gateway, Stape, GTM, Netlify fit and costs

### Takeaway
- **Conversions API Gateway / Signals Gateway:** Meta charges nothing, but you self-host on GCP or AWS (Meta's estimate for the smallest GCP setup is about $9.60/month for Cloud Run requests, plus Firestore). Stape's hosted version is about $10/month per pixel (2025 pricing).
- **Fit:** the Gateway mirrors browser Pixel events server-side. It cannot see Elysian's server-only truth (the order created in POST /checkout, the PII collected at checkout).
- **Recommendation:** direct CAPI from the existing Express server costs nothing extra and is the better fit. Add the Gateway or Stape only if the team wants zero-code coverage of browsing events.

### Cited Findings
- The Gateway is "a standalone Meta product that can be run on any one of these three cloud services: AWS EKS, AWS ECS Express, or GCP". The only cost is cloud resources or partner fees. — [Madgicx glossary (third-party)](https://madgicx.com/glossary/conversions-api-gateway); [Meta: Conversions API Gateway](https://developers.facebook.com/documentation/ads-commerce/gateway-products/conversions-api-gateway)
- On GCP, Meta's rough figure is about $9.60/month for Cloud Run requests at the smallest configuration. "Firestore pricing will greatly vary based on the number of Pixels, tenants and your autoscaling configuration." The estimate is for us-central1. — [Meta: Gateway GCP Architecture](https://developers.facebook.com/documentation/ads-commerce/gateway-products/gateway-gcp/architecture)
- The AWS ECS Express default supports up to 250 million events/month. — [Meta: Gateway AWS ECS Express Architecture](https://developers.facebook.com/documentation/ads-commerce/gateway-products/gateway-aws-ecs-express/architecture)
- Meta's agency FAQ: Signals Gateway on GCP is "more stable and cost-effective compared to" AWS. The host is responsible for configuring, monitoring and billing. GCP offers a $300/90-day credit in some regions. — [Meta: Gateway agency FAQs](https://developers.secure.facebook.com/docs/marketing-api/conversions-api/guides/gateway-multiple-accounts/agency-faqs)
- Stape (hosting partner) charges $10/month or $100/year per Pixel for hosted CAPI Gateway. The page was last updated May 30, 2025. — [Stape: Meta CAPI Gateway cost](https://stape.io/helpdesk/knowledgebase/meta-conversions-api-gateway-cost)
- Meta's SPA page suggests Google Tag Manager for event tracking in SPAs. — [Meta Pixel SPA](https://developers.facebook.com/docs/meta-pixel/implementation/tag_spa)
- Netlify can proxy paths to external services, with a 26-second timeout. — [Netlify Rewrites and Proxies](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/)

### Inferences
**Gateway / Stape**
- **Pros:** no code for browsing events.
- **Cons:** another cloud project or subscription, plus DNS/subdomain setup. It likely depends on the Pixel script loading, so ad blockers that block `fbevents.js` would also block Gateway capture; this is unverified. It also doesn't fix Purchase completeness the way a server-side Purchase from `/checkout` does.
- **For a tiny business:** direct CAPI (zero infra cost) is the best ROI. The App Engine F1 instance is already running, and the volume (tens to hundreds of events per day) is trivial.

**GTM / server-side GTM (Stape sGTM)**
- Adds a tag-management layer and a monthly hosting cost.
- Useful only if marketing staff need to add tags without deploys. Otherwise it is extra moving parts for a two-person engineering setup.

**Netlify**
- Purely static here. Nothing Meta-related needs to run on Netlify beyond the Pixel snippet in `index.html`.
- Netlify Functions could host a CAPI relay, but the Express API already exists. Keep CAPI in one place (App Engine) so the token lives in one secret store.

### Gaps
- Current (2026) Stape sGTM plan pricing was not retrieved. Only the 2025 Gateway hosting price was found.
- Meta's docs were not checked on whether the Gateway requires a subdomain of the site's domain or keeps working when `connect.facebook.net` is blocked.

---

## Q9. Testing and verification

### Takeaway
Verify with:
- Meta Pixel Helper (now surfaced by Meta as "Meta Ads Data Advisor") on the live SPA;
- Events Manager → Test Events, with `test_event_code` on server calls, checking that browser and server copies show as deduplicated;
- Events Manager Diagnostics and EMQ per event;
- the Dataset Quality API for programmatic checks.

Use your own customer data for test events, and remove `test_event_code` in production. Test events still flow into ads data.

### Cited Findings
- Test Events: generate a code in Events Manager and send it as top-level `test_event_code`. Remove it for production. Test events "are not dropped" and are used for targeting and measurement. Events should appear "within 20 minutes". — [Using the API](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)
- "Typically, developers should use their own customer information parameters" for test events. Meta also offers a Payload Helper tool, Conversion Lift Studies and Split Testing for measuring server-event impact. — [Best Practices](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)
- Meta's SPA page suggests debugging with a DataLayer plugin or "Meta Ads Data Advisor" (linked where Facebook Pixel Helper used to be). — [Meta Pixel SPA](https://developers.facebook.com/docs/meta-pixel/implementation/tag_spa)
- The Dataset Quality API (`GET https://graph.facebook.com/v27.0/dataset_quality`) returns EMQ `composite_score`, `match_key_feedback`, event coverage, `dedupe_key_feedback`, `data_freshness` and ACR. — [Dataset Quality API](https://developers.facebook.com/docs/marketing-api/conversions-api/dataset-quality-api)

### Inferences
**Verification checklist for Elysian**
1. In Pixel Helper, confirm one PageView per react-router navigation (not two), with ViewContent/AddToCart/InitiateCheckout/Purchase parameters present.
2. Set `META_TEST_EVENT_CODE` on a staging App Engine version (`gcloud app deploy --no-promote`, then hit the version URL). Place a COD test order with your own email/phone.
3. In Test Events, confirm that Purchase shows both "Browser" and "Server" with the same Event ID and is marked deduplicated.
4. Check `client_ip_address` is the real client IP, not a Google front-end IP.
5. After 24–48 h in production, check EMQ for Purchase and the event coverage %.
6. Check that `fbc` appears on events that came from an ad click with `?fbclid=`.

- Add a unit test for `normPhoneEG` with these inputs: `01012345678`, `+201012345678`, `00201012345678`, `+20 010 1234 5678`, `1012345678`, plus garbage input.

### Gaps
- Whether Meta has fully renamed or replaced the "Meta Pixel Helper" Chrome extension with "Meta Ads Data Advisor" was not confirmed beyond the link label on the SPA page.
