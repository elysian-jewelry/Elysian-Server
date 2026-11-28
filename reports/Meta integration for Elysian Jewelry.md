# Build Shopify's Meta engine into Elysian yourself

Elysian can rebuild nearly everything Shopify's "Facebook & Instagram" app would give it in Egypt, inside its own code and with no new monthly fees. That means a Meta Pixel on the React site, server-to-server Conversions API events from the Express backend, and a product catalog that updates itself, which together unlock Advantage+ catalog ads, retargeting and customer-list audiences. The rest of Shopify's app (a Facebook or Instagram Shop, product tags on organic posts and Reels, and Shops ads) has been closed to every Egyptian business since Meta's August 2023 cutback, and checkout inside Facebook and Instagram ended worldwide in 2025, so **switching to Shopify would save some build time but unlock no extra Meta feature** ([Outfeed](https://outfeed.ai/blog/facebook-commerce-manager/); [Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup)). The core build is roughly ten to fourteen working days for the owner and an AI assistant, but legal work comes first: **Egypt's Personal Data Protection Law became fully enforceable when the grace period after its Executive Regulations ended on 31 October / 1 November 2026** ([Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/2026/10/egypt-personal-data-protection-law-update)), so the Pixel must sit behind an opt-in consent banner, Meta must be named in the privacy policy, and the shop's existing sale and birthday emails, which today have no consent record and no unsubscribe link, need both. That email gap matters even without Meta. The payoff is gradual: Meta's own tests found about **13% lower cost per result** when server events are added to the Pixel ([Meta](https://www.scribd.com/document/706145089/Performance-Fundamentals-Conversions-API)), catalog ads can follow product viewers with the exact pieces they looked at, and reporting admin-"Completed" orders back to Meta teaches it to find people who accept cash-on-delivery parcels rather than people who merely press "Order". Ads aimed at strangers will still likely cost several hundred to a few thousand pounds per order, so the realistic three-month goal is reliable tracking and a known cost per completed order before the Ramadan, Eid and Mother's Day 2027 gifting window, not an overnight jump in sales.

## Shopify's app is a setup wizard plus three data pipes

Shopify's "Facebook & Instagram by Meta" is a sales channel that runs Meta's own sign-up pop-up, called Meta Business Extension, to link five things: a business portfolio, the Facebook Page, the Instagram professional account, an ad account and a Meta Pixel ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup); [Meta for Developers](https://developers.facebook.com/docs/facebook-business-extension/fbe/overview)). Once connected, it does three jobs. First, it keeps one product catalog in sync with the store, and edits "usually appear on Facebook within a few minutes" ([Shopify Help](https://help.shopify.com/manual/sell-online/facebook/posting-products)). Second, it sends shopper activity to Meta at one of three data-sharing levels ([Shopify Help](https://help.shopify.com/en/manual/promoting-marketing/analyze-marketing/meta-data-sharing)):

| Level | What it sends |
|---|---|
| Standard | The browser Pixel only, which ad blockers can stop |
| Enhanced | Adds the Conversions API, which "sends the purchase event between Shopify and Facebook servers" with the customer's name, location, email and phone |
| Maximum | Adds "Facebook's latest advertising technology", which Shopify never defines |

Third, it sets up a Facebook Shop and Instagram Shopping wherever Meta's country rules allow. Since **26 August 2025** even those Shops send every buyer back to the merchant's own website to pay ([Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup)).

Elysian cannot use the wizard itself, because Meta lets only approved platform partners use the pop-up and keeps its Shops sign-up flows in a closed beta ([Meta for Developers](https://developers.facebook.com/docs/facebook-business-extension/fbe/faqs)). The same linking takes an afternoon of clicking by hand in Meta's Business Settings, Events Manager and Commerce Manager (Appendix A). The three data pipes, however, are ordinary public tools, and a custom backend can run them better than the off-the-shelf app does. Shopify documents a server copy only of the Purchase event, while Meta's guidance is to "share the same events using both tools" ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)). Shopify merchants also report a **0% catalog match rate** when the app sends main-product IDs while the catalog lists each size or color as its own item ([Shopify Community](https://community.shopify.com/t/0-catalog-match-rate-facebook-instagram-app-sends-parent-product-id-as-content-ids-but-catalog-uses-variant-id/653321)). These are forum anecdotes, but they show a failure that Elysian avoids by generating catalog IDs and event IDs from the same MongoDB records. Most important, Elysian's backend knows something the generic app never tells Meta: which cash-on-delivery orders the admin later marks Completed and which end Cancelled.

## Egypt lost Meta Shops in 2023, and Shopify cannot bring them back

Instagram shopping tags reached Egypt in July 2020 ([Images RetailME](https://imagesretailme.com/latest-news/instagram-expands-shopping-feature)). Meta then pulled back in two steps. It removed the Shop tab from Instagram's main menu in February 2023 ([TechCrunch](https://techcrunch.com/2023/01/09/instagram-is-removing-the-shop-tab-moving-reels-from-the-center-spot-in-design-overhaul-next-month/)). From **10 August 2023** it limited Shops "and associated features", Instagram product tagging included, to a short list of countries; across Europe, the Middle East and Africa only ten Western European countries plus the UK and Ukraine kept them ([Glowmetrics](https://glowmetrics.com/blog/everything-you-need-to-know-about-changes-to-meta-shops-june-2023/)).

Meta's supported-countries list as reported in October 2026 has four tiers:

| Tier | Countries |
|---|---|
| Full | United States only |
| Open beta | Canada, Brazil, Mexico, ten European countries and seven Asia-Pacific markets |
| Limited | Ukraine and Indonesia |
| None | Egypt and the rest of the Middle East: **"Neither appears in any tier"** |

Two independent secondary sources report this list and agree ([Outfeed](https://outfeed.ai/blog/facebook-commerce-manager/); [Kanal](https://getkanal.com/blog/how-to-sell-on-instagram)). Meta's own page loads only in a browser and could not be read directly. Guides that still describe Instagram shopping tags working in Egypt are describing 2020 to 2023. Checkout inside Facebook and Instagram had only ever existed in the US, and it ended for everyone by **early September 2025**. Meta charges no transaction fee on orders completed on the merchant's own site ([PPC Land](https://ppc.land/meta-phases-out-facebook-and-instagram-shops-checkout-by-august-2025/); [BigCommerce](https://www.bigcommerce.com/blog/updates-to-meta-shops-checkout-for-bigcommerce/)).

| Meta feature | Status for an Egypt-based shop, late 2026 | What it means for Elysian |
|---|---|---|
| Meta Pixel, Conversions API, Events Manager | Available | The foundation for everything below |
| Product catalog in Commerce Manager | Available; "anyone can create one without a shop" ([Outfeed](https://outfeed.ai/blog/facebook-commerce-manager/)) | Needed for catalog ads |
| Advantage+ catalog ads to the website | Available; needs a catalog, Pixel events, a Page and an ad account, but no Shop ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/advantage-catalog-ads/get-started)) | The main new ad format |
| Website, engagement and customer-list audiences; lookalikes | Available | Retargeting and retention |
| Click-to-WhatsApp and Click-to-Instagram-Direct ads | Available | A second, chat-based sales funnel |
| Ad account billed in Egyptian pounds | Available; EGP is a supported currency ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/currencies)) | An existing account's currency can't be changed; you open a new ad account ([CairoScene](https://cairoscene.com/Business/Facebook-now-Accepts-Payments-in-Egyptian-Pounds)) |
| Product tags inside ads and boosted posts | Unclear; Meta says these don't need a shop, but no source confirms they work for Egyptian advertisers ([Outfeed](https://outfeed.ai/blog/facebook-commerce-manager/)) | Try once the catalog exists |
| Facebook Shop, Instagram Shop, Shops ads | Not available | Skip |
| Product tags on organic posts, Reels and Stories | Not available; tagging needs a Shop ([Meta for Developers](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-facebook-login/product-tagging)) | Skip |
| Checkout inside Facebook or Instagram | Discontinued everywhere since about September 2025 | The purchase always happens on elysian-jewelry.com |

That settles the Shopify question. Meta's eligibility rule is that the "Facebook Page or Instagram professional account must be located in one of our supported markets" ([Meta](https://www.facebook.com/business/help/1627591223954487)). The restriction follows the business's location, not its e-commerce software. A Shopify store run by an Egyptian brand hits the same wall, and its Meta app shrinks to automatic catalog sync plus Pixel and Conversions API events: exactly the pipes Elysian can build itself. Registering a company in the UAE would not help either, because no Middle Eastern country is on the list.

One billing detail is worth raising with your accountant. A payments company says Meta adds **14% VAT** to Egyptian ad accounts that have no tax registration number on file ([nsave](https://www.nsave.com/article/pay-for-facebook-google-ads-from-egypt)). Meta has not confirmed this.

## Three data pipes feed Meta, and Elysian's backend holds the truth

In plain terms, the integration is three data pipes plus proof that you own the website. This section explains what each pipe does and the decisions that matter; the code is in Appendices B to E.

### The Pixel reports what shoppers do in the browser

The Pixel is a small Meta script that runs in the shopper's browser on elysian-jewelry.com. It reports standard "events":

| Shopper action | Event |
|---|---|
| Views a product | ViewContent |
| Searches the site | Search |
| Adds to cart | AddToCart |
| Opens checkout | InitiateCheckout |
| Picks cash on delivery or InstaPay | AddPaymentInfo |
| Places the order | Purchase |

Elysian's site never reloads the page between screens. On sites built this way, Meta says the Pixel **already sends a PageView each time the address changes**, so adding your own PageView would count every page twice ([Meta for Developers](https://developers.facebook.com/docs/meta-pixel/implementation/tag_spa)).

Two rules decide whether the Pixel works. First, **every product ID sent must exactly match an ID in the catalog** ([Meta for Developers](https://developers.facebook.com/docs/meta-pixel/get-started/advantage-catalog-ads)). For Elysian, that means sending the variant's ID once the shopper has picked a size or color, and the main product's ID only before a choice is made. Second, values are in EGP at the sale price actually charged; a Purchase is invalid without `value` and `currency` ([Meta for Developers](https://developers.facebook.com/docs/meta-pixel/reference)).

### The Conversions API sends the same events from the server

The Conversions API lets the Express backend send events to Meta directly, server to server. The current version is **v27.0, released 4 November 2026** ([Meta for Developers](https://developers.facebook.com/docs/graph-api/changelog)). The access key comes from Events Manager, and no app review is needed ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/get-started)). It matters because browser events get lost to ad blockers, Safari's tracking limits and Apple's app-tracking rules ([Usercentrics](https://usercentrics.com/knowledge-hub/meta-signals-gateway-capi-limitations/)). Most Elysian visitors are on phones, often inside Instagram's built-in browser, so a server copy of each sale is worth even more than usual.

The first and most important server event is Purchase, sent from the existing `POST /checkout` handler. That handler already replies to the shopper first and then does its slower jobs (the Google Sheet row and the confirmation email) in its "Step 5" block (`src/controllers/order.controller.js`), so the call to Meta fits in the same place. Every checkout requires an email login code, and every order stores phone, first and last name, city and governorate (`src/models/order.js`). Elysian's server Purchase therefore carries exactly the details Meta uses to recognize people.

Those contact details are tidied into a standard format and then scrambled with SHA-256 ("hashed") before sending. An Egyptian mobile typed as `010 1234 5678` becomes `201012345678` before scrambling. The shopper's IP address, browser details and Meta's cookies are sent as they are ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters)).

To avoid counting a sale twice, the browser copy and the server copy carry **the same event name and the same event ID**, such as `purchase.<orderId>`. Meta keeps whichever copy arrives first within **48 hours** and discards the other ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events)). If the browser copy never arrives because of an ad blocker or a closed tab, the server copy counts on its own. That is the whole point of the second pipe.

Running the site and the API on two different domains creates one wrinkle. The Pixel stores a visitor ID (`_fbp`) and an ad-click ID (`_fbc`) as cookies on elysian-jewelry.com, and the browser never sends those cookies to `elysian-api.oa.r.appspot.com`. The fix is for the React app to do the carrying. When the site first loads, it saves the `fbclid` value from the ad's landing address exactly as written, because Meta says the click ID is "case sensitive" ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/fbp-and-fbc)). At checkout it reads the `_fbp` and `_fbc` cookies itself and adds all of these values to the checkout request. Routing the API through a Netlify proxy would avoid this, but proxied requests time out after **26 seconds** ([Netlify Docs](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/)), and it is undocumented whether the proxy passes on the shopper's real IP address.

For the IP address itself, use Express's `req.ip`, which the app already configures with `trust proxy`. Avoid the `getClientIp` helper in `src/utils/geo.js`: it prefers a header that Google labels "for internal use by App Engine", and otherwise falls back to a value browsers can fake ([Google Cloud](https://docs.cloud.google.com/appengine/docs/standard/reference/request-headers)).

Reliability needs one safety net. Meta rejects a whole request if any event in it is **more than 7 days old** ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)). The App Engine instance is always on and already runs `node-cron` jobs, so the simplest design marks each order once Meta confirms receipt and has a ten-minute job resend anything missed. Resending is safe, because Meta drops repeats that carry the same event ID.

A direct HTTPS call of about 60 lines is lighter than Meta's Node SDK, which is a large CommonJS package covering Meta's entire advertising API ([npm](https://registry.npmjs.org/facebook-nodejs-business-sdk/latest)). Paid relays such as Stape's hosted Gateway, about **$10 a month per Pixel** ([Stape](https://stape.io/helpdesk/knowledgebase/meta-conversions-api-gateway-cost)), only mirror browser events. They can't see what the server knows: the saved order and the contact details collected at checkout.

### The catalog tells Meta what is for sale, and at what price

Meta wants **one catalog item per sellable variant**. All variants of a product share an `item_group_id` (the main product's ID), each variant carries its size or color, and prices are written as a number, a space and the currency code, such as **`390.00 EGP`** ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/catalog/reference)). The main product is never listed as an item of its own, because the site never sells at its price; `src/utils/pricing.js` prices a product with variants only through its variants.

The storewide sales and per-item sale prices map neatly onto Meta's `sale_price` field plus a `sale_price_effective_date` time window, so Meta turns the sale price on and off on schedule without any extra push. **Without the window, a sale price "stays until removed"** ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/catalog/reference)). Write the window in UTC. Egypt observed summer time from 24 April to 29 October 2026 ([timeanddate](https://www.timeanddate.com/time/change/egypt?year=2026)), so a hard-coded "+02:00" would be wrong for half the year. Catalog prices should come from the same `salePriceOf()` function the site uses, so the price in an ad and the price on the product page match to the pound.

There are three ways to keep the catalog fresh:

| Option | How it works | How fresh | Build effort | Verdict |
|---|---|---|---|---|
| Scheduled feed | The backend serves a live CSV file at a web address; Meta downloads it on a schedule | At best hourly; feeds "don't support uploads more frequently than once per hour" ([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/scheduled-feeds)) | About 1 day; no Meta app or access key | **Start here** |
| Catalog Batch API | The backend pushes changes within seconds of an admin edit or sale; a nightly job re-sends everything | Meta processes a push in about 2 minutes; Meta asks commerce partners to update prices and stock at least every 15 minutes ([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration)) | 3 to 5 days, plus a system-user access key | Upgrade later if hourly lag hurts |
| Pixel or page scraping | Meta reads product details off pages as shoppers visit; an item "won't be updated" until someone views it ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/catalog/guides/microdata-tags)) | Depends on traffic; a poor fit for a site built in the browser | Low | Skip |

For a small catalog with one admin, the hourly feed is enough: a sale still starts and ends on time, because the time window travels inside the feed. The Batch API matches Shopify's "within minutes" behavior, and it is worth its extra build time only if one-of-a-kind pieces often sell out between refreshes or the admin often ends sales early. Never run both methods on the same items at the same time; Meta warns that its feed does not track items created through the API ([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/scheduled-feeds)). Mark items "out of stock" instead of deleting them, because "item learnings are vital for ads performance" ([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration)). Out-of-stock items drop out of catalog ads automatically ([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/best-practices/inventory)).

The current code has two snags to fix first. The admin image upload accepts `.webp` and `.gif` (`src/controllers/admin.controller.js`), but Meta's catalog spec lists only **JPEG or PNG, at least 500×500 pixels, under 8 MB** ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/catalog/reference)), so the catalog needs JPEG copies of those images. And each variant's link must open the product page with that variant already selected, so the price a shopper lands on matches the ad they clicked.

### Prove you own the domain, then verify the business

Domain verification proves you own elysian-jewelry.com. Meta verifies only the main (root) domain and offers three methods: a DNS TXT record, a meta tag in the home page's `<head>`, or a small HTML file at the site's root. Whichever you choose stays in place for good ([Meta for Developers](https://developers.facebook.com/docs/sharing/domain-verification/verifying-your-domain)). The meta tag is easiest for Elysian, because it goes into `index.html` once and ships with the next `npm run build`. If Netlify hosts the domain's DNS, a TXT record added under Team → DNS works just as well ([Netlify Docs](https://docs.netlify.com/manage/domains/configure-domains/dns-records/)).

Business verification is a separate step. Third-party guides say it needs a current commercial registration and tax documents whose business name and address match exactly ([Unifonic](https://docs.unifonic.com/docs/verifying-your-facebook-business-account); [ChatArchitect](https://support.chatarchitect.com/books/general-information/page/documents-required-for-verification-in-facebook-business-manager/export/html)). No source confirms that the Pixel, catalog or catalog ads require it, but it builds account trust and can take time, so start it early.

Link previews are an optional extra. When someone shares a product link on WhatsApp or in a DM, Meta reads the preview (title, image, description) from the raw HTML the server sends ([Meta for Developers](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers)). Elysian's site sends the same empty page shell for every product, so those previews look generic today. A small Netlify Edge Function, or Netlify's Prerender extension (generally available since December 2025, [Netlify](https://www.netlify.com/changelog/2025-12-16-prerender-extension-ga/)), can fix this. Catalog sync does not depend on it.

## Egypt's privacy grace period ended on 1 November 2026

Law 151 of 2020 took effect in October 2020 but in practice waited for its Executive Regulations. Those were issued as **Ministerial Decree 816 of 2025 on 1 November 2025** and made public on 25 December 2025 ([CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)). The one-year compliance window then expired on 31 October 2026 according to [Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/2026/10/egypt-personal-data-protection-law-update), or on 1 November according to [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026); CMS notes that the regulator might treat it as running to the end of 2026. That regulator, the Personal Data Protection Center (PDPC), opened its licensing portal in October 2026, and logging in requires a Digital Egypt account tied to a national ID ([Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/2026/10/egypt-personal-data-protection-law-update)). No public enforcement decision has been found yet, but investigators now have judicial powers, including on-site inspection ([Clyde & Co](https://www.clydeco.com/en/insights/2026/01/egypt-regulatory-update-on-data-privacy)). The law covers data about anyone living in Egypt ([Andersen](https://eg.andersen.com/translation-law-151-2020/)), so it covers all of Elysian's customers.

### The Pixel and the Conversions API both need opt-in consent

The law's default legal basis is the person's **"express consent"** (Article 2) ([Legal 500](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)). The regulations define valid consent as explicit, informed, specific and freely given; asked for separately per purpose, through an active choice; recorded; and easy to withdraw. Consent also doesn't count if access to the service depends on it ([CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)). A PDPC compliance checklist reported in September 2026 is more specific: pixels must be **"disabled by default and only activated after obtaining the user's explicit, informed consent"**, choices must be offered by category, and the site must stay fully usable if the visitor declines ([PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/)). That checklist circulated through a LinkedIn post, so its official status is unconfirmed. Still, no source argues that ad pixels can run without consent in Egypt.

Two shortcuts don't work. Scrambling email and phone doesn't make them anonymous, because the entire point of scrambling for Meta is to match a real person. Sending events from the server doesn't escape the rule either, because the legal trigger is handing personal data to Meta, not setting a cookie.

Sharing with Meta also counts as a transfer abroad. Meta's Business Tools Terms make Meta's Irish company a party to the data ([Meta](https://www.facebook.com/legal/businesstech)), and transfers outside Egypt need a PDPC licence or permit plus the person's consent ([Clyde & Co](https://www.clydeco.com/en/insights/2026/01/egypt-regulatory-update-on-data-privacy)). CMS reads the transfer rules as covering cloud services too ([CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)). The same logic likely reaches Elysian's other foreign providers if, as is likely, their servers sit outside Egypt: Google Cloud hosting, the Gmail mailbox, the Google Sheets operations sheet and Netlify.

Meta's own contract asks for much the same. The Business Tools Terms, effective 3 November 2025, require scrambled contact details; a clear notice on every page where the Pixel runs, explaining that Meta uses the data for measurement and ad targeting and how to opt out; consent wherever local law requires it; and no health, financial or under-13 data ([Meta](https://www.facebook.com/legal/businesstech)). Meta's "Limited Data Use" mode applies only to certain US states and is irrelevant here ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/overview/data-processing-options)).

Technically, the Pixel has a pause switch that you turn off before loading and on after acceptance ([Meta for Developers](https://developers.facebook.com/docs/meta-pixel/implementation/gdpr)). The Conversions API has no such switch, so the Express server must check consent itself before sending anything. One opt-in banner for every visitor also covers European visitors, because EU regulators have confirmed that their consent rules apply to tracking pixels ([EDPB](https://www.edpb.europa.eu/news/news/2023/edpb-provides-clarity-tracking-techniques-covered-eprivacy-directive_en)).

### The sale emails are the most urgent gap

The "Email customers" button on the admin Sales page and the birthday promo emails are electronic direct marketing under Articles 17 and 18. The law requires prior consent, the sender's identity and address, a marketing label, an easy opt-out, consent records kept for three years and a separate e-marketing permit ([Legal 500](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation); [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)). The regulations recognized a "soft opt-in" for existing customers only during the grace period, and **that period is over**. A search of the server code finds no unsubscribe link, opt-out flag or consent field anywhere. Sale emails go to every customer who hasn't yet received that sale's email, up to 300 a day (`src/config/saleEmail.js`, `src/services/saleAnnouncement.service.js`). Fines for e-marketing breaches run **EGP 200,000 to 2,000,000** (Article 43) ([Legal 500](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)). This is the shop's most concrete legal exposure today, and fixing it takes about a day.

The visitor tracking is carefully built: `src/models/visit.js` stores a one-way scrambled fingerprint instead of the IP address. Once a visit is linked to an account, though, with the pages viewed and an approximate location, it becomes personal data about an identified customer. It needs four things:

| Step | Why |
|---|---|
| Describe it in the privacy policy | Customers must be told it exists |
| Set a retention period | Data can't be kept longer than needed |
| Put it under an "Analytics" consent category | The safer reading of the PDPC checklist ([PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/)) |
| Never forward this history, or stored birthdays, to Meta | Neither is needed for ad matching |

### Licences, officers and penalties are steep for a small shop

Even shops with 100,000 records or fewer must apply for a controller licence, though they reportedly pay no fee ([GLA & Company](https://www.glaco.com/blog/a-first-look-at-egypts-personal-data-protection-executive-regulations/); [PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/)). Review takes up to 90 working days ([CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)), and a cross-border licence an estimated 60 to 90 days ([Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026)). Companies must appoint a data protection officer (DPO) (Articles 8 and 9), and data breaches must be reported to the PDPC within 72 hours ([CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)). The fine bands are set by the law ([Legal 500](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)):

| Breach | Penalty |
|---|---|
| Collecting or disclosing data without consent (Art. 36) | EGP 100,000 to 1,000,000 |
| Electronic marketing rules (Art. 43) | EGP 200,000 to 2,000,000 |
| Cross-border transfer rules (Art. 42) | EGP 500,000 to 5,000,000, and/or at least three months' imprisonment |
| Operating without a required licence (Art. 45) | EGP 500,000 to 5,000,000 |

The person who actually runs the business can also be personally liable (Article 47).

This report is not legal advice. An Egyptian lawyer should settle three open questions: whether consent alone covers sending advertising data abroad, whether a sole proprietorship (as opposed to a company) needs a DPO, and whether existing customers can keep receiving sale emails without a fresh opt-in.

### Consent sets the ceiling on growth

Consent is a business constraint as much as a legal one. Every shopper who declines is invisible to both the Pixel and the server pipe, and a customer list uploaded to Meta may only include customers who opted in. Because Elysian has never collected marketing consent, **the customer list it could lawfully upload today is effectively empty**. The opt-in checkbox and the consent banner are therefore growth work, not paperwork. No data was found on how often Egyptian shoppers accept such banners.

## Teach Meta to find buyers who accept delivery

### Catalog ads show each shopper the pieces they looked at

Advantage+ catalog ads pick products from the catalog for each person based on what they did on the site. Meta's own example targets "people that viewed products in the last 3-5 days, but did not make a purchase"; the same format also cross-sells and prospects ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/advantage-catalog-ads/get-started)). Meta keeps automating it:

| When | Change |
|---|---|
| January 2025 | Detailed targeting exclusions removed ([PPC Land](https://ppc.land/advantage/)) |
| May 2025 | Catalog ads folded into a single "Advantage+ sales campaign" setup ([Meta for Developers](https://developers.facebook.com/blog/post/2025/06/03/advantage-plus-campaign-experience-for-sales-and-app/)) |
| Date not confirmed | The manual "Audience Types" option removed from sales-objective catalog ads ([Search Engine Land](https://searchengineland.com/meta-streamlines-advantage-catalog-ad-targeting-451358)) |
| September 2025 | Product videos pulled from the catalog became the default, fully enforced from 20 October 2025 ([PPC Land](https://ppc.land/advantage/)) |

The practical shape for Elysian is **one Advantage+ sales campaign with one ad set**, using the catalog plus three to six Reels of the pieces being worn. Meta's system then gives extra weight to recent viewers and cart abandoners on its own. Catalog photos and short clips are now the ad creative, and the catalog accepts up to 20 videos per item ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/catalog/reference)).

### The 540-customer list works for retention, not lookalikes

Website audiences, meaning product viewers, cart adders and checkout starters who didn't buy, will likely need 30-day or longer windows at Elysian's traffic to grow large enough to deliver. Instagram engagement audiences (profile visitors, video viewers, people who sent a DM) don't depend on the website at all. The ~540 registered customers can be uploaded in scrambled form once they have consented. A lookalike audience needs at least **100 matched people** ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/audiences/guides/lookalike-audiences)), but practitioners recommend **1,000 to 5,000** ([HubSpot](https://blog.hubspot.com/marketing/facebook-lookalike-audiences)), and no uploaded list matches fully. A lookalike built from Elysian's list would be crude. The list is more useful for excluding existing customers from prospecting, for telling Advantage+ who counts as an "existing customer", and for reaching past buyers when a collection or sale launches. Future lookalikes should start only from customers whose orders reached Completed.

Instagram is the right stage. Its Egyptian ad audience is **21.7 million, 46.3% of them women**, compared with 38.8% women on Facebook and 35.8% on TikTok ([DataReportal](https://datareportal.com/reports/digital-2026-egypt)).

### Owned channels and Click-to-WhatsApp suit Egyptian buyers

Owned channels remain the cheapest lever: WhatsApp broadcasts and email to customers who have consented. One Egyptian e-commerce brand reports a **40% conversion rate** from WhatsApp offers sent to recent customers ([respond.io](https://respond.io/blog/how-sharwa-designed-a-communication-strategy-that-achieved-85-in-csat-scores)). That is a vendor case study, but it shows the order of magnitude.

Click-to-WhatsApp ads fit a market where over 60% of the population uses WhatsApp ([respond.io](https://respond.io/blog/how-sharwa-designed-a-communication-strategy-that-achieved-85-in-csat-scores)). Meta's published success stories report gains such as **28% more sales and 21% lower cost per purchase** for a leather-goods brand ([WhatsApp Business](https://whatsappbusiness.com/resources/resource-library/ads-that-click-to-whatsapp-smb-guide/)), but they are self-reported and none is Egyptian. Meta's own documents also disagree on whether WhatsApp ads can be optimized for purchases ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/business-messaging); [WhatsApp Business](https://whatsappbusiness.com/blog/conversions-api-messaging/)), and sales closed in a chat are invisible to the Pixel. The realistic setup is to optimize for conversations, log chat orders by hand, and use these ads for custom sizes and pricier gift pieces. Run them only when someone can reply within minutes.

### Low order volume means accepting "learning limited"

Meta's delivery system wants about **50 optimization events per ad set per week** to finish its learning phase ([Madgicx](https://madgicx.com/glossary/ad-optimization-events)). A common rule of thumb sets the minimum daily budget at target cost per purchase × 50 ÷ 7 ([Pixis](https://pixis.ai/blog/ai-learning-phases-why-advertisers-kill-campaigns-too-early/)). At 500 EGP per purchase, that is about **3,600 EGP a day**, so Elysian will run "learning limited" if it optimizes for Purchase, and that is acceptable. The working rule:

| Website purchases per week | Optimize for |
|---|---|
| 10 to 15 or more | Purchase |
| Fewer than 10 | InitiateCheckout (a strong signal of intent for COD) or AddToCart, for two to three weeks, judged on cost per completed order |

Changing the optimization event restarts learning, and splitting the budget across ad sets slows it ([Hightouch](https://hightouch.com/blog/the-learning-phase)).

### Reporting completed orders is the custom build's biggest advantage

Fake cash-on-delivery orders are a recognized problem in Egypt, big enough that local startups now sell order-verification apps ([Egyptian Streets](https://egyptianstreets.com/2025/07/13/egyptian-startup-tackles-fake-cash-on-delivery-orders-new-shopify-app/)). A Purchase sent when the order is placed teaches Meta to find people who place COD orders, including those who then refuse the parcel. Meta publishes no COD guidance and documents no way to take back a Purchase after a cancellation ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)).

The design for Elysian keeps Purchase at checkout, which is fast and frequent and so feeds the learning phase. It adds a server-only custom event, `OrderCompleted`, sent when the admin moves an order from Pending to Completed through `PUT /admin/orders/:id/status`. Those are already the only allowed transitions in `src/config/orderStatus.js`. Elysian then builds a custom conversion on `OrderCompleted` and switches campaign optimization to it once completed orders are frequent enough. Some COD apps send Lead at checkout and Purchase only at delivery ([COD Tracker](https://apps.shopify.com/cod-tracker)). That is cleaner, but it thins the main signal too much for a store this size.

Completed orders are also the honest yardstick. Since **12 November 2026**, Meta has switched on a "Measure conversions on customer devices" setting by default, which can raise *reported* conversions with no change in real sales ([PPC Land](https://ppc.land/meta-pixel-will-count-more-conversions-from-nov-12-unless-advertisers-opt-out/)). A weekly comparison of Meta's purchase count against Completed orders on the admin Orders page keeps the numbers honest, especially around sale events.

Instagram's built-in browser deserves the same scrutiny. One vendor's tests found Instagram visitors who were redirected to Safari converted at **3.4 times** the rate of those kept inside Instagram's browser ([Escape Hatch](https://getescapehatch.com/case-studies)), though the vendor sells the fix. Elysian's checkout requires an email login code (`src/controllers/auth.controller.js`), so a shopper inside Instagram's browser has to switch apps to read it. Nobody has measured whether that costs orders. Comparing InitiateCheckout-to-Purchase rates by traffic source will show it.

### Cheap clicks do not mean cheap orders

Egyptian ad prices are low: roughly **$1.5 to $3.5 per thousand ad views** ([Digital Boom](https://adigitalboom.com/glossary/cpm)) and about **$0.25 per click** (a projection from [Adamigo](https://www.adamigo.ai/blog/meta-ads-cpm-cpc-benchmarks-by-country-2026); [Vaizle](https://insights.vaizle.com/facebook-ad-benchmarks/) reports $0.26). Orders are another matter. At roughly 50 pounds to the dollar (check today's rate), 1,000 EGP buys about 80 clicks:

| Conversion rate | Orders per 1,000 EGP |
|---|---|
| 1.75%, the median for jewelry advertisers on Facebook ([Varos](https://varos.com/benchmarks/facebook-cvr-for-jewelry); mostly US data) | 1.4 |
| 0.5%, allowing for in-app browser drag | 0.4 |

That puts the cost per order from strangers at **roughly 700 to 2,500 EGP**, against Elysian's prices of about 250 to 1,300 EGP. Selling single low-price items to strangers will likely lose money. Profit comes from warm retargeting, bigger baskets (sets and bundles) and repeat buyers reached through owned channels. Elysian's own data will replace these estimates within two to four weeks of running ads.

## Four phases, about two working weeks, aimed at Ramadan 2027

Today is White Friday weekend. The next big moment is one long gifting window. Ramadan is expected to start on **8 or 9 February 2027**, which places Valentine's Day inside it. Eid al-Fitr is expected around **9 to 11 March** ([Wego](https://blog.wego.com/ramadan-2027/); [Office Holidays](https://www.officeholidays.com/holidays/egypt/eid-al-fitr)), and Mother's Day follows on 21 March. Campaigns need two to three weeks without edits to learn, and retargeting audiences need weeks to fill. The plan is therefore to build in December, let ads learn in January, and add budget through February and March. Effort figures below are estimates for the owner working with an AI assistant, not measured numbers.

| # | Step | What it involves | Effort | Why it matters |
|---|---|---|---|---|
| **Phase 1: legal basics (week 1, start now)** |||||
| 1 | Fix marketing emails | Unsubscribe link, marketing label and sender address in sale and birthday emails; opt-in and unsubscribed flags on `User`; senders skip anyone not opted in | 1 day | Closes today's most concrete exposure |
| 2 | Collect consent | Unticked marketing opt-in checkbox at checkout and sign-up; store timestamp and wording version | 0.5 day | Builds the audience you are allowed to use |
| 3 | Privacy policy and lawyer | Arabic/English policy naming Meta, Google, Netlify, Gmail, transfers abroad, visit tracking, retention and rights; lawyer review; file PDPC licence, cross-border and e-marketing applications | 1 to 2 days writing; up to 90 working days of regulator review | Required before tracking at scale |
| **Phase 2: Meta foundations (weeks 1 to 2)** |||||
| 4 | Business setup | Business portfolio; connect Page, Instagram professional account and an EGP ad account; create Pixel; verify domain via meta tag; start business verification | Half a day plus waiting | Prerequisite for everything else |
| 5 | Banner and Pixel | Consent banner with Essential/Analytics/Marketing categories, equal "Accept all"/"Reject all" and a "Cookie settings" footer link; Pixel loaded only after consent; standard events using variant IDs | 2 to 3 days | Browser signal and catalog matching |
| **Phase 3: server signal and catalog (weeks 2 to 4)** |||||
| 6 | Server Purchase | Conversions API Purchase from `/checkout` with scrambled contact details, `fbp`/`fbc` in the request body, consent check, shared event ID and retry job; test in Test Events | 2 to 3 days | Recovers sales the browser misses; Meta reports about 13% better cost per result on average |
| 7 | Catalog feed | Live CSV feed, one row per variant with sale windows in UTC, on an hourly schedule; JPEG images; `?variant=` on product pages; link Pixel to catalog; product sets | About 2 days | Enables catalog ads |
| 8 | Completed-order signal | `OrderCompleted` server event when the admin marks an order Completed; custom conversion in Events Manager | 0.5 to 1 day | Teaches Meta to find buyers who accept delivery |
| **Phase 4: ads (late December and January)** |||||
| 9 | Always-on campaign | One Advantage+ sales campaign (catalog plus 3 to 6 Reels), an illustrative 300 to 600 EGP a day, optimizing for Purchase or InitiateCheckout; 2 to 3 weeks without edits | Half a day | Main growth engine |
| 10 | Audiences and WhatsApp test | Upload consented customer list; optional Click-to-WhatsApp test at 100 to 200 EGP a day if replies can be fast | Half a day | Retention and higher-price sales |
| 11 | Weekly check | Compare Meta purchases with Completed orders; check match quality, catalog match rate and diagnostics | 30 minutes a week | Keeps reported results honest |
| **Later, only if needed** | Batch API push sync (3 to 5 days); server copies of browsing events (1 to 2 days); link-preview Edge Function (1 day) |||

The core build totals roughly **ten to fourteen working days**, which fits comfortably in December. The budgets above are illustrations, not benchmarks. As a starting rule, put about 70 to 80% of spend into the always-on campaign. Around each sale event, raise that campaign's budget two to three times for five to ten days, starting three to five days early; raise the existing campaign rather than launching a new one, which would restart learning. Keep discounts genuine: Egypt's Consumer Protection Agency has warned of stiff fines for misleading White Friday offers ([Ahram Online](https://english.ahram.org.eg/NewsContent/3/12/556313/Business/Economy/CPA-warns-of-stiff-fines-for-fraudulent-;White-Fri.aspx)).

| Period | What happens | How to judge it |
|---|---|---|
| Weeks 0 to 2 | More of the sales that already happen appear in Ads Manager; real sales don't change yet | Tracking and matching work |
| Weeks 2 to 6 | Daily results swing and campaigns show "learning limited" | Cost per completed order over two-week windows, not daily ROAS |
| Months 2 to 3 | Retargeting audiences grow large enough to matter, in time for Ramadan | A stable, known cost per completed order |

ROAS means revenue per pound of ad spend. A blended ROAS between the global median of **1.86** ([Influee](https://influee.co/blog/facebook-ads-benchmarks)) and the **4.11** average for apparel and accessories video ads ([Triple Whale](https://www.triplewhale.com/blog/facebook-ads-benchmarks)) would be a good outcome. Both benchmarks are global, though, and COD cancellations make real returns lower than what Meta reports. The largest gains should come, in order, from retargeting cart and checkout abandoners with catalog ads; sale events pushed through both owned channels and paid retargeting; optimizing on completed orders; and broad prospecting on Instagram. No published case study covers an Egyptian micro-brand making this integration, so Elysian's first two months of data will say more than any benchmark here.

## Conclusion

In Egypt, "integrating with Meta like Shopify" no longer means opening a store inside Instagram. Meta's commerce offer there has shrunk to ads plus data, and that shift favors the custom build. Shopify's app is generic, and the only server event it documents is a Purchase at checkout. Elysian's backend knows which cash-on-delivery orders became Completed and which were Cancelled, so it can give Meta a truer picture of a real customer than the platform the question started from. That is the strongest argument for building rather than migrating.

After November 2026, consent limits growth more than engineering does. The Pixel, server events, customer list and sale emails all grow with the number of customers who have said yes, so the opt-in checkbox and the unsubscribe link are as much growth tools as the tracking code. Meta's measurement now leans toward over-reporting, which makes the admin Orders page, with its count of Completed orders, the real scoreboard; Ads Manager is commentary.

---

## Appendix A: Meta account setup checklist

| Step | Where | Notes |
|---|---|---|
| Business portfolio owns the Page and the Instagram professional (business) account | Meta Business Settings | Tagging-type features need a business account, not a creator account ([Meta for Developers](https://developers.facebook.com/docs/facebook-business-extension/fbe/faqs)) |
| Ad account billed in EGP | Business Settings → Ad accounts | The currency can't be changed later; a new account is needed ([CairoScene](https://cairoscene.com/Business/Facebook-now-Accepts-Payments-in-Egyptian-Pounds)) |
| Pixel (Meta calls it a "dataset") | Events Manager → Connect data sources → Web | Prefer manual advanced matching (Appendix B) over automatic matching, which reads form fields, so you control exactly what is sent |
| Conversions API access key | Events Manager → Pixel → Settings → Conversions API → "Generate access token" (needs developer rights), or a system user in Business Settings | No app review ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/get-started)); store it in Secret Manager next to the existing secrets (`src/config/loadSecrets.js`) |
| Domain verification | Business Settings → Brand safety → Domains | Meta tag in the `<head>` of `index.html`, or a DNS TXT record; keep it in place ([Meta for Developers](https://developers.facebook.com/docs/sharing/domain-verification/verifying-your-domain)) |
| Catalog | Commerce Manager → create an e-commerce catalog → data source → scheduled feed URL, hourly, "replace" | Scheduled feeds refresh at most hourly ([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/scheduled-feeds)) |
| Link Pixel to catalog | Commerce Manager → Events / data sources | Events can take up to 24 hours to appear ([Meta for Developers](https://developers.facebook.com/docs/meta-pixel/get-started/advantage-catalog-ads)) |
| Business verification | Business Settings → Security Center | Commercial registration and tax card with identical name and address |
| "Measure conversions on customer devices" | Pixel settings | On by default since 12 Nov 2026; decide deliberately and reconcile against Completed orders ([PPC Land](https://ppc.land/meta-pixel-will-count-more-conversions-from-nov-12-unless-advertisers-opt-out/)) |

## Appendix B: Browser Pixel (React 19 + Vite, separate frontend repo)

**B1. Load only after consent.** Paste Meta's standard base code from Events Manager into a function that runs only once the visitor accepts the "Marketing" category. Until then `window.fbq` does not exist, so every `window.fbq?.(...)` call does nothing. This is the stricter of the two options the privacy research allows; the other is loading the script with `fbq('consent','revoke')` before `init` ([Meta for Developers](https://developers.facebook.com/docs/meta-pixel/implementation/gdpr)). When a visitor later withdraws consent, call `revoke` and delete the `_fbp` and `_fbc` cookies.

```ts
// src/meta/pixel.ts
const PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID as string;   // public value

export function loadPixel(match?: Record<string, string>) {
  if ((window as any).fbq) return;
  /* paste Meta's base-code loader function here, unchanged (it defines window.fbq
     and injects connect.facebook.net/en_US/fbevents.js) */
  (window as any).fbq('init', PIXEL_ID, match ?? {});   // manual advanced matching: em, ph, fn, ln, ct, st, country, external_id
  (window as any).fbq('track', 'PageView');             // later route changes are tracked automatically
}

export function setMarketingConsent(granted: boolean) {
  try { localStorage.setItem('elysian_consent_marketing', granted ? '1' : '0'); } catch {}
  if (granted) loadPixel(); else (window as any).fbq?.('consent', 'revoke');
}
```

Do not add a `useEffect` that fires PageView on route changes. Meta says the Pixel already sends PageView on history changes, and calls turning that off with `fbq.disablePushState = true` "not recommended" ([Meta for Developers](https://developers.facebook.com/docs/meta-pixel/implementation/tag_spa)). Some third-party React wrappers claim otherwise, so confirm in Meta's Pixel Helper that each navigation produces exactly one PageView. For shoppers who log in after the Pixel has loaded, a common pattern is calling `fbq('init', PIXEL_ID, {...})` again with their details. Meta doesn't document this, so verify it in Test Events. React 19 `StrictMode` runs effects twice in development; guard event effects with a `useRef` flag. Production builds are unaffected.

**B2. Event map.** Every ID must equal a catalog item `id`: the variant's Mongo `_id` for products with variants, or the product's `_id` for products without. Currency is always `EGP`, and value is the sale-adjusted price actually charged ([Meta for Developers](https://developers.facebook.com/docs/meta-pixel/reference)).

| Shopper action | Pixel event | Key parameters | Event ID | Server copy |
|---|---|---|---|---|
| Any route | PageView (automatic) | none | none | Skip |
| Product page, no variant chosen | ViewContent | `content_type:'product_group'`, `content_ids:[productId]`, value | `crypto.randomUUID()` | Later upgrade |
| Variant chosen or switched | ViewContent | `content_type:'product'`, `contents:[{id:variantId, quantity:1}]`, value | UUID | Later upgrade |
| Search (if the site has search) | Search | `search_string` | UUID | Later upgrade |
| Add to cart | AddToCart | always send `contents` (Meta's pages differ on whether `content_ids` alone suffices), value | UUID | Later upgrade |
| Checkout opened | InitiateCheckout | `contents`, `num_items`, value | UUID | Later upgrade |
| COD or InstaPay chosen | AddPaymentInfo | value | UUID | Optional |
| Order placed | Purchase | `contents` with `item_price`, value = order total, `order_id` | `purchase.<orderId>` from the server | **Phase 3, from `/checkout`** |

**B3. Purchase on the confirmation screen.**

```ts
// after POST /checkout resolves with { order, metaEventId }
const key = `meta_purchase_${order._id}`;
if (!sessionStorage.getItem(key)) {                       // guard against refresh / back-navigation
  window.fbq?.('track', 'Purchase', {
    value: order.total_amount, currency: 'EGP', content_type: 'product',
    content_ids: items.map(i => i.id),
    contents: items.map(i => ({ id: i.id, quantity: i.quantity, item_price: i.unitPrice })),
    order_id: String(order._id),
  }, { eventID: metaEventId });
  sessionStorage.setItem(key, '1');
}
```

## Appendix C: Conversions API on the Express server

**C1. Configuration.** Keep `META_PIXEL_ID` and `META_CAPI_TOKEN` in Secret Manager, and never send the token to the React app. Set `META_GRAPH_VERSION=v27.0` and plan to update it at least every two years ([Meta for Developers](https://developers.facebook.com/docs/graph-api/changelog)). Leave `META_TEST_EVENT_CODE` unset in production: test events "are not dropped" and flow into targeting and measurement ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)). The endpoint is `POST https://graph.facebook.com/v27.0/{PIXEL_ID}/events?access_token=…` and accepts up to 1,000 events per request. Website events need `action_source:"website"`, `event_source_url` and `client_user_agent`; `event_time` is in Unix seconds and may be at most 7 days old ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/best-practices)).

**C2. Normalizing and hashing.** The rules follow Meta's customer-information spec ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters)). Meta gives no Egypt-specific rule for `st` (state); sending the governorate name lowercased with spaces removed follows its non-US instruction.

```js
// src/services/meta/normalize.js
import { createHash } from "node:crypto";
export const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const clean = (s) => String(s ?? "").trim().toLowerCase();

export function normPhoneEG(raw) {                       // "010 1234 5678" -> "201012345678"
  let d = String(raw ?? "").replace(/\D/g, "");
  if (!d) return null;
  if (d.startsWith("00")) d = d.slice(2);                // 0020…
  if (d.startsWith("200")) d = "20" + d.slice(3);        // "+20 010…"
  if (!d.startsWith("20")) d = "20" + d.replace(/^0+/, "");
  return d.length >= 11 && d.length <= 12 ? d : null;
}
const normText = (s) => clean(s).replace(/[\p{P}\p{S}\s]/gu, "") || null; // "New Cairo" -> "newcairo"
const h = (v) => (v ? [sha256(v)] : undefined);

export function buildUserData({ user, order, ip, ua, fbp, fbc }) {
  return {
    em: h(clean(user?.email) || null),
    ph: h(normPhoneEG(order.phone_number)),
    fn: h(normText(order.first_name)), ln: h(normText(order.last_name)),
    ct: h(normText(order.city)), st: h(normText(order.governorate)),
    country: h("eg"),
    external_id: h(String(order.user_id)),               // send the same hashed id from the Pixel
    client_ip_address: ip, client_user_agent: ua,         // never hashed
    fbp, fbc,                                             // never hashed; drop if malformed
  };
}
```

Unit-test `normPhoneEG` with `01012345678`, `+201012345678`, `00201012345678`, `+20 010 1234 5678`, `1012345678` and garbage input. Validate `fbp` against `^fb\.\d\.\d{13}\.\d+$` and `fbc` against `^fb\.\d\.\d{13}\.[A-Za-z0-9_-]+`, and drop anything that doesn't match.

**C3. Carrying the cookies across domains (React side).**

```ts
// src/meta/fbParams.ts — call captureFbclid() once in main.tsx, before the router can rewrite the URL
let pendingFbc: string | null = null;
const getCookie = (n: string) => document.cookie.split('; ').find(c => c.startsWith(n + '='))?.split('=')[1];

export function captureFbclid() {
  const id = new URLSearchParams(location.search).get('fbclid');   // keep exact case
  if (id) pendingFbc = `fb.1.${Date.now()}.${id}`;                 // held in memory until consent
}
export function persistFbcAfterConsent() {
  if (pendingFbc) try { localStorage.setItem('elysian_fbc', pendingFbc); } catch {}
}
export function getMetaParams(consent: boolean) {
  if (!consent) return { consent: false };
  let fbc = getCookie('_fbc');
  if (!fbc) try { fbc = localStorage.getItem('elysian_fbc') ?? undefined; } catch {}
  return { consent: true, fbp: getCookie('_fbp'), fbc, eventSourceUrl: location.href };
}
// checkout request body: { ...form, meta: getMetaParams(hasMarketingConsent()) }
```

Expire the stored `fbc` after about 90 days, in line with Meta's cookie guidance, and overwrite it whenever a new `fbclid` arrives ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/fbp-and-fbc)). `checkoutSchema` in `src/validation/order.validation.js` rejects unknown fields by default, so it needs an optional `meta` object with a `consent` boolean and short `fbp`, `fbc` and `eventSourceUrl` strings.

**C4. Sender and checkout hook.**

```js
// src/services/meta/capi.js
const { META_PIXEL_ID, META_CAPI_TOKEN, META_GRAPH_VERSION = "v27.0", META_TEST_EVENT_CODE } = process.env;
export async function sendCapi(events, { retries = 2, timeoutMs = 4000 } = {}) {
  if (!META_PIXEL_ID || !META_CAPI_TOKEN) return { skipped: true };
  const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(META_CAPI_TOKEN)}`;
  const body = JSON.stringify({ data: events, ...(META_TEST_EVENT_CODE && { test_event_code: META_TEST_EVENT_CODE }) });
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(timeoutMs) });
      const json = await res.json().catch(() => ({}));
      if (res.ok) return json;                                           // expect events_received
      if (res.status < 500 && res.status !== 429) throw Object.assign(new Error("CAPI 4xx"), { json, fatal: true });
      throw Object.assign(new Error(`CAPI ${res.status}`), { json });
    } catch (e) {
      if (e.fatal || attempt >= retries) throw e;                        // 4xx = payload bug: log, don't retry
      await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
    }
  }
}
```

```js
// src/controllers/order.controller.js, inside checkout()
// before responding: capture what the event needs, and save it on the order (no raw IP stored)
const metaIn = req.body.meta ?? {};
const ip = req.ip, ua = req.get("user-agent");
order.meta = { consent: metaIn.consent === true, fbp: metaIn.fbp, fbc: metaIn.fbc, ua,
               event_source_url: metaIn.eventSourceUrl };          // persist with the order save

res.status(201).json({ message: "Order placed successfully.", order, metaEventId: `purchase.${order._id}` });

// Step 5, after the response
if (order.meta.consent) {
  sendCapi([buildPurchaseEvent({ order, user, ip, ua, eventId: `purchase.${order._id}` })])
    .then(() => Order.updateOne({ _id: order._id }, { "meta.capi_sent_at": new Date() }))
    .catch((err) => console.error("CAPI purchase failed", order._id, err.json ?? err.message));
}
```

Two supporting changes go with this hook. Add an optional `meta` sub-document to the Order schema in `src/models/order.js`, because Mongoose silently drops fields the schema doesn't define. Then write `buildPurchaseEvent()`, which wraps `buildUserData()` and the `custom_data` block shown in C5.

**C5. Purchase payload shape.** Each `sha256(…)` placeholder is a 64-character hex string in the real payload.

```json
{ "data": [{
  "event_name": "Purchase", "event_time": 1795867200, "event_id": "purchase.665f1c2ab3d4e5f6a7b8c9d0",
  "action_source": "website", "event_source_url": "https://elysian-jewelry.com/checkout",
  "user_data": { "em": ["sha256(nour.hassan@example.com)"], "ph": ["sha256(201012345678)"],
    "fn": ["sha256(nour)"], "ln": ["sha256(hassan)"], "ct": ["sha256(newcairo)"], "st": ["sha256(cairo)"],
    "country": ["sha256(eg)"], "external_id": ["sha256(<user _id>)"],
    "client_ip_address": "197.34.12.88", "client_user_agent": "Mozilla/5.0 …",
    "fbp": "fb.1.1794992400000.1234567890", "fbc": "fb.1.1795809600000.IwAR2F4-…" },
  "custom_data": { "currency": "EGP", "value": 2450.00, "order_id": "665f1c2ab3d4e5f6a7b8c9d0",
    "content_type": "product", "content_ids": ["<variantId1>", "<variantId2>"],
    "contents": [{ "id": "<variantId1>", "quantity": 1, "item_price": 1450.00, "delivery_category": "home_delivery" },
                 { "id": "<variantId2>", "quantity": 1, "item_price": 1000.00, "delivery_category": "home_delivery" }] },
  "customer_segmentation": "new_customer_to_business"
}] }
```

Leave out `data_processing_options`, which applies only to certain US states ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/overview/data-processing-options)). `customer_segmentation` is an optional top-level field that marks new versus existing customers ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/server-event)).

**C6. Retry sweep.** Add a `node-cron` job that runs every 10 minutes in the Africa/Cairo timezone, alongside the existing jobs in `src/controllers/cron.controller.js`. It resends orders where `meta.consent` is true, `meta.capi_sent_at` is empty and `order_date` is between 5 minutes and 6 days old. That stays inside the 7-day limit, and repeats with the same `event_id` are discarded ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/using-the-api)).

**C7. Verification.**

| Check | How |
|---|---|
| One PageView per navigation; events carry the right IDs and EGP values | Meta Pixel Helper (Meta's guide for single-page sites labels it "Meta Ads Data Advisor") |
| Purchase shows "Browser" and "Server" with the same event ID, marked deduplicated | Events Manager → Test Events, with `META_TEST_EVENT_CODE` set on a non-promoted App Engine version (`gcloud app deploy --no-promote`), using your own email and phone |
| `client_ip_address` is the shopper's IP, not a Google IP | Log `req.ip` next to `X-Forwarded-For` |
| `fbc` present after an ad click | Test Events, after opening a URL with `?fbclid=` |
| Match quality score (0 to 10) and coverage after 24 to 48 hours | Events Manager, or `GET /v27.0/dataset_quality` ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/dataset-quality-api)) |

## Appendix D: Catalog

**D1. Field mapping (one Meta item per sellable SKU).** Field rules come from Meta's catalog reference ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/catalog/reference)); category IDs come from Google's product taxonomy ([Google](https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt)).

| Meta field | Product without variants | Product with variants (one item per `ProductVariant`) |
|---|---|---|
| `id` | `String(product._id)` | `String(variant._id)` |
| `item_group_id` | omit | `String(product._id)` |
| `title` (max 200) | `product.name` | `` `${product.name} - ${variantLabel}` `` |
| `description` (plain text, max 9,999, not identical to title) | `product.description`, or a fallback such as "Handmade … by Elysian Jewelry, made in Egypt." | product description plus `variant.description` |
| `availability` | `stock_quantity > 0 ? "in stock" : "out of stock"` | same, on the variant's stock |
| `condition` / `brand` | `new` / `Elysian Jewelry` | same |
| `price` | `` `${product.price.toFixed(2)} EGP` `` | `` `${variant.price.toFixed(2)} EGP` `` (never the main product's price) |
| `sale_price` | `salePriceOf(price, sale, productId)`, only if lower than `price` | `salePriceOf(variant.price, sale, productId, variantId)` |
| `sale_price_effective_date` | `<starts_at>/<ends_at>` in UTC (D2) | same |
| `link` | the site's product URL | product URL plus `?variant=<variantId>`; the page must preselect it |
| `image` (Batch API) or `image_link` + `additional_image_link` (feed) | `is_primary` image first, then by `sort_order`; JPEG or PNG only | same |
| `google_product_category` | Necklaces 196; Bracelets 191; Hand Chains 191 (closest); Rings 200; Earrings 194; Anklets 189; Sets 6463; Charms/Pendants 192; Body, Waist and Back Chains 188 (general Jewelry, since 190 is for piercing jewelry); Bags need a handbag category from the same taxonomy | same |
| `size` / `color` | omit | `variant.attributes.get(option_type)` mapped to `size` or `color`; other option types go to `additional_variant_attribute` |
| `gender` / `age_group` / `material` | `female` / `adult` / a new optional `Product.material` field, described honestly (e.g. "Gold Plated Stainless Steel") | same |
| `custom_label_0..3` | category; `on_sale` or `full_price`; `new_arrival` from `is_new`; price band | same |
| `video` | optional short clips (up to 20 per item) | same |

Format money as `(Math.round(x * 100) / 100).toFixed(2) + " EGP"` so floating-point leftovers never reach Meta. Choose the ID scheme once: changing it later without `previous_id` deletes the original items, and recovering their ad learning "can take days to weeks" ([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration)).

**D2. Sale windows in UTC.**

```js
const toMetaTime = (d) => new Date(d).toISOString().slice(0, 16) + "+00:00";   // minute precision, UTC
// 20% sale, 27 Nov 2026 00:00 to 1 Dec 2026 23:59 Cairo (UTC+2 in winter):
// "2026-11-26T22:00+00:00/2026-12-01T21:59+00:00"
const saleWindow = `${toMetaTime(sale.starts_at)}/${toMetaTime(sale.ends_at)}`;
```

Include the running sale and any scheduled future sale, meaning any sale whose `ends_at` is still in the future. `getActiveSale()` in `src/services/sale.service.js` returns only the running one, so the feed needs the not-yet-ended list as well. Never send `sale_price` without the window.

**D3. Feed endpoint (the recommended first step).**

```js
// GET /meta/catalog.csv — generated live from Mongo on every request
router.get("/meta/catalog.csv", async (req, res) => {
  const items = await buildMetaItems();            // the D1 mapping, using salePriceOf()
  res.set({ "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" });
  res.send(toCsv(items));                          // quote fields containing commas; feed uses image_link
});
```

Meta's instruction is "Do not cache feed files on your server or CDN" ([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/best-practices/inventory)). Register the URL in Commerce Manager as an hourly "replace" schedule. Scheduled feeds support a basic-auth username and password if you prefer the feed not to be public ([Meta for Developers](https://developers.facebook.com/documentation/ads-commerce/catalog/guides/scheduled-feeds)).

**D4. Batch API upgrade (optional, later).**

| Item | Detail |
|---|---|
| Endpoint | `POST /v27.0/{catalog_id}/items_batch` with `item_type:"PRODUCT_ITEM"`, `allow_upsert:true`, `requests:[{method:"UPDATE", data:{…}}]` |
| Image field | `image` is an array of `{url, tag[]}`, not `image_link` |
| Limits | Up to 5,000 items per call (fewer than 3,000 recommended), payload at most 28 MB ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/catalog-batch/reference)) |
| Rate limit | 8 + 8 × log2(ad impressions + product page visits) calls per minute per catalog; error 80014 when exceeded ([Meta for Developers](https://developers.facebook.com/docs/graph-api/overview/rate-limiting)) |
| Checking a push | Store the returned `handle`; poll `check_batch_request_status?handle=…&load_ids_of_invalid_requests=true` a few minutes later |
| Triggers | Admin product, variant, image, sale and override edits, plus stock changes after orders, queue product IDs; a 5 to 10 second debounce sends one call |
| Nightly reconcile | A 03:30 Cairo `node-cron` job re-sends everything and marks items missing from Mongo out of stock; delete only after about 90 days |
| Before switching | Retire the feed; never run both on the same items |

**D5. Starter product sets.** Create these once, in Commerce Manager or via `POST /{catalog_id}/product_sets` ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/reference/product-catalog/product_sets/)).

| Set | Filter |
|---|---|
| All in stock | `{"availability":{"eq":"in stock"}}` |
| One per category | `{"and":[{"custom_label_0":{"eq":"Necklaces"}},{"availability":{"eq":"in stock"}}]}` |
| On sale | `{"custom_label_1":{"eq":"on_sale"}}` |
| New arrivals | `{"custom_label_2":{"eq":"new_arrival"}}` |
| Under 500 EGP | `{"price_amount":{"lt":50000}}` (amounts are × 100) |

**D6. Images and landing pages.** Crop small pieces tight and square at 1,080 pixels or more, and keep collages with "SALE" text burned in out of the first image slot. Convert WebP and GIF uploads to JPEG. Make sure Google Cloud Storage serves images with an `image/*` content type rather than `application/octet-stream`, which `gcsImageUpload.service.js` falls back to when it doesn't know the type. After launch, check Commerce Manager → Diagnostics and the catalog match rate weekly.

## Appendix E: Completed-order event

In the admin status handler (`PUT /admin/orders/:id/status` in `src/controllers/adminOrder.controller.js`), after the atomic update succeeds with `target === "Completed"`, send the following if `order.meta?.consent` is true.

```js
await sendCapi([{
  event_name: "OrderCompleted",
  event_time: Math.floor(Date.now() / 1000),
  event_id: `completed.${order._id}`,
  action_source: "website",                       // see note below
  event_source_url: order.meta.event_source_url,
  user_data: buildUserData({ user, order, ua: order.meta.ua, fbp: order.meta.fbp, fbc: order.meta.fbc }),
  custom_data: { currency: "EGP", value: order.total_amount, order_id: String(order._id),
                 content_type: "product", contents: items.map(i => ({ id: i.id, quantity: i.quantity })) },
}]);
```

Create a custom conversion on `OrderCompleted` in Events Manager, report on it from day one, and switch campaign optimization to it once completed orders are frequent enough. Meta requires `action_source` to be accurate ([Meta for Developers](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/server-event)). `website` reflects that the order was placed on the site, while `system_generated` is the more literal label for a back-office status change. Meta's documentation doesn't say which one can drive website-campaign optimization, so check in Events Manager after a week of data. Send nothing for Cancelled orders: there is no documented way to retract a Purchase, and how Meta handles negative-value Purchases is undocumented.

## Appendix F: Privacy implementation checklist

**F1. Banner wording.** This is a draft for translation into Arabic and review by a lawyer; CMS notes that consent may need to be in Arabic ([CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)).

> We use essential cookies to run our store. With your permission, we'd also like to use analytics cookies to understand how our site is used, and marketing technologies from Meta (Facebook/Instagram), including the Meta Pixel and Conversions API, to measure our ads and show you relevant ads. If you accept marketing, information about your visit and, if you shop or sign in, a scrambled (hashed) version of your email, phone, name and city may be sent to Meta, which processes it outside Egypt. You can change your choice at any time via "Cookie settings" at the bottom of every page. [Accept all] [Reject all] [Customise]

"Accept all" and "Reject all" must be equally prominent. Don't pre-tick any box, and don't use "by continuing to browse you agree" wording. Checkout must keep working when everything is declined. Store each choice with its version and timestamp, and attach it to the account when the shopper is signed in.

**F2. What to send to Meta, and what never to send.**

| Send (only with Marketing consent) | Never send |
|---|---|
| Event name, time and ID; page URL; product IDs; value and currency | Payment details, InstaPay references, national ID |
| Hashed email, phone (with 20), first and last name, city and governorate; country `eg`; hashed user ID | Full street address, building, floor, map pin |
| IP address, browser details, `fbp`, `fbc` | Birthday, gender, cart notes, gift messages |
| | Visit history from `visits`, or anything implying religion or health, including in event or audience names ([Meta](https://www.facebook.com/legal/businesstech)) |

**F3. Privacy policy sections to add or update** ([PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/); [GLA & Company](https://www.glaco.com/blog/a-first-look-at-egypts-personal-data-protection-executive-regulations/)).

| Section | Content |
|---|---|
| Who we are | Legal name, Egyptian address, contact email, DPO contact, PDPC licence number once issued |
| Data we collect | Account, order and delivery data, payment status, visit tracking linked to accounts, cookie IDs, marketing preferences |
| Purposes and legal basis | Orders (contract); marketing emails and Meta advertising (consent); visit analytics (consent under Analytics, pending a lawyer's view) |
| Meta | What Meta receives and why; how to opt out via Cookie settings, Facebook/Instagram ad preferences, and opt-out sites such as youronlinechoices.eu and aboutads.info, which Meta's terms cite |
| Cookies | Table of session/cart, consent, `_fbp` and `_fbc` cookies, with provider, purpose and duration |
| Recipients and transfers | Couriers, Google Cloud, Gmail, Google Sheets, Netlify, Meta; which are outside Egypt and on what basis |
| Retention | E.g. visit logs 12 months, then aggregated; consent records 3 years after last contact |
| Rights | Access, correction, withdrawal, restriction, objection; how to exercise them; the right to complain to the PDPC |
| Children | Not directed at under-15s; no collection without a guardian's consent ([GLA & Company](https://www.glaco.com/blog/a-first-look-at-egypts-personal-data-protection-executive-regulations/)) |
| Language | Arabic and English versions, stating which prevails |

**F4. Email changes (Phase 1, step 1).** Every sale email and birthday promo email gets a one-click unsubscribe link that sets an unsubscribed flag on `User`, the sender's name and address, and a clear marketing label. Change `saleAnnouncement.service.js` and `birthdayPromo.service.js` to skip anyone who hasn't opted in or has unsubscribed, and keep consent and unsubscribe records for three years ([Legal 500](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)). Login codes and order receipts are service messages, not marketing, and an unsubscribe must never block them.
