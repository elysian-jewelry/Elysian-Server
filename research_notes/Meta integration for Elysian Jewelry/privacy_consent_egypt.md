# Privacy, Consent and Legal Requirements for Sending Elysian Jewelry Data to Meta (Pixel + Conversions API)

Research date: 28 November 2026. Scope: an Egypt-based online jewelry shop (elysian-jewelry.com, customers mostly in Egypt) sharing website events and hashed customer data (email, phone, first/last name, city) with Meta for ad measurement and targeting. These notes are not legal advice. Several points below need an Egyptian lawyer's judgment; they are flagged.

Source-quality note: the official Arabic text of Law 151/2020 and of the Executive Regulations prevails over every English summary cited here. Most cookie-specific commentary on Egypt comes from consent-management vendors, not Egyptian law firms. Two law-firm pages (Al Tamimi, Kennedys) and the DLA Piper country page could not be fetched (redirect / 403 / 526 errors), so they are cited only via search-result titles where relevant.

---

## Q1. Egypt PDPL (Law 151/2020): key obligations, Executive Regulations status, enforcement, small-business thresholds

### Takeaway
The Executive Regulations were issued as Ministerial Decree No. 816 of 2025 dated 1 November 2025 (copies only circulated from about 25 December 2025), which started a one-year grace period that ended on 31 October / 1 November 2026. The law is therefore enforceable now, though as of late November 2026 no public PDPC enforcement decision has been found. Key obligations for Elysian: express consent as the default basis, a PDPC licence (with a separate cross-border-transfer licence/permit and an electronic-marketing licence), DPO appointment for legal persons, 72-hour breach notification, and fines of EGP 100,000 up to EGP 5,000,000. There is no small-business exemption from the obligations; there is reportedly only a licence-fee exemption for databases of 100,000 records or fewer.

### Cited Findings

**Law 151/2020 basics**
- Law No. 151 of 2020 was published in the Official Gazette on 17 July 2020 and took effect 15 October 2020. — [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026)
- The law applies to Egyptians and non-Egyptians, inside or outside Egypt, where the data concerns individuals residing in Egypt. — [Andersen Egypt summary](https://eg.andersen.com/translation-law-151-2020/); a foreign-hosted platform with Egyptian users is in scope even without a local entity — [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026)
- Art. 2: personal data may not be collected, processed or disclosed without the data subject's "express consent" unless the law authorises it. Data subjects have rights to access, correct, withdraw consent, restrict processing, be notified of breaches, and object. — [Unofficial translation by Youssry Saleh & Partners, Legal 500, 19 Aug 2026](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- Art. 3: data must be collected for lawful, specified purposes disclosed to the data subject, kept accurate and secure, and not retained longer than necessary. — [same translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- Art. 6: processing is lawful where the data subject consents for specified purposes, or where needed for a contract, a legal obligation, a court order, or the controller's legitimate interests where these do not override the data subject's rights. — [same translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- Sensitive data includes health, biometric, financial, religious, political and security-status data, and "children's data are considered Sensitive Personal Data." — [same translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation). For children under 15, processing requires "explicit written consent from the child's legal guardian" (Exec. Regs Art. 15). — [GLA & Company](https://www.glaco.com/blog/a-first-look-at-egypts-personal-data-protection-executive-regulations/)
- Arts. 4–5: controllers and processors must keep data accurate, secure and purpose-limited, maintain processing records, and obtain a Licence or Permit from the Centre. — [Legal 500 translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- Arts. 8–9: legal persons must appoint and register a specialised data protection officer who oversees compliance, handles data-subject requests and reports breaches. — [Legal 500 translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- Art. 14: transfer to a foreign state requires a level of protection not lower than Egypt's and a Licence or Permit from the Centre. Art. 15: with the data subject's express consent, transfer to a state without equivalent protection is allowed in listed situations (e.g., medical emergencies, legal claims, contract performance, international agreements). — [Legal 500 translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation); Lex Council paraphrases Art. 15's exceptions as "consent, vital interests, contract performance, judicial cooperation, public interest, and international agreements" and notes "the Centre can still refuse" — [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026)
- Arts. 17–18 (electronic direct marketing): prior consent, sender identification, a valid contact address, a marketing label, an easy opt-out; senders must keep to the stated purpose, not disclose contact details, and keep consent records for three years. — [Legal 500 translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- Art. 26: the Centre issues Licences and Permits for data handling, electronic marketing, sensitive data, visual surveillance in public places, and cross-border transfers. — [Legal 500 translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- Issuing law Art. 6: entities must comply within one year of the date the Executive Regulations are issued. — [Legal 500 translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)

**Executive Regulations: status and dates**
- Issued under "Ministerial Decision No. 816/2025" on 1 November 2025, "publicly available from 25 December 2025"; the PDPC released accompanying guidelines. — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)
- Issued by the Minister of Telecommunications and Information Technology as Decree No. 816 of 2025 on 1 November 2025. — [Baker McKenzie, Oct 2026](https://www.bakermckenzie.com/en/insight/publications/2026/10/egypt-personal-data-protection-law-update); [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026)
- Conflict: GLA & Company cites it as "Decision No. 81 of 2025" (likely a typo given three other sources say 816) — [GLA & Company](https://www.glaco.com/blog/a-first-look-at-egypts-personal-data-protection-executive-regulations/). A search summary attributed a "Prime Ministerial Decree" description to one firm, contradicting the ministerial-decree description of the others; I could not fetch that page to verify.
- Grace period end: "expires on 31 October 2026" — [Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/2026/10/egypt-personal-data-protection-law-update); "Full enforcement: 31 October 2026" — [Clyde & Co, Jan 2026](https://www.clydeco.com/en/insights/2026/01/egypt-regulatory-update-on-data-privacy); "until 1 November 2026" — [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026); CMS says a strict reading gives 1 November 2026 but the PDPC "might instead treat the period as running to the end of 2026" — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)
- In October 2026 the PDPC launched a licensing portal to "receive and process applications for accreditation, licenses, and permits"; creating a profile requires Digital Egypt authentication linked to an Egyptian National ID; foreign controllers should appoint a local representative to apply. No extension of the grace period was mentioned. — [Baker McKenzie, Oct 2026](https://www.bakermckenzie.com/en/insight/publications/2026/10/egypt-personal-data-protection-law-update)

**Licensing, fees, thresholds**
- General licences for controllers/processors, usually valid three years; supplementary permits for cross-border transfers, electronic direct marketing and visual surveillance; review takes 90 working days after a complete application; fees depend on activity type and data volumes. — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)
- "Entities holding 1 to 100,000 records are exempt from licence fees (Art. 19)"; separate licences for direct electronic marketing (Art. 28); the transfer licence fee is "set at 50% of the controller/processor license fee." — [GLA & Company](https://www.glaco.com/blog/a-first-look-at-egypts-personal-data-protection-executive-regulations/)
- Recording Law states the fee-exemption threshold is 100,000 records or fewer but that such entities still need the licence or permit (as reported by PPC Land). — [PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/); Clyde & Co: "Smaller databases are exempt from some fees. No specific thresholds are given." — [Clyde & Co](https://www.clydeco.com/en/insights/2026/01/egypt-regulatory-update-on-data-privacy)
- Lex Council says the fee schedule "is still being finalised" and gives no EGP amounts. — [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026)

**Consent standard, DPO, breach (Executive Regulations)**
- Valid consent must be "explicit, informed, specific and freely given," requested granularly through prominent affirmative-action interfaces, easily withdrawable, with records of how and when it was obtained; consent is unsuitable where access to a service is conditioned on it. Written-form consent for sensitive and children's data; CMS also notes "Consent must be in Arabic" (in the bullet on sensitive/children's data, so the general scope is unclear). — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)
- DPO: mandatory for legal entities, registered in a PDPC registry with a unique code, qualification/exam requirements, annual reporting. — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins); the legal representative must register the DPO and notify the Centre at least 15 days before ending the DPO relationship (Art. 10). — [GLA & Company](https://www.glaco.com/blog/a-first-look-at-egypts-personal-data-protection-executive-regulations/)
- Conflict on who can be DPO: Lex Council says the DPO must be an employee of the Egyptian entity and a group DPO abroad does not satisfy this — [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026); the PDPC compliance checklist (as reported) says the DPO may be an existing employee, a new hire, or an external consultant, and may hold other duties if independence is upheld and the PDPC approves — [PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/)
- Breach notification: to the PDPC within 72 hours of awareness; to affected individuals within three (working) days of the PDPC notification. — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins); [Clyde & Co](https://www.clydeco.com/en/insights/2026/01/egypt-regulatory-update-on-data-privacy)
- Electronic direct marketing requires prior consent, sender identification, free simple opt-out, and a specific licence; a "soft opt-in" for existing customers is recognised during the grace period. — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)

**Penalties (Law 151/2020, unofficial translation)**
- Art. 36: collection/disclosure without consent: EGP 100,000–1,000,000; if for benefit or to cause harm, at least six months' imprisonment and/or EGP 200,000–2,000,000.
- Art. 37: refusing data-subject rights: EGP 100,000–1,000,000; collecting without meeting Art. 3 conditions: EGP 200,000–2,000,000.
- Art. 38: breaching controller/processor duties (Arts. 4, 5, 7): EGP 300,000–3,000,000.
- Art. 39/40: legal representative's / DPO's failures: EGP 200,000–2,000,000 (negligent DPO failure EGP 50,000–500,000).
- Art. 42: breaching cross-border rules (Arts. 14–16): at least three months' imprisonment and/or EGP 500,000–5,000,000.
- Art. 43: breaching electronic-marketing rules: EGP 200,000–2,000,000.
- Art. 45: licence/permit breaches (incl. operating without a required licence): EGP 500,000–5,000,000.
- Art. 47: the person actually managing a legal person faces the same penalties if they knew of the breach and their managerial failure contributed. Art. 48: convictions published; penalties double on repeat. Art. 49: settlement possible. — all from [Legal 500 translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- Other summaries give different bands (e.g., a Cabinet statement of LE 100,000–1 million and at least one year's imprisonment) — [Cairo Governorate news, 2020](https://cairo.gov.eg/en/news/news-eng/2020/7260242771de40dc8da04b1a0def6ac6); Clyde & Co summarises fines as "EGP 200,000 to EGP 5 million" — [Clyde & Co](https://www.clydeco.com/en/insights/2026/01/egypt-regulatory-update-on-data-privacy)

**Enforcement status**
- PDPC investigators "now have judicial authority, including the right to inspect electronic records and assess compliance on site." — [Clyde & Co](https://www.clydeco.com/en/insights/2026/01/egypt-regulatory-update-on-data-privacy); enforcement tools include on-site inspections, information requests, suspension of processing, with Economic Courts having jurisdiction. — [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026)
- As of October 2026, the PDPC had issued no cookie-specific guidance or enforcement decisions (vendor source). — [Kukie](https://kukie.io/blog/cookie-consent-egypt-privacy-law); a search snippet from a legal-research site said the PDPC "has not issued an enforcement decision under Law No. 151 of 2020" — [LawLab Africa](https://research.lawlab.africa/egypt/) (snippet only; not fetched)

### Inferences
- Status line to use in the report: "Executive Regulations issued 1 Nov 2025 (Ministerial Decree 816/2025, circulated late Dec 2025); one-year grace period ended 31 Oct / 1 Nov 2026; PDPC licensing portal live since Oct 2026; enforcement powers now active but no public enforcement decisions found as of 28 Nov 2026."
- Elysian (if a company) is in the "legal person" category and therefore needs a DPO, a controller licence (likely fee-exempt if under 100,000 records, but still an application), and supplementary permits for (a) cross-border transfer and (b) electronic marketing. Cross-border applies not only to Meta but to any non-Egyptian hosting (CMS: transfers "including cloud environments" need a licence) — e.g., if the Elysian server/database runs on a foreign cloud.
- The repo history shows Elysian sends "sale emails" to customers (commit 15ff53a). That is electronic direct marketing under Arts. 17–18: needs prior opt-in, opt-out link in every email, sender identity/address, "marketing" labelling, three-year consent records, and the e-marketing licence. This is adjacent to the Meta question but carries its own EGP 200,000–2,000,000 exposure.
- "Hashed" email/phone/name/city are still personal data under PDPL: the definition covers persons identifiable "directly or indirectly," and the whole purpose of hashing for Meta is to match the record to an identified Meta account.
- There is a doctrinal tension between Art. 2 (express consent unless the law authorises otherwise) and Art. 6 (which lists contract and legitimate interests). For ad tracking and sharing with Meta, which is neither necessary for the contract nor clearly expected by the customer, consent is the safe basis.

### Gaps
- Could not read the official Arabic Executive Regulations text or the PDPC's own site; the decree number, the issuing authority (ministerial vs. prime-ministerial) and the exact grace-period end date rest on law-firm summaries that slightly conflict.
- No EGP fee schedule found; data-subject request response deadlines under the Executive Regulations not found.
- Whether a sole proprietorship (natural person) rather than a company must appoint a DPO was not confirmed; Art. 8 refers to legal persons.
- No public record of any PDPC fine or enforcement decision found; whether the PDPC will informally extend leniency to the end of 2026 is unknown.
- Whether the PDPL "financial data" sensitive category could cover order values/purchase history (relevant for a high-value jewelry shop) was not resolved; ask a lawyer.

---

## Q2. Does PDPL require opt-in consent for marketing cookies/pixels and for the transfer to Meta? Practical consensus

### Takeaway
Yes, in practice. PDPL has no standalone cookie rule, but its default of "express consent," the Executive Regulations' consent standard (explicit, granular, affirmative, recorded), and the PDPC's own compliance checklist (as reported in Sept 2026: non-essential trackers including pixels "disabled by default and only activated after obtaining the user's explicit, informed consent") point to an opt-in banner before loading the Meta Pixel. Sending data to Meta is also a cross-border transfer needing a PDPC transfer licence/permit and, under Art. 15, express consent is the practical route where no adequacy decision exists (and none had been issued). Explicit commentary on cookies comes mostly from vendors; I found no Egyptian law-firm memo specifically on pixels, so legal sign-off is advised.

### Cited Findings
- PDPC "Data Protection Compliance Plan Checklist" (undated, 23 pages, shared by a DPO on LinkedIn week of 21 Sept 2026 and reported by PPC Land on 23 Sept 2026), Section XI: the banner must explain use of "cookies, pixels, SDKs, or similar tracking technologies" and separate essential from non-essential types; non-essential trackers must be "disabled by default and only activated after obtaining the user's explicit, informed consent"; consent must offer "granular options by category (e.g., performance, analytics, marketing)"; choices must persist, be changeable/withdrawable at any time, and the site must stay fully usable if all non-essential cookies are declined; the banner must link to the privacy notice, which must be reachable from every page; the website section requires identifying every hosting, analytics and marketing vendor. Meta/Facebook are not named. — [PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/)
- The same checklist asks organisations to identify a transfer basis for each external transfer, record each jurisdiction's adequacy status "in anticipation of future PDPC determinations," use "appropriate safeguards" absent adequacy or else limited derogations, and consider a transfer impact assessment; transfer licensing applies "once such procedures are formally issued." — [PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/)
- PDPL has no standalone cookie provision like the EU ePrivacy Directive; cookies fall under general consent principles (explicit, specific, documented); strictly necessary cookies (session, cart, security) can typically be set without consent; pre-ticked boxes and "continued browsing" are not valid consent. — [FlexyConsent (vendor)](https://flexyconsent.com/blog/egypt-pdpl-law-151-cookie-consent-compliance-guide/); [Kukie (vendor)](https://kukie.io/blog/cookie-consent-egypt-privacy-law); [Gamaltech](https://gamaltech.info/articles/egypt-data-protection-law-checklist)
- Executive Regulations consent standard: "explicit, informed, specific and freely given," granular, affirmative action, easy withdrawal, recorded. — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)
- Cross-border: transfers to non-Egyptian locations require a licence or authorisation; an adequacy framework is "forthcoming"; recipients abroad must offer protection "not lower than Egypt's"; TIAs required where necessary. — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins)
- "Transfers outside Egypt need PDPC approval and data-subject consent, and must go to approved destination countries." — [Clyde & Co](https://www.clydeco.com/en/insights/2026/01/egypt-regulatory-update-on-data-privacy)
- Licence applications must name destination, purpose, data types and storage security measures; PDPC assesses adequacy of the destination. — [GLA & Company](https://www.glaco.com/blog/a-first-look-at-egypts-personal-data-protection-executive-regulations/); Lex Council estimates 60–90 days for a cross-border licence plus a TIA. — [Lex Council](https://lexcouncil.com/en/insights/egypt-pdpl-executive-regulations-2026)
- Commentators disagree on article numbering for the transfer-consent rule (Exec. Regs Art. 14, 16 or 26(8) cited by different sources) and on how narrow the Art. 15 consent exception is. — search summary of [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins), [Lex Council](https://lexcouncil.com/en/insights/egypt-personal-data-protection-law-what-foreign-investors-must-do-before-the-1-november-2026-enforcement-deadline), [Recording Law](https://www.recordinglaw.com/world-laws/world-data-privacy-laws/egypt-data-privacy-laws/)
- Meta's Business Tools Terms make Meta Ireland a party for event data (joint controller under GDPR Art. 26 for EU event data; independent controller after transfer), i.e., the data leaves Egypt. — [Meta Business Tools Terms, effective 3 Nov 2025](https://www.facebook.com/legal/businesstech)

### Inferences
- Practical consensus (law firms + regulator checklist + vendors): treat the Meta Pixel and Meta CAPI marketing events as "non-essential / marketing" processing requiring prior, opt-in, granular, recorded consent. No source argues that legitimate interest suffices for ad pixels in Egypt.
- Use one consent for the "Marketing" category that explicitly names Meta, the purposes (ad measurement, targeting, retargeting), and that data will be transferred to Meta outside Egypt (Ireland/US). This consent does double duty: Art. 2 consent for disclosure and Art. 15 express consent for the cross-border transfer. A lawyer should confirm whether Art. 15's listed situations (which may not obviously include advertising) make consent alone sufficient, or whether the PDPC transfer licence is the primary route.
- Also include the Meta transfer in the PDPC cross-border licence/permit application (destination: Meta Platforms Ireland / US; data types: hashed identifiers, events, IP, user agent, cookie IDs; purpose: advertising measurement).
- Because the checklist says the site must remain fully usable when non-essential cookies are declined, do not gate checkout or account creation on marketing consent (the CMS summary also says consent is unsuitable where service access is conditioned on it).

### Gaps
- I could not verify the PDPC checklist directly (seen only via PPC Land's report of a LinkedIn post); its official status and date are unknown.
- No Egyptian law-firm publication (e.g., Matouk Bassiouny, Shalakany, Al Tamimi Cairo) specifically analysing cookies/pixels/ad tech was found.
- No PDPC adequacy list or confirmation that the transfer-licence procedure is operational for small e-commerce applicants as of Nov 2026.

---

## Q3. Meta's own requirements (Business Tools Terms, Data Processing Terms, privacy policy disclosures, Limited Data Use)

### Takeaway
Meta's Business Tools Terms (effective 3 November 2025) contractually require Elysian to: hash contact information with Meta's method before sending; post a clear, prominent notice on every page where the Pixel runs (covering third-party cookies/pixels, Meta's use for measurement and ad targeting, and how to opt out with a link to an opt-out mechanism); obtain consent wherever the law requires consent for device storage/access, verifiably; and never send health, financial, under-13 or other sensitive data. Elysian is the controller; Meta acts as processor for matching/measurement under the Data Processing Terms, and (for EU event data) as joint controller and then independent controller. Limited Data Use applies only to listed US states and is irrelevant for Egyptian visitors.

### Cited Findings
- Hashing: "You or your service provider must hash Contact Information before sending it, using Meta's specified method, unless product documentation says otherwise." (Section 1.A, paraphrased from the Arabic version served.) — [Meta Business Tools Terms](https://www.facebook.com/legal/businesstech)
- Notice (Section 1.H): a clear and prominent notice must appear on every web page where Meta pixels are used; it must explain that third-party pixels, web beacons and other storage technologies may be used to collect information; that third parties including Meta use that information to provide measurement services and to target and deliver ads; how users can opt out of collection and use for ad targeting; and where users can access a mechanism to exercise that choice (examples given: aboutads.info and youronlinechoices.eu). — [Meta Business Tools Terms](https://www.facebook.com/legal/businesstech)
- Consent (Section 1.H): in jurisdictions requiring informed consent for storing/accessing cookies or other information on a user's device (e.g., the EU), consent must be obtained first, and the business must verifiably ensure the end user has given all necessary consents. — [Meta Business Tools Terms](https://www.facebook.com/legal/businesstech)
- Prohibited data (Section 1.H): no data that includes or is derived from health or financial information; no data you know or reasonably should know comes from children under 13; no identifiers like social security or credit card numbers; no other sensitive categories under applicable law; event and audience names must not reflect or imply these categories. — [Meta Business Tools Terms](https://www.facebook.com/legal/businesstech)
- Roles (Section 5.A): the business is the controller for matching, measurement and analytics and Meta processes as its processor under the Data Processing Terms (incorporated by reference); for event data collected on the business's site, the business and Meta Ireland are joint controllers under GDPR Art. 26; Meta Ireland remains an independent controller for processing after transfer. — [Meta Business Tools Terms](https://www.facebook.com/legal/businesstech) (Data Processing Terms at [facebook.com/legal/terms/dataprocessing](https://www.facebook.com/legal/terms/dataprocessing), not separately fetched)
- Licence to reports: campaign reports and analytics may be used only for internal business purposes on an aggregated and anonymised basis. — [Meta Business Tools Terms](https://www.facebook.com/legal/businesstech)
- Effective date shown: 3 November 2025. — [Meta Business Tools Terms](https://www.facebook.com/legal/businesstech)
- Limited Data Use (LDU) is available only for people in California, Colorado, Connecticut, Delaware, Florida, Montana, Nebraska, New Hampshire, New Jersey, Oregon, Texas, Minnesota, Maryland and Rhode Island (Customer List Custom Audiences: California only); set via `fbq('dataProcessingOptions', ['LDU'], 0, 0)` before `fbq('init')`, or `data_processing_options` in each CAPI event; `[]` means LDU off; "retargeting and measurement capabilities will be limited when Limited Data Use is enabled." — [Meta Data Processing Options docs](https://developers.facebook.com/docs/marketing-api/overview/data-processing-options)
- CAPI requires at least one `user_data` parameter; email, phone, first/last name, city, state, zip, country, DOB, gender must be SHA-256 hashed after normalisation; `client_ip_address`, `client_user_agent`, `fbc`, `fbp` must NOT be hashed; `client_user_agent` is required for website events; `external_id` hashing recommended. — [Meta CAPI customer information parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters)
- Normalisation: email trimmed and lowercased; phone digits only with country code and no leading zeros ("Phone numbers must include a country code to be used for matching"); names lowercase without punctuation; city "Lowercase only with no punctuation, no special characters, and no spaces"; country ISO 3166-1 alpha-2 lowercase. — [Meta CAPI customer information parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters)

### Inferences
- For Egyptian numbers this means e.g. `01012345678` normalises to `201012345678` before hashing; country = `eg`; Arabic names/cities should be UTF-8 encoded (Meta recommends Roman a–z but accepts UTF-8).
- Meta's notice clause is satisfied by the privacy/cookie policy plus a persistent footer link on every page; the consent clause is triggered for EU visitors at minimum, and arguably for Egyptian visitors because PDPL requires express consent (a lawyer should confirm whether Egypt is a "jurisdiction requiring consent" in Meta's sense; the PDPC checklist suggests yes).
- Do not create Meta custom events or audiences named after anything sensitive. For a jewelry shop, avoid sending payment details, installment/BNPL or credit information, or anything about religion (e.g., religious-symbol jewelry categories in audience names) as a precaution under both Meta's terms and PDPL's sensitive categories.
- No need to set LDU for Egyptian traffic; leave `dataProcessingOptions` unset or `[]` unless US-state customers become a target.

### Gaps
- The Business Tools Terms page was served in Arabic; English verbatim wording was not captured. The Data Processing Terms and Meta's international transfer mechanism (SCCs etc.) were not fetched.
- I did not confirm which Meta entity (Meta Platforms Ireland vs. Meta Platforms, Inc.) is the contracting/processing party for an Egypt-based advertiser.

---

## Q4. EU/EEA visitors: GDPR/ePrivacy, Meta consent mode, and making CAPI respect consent

### Takeaway
If EU visitors are tracked with the Pixel, the EU ePrivacy rule (storing/reading cookies or pixel identifiers on an EU user's device requires prior consent) and GDPR's "monitoring of behaviour" scope can apply even to a non-EU shop, and Meta's own terms require prior consent in the EU. The Pixel supports `fbq('consent','revoke')` before `init` and `fbq('consent','grant')` after opt-in. CAPI has no consent switch, so Elysian's server must itself check the stored consent and not send events (or customer-list data) for users who declined.

### Cited Findings
- GDPR Art. 3(2)(b) applies GDPR to controllers outside the EU where processing relates to "the monitoring of their behaviour as far as their behaviour takes place within the Union"; Recital 24 says this includes tracking on the internet and profiling. — [GDPR Art. 3](https://gdpr-info.eu/art-3-gdpr/); [Recital 24](https://gdpr-info.eu/recitals/no-24/)
- EDPB Guidelines 2/2023 (final v2.0 adopted 7 Oct 2024) clarify that Art. 5(3) ePrivacy covers emerging tracking techniques including tracking pixels and unique identifiers, "so that consent obligations are not circumvented"; they do not address how consent is collected. — [EDPB news](https://www.edpb.europa.eu/news/news/2023/edpb-provides-clarity-tracking-techniques-covered-eprivacy-directive_en); [EDPB Guidelines 2/2023 v2.0 PDF](https://edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf)
- CJEU Fashion ID (C-40/17, 2019): a website embedding a Facebook plug-in is joint controller with Facebook for the collection and transmission of visitors' data. — [CJEU C-40/17](https://curia.europa.eu/juris/liste.jsf?num=C-40/17)
- CJEU Planet49 (C-673/17, 2019): a pre-ticked checkbox is not valid consent for cookies. — [CJEU C-673/17](https://curia.europa.eu/juris/liste.jsf?num=C-673/17)
- Meta's terms: in jurisdictions requiring consent for cookies/device access "e.g., EU countries," consent must be obtained first; business and Meta Ireland are joint controllers for EU event data. — [Meta Business Tools Terms](https://www.facebook.com/legal/businesstech)
- Meta Pixel consent API: "You need to call revoke on every page"; place `fbq('consent', 'revoke');` before `fbq('init', '<pixel ID>');` and call `fbq('consent', 'grant');` "once affirmative consent has been granted"; revoke "pause[s] sending Pixel fires"; Meta suggests a banner requiring affirmative consent such as an "I agree" checkbox. The page does not say whether paused events are queued or dropped, and gives no CAPI consent guidance. The Pixel receives Pixel ID and the Facebook cookie, HTTP headers (IP, browser info, page location), button-click data, optional values and form-field names (not values unless sent via Advanced Matching). — [Meta Pixel GDPR implementation docs](https://developers.facebook.com/docs/meta-pixel/implementation/gdpr)
- No official Meta CAPI consent flag was found; vendor guidance: for opt-in regimes (GDPR) "don't send the event," and "the Conversions API does not bypass consent requirements." — [ConsentStack (vendor)](https://consentstack.io/blog/meta-conversions-api-consent); [FlexyConsent (vendor)](https://flexyconsent.com/blog/meta-pixel-facebook-conversions-api-consent-guide/)

### Inferences
- Simplest compliant design: one opt-in banner for all visitors (Egypt and EU alike), since the PDPC checklist already demands default-off non-essential trackers. Geo-splitting adds complexity with little benefit.
- Pixel: load base code with `fbq('consent','revoke')` before `init` on every page (or don't load the script at all until consent), then `fbq('consent','grant')` on acceptance; on withdrawal, call `revoke` again and delete `_fbp`/`_fbc` cookies.
- CAPI: persist consent server-side (e.g., a first-party `consent` cookie readable by the Express server, plus a `marketingConsent {granted, timestamp, version, source}` field on the user/order record for signed-in users). Before every CAPI call, check consent; if not granted, do not send. Use the same `event_id` in Pixel and CAPI for deduplication.
- Customer-list Custom Audiences (uploading hashed emails/phones of past customers): include only customers who gave marketing consent, and honour later withdrawals by removing them from the audience.
- If Elysian does not ship to the EU and doesn't target EU users, GDPR Art. 3(2)(a) (offering goods) likely doesn't apply, but Art. 3(2)(b) (monitoring) plus ePrivacy can still be triggered by pixel tracking of EU visitors. With a universal opt-in banner this risk is largely neutralised. A lawyer can confirm whether additional GDPR obligations (EU representative under Art. 27, etc.) are triggered; for a shop with incidental EU traffic this is likely low priority.

### Gaps
- Meta's official stance on whether events fired while consent is revoked are buffered and later sent after `grant` was not stated on the fetched page.
- Did not verify national DPA decisions (e.g., Austria/France) on Meta Pixel cited by vendor blogs.

---

## Q5. Practical minimal compliant setup for a small shop

### Takeaway
A defensible minimum: (1) PDPC registration/licensing, including the cross-border and e-marketing permits, and a registered DPO; (2) a bilingual (Arabic/English) opt-in consent banner with Essential / Analytics / Marketing categories, default-off, with "Reject all" as easy as "Accept all," and a persistent "Cookie settings" link; (3) Pixel and CAPI gated on Marketing consent, with server-side consent records; (4) an updated privacy policy naming Meta as recipient, purposes, transfers abroad, retention, rights and contact/DPO; (5) data minimisation: send only hashed identifiers that materially improve matching, never payment or sensitive data; (6) disclosure, purpose-limitation and retention rules for the existing first-party visit tracking.

### Cited Findings
- Privacy notice must be public-facing, linked from the cookie banner, reachable from every page; the website must identify every hosting, analytics and marketing vendor; there should also be an internal staff privacy policy and a compelled-disclosure policy. — [PPC Land on PDPC checklist](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/)
- Banner: describe cookies/pixels/SDKs; separate essential from non-essential; non-essential off by default; granular categories; persistent, changeable, withdrawable choices; site fully usable when declined. — [PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/)
- Meta's notice must cover third-party pixels/cookies, Meta's use for measurement and ad targeting/delivery, how to opt out, and a link to an opt-out mechanism, on every page where the Pixel runs. — [Meta Business Tools Terms](https://www.facebook.com/legal/businesstech)
- Controllers must set a retention period tied to purpose and erase data once the purpose is fulfilled unless legally required to keep it, and provide a PDPC-approved mechanism for access, correction and objection. — [GLA & Company](https://www.glaco.com/blog/a-first-look-at-egypts-personal-data-protection-executive-regulations/)
- Data subject rights under Art. 2: access, correct, withdraw consent, restrict processing, be notified of breaches, object. — [Legal 500 translation](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- Consent records: how and when obtained must be recorded — [CMS](https://cms.law/en/int/legal-updates/egypt-s-pdpl-executive-regulations-issued-one-year-compliance-countdown-begins); for e-marketing, keep records three years from the last communication — [PPC Land](https://ppc.land/email-marketers-in-egypt-face-3-year-consent-proof-rule-pdpc-checklist-shows/); [Legal 500 translation, Art. 18](https://www.legal500.com/intelligence/egypt/privacy/egypts-personal-data-protection-law-%28pdpl%29-english-translation)
- The Pixel collects IP, browser info, page location, button clicks and the Facebook cookie automatically. — [Meta Pixel docs](https://developers.facebook.com/docs/meta-pixel/implementation/gdpr)
- CAPI needs at least one user_data parameter; `client_user_agent` is required for website events. — [Meta CAPI parameters](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/customer-information-parameters)

### Inferences

**A. Legal/administrative checklist (Egypt) — confirm with an Egyptian lawyer**
1. Register on the PDPC portal (Digital Egypt / national ID) and apply for the controller licence; check whether the 100,000-record fee exemption applies.
2. Apply for the cross-border transfer licence/permit covering Meta (and any foreign hosting, email provider, analytics provider).
3. Apply for the electronic-marketing licence/permit if sending promotional emails/SMS/WhatsApp (Elysian already sends sale emails).
4. Appoint and register a DPO (or confirm with counsel that an external DPO/consultant is acceptable for a small company).
5. Keep a record of processing activities: visit tracking, orders, accounts, marketing emails, Meta Pixel/CAPI, Custom Audiences.
6. Have a 72-hour breach procedure.

**B. Consent banner (bilingual; Arabic first is safest given CMS's note on Arabic consent)**
- Categories: Essential (always on: session, cart, login, security, consent cookie); Analytics (Elysian's own visit tracking, if not treated as essential); Marketing (Meta Pixel and Conversions API).
- Buttons of equal prominence: "Accept all" / "Reject all" / "Customise." No pre-ticked boxes; no "by continuing to browse you agree."
- Suggested English wording (to be translated to Arabic and reviewed by counsel):
  > "We use essential cookies to run our store. With your permission, we'd also like to use analytics cookies to understand how our site is used, and marketing technologies from Meta (Facebook/Instagram), including the Meta Pixel and Conversions API, to measure our ads and show you relevant ads. If you accept marketing, information about your visit and, if you shop or sign in, a scrambled (hashed) version of your email, phone, name and city may be sent to Meta, which processes it outside Egypt (Ireland/USA). You can change your choice at any time via 'Cookie settings' at the bottom of every page. [Accept all] [Reject all] [Customise] — See our Privacy & Cookie Policy."
- Store: consent version, categories, timestamp, and (for signed-in users) link to the account; keep logs at least as long as the related processing (three years for e-marketing).
- Footer link "Cookie settings" on every page to reopen the banner and withdraw.

**C. Technical gating**
- Do not load `fbevents.js` (or load with `fbq('consent','revoke')` before `init`) until Marketing consent is given.
- Server: before any CAPI call, check the consent cookie/record; if absent or declined, skip. For purchase events of guest checkouts, use the consent captured on the page at checkout.
- On withdrawal: `fbq('consent','revoke')`, clear `_fbp`/`_fbc`, flag the user record, stop CAPI, and remove the user from any uploaded Custom Audience.
- Separate checkbox at signup/checkout for email marketing (unticked), distinct from cookie consent and from the terms of sale.

**D. Data minimisation for Meta**
- Send only: event name, event_time, event_id, page URL, content IDs/category, value/currency for purchases, and for matching: hashed email (`em`), hashed phone (`ph`, with `20` country code), hashed first/last name (`fn`/`ln`), hashed city (`ct`), country `eg`, `client_ip_address`, `client_user_agent`, `fbp`/`fbc`, optionally hashed `external_id` (internal user ID).
- Never send: payment card data, installment/credit info, national ID, full street address (unless justified), date of birth, gender, free-text notes, gift messages, or anything inferring religion/health. No Advanced Matching that scrapes form-field values beyond the above.
- Hash on the server (SHA-256 after Meta's normalisation) so raw identifiers never pass through third-party tag scripts.
- Do not send data of users known or likely to be under 13 (Meta) and treat under-15s as requiring guardian consent (PDPL); consider an age statement in account terms.

**E. Privacy policy sections to add/update**
1. Who we are: legal entity name, address in Egypt, contact email, DPO contact and PDPC licence/registration number (once issued).
2. Data we collect: account data (name, email, phone), order and delivery data (address, city), payment status (not card numbers if handled by a payment gateway), browsing/visit data on our site (pages viewed, approximate location derived from IP, device/browser, linked to your account when signed in), cookie identifiers, marketing preferences.
3. Purposes and basis: fulfilling orders (contract); account management; our own analytics dashboard of visits (state basis: consent if under the Analytics category, otherwise legitimate interest, with lawyer input); marketing emails (consent); advertising measurement and targeting with Meta (consent).
4. Meta section: we use Meta Pixel and Conversions API; Meta (Meta Platforms Ireland Ltd / Meta Platforms, Inc.) receives event data, IP, browser info, cookie IDs, and hashed email/phone/name/city; used to measure ads, build audiences and show ads on Facebook/Instagram; Meta may also use it under its own policies (link to Meta Privacy Policy); how to opt out (our Cookie settings, Facebook/Instagram ad preferences, and opt-out sites such as youronlinechoices.eu / aboutads.info, which Meta's terms cite as examples).
5. Cookies and similar technologies: table of cookies by category (name, provider, purpose, duration), e.g., session/cart, consent cookie, `_fbp`, `_fbc`, plus first-party visit tracking.
6. Recipients: payment gateway, delivery/courier companies, email provider, hosting/cloud, Meta.
7. International transfers: which recipients are outside Egypt, that we rely on your express consent and/or PDPC licence, and safeguards.
8. Retention: e.g., order records for the period required by Egyptian tax/commercial law; visit logs for a fixed period (e.g., 12 months, then aggregate/anonymise); marketing consent records three years after last communication; Meta event data per Meta's retention.
9. Your rights: access, correction, withdrawal of consent, restriction, objection, breach notification; how to exercise them (email/form), expected response time, and right to complain to the PDPC.
10. Children: not directed to children; no knowing collection from under-15s without guardian consent.
11. Security and breach notification.
12. Changes to the policy, effective date, and Arabic/English versions (state which prevails).

**F. Existing first-party visit tracking (pages viewed, approximate location, linked to signed-in accounts)**
- This is personal data and profiling once linked to accounts. Disclose it in the privacy policy, define a retention period, and decide its category: if it is used only for operating/securing the shop it may arguably be "essential," but if it is used for analytics/marketing insight about identified customers, putting it under the Analytics consent category is the safer reading of the PDPC checklist.
- Do not automatically pipe this first-party visit history to Meta; if events are forwarded via CAPI, do it only for users with Marketing consent.
- Approximate location derived from IP should stay at city/governorate level; avoid storing raw IPs longer than needed.

### Gaps
- No PDPC template privacy notice or official cookie-banner wording was found.
- Retention periods under Egyptian commercial/tax law for order records were not researched.
- Whether Elysian's own first-party analytics can rely on legitimate interest rather than consent under PDPL Art. 2/6 is unresolved; needs legal judgment.

---

## Q6. Apple ATT / browser tracking prevention and why CAPI matters (brief)

### Takeaway
Browser-side Pixel signals are lost to Safari's Intelligent Tracking Prevention (cookie-lifetime caps and third-party cookie blocking), ad blockers, and iOS App Tracking Transparency (since iOS 14.5); CAPI sends events from Elysian's server, so it is more resilient and allows better matching via hashed customer data. CAPI does not change the legal position: it must be gated on the same consent as the Pixel.

### Cited Findings
- Safari ITP limits first-party cookies set via JavaScript to 7 days and blocks third-party cookies; ATT (iOS 14.5) requires apps to ask permission before tracking users across other companies' apps and websites; ad blockers can prevent Pixel events from reaching Meta. — [Usercentrics (vendor)](https://usercentrics.com/knowledge-hub/meta-signals-gateway-capi-limitations/); [iubenda (vendor)](https://www.iubenda.com/en/blog/meta-conversions-api/); [Trackingplan](https://www.trackingplan.com/blog/conversion-data-loss-i-os-14)
- CAPI sends events from the advertiser's server to Meta, so browser controls and ad blockers do not intercept them; it does not fully replace the Pixel; Pixel and CAPI events are deduplicated. — [Usercentrics](https://usercentrics.com/knowledge-hub/meta-signals-gateway-capi-limitations/); [Digital Applied, June 2026](https://www.digitalapplied.com/blog/meta-tiktok-conversions-api-capi-server-side-tracking-2026)
- A 2026 article estimates browser pixels miss 30–50% of conversions, explicitly labelled as vendor-aggregated and not independently audited; it notes Chrome's third-party cookie phase-out was reversed in 2025. — [Digital Applied](https://www.digitalapplied.com/blog/meta-tiktok-conversions-api-capi-server-side-tracking-2026)
- Meta: CAPI server events "are linked to a dataset ID and are processed like events sent using the Meta Pixel"; recommended to confirm events "are deduplicated and matched correctly." — [Meta Conversions API docs](https://developers.facebook.com/docs/marketing-api/conversions-api)

### Inferences
- For Elysian, many Egyptian shoppers arrive from Instagram/Facebook in-app browsers and on iPhones, so a Pixel + CAPI setup with shared `event_id` is the standard recommendation; hashed email/phone from signed-in users or checkouts is what restores match quality.
- "CAPI is server-side, so consent doesn't apply" is wrong: the legal trigger under PDPL is processing/disclosure of personal data to Meta, not the cookie itself.

### Gaps
- No independent (non-vendor) measurement of signal loss for Egyptian traffic was found; ATT's precise effect on web (not app) events was not researched in depth, per the brief.
