# Shopify's "Facebook & Instagram by Meta" app, and the 2025–2026 status and Egypt availability of each Meta commerce feature

Research date: 28 Nov 2026. Context: Elysian Jewelry, a handmade-jewelry brand in Egypt. It has a custom website (elysian-jewelry.com, on Netlify), not Shopify. It sells in EGP, takes cash on delivery and InstaPay, and has no card gateway. Most of its traffic comes from Instagram.

Source caveat: Meta Business Help Center pages (facebook.com/business/help/...) load their content with JavaScript and returned only page titles when fetched. Where Meta's own text could not be read, these notes use third-party pages that say they checked Meta's pages on a stated date. Each such case is flagged.

---

## Q1. What does Shopify's Facebook & Instagram app do end to end?

### Takeaway
"Facebook & Instagram by Meta" is a Shopify sales channel. It wraps Meta's own onboarding flow (Meta Business Extension, MBE) to connect five things: a business portfolio, a Page, an Instagram professional account, an ad account and a Pixel. After that it does three jobs:
- It keeps one Meta catalog in sync automatically, with changes appearing within minutes.
- It sends Pixel events and server-side Conversions API (CAPI) events at a chosen data-sharing level (Standard, Enhanced or Maximum).
- It sets up a Facebook Shop and Instagram Shopping where Meta's eligibility rules allow it.

Since 26 Aug 2025 there is no checkout on Meta. Every Shop order sends the buyer to the Shopify store to pay.

### Cited Findings
- **What it is.** It is a sales channel, listed under Sales channels and not under Apps. It "has one product catalog for Facebook Shop, Instagram Shopping, and Facebook Marketing." — [Shopify Help: Setting up Facebook and Instagram by Meta](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup)
- **Assets needed to connect.**
  - A business portfolio (Business Manager) that owns the Facebook Page. The staff member connecting it needs full control of both the portfolio and the Page.
  - An Instagram professional account that meets commerce eligibility, needed for Instagram Shopping.
  - An ad account, "might be required" for some features.
  - A Meta Pixel.
  - The business "must be in a supported country," with a link to Meta's list.
  - The myshopify.com domain cannot be linked to another business portfolio.
  - Source: [Shopify Help: Setup](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup)
- **Setup flow.** Add the channel from the Shopify App Store, then click "Start set up" on a feature. Click "Connect account", sign in to Facebook, connect the assets, accept Meta's terms, and click "Finish setup". — [Shopify Help: Setup](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup)
- **The flow underneath is Meta Business Extension (MBE).** MBE is "a popup-based tool that lets partners' users set up a Meta Pixel, a Catalog, and optionally Shops." Its default flow sets up a Pixel, Page, Ad Account and a "Catalog for dynamic ads". Other flows are:
  - SIGNALS: Pixel and CAPI events, with no catalog.
  - FEED: catalog sync only.
  - COMMERCE / COMMERCE_OFFSITE: creates a commerce account with Facebook Shop and Instagram Shopping.
  - Sources: [Meta for Developers: MBE overview](https://developers.facebook.com/docs/facebook-business-extension/fbe/overview); [MBE FAQs](https://developers.facebook.com/docs/facebook-business-extension/fbe/faqs)
  - Inference: Shopify is an MBE partner, so this is the machinery behind its channel.
- **Catalog sync.** Products start syncing after setup. "Changes to product details sync automatically and usually appear on Facebook within a few minutes." No fixed schedule is documented. — [Shopify Help: Publishing products on Facebook and Instagram](https://help.shopify.com/manual/sell-online/facebook/posting-products)
- **Product requirements for sync.** Each product must:
  - be published to the Facebook channel
  - require shipping (digital products are excluded)
  - have a return policy
  - meet Meta's title, description and image specifications
  - comply with Meta's Commerce Policy and Community Standards
  - have a Google Product Category
  - not be free
  - Source: [Shopify Help: Publishing products](https://help.shopify.com/manual/sell-online/facebook/posting-products)
- **Collections sync only for US-based stores.** Stores elsewhere must build collections by hand in Commerce Manager. — [Shopify Help: Publishing products](https://help.shopify.com/manual/sell-online/facebook/posting-products)
- **Data-sharing levels** (a Meta Pixel must be connected first):
  - **Standard:** Pixel only. Browser ad blockers can block it.
  - **Enhanced:** Pixel plus the Conversions API. "The Conversions API sends the purchase event between Shopify and Facebook servers." Customer name, location, email and phone are shared to match users.
  - **Maximum:** Pixel plus CAPI, "updated with Facebook's latest advertising technology". "Data sent from server to server can't be blocked by browser-based ad blockers."
  - The merchant must disclose this data sharing in its privacy policy.
  - Source: [Shopify Help: Facebook data sharing](https://help.shopify.com/en/manual/promoting-marketing/analyze-marketing/meta-data-sharing)
- **Checkout.** As of 26 Aug 2025, "Customers are now redirected to the online store to complete their purchase." Meta no longer handles checkout for new orders. — [Shopify Help: Setup](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup)
- **Tax change on the same date.** "Meta is no longer a marketplace tax facilitator." Merchants collect and remit tax on Facebook and Instagram orders created on or after 26 Aug 2025. — [Shopify Help: Checkout methods](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/checkout-methods)
- **Checkout options before the change.** "Checkout on Facebook and Instagram" was available only to US stores. Stores in other markets used "checkout on another website" (their own store) or "checkout with messaging". — [Shopify Help: Checkout methods (es locale, search snippet)](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/checkout-methods?locale=es); [SellOnline.ie: Checkout methods for Facebook and Instagram Shops](https://help.sellonline.ie/guides/sales-channels/facebook-and-instagram/checkout-methods-for-facebook-and-instagram-shops)
- **Advantage+ catalog ads** (formerly dynamic ads) need four things:
  - a catalog
  - a Meta Pixel (or App Events) reporting product views, add-to-carts and purchases, linked to that catalog
  - a Facebook Page
  - ideally the PRODUCT_CATALOG_SALES objective

  Shops ads are a separate product that needs a catalog connected to a shop. — [Meta for Developers: Advantage+ Catalog Ads FAQ](https://developers.facebook.com/documentation/ads-commerce/marketing-api/advantage-catalog-ads/faq); [Get Started with Advantage+ Catalog Ads](https://developers.facebook.com/docs/marketing-api/advantage-catalog-ads/get-started); [Meta Pixel for Advantage+ Catalog Ads](https://developers.facebook.com/docs/meta-pixel/get-started/advantage-catalog-ads)

### Inferences
- The Shopify channel bundles four separable pieces:
  - (a) catalog feed automation, through MBE's FEED or COMMERCE flow
  - (b) Pixel plus CAPI, through the SIGNALS flow, with the Purchase event sent server to server
  - (c) Shop creation and management, through the COMMERCE flow, which depends on the country
  - (d) ads tooling that uses (a) and (b)

  Pieces (a) and (b) do not depend on Shops. They drive Advantage+ catalog ads and conversion optimization.
- The only CAPI event Shopify documents at Enhanced and Maximum is Purchase. Browse-level events (ViewContent, AddToCart) appear to stay Pixel-based in Shopify's description.

### Gaps
- Shopify's current help pages do not describe Instagram product tagging in detail. They link to a separate Instagram Shopping page, which was not fetched.
- No official Shopify statement was found on whether its Meta channel works for marketing only (Pixel, CAPI, catalog) when the store is in a country without Shops. The setup page's "must be in a supported country" line is ambiguous.
- The exact CAPI event list Shopify sends at Maximum (purchase only, or more events) is not in the fetched page.

---

## Q2. 2025–2026 status of Facebook Shops, Instagram Shops, the Shop tab, product tagging and Checkout on Facebook/Instagram

### Takeaway
- **Shop tab:** removed from Instagram's main navigation in February 2023.
- **Country cut:** on 10 Aug 2023 Meta cut Shops, and features tied to Shops such as Instagram product tagging, to a short list of countries.
- **Checkout:** between June and early September 2025 Meta ended Checkout on Facebook/Instagram everywhere. Since then every Shop uses website checkout, and the purchase happens on the merchant's site.

As of late 2026, Shops still exist as browsing storefronts with collections, product pages and product tags, but only in about 22 countries. Egypt is not one of them (see Q3).

### Cited Findings
- **Shop tab removal.** Announced in early January 2023 and rolled out from February 2023. The navigation bar became Home, Search, Create, Reels, Profile. Adam Mosseri said shopping would remain possible in Feed, Stories, Reels and ads. — [TechCrunch, 9 Jan 2023](https://techcrunch.com/2023/01/09/instagram-is-removing-the-shop-tab-moving-reels-from-the-center-spot-in-design-overhaul-next-month/); [NBC News](https://www.nbcnews.com/tech/instagram-will-remove-shop-tab-rcna64998); [Social Media Today](https://www.socialmediatoday.com/news/Instagram-Removes-Shop-Tab-from-Main-UI/639963/)
- **2023 country restriction.** "Starting August 10, 2023 Meta restricts the number of countries that can host Facebook Shop and use features associated with Shops like product tagging on Instagram." — [Lightspeed support (search snippet; the page returned 403)](https://x-series-support.lightspeedhq.com/hc/en-us/articles/47317968593307)
- **The 2023 phase-out by region** (agency summary of Meta's "Changes to Shops" help articles; last edited 23 Jan 2024):
  - **Europe, Middle East and Africa:** Shops continued only in Denmark, France, Germany, Italy, the Netherlands, Norway, Spain, Sweden, Switzerland, the UK and Ukraine. "Shops and associated features are no longer available in other countries in Europe, the Middle East and Africa."
  - **Americas:** Brazil, Canada and Mexico kept Shops. In the rest of Latin America, Shops, product tagging and shop-visitor audiences were removed.
  - **Asia-Pacific:** Australia, India, Indonesia, Japan, South Korea, Taiwan and Thailand kept Shops.
  - **United States:** Shops without Meta checkout stopped being supported on 24 Apr 2023. Commerce Manager and Shopify shops needed checkout from 5 Jun 2023, and other partners' shops by 10 Aug 2023.
  - Source: [Glowmetrics: Changes to Meta Shops (2023)](https://glowmetrics.com/blog/everything-you-need-to-know-about-changes-to-meta-shops-june-2023/)
  - That article cites these Meta pages: [Changes to Shops: US](https://www.facebook.com/business/help/1164525704208548), [Americas outside the US](https://www.facebook.com/business/help/773761950518347), [Asia-Pacific](https://www.facebook.com/business/help/1274670466450603).
- **The 2025 checkout phase-out.**
  - Meta began moving shops from checkout on Facebook/Instagram to website checkout in June 2025. "Most shops will complete this transition by the end of August 2025." — [PPC Land](https://ppc.land/meta-phases-out-facebook-and-instagram-shops-checkout-by-august-2025/)
  - Shops connected to third-party order-management systems (Magento, Adobe Commerce Cloud) were to move later, on an unspecified date. — [PPC Land](https://ppc.land/meta-phases-out-facebook-and-instagram-shops-checkout-by-august-2025/)
  - BigCommerce: Meta "will discontinue Checkout on Facebook/Instagram on September 4, 2025." Merchants must set a checkout URL in Commerce Manager, described as "a new requirement for continuing to sell through Meta platforms." "There are no transaction fees imposed by Meta for orders completed on your own website." — [BigCommerce blog](https://www.bigcommerce.com/blog/updates-to-meta-shops-checkout-for-bigcommerce/)
  - Shopify gives 26 Aug 2025 as its cutover date. — [Shopify Help: Setup](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup)
  - The dates differ by platform (26 Aug, "end of August" and 4 Sep 2025). Treat the change as complete by early September 2025.
- **What was discontinued in Commerce Manager with checkout:**
  - payment processing
  - order management, history downloads and bulk management for new orders
  - the Commerce Manager Inbox
  - chargeback and dispute visibility
  - the Shops ads conversion location "Website and shop", replaced by "Website"
  - Shops ads events other than Purchase: View content, Add to cart and Initiate checkout were removed
  - the Meta purchases, Meta checkouts initiated and Meta purchase conversion value metrics

  Sources: [PPC Land](https://ppc.land/meta-phases-out-facebook-and-instagram-shops-checkout-by-august-2025/); [Outfeed, checked against Meta Help on 2 Oct 2026](https://outfeed.ai/blog/facebook-commerce-manager/)
- **What remains (late 2026).**
  - "Since September 2025, every Shop uses website checkout."
  - Storefronts, collections and product pages stay on Facebook and Instagram.
  - Outfeed cites Meta's article [Changes to Shops and checkout](https://www.facebook.com/business/help/1314349509894768).

  Sources: [Outfeed (2 Oct 2026)](https://outfeed.ai/blog/facebook-commerce-manager/); [PPC Land](https://ppc.land/meta-phases-out-facebook-and-instagram-shops-checkout-by-august-2025/)
- **Conflicting Meta pages.** One secondary source notes that Meta's eligibility page still says "Checkout on Facebook and Instagram is currently only supported in the United States." Meta's newer checkout article supersedes it. — [search summary of awarexone/outfeed coverage](https://www.awarexone.com/research/instagram-shopping-not-approved)
- **Product tagging on Instagram (late 2026).**
  - It still exists, but only through an eligible Commerce Manager catalog or shop.
  - Limits: up to 20 products per feed post, 20 tags across a carousel, and product stickers on image Stories only.
  - Reels tagging reportedly "applies only to legacy shops catalogues."

  Source: [Kanal: How to sell on Instagram (updated 7 Nov 2026; Meta pages read 11 Oct 2026)](https://getkanal.com/blog/how-to-sell-on-instagram). Secondary source, and the Reels claim was not verified against Meta.
- **Tagging is not supported for Creator accounts.** The API field `shopping_product_tag_eligibility` returns false for accounts without an Instagram Shop. — [Meta for Developers: Instagram Product Tagging](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-facebook-login/product-tagging)

### Inferences
- In 2026 Meta "Shops" are a discovery layer: a storefront, product detail pages and tags whose "Buy" sends the shopper to the merchant's site. Meta no longer processes orders, payments, returns or disputes.
- For an eligible merchant, the practical value of a Shop is now product tags plus a browsable catalog inside Instagram and Facebook. The transaction is no longer part of it.

### Gaps
- Meta's own text for "Changes to Shops and checkout" (business/help/1314349509894768) could not be fetched. The dates come from Shopify, BigCommerce and trade press.
- No Meta newsroom post announcing the 2025 checkout change was found. Coverage relies on partner notices and trade press.
- The current Shop tab state (any entry point to a shopping feed in Instagram in 2026) was not confirmed beyond the 2023 removal.

---

## Q3. Is Egypt a supported market for Shops, Instagram Shopping/tagging and Meta checkout? Is EGP supported? What still works?

### Takeaway
No. Egypt has not been a supported Shops market since the 10 Aug 2023 restriction removed Shops "and associated features" from every Middle East and Africa country except Ukraine. Instagram product tagging went with it. Egypt does not appear in any tier of Meta's late-2026 list (full, open beta or limited), and neither does any other MENA country, including the UAE and Saudi Arabia. Meta checkout no longer exists anywhere.

These still work from Egypt, and none of them needs a Shop:
- Meta Pixel and the Conversions API
- a catalog in Commerce Manager
- Advantage+ catalog ads to the website, which need a catalog, Pixel and Page
- an ad account billed in EGP

### Cited Findings
- **Meta's supported-countries list as of October 2026** (Meta's page [Supported Countries for Shops on Facebook and Instagram](https://www.facebook.com/business/help/549256849084694), as reported by two independent secondary sources):
  - **Full Shops and Shops ads:** United States, excluding US territories.
  - **Open beta** (some sellers may lack features): Canada; Brazil and Mexico; Denmark, France, Germany, Italy, the Netherlands, Norway, Spain, Sweden, Switzerland and the UK; Australia, India, Japan, South Korea, Singapore, Taiwan and Thailand.
  - **Limited Shops, no Shops ads:** Ukraine and Indonesia.
  - **Egypt and the Middle East:** "Neither appears in any tier."
  - Sources: [Outfeed (checked 2 Oct 2026)](https://outfeed.ai/blog/facebook-commerce-manager/); [Kanal (Meta pages read 11 Oct 2026)](https://getkanal.com/blog/how-to-sell-on-instagram)
- **Being located in a supported market is an eligibility requirement.** "The Facebook Page or Instagram professional account must be located in one of our supported markets to use Facebook Commerce surfaces." — [Meta Commerce Eligibility Requirements (quoted in search summary)](https://www.facebook.com/business/help/1627591223954487)
- **Travel can matter.** If you are temporarily outside a supported country, you may lose the ability to tag products on Instagram until you return. — [Search summary of the onesol/kanal coverage of Meta's page](https://onesol.io/blog/instagram-shop-not-approved)
- **Egypt and the 2023 restriction.** In Europe, the Middle East and Africa, Shops and associated features were "no longer available in other countries" beyond the 11 listed, and Egypt was not among them. Shoppers in the EEA, Switzerland and the UK could still see shops located elsewhere; no similar viewer exception is described for MENA. — [Glowmetrics summary of Meta's 2023 EMEA article](https://glowmetrics.com/blog/everything-you-need-to-know-about-changes-to-meta-shops-june-2023/)
- **Egypt's history before 2023.** Instagram's updated commerce eligibility requirements "will go into effect on July 9 in Egypt, Algeria, UAE, Lebanon and Saudi Arabia" (article dated 24 Jun 2020). This indicates Instagram Shopping was available in Egypt from about 2020 until the 2023 cut. — [Images RetailME, 24 Jun 2020](https://imagesretailme.com/latest-news/instagram-expands-shopping-feature)
- **The earlier MENA launch (28 Apr 2019)** covered only Saudi Arabia, the UAE and Lebanon, and only for managed businesses with dedicated Facebook sales teams. Egypt was not named. — [MENAbytes](https://www.menabytes.com/instagram-shopping-tags-mena/); [Images RetailME](https://www.imagesretailme.com/instagram-launches-shopping-tags-in-ksa-uae-lebanon/)
- **Conflicting low-quality source.** One country-table site labels Egypt "Limited (business verification delays)" for Instagram Shopping. It cites no Meta source and no check date, and it contradicts the two sources that report Meta's tier list. Treat it as unreliable. — [mbial.com (Nov 2026)](https://mbial.com/instagram-shopping-availability-by-country/)
- **Features that do not depend on country:**
  - Anyone can create a catalog without a shop.
  - Commerce Manager can be used for catalog management.
  - "Product tags for ads and boosted posts: Meta says these don't require a shop."
  - Shops and Shops ads do need eligibility and a supported country.
  - Source: [Outfeed (2 Oct 2026)](https://outfeed.ai/blog/facebook-commerce-manager/)
- **Ad tagging was not tested.** A 2023 comment noted that Meta's docs suggest product tagging in Instagram ads still worked outside Shops countries, but the commenter had not tested it. — [Glowmetrics comments](https://glowmetrics.com/blog/everything-you-need-to-know-about-changes-to-meta-shops-june-2023/), citing [Meta: product tags in ads](https://www.facebook.com/business/help/953630345801994)
- **Advantage+ catalog ads** need a catalog, Pixel or App Events with standard events, a Page and the catalog-sales objective. No Shop requirement is listed; Shops ads need a shop. — [Advantage+ Catalog Ads FAQ](https://developers.facebook.com/documentation/ads-commerce/marketing-api/advantage-catalog-ads/faq); [Get Started](https://developers.facebook.com/docs/marketing-api/advantage-catalog-ads/get-started)
- **EGP is a supported ad-account currency.** It appears in the Marketing API currency table, offset 100. — [Meta for Developers: Currency codes](https://developers.facebook.com/docs/marketing-api/currencies)
- **EGP billing details (press, Apr 2025).**
  - Facebook began accepting payment in Egyptian pounds.
  - Switching currency means creating a new ad account; the old one is closed.
  - Source: [CairoScene](https://cairoscene.com/Business/Facebook-now-Accepts-Payments-in-Egyptian-Pounds)
  - A vendor (nsave) says Meta adds 14% VAT to Egyptian ad accounts without a Tax Registration Number and Unique ID. — [nsave](https://www.nsave.com/article/pay-for-facebook-google-ads-from-egypt) (vendor claim, not verified with Meta)
- **Meta checkout:** none in any country since about September 2025 (see Q2). It was only ever available in the US. — [Shopify Help](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup); [PPC Land](https://ppc.land/meta-phases-out-facebook-and-instagram-shops-checkout-by-august-2025/)

### Inferences
- For Elysian, with its Page and Instagram account based in Egypt:
  - **Cannot be used:** a Facebook Shop or Instagram Shop, organic Instagram product tags in posts, Reels or Stories (these need Shop eligibility), and Shops ads.
  - **Can be used:** a catalog with prices in EGP, Advantage+ catalog ads (carousel and collection ads built from the catalog that link to elysian-jewelry.com product pages), Pixel and CAPI for conversion optimization and retargeting, and possibly product tags in ads (unverified for Egypt).
- **EGP in the catalog.** EGP is supported as an ad-account currency. Catalog prices take ISO 4217 codes in the "price" field, so "EGP" should be valid. This was not directly confirmed from a Meta catalog spec page in this session.
- **A Shopify store would not help.** A Shopify store owned by an Egyptian business would face the same Meta country restriction. The Shopify channel's Shop features would be unavailable, and its value would shrink to catalog sync plus Pixel/CAPI, which a custom site can reproduce.
- **A UAE entity would not help either.** No MENA country is on the current list.

### Gaps
- Meta's own supported-countries page could not be fetched (it renders with JavaScript). The tier list rests on two secondary sources that agree with each other: Outfeed (2 Oct 2026) and Kanal (Oct/Nov 2026).
- No Meta page was found that states outright whether product tags in ads work for advertisers located in Egypt.
- No Meta catalog-spec page was fetched to confirm EGP as a catalog price currency; this is inferred from ISO 4217 and the ad-account currency list.
- Whether a Shop is determined by business-portfolio country, Page country or Instagram account country was not confirmed beyond the quote that the "Page or Instagram professional account must be located in" a supported market.

---

## Q4. Requirements and eligibility: commerce policies, business verification, domain verification on Netlify, website requirements, jewelry restrictions, account standing

### Takeaway
Shops eligibility (moot for Egypt, but relevant if Meta adds markets) has five requirements:
1. comply with Meta's policies
2. sell from your own website, with direct purchase possible there
3. be in a supported country
4. have an established, authentic presence
5. be accurate, with clear refund and return policies

Domain verification is root-domain only. It can be done by DNS TXT record (Netlify DNS supports TXT), by a meta tag in the home page `<head>`, or by an HTML file at the site root. No jewelry-specific prohibition was found in Meta policies. Business verification in Egypt typically needs a current commercial registration and tax card with matching name and address, per third-party guides.

### Cited Findings
- **The five commerce eligibility requirements:**
  1. Follow Meta's policies, for both the Facebook account and Page or the Instagram professional account.
  2. Sell from your own website, with listings available for direct purchase there.
  3. Be in a supported country.
  4. Be established, with an authentic presence that may include a sufficient follower base.
  5. Be accurate: no misleading prices or availability, and easy-to-find refund and return policies.

  Sources: [Outfeed summary of Meta's Commerce Eligibility Requirements](https://outfeed.ai/blog/facebook-commerce-manager/); Meta page: [business/help/1627591223954487](https://www.facebook.com/business/help/1627591223954487)
- **Rejections.** Meta can reject accounts that lack an established presence, are restricted, or fail seller policies. — [Shopify Help: Setup](https://help.shopify.com/en/manual/online-sales-channels/facebook-instagram-by-meta/setup)
- **Shop domain.** Sellers give Meta the single domain they sell through, and Meta may ask them to verify it. — [Outfeed](https://outfeed.ai/blog/facebook-commerce-manager/)
- **Checkout URL.** Since the 2025 change, merchants must give a checkout URL in Commerce Manager. BigCommerce's example: `/checkout?action=buy&order_source=facebookshop`. — [BigCommerce](https://www.bigcommerce.com/blog/updates-to-meta-shops-checkout-for-bigcommerce/)
- **Domain verification methods (Meta developer docs).** Use one of three:
  - **DNS TXT record:** copy the TXT value from the DNS Verification tab, add it at the DNS host, then click Verify.
  - **HTML file upload:** put the file in the site's root directory and leave it there, since it may be re-checked.
  - **Meta tag:** add it to the home page `<head>`, confirm it shows in the page source, click Verify, and leave it in place.
  - Only a root domain can be verified.
  - Source: [Meta for Developers: Verifying your Domain](https://developers.facebook.com/docs/sharing/domain-verification/verifying-your-domain)
- **Removing the token later.** IONOS says the token can be removed after verification, which conflicts with Meta's advice to keep it. — [IONOS](https://www.ionos.com/digitalguide/domains/domain-tips/facebook-domain-verification/)
- **Netlify DNS.** To add a record: Team dashboard → DNS → select the domain's DNS zone → "Add new record" at the bottom of the records list. TXT records hold up to 255 characters. Propagation may take a few hours. — [Netlify Docs: DNS records](https://docs.netlify.com/manage/domains/configure-domains/dns-records/)
- **Where to verify in Meta.** Some sources say Business settings; others say Brand Safety & Suitability → Domains. — [search summary across namesilo/IONOS/Buffer guides](https://www.namesilo.com/blog/en/dns/how-to-verify-domain-ownership-for-meta-business-manager)
- **Business verification documents in Egypt** (third-party guidance, not Meta's text):
  - an updated commercial registration showing business name, address and phone — [Unifonic](https://docs.unifonic.com/docs/verifying-your-facebook-business-account)
  - accepted document types in general: business registration or license, a government tax document, and a bank statement in the business name — [Beon (Jul 2025)](https://beon.chat/en/blog-detail/accepted-documents-for-verifying-business-activity-on-meta)
  - the business name and address must match exactly across all documents — [ChatArchitect](https://support.chatarchitect.com/books/general-information/page/documents-required-for-verification-in-facebook-business-manager/export/html)
  - common rejection reasons are mismatched registration numbers and scanned copies where originals are required — [360dialog](https://docs.360dialog.com/docs/resources/meta-business-verification)
- **Jewelry.** No jewelry-specific rule was found:
  - Meta's Restricted Goods standard bars weapons, with "knuckle rings" as an example of a weapon-type item. — [Meta Transparency: Restricted Goods and Services](https://transparency.meta.com/policies/community-standards/restricted-goods-services/)
  - The Prohibited Commercial Practices standard bars fake giveaways that promise "consumer goods (such as electronics, vehicles, or jewelry)" in exchange only for personal or financial information. — [Meta Transparency: Prohibited Commercial Practices](https://transparency.meta.com/policies/community-standards/prohibited-commercial-practices/)
- **Instagram Shopping account type.** It needs an Instagram business (professional) account; Creator accounts are not supported for tagging. — [MBE FAQs](https://developers.facebook.com/docs/facebook-business-extension/fbe/faqs); [Instagram Product Tagging API](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-facebook-login/product-tagging)

### Inferences
- **For Elysian today**, the requirements that matter are the ones for ads and signals:
  - a business portfolio that owns the Page and Instagram account
  - an ad account, which can bill in EGP
  - a Pixel with CAPI
  - domain verification of elysian-jewelry.com (a DNS TXT record in Netlify DNS is simplest if Netlify hosts the DNS)
  - optionally, business verification

  The Shops-only requirements (supported country, a checkout URL) do not apply because Egypt is ineligible.
- **Cash on delivery and InstaPay.** Meta's requirement 2 ("listings available for direct purchase" on your website) does not specify a payment method in the text found. A COD/InstaPay order flow on elysian-jewelry.com appears compatible in principle, but this is unconfirmed (see Gaps).
- **Product data.** Handmade jewelry should fall under the normal "Apparel & Accessories > Jewelry" Google Product Category, which Shopify requires and Meta catalogs accept. No category restriction surfaced. Ad copy should avoid giveaway-for-data mechanics, given the Prohibited Commercial Practices rule.

### Gaps
- Meta's verbatim Commerce Policies page (the list of prohibited and restricted items for commerce listings) was not fetched. Jewelry made with regulated materials (e.g., ivory, certain animal parts, precious-metal bullion) may have rules not captured here.
- No official Meta list of accepted business-verification documents for Egypt specifically was found. The points above are third-party.
- It was not confirmed whether business verification is mandatory for domain verification, catalog creation or Advantage+ catalog ads. Typical practice is that it is not mandatory for these but is recommended; this is unverified.
- No source addressed whether cash on delivery satisfies "direct purchase on your website" for Shops eligibility.

---

## Q5. What can a custom-website business replicate without Shopify?

### Takeaway
Meta Business Extension, the popup onboarding Shopify uses, is available only to approved (whitelisted) platform partners, and its Shops/commerce flows are a closed beta. A one-off custom site like elysian-jewelry.com cannot realistically use MBE.

The same result can be built by hand in Business Settings, Events Manager and Commerce Manager:
1. Create a business portfolio and connect the Page, Instagram account and ad account.
2. Install the Pixel and send server-side CAPI events from the Node backend (this replaces Shopify's "Maximum" data sharing).
3. Create a catalog in Commerce Manager, fed by a scheduled data-feed URL or the Catalog Batch API (this replaces Shopify's automatic sync).
4. Verify the domain.
5. Run Advantage+ catalog ads.

The only parts of Shopify's channel that cannot be replicated (Shop, organic tagging) are also unavailable to Shopify merchants in Egypt.

### Cited Findings
- **MBE is partner-only.** "Your app must be whitelisted to have approval to use the Meta Business Extension." "Commerce/Shops onboarding flows are currently only available to select partners in a closed beta." — [Meta for Developers: MBE FAQs](https://developers.facebook.com/docs/facebook-business-extension/fbe/faqs)
- **MBE flows.**
  - A Pixel and CAPI flow is recommended for partners that host websites.
  - The FEED flow is for partners with catalog capabilities but no website hosting.
  - After onboarding, partners receive asset IDs such as page_id, ig_profile_id, pixel_id and catalog_id.
  - Commerce partners must upload all of a seller's products.

  Sources: [MBE overview](https://developers.facebook.com/docs/facebook-business-extension/fbe/overview); [MBE Get Started](https://developers.facebook.com/docs/facebook-business-extension/fbe/get-started); [Pixel/CAPI onboarding](https://developers.secure.facebook.com/docs/marketing-api/fbe/fbe2/get-started/pixel-capi-onboarding)
- **Catalog integration for partners.** Meta's Commerce Platform docs cover catalog integration. — [Meta for Developers: Catalog Integration](https://developers.facebook.com/documentation/ads-commerce/commerce-platform/partners/catalog-integration)
- **Catalogs and Commerce Manager are open to anyone.** "Anyone can create one without a shop." — [Outfeed](https://outfeed.ai/blog/facebook-commerce-manager/), citing Meta: [Create a catalog](https://www.facebook.com/business/help/1275400645914358) and [About Commerce Manager](https://www.facebook.com/business/help/2371372636254534)
- **Advantage+ catalog ads setup.** The Pixel base code must be installed and must track the standard events (view, add to cart, purchase). The events' product IDs must match the catalog the Pixel is linked to. A Facebook Page is required. — [Meta Pixel for Advantage+ Catalog Ads](https://developers.facebook.com/docs/meta-pixel/get-started/advantage-catalog-ads); [Advantage+ Catalog Ads FAQ](https://developers.facebook.com/documentation/ads-commerce/marketing-api/advantage-catalog-ads/faq)
- **What Shopify's data-sharing levels map to:**
  - Standard is Pixel only.
  - Enhanced and Maximum add CAPI, sending Purchase server to server with customer name, location, email and phone for matching.

  A custom backend can reproduce this by sending CAPI events directly. — [Shopify Help: data sharing](https://help.shopify.com/en/manual/promoting-marketing/analyze-marketing/meta-data-sharing)
- **Other platforms.** Webflow and other non-Shopify platforms document syncing products to Meta Catalog Manager, which shows catalog sync is not Shopify-specific. — [Webflow Help: Sync products to Facebook Catalog Manager](https://help.webflow.com/hc/en-us/articles/33961355304851)

### Inferences
- **Manual replication plan for Elysian**, mapped to Shopify's features:
  1. **Onboarding (MBE popup):** Business Settings. Create or confirm the business portfolio, add the Page, Instagram professional account and ad account (EGP currency), and assign people.
  2. **Catalog sync:** In Commerce Manager, create an E-commerce catalog. Feed it one of two ways:
     - (a) a scheduled feed: an XML/CSV/TSV URL served by the backend, e.g. `/feeds/meta-catalog.xml`, fetched hourly or daily
     - (b) the Catalog Batch API, called whenever products change, which is the closest match to Shopify's "within minutes"

     Include id, title, description, availability, condition, price ("X EGP"), link, image_link, brand and google_product_category.
  3. **Pixel plus CAPI ("Maximum"):** Install the Pixel on the site, and send ViewContent, AddToCart, InitiateCheckout and Purchase events with `content_ids` that match the catalog IDs. Send the same events from the server through CAPI with hashed email and phone, and use a shared `event_id` so Meta can deduplicate browser and server copies. Because orders are cash on delivery or InstaPay, consider firing Purchase when the order is placed, and optionally a custom event on delivery or confirmation.
  4. **Domain verification:** Add a DNS TXT record in Netlify DNS (or a meta tag in the site `<head>`).
  5. **Ads:** Run Advantage+ catalog ads with the catalog-sales objective, retargeting product viewers and prospecting, with clicks landing on elysian-jewelry.com product pages.
  6. **Shop:** Skip it. Egypt is not eligible (Q3).
- **Shopify gives no advantage in Egypt.** Moving to Shopify would add automation for steps 2 and 3, but would unlock no extra Meta commerce surface, because the Shop and tagging restrictions follow the merchant's country, not the platform.

### Gaps
- Meta's current catalog-feed spec (required fields, the scheduled-feed refresh frequencies available, the EGP price format) and the Catalog Batch API page were not fetched in this session. The field list above is from general knowledge and should be checked against Meta's catalog spec.
- The CAPI implementation details (required parameters, event deduplication via `event_id`) are from general knowledge and were not re-verified against Meta's CAPI docs here.
- No official Meta guidance specifically for "custom platform" single merchants (as opposed to platform partners) was found. Events Manager's "partner integrations" cover named platforms only; a custom site uses manual Pixel installation and direct CAPI. This is unverified in this session.
