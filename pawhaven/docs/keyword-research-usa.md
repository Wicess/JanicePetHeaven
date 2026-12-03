# US keyword map — Janice Pet Heaven / PawHaven

Researched 2026-11-04 for the US market, based on **the breeds, colours and types actually listed on the site**.

## What we sell (live database, 2026-11-04)

| Breed | Live puppies | Types | Colours in stock | Price range |
|---|---|---|---|---|
| **French Bulldog** | 25 | Smooth coat and **fluffy coat** · male and female | blue fawn, lilac & tan, blue merle (smooth + fluffy), chocolate brindle, cream (smooth + fluffy), Isabella, platinum (smooth + fluffy), black & tan (smooth + fluffy) | $4,400–$7,175 |
| **Cavapoo** | 20 | Mostly **Mini**, some **Toy** · **F1 and F1B** | apricot, apricot parti, red, deep red, ruby, Blenheim, tri-colour, cream, black, white | $2,450–$4,500 |
| **Poodle** | 20 | Mostly **Miniature**, some **Toy** | apricot, red, café au lait, silver, blue, cream, jet black, parti (white & black) | $3,500–$4,800 |

**Labrador, Golden Retriever and German Shepherd are not sold.** They are defaults in `lib/breed-programs.ts`, but they have no published program and no puppies, so no keywords target them.

**Re-check this table before reusing the map.** Stock changes every week. A keyword for a colour you no longer have sends buyers to an empty page, and that breaks the "never publish a claim the data cannot support" rule.

## How this was researched
- **Real US search demand:** about 1,500 phrases from Google US autocomplete (US location, English) across 66 seed terms. That includes one seed for every colour and type in stock. ✓ marks a keyword that appeared word for word.
- **Competitor pages:** AKC Marketplace, Premier Pups, Uptown Puppies, Keystone, Pawrade and Crockett Doodles. PuppySpot, Lancaster, Greenfield, Petfinder and Adopt a Pet block crawlers.
- **Volumes are not included.** Exact monthly volumes are paid data. Autocomplete shows that people search a phrase, not how many. Check the list in Keyword Planner or Search Console before ordering the work.

## Key findings

1. **Colour is how buyers search for French Bulldogs.** Isabella, platinum, lilac & tan, blue fawn, black & tan and cream each have their own "for sale", "price", "puppy" and "fluffy" searches. Most competitors only have a generic Frenchie page. You have every one of these colours in stock right now.
2. **Fluffy is a separate market.** "fluffy frenchie for sale", "isabella fluffy french bulldog for sale" and "platinum fluffy french bulldog for sale" are real searches, and you have fluffy blue merle, cream, platinum, blue fawn and black & tan.
3. **Cavapoo buyers search by colour and generation together:** "f1b mini cavapoo for sale", "red mini cavapoo for sale", "ruby red cavapoo puppies for sale". They also worry the colour will fade ("do apricot cavapoos fade", "red cavapoo puppy to adult", "do ruby cavoodles change colour"). An honest colour guide answers these and earns trust.
4. **Mini Poodle is the bigger opportunity than Toy.** Your stock is mostly Miniature. Searches like "red miniature poodle puppies for sale", "apricot miniature poodle", "silver miniature poodle" and "café au lait poodle vs silver beige" are buyer-ready and much less contested than "toy poodle".
5. **Colour searches also bring health questions:** "blue fawn french bulldog health issues", "are black and tan french bulldogs purebred", "are blue poodles rare", "are parti poodles more expensive". Answer them honestly on the page.
6. **Your strongest selling point is never air cargo, plus an in-cabin flight nanny.** French Bulldogs must not fly as cargo, and buyers search "puppies shipped to your door" and "can puppies be shipped".
7. **Charlotte is your easiest local win:** "french bulldog puppies charlotte nc", "cavapoo charlotte nc", "cavapoo puppies nc". Waxhaw is about 30 minutes from Charlotte.

### ⚠ Read this before targeting colour keywords
- **Blue merle French Bulldogs** (you have smooth and fluffy) are in demand: "blue merle french bulldog price" and "how much does a blue merle french bulldog cost". But merle is **not an accepted French Bulldog colour**, and breed clubs discourage it because of eye and hearing risks, which are worst when two merles are bred together. Target it only if each merle puppy's page states the parents' DNA colour results (not merle × merle). Never call merle "AKC standard".
- **Blue, lilac, Isabella, platinum and black & tan are not AKC-standard French Bulldog colours either.** Searchers ask about this directly ("are black and tan french bulldogs purebred"). Never pair these colours with "AKC" wording. Dilute colours (blue, lilac, Isabella) have a known coat condition, colour dilution alopecia, so state your health-test results instead of claiming "healthy".
- **Do not target:** "teacup poodle", "micro mini cavapoo", "… under $500 / $200 / cheap / free", "rescue / shelter", "payment plan / financing" (you take bank transfer, Zelle and cheque only), or "craigslist".
- **Don't create a separate URL for each colour.** That would be about 30 pages for 1–3 puppies each, which counts as thin content at scale. Use **colour sections with anchor links inside each breed hub**, filled from live listings, plus **one colour guide per breed**.

## Legend
**Intent:** BUY = ready to purchase · COMPARE = choosing between options · LEARN = researching · TRUST = vetting the seller · LOCAL = location-led
**Type:** HEAD = competitive · LT = long-tail · ✓ = word for word in US Google autocomplete · ⚠ = see the warnings above

---

## A. Head terms (homepage and the 3 breed hubs) — 8

| # | Keyword | Intent | Type | Target page |
|---|---|---|---|---|
| 1 | puppies for sale ✓ | BUY | HEAD | `/` |
| 2 | puppies for sale near me ✓ | BUY/LOCAL | HEAD | `/`, `/puppies-for-sale/[state]` |
| 3 | french bulldog puppies for sale ✓ | BUY | HEAD | `/breeds/french-bulldog` |
| 4 | fluffy french bulldog for sale ✓ | BUY | HEAD | `/breeds/french-bulldog#fluffy` |
| 5 | cavapoo puppies for sale ✓ | BUY | HEAD | `/breeds/cavapoo` |
| 6 | mini cavapoo puppies for sale ✓ | BUY | HEAD | `/breeds/cavapoo#mini` |
| 7 | miniature poodle puppies for sale ✓ | BUY | HEAD | `/breeds/poodle` |
| 8 | toy poodle puppies for sale ✓ | BUY | HEAD | `/breeds/poodle#toy` |

## B. Local: Charlotte and North Carolina — 6

| # | Keyword | Intent | Type | Target page |
|---|---|---|---|---|
| 9 | puppies for sale charlotte nc | LOCAL | LT | `/puppies-for-sale/north-carolina` (Charlotte section) |
| 10 | french bulldog puppies charlotte nc ✓ | LOCAL | LT | `/breeds/french-bulldog` (local paragraph) |
| 11 | french bulldog puppies nc ✓ | LOCAL | LT | `/puppies-for-sale/north-carolina` |
| 12 | cavapoo charlotte nc ✓ | LOCAL | LT | `/breeds/cavapoo` (local paragraph) |
| 13 | cavapoo puppies nc ✓ | LOCAL | LT | `/puppies-for-sale/north-carolina` |
| 14 | mini poodle puppies nc ✓ | LOCAL | LT | `/puppies-for-sale/north-carolina` |

## C. French Bulldog — 30

| # | Keyword | Intent | Type | Target page |
|---|---|---|---|---|
| 15 | french bulldog puppies for sale near me ✓ | BUY | LT | `/breeds/french-bulldog` |
| 16 | fluffy french bulldog puppies for sale ✓ | BUY | LT | `/breeds/french-bulldog#fluffy` |
| 17 | fluffy frenchie price ✓ | LEARN | LT | `/guides/fluffy-french-bulldog` |
| 18 | fluffy french bulldog vs french bulldog ✓ | COMPARE | LT | `/guides/fluffy-french-bulldog` |
| 19 | isabella french bulldog for sale ✓ | BUY | LT | `/breeds/french-bulldog#isabella` |
| 20 | isabella fluffy french bulldog for sale ✓ | BUY | LT | `#isabella` (show fluffy puppies only when in stock) |
| 21 | what is an isabella french bulldog ✓ | LEARN | LT | new guide: **French Bulldog colours** |
| 22 | platinum french bulldog for sale ✓ | BUY | LT | `/breeds/french-bulldog#platinum` |
| 23 | platinum fluffy french bulldog for sale ✓ | BUY | LT | `#platinum` |
| 24 | platinum french bulldog vs cream ✓ | COMPARE | LT | French Bulldog colours guide |
| 25 | blue fawn french bulldog puppies for sale ✓ | BUY | LT | `/breeds/french-bulldog#blue-fawn` |
| 26 | blue fawn french bulldog health issues ✓ | TRUST | LT | colours guide (dilute-colour health, your test results) |
| 27 | lilac and tan french bulldog for sale ✓ | BUY | LT | `/breeds/french-bulldog#lilac-and-tan` |
| 28 | lilac and tan french bulldog price ✓ | LEARN | LT | `/guides/how-much-does-a-french-bulldog-cost` (price by colour) |
| 29 | lilac and tan french bulldog full grown ✓ | LEARN | LT | colours guide (adult photos) |
| 30 | chocolate brindle french bulldog ✓ | BUY | LT | `/breeds/french-bulldog#chocolate-brindle` |
| 31 | black and tan french bulldog puppies for sale ✓ | BUY | LT | `/breeds/french-bulldog#black-and-tan` |
| 32 | are black and tan french bulldogs purebred ✓ | TRUST | LT | colours guide (honest answer on the standard) |
| 33 | cream french bulldog puppies for sale ✓ | BUY | LT | `/breeds/french-bulldog#cream` |
| 34 | cream fluffy french bulldog for sale ✓ | BUY | LT | `#cream` |
| 35 | blue merle french bulldog puppies for sale ✓ ⚠ | BUY | LT | `/breeds/french-bulldog#blue-merle` (with parent DNA) |
| 36 | how much does a blue merle french bulldog cost ✓ ⚠ | LEARN | LT | French Bulldog cost guide |
| 37 | blue merle fluffy french bulldog for sale ✓ ⚠ | BUY | LT | `#blue-merle` |
| 38 | how much are french bulldog puppies ✓ | LEARN | LT | `/guides/how-much-does-a-french-bulldog-cost` |
| 39 | why are french bulldogs so expensive ✓ | LEARN | LT | same guide (H2) |
| 40 | male vs female french bulldog | COMPARE | LT | `/breeds/french-bulldog` (FAQ) |
| 41 | are french bulldogs good with kids ✓ | LEARN | LT | `/breeds/french-bulldog` (FAQ) |
| 42 | french bulldog puppies health issues ✓ | TRUST | LT | `/guides/french-bulldog-breathing-problems-boas` |
| 43 | can french bulldogs fly | LEARN | LT | `/guides/how-flight-nanny-puppy-delivery-works` (H2) |
| 44 | french bulldog puppy feeding schedule ✓ | LEARN | LT | new guide: French Bulldog puppy care |

## D. Cavapoo — 24

| # | Keyword | Intent | Type | Target page |
|---|---|---|---|---|
| 45 | cavapoo puppies for sale near me ✓ | BUY | LT | `/breeds/cavapoo` |
| 46 | mini cavapoo for sale near me ✓ | BUY | LT | `/breeds/cavapoo#mini` |
| 47 | mini cavapoo full grown ✓ | LEARN | LT | `/breeds/cavapoo` (size table) |
| 48 | toy cavapoo for sale ✓ | BUY | LT | `/breeds/cavapoo#toy` |
| 49 | toy cavapoo full grown ✓ | LEARN | LT | `/breeds/cavapoo` (size table) |
| 50 | mini cavapoo vs toy cavapoo ✓ | COMPARE | LT | new guide: Cavapoo sizes |
| 51 | f1b mini cavapoo for sale ✓ | BUY | LT | `/breeds/cavapoo#f1b` |
| 52 | is f1 or f1b cavapoo better ✓ | COMPARE | LT | `/guides/f1-vs-f1b-cavapoo` |
| 53 | what is an f1b cavapoo ✓ | LEARN | LT | `/guides/f1-vs-f1b-cavapoo` (opening answer) |
| 54 | red cavapoo puppies for sale ✓ | BUY | LT | `/breeds/cavapoo#red` |
| 55 | red cavapoo puppy to adult ✓ | LEARN | LT | new guide: **Cavapoo colours** |
| 56 | ruby red cavapoo puppies for sale ✓ | BUY | LT | `/breeds/cavapoo#ruby` |
| 57 | do ruby cavapoos change colour ✓ (as "cavoodles") | LEARN | LT | Cavapoo colours guide |
| 58 | blenheim cavapoo puppies for sale ✓ | BUY | LT | `/breeds/cavapoo#blenheim` |
| 59 | tri color cavapoo puppies for sale ✓ | BUY | LT | `/breeds/cavapoo#tri-color` |
| 60 | apricot cavapoo puppies for sale ✓ | BUY | LT | `/breeds/cavapoo#apricot` |
| 61 | do apricot cavapoos fade ✓ | LEARN | LT | Cavapoo colours guide |
| 62 | apricot parti cavapoo ✓ | BUY | LT | `/breeds/cavapoo#parti` |
| 63 | how much should i pay for a cavapoo puppy ✓ | LEARN | LT | `/guides/how-much-does-a-cavapoo-cost` |
| 64 | toy cavapoo price ✓ | LEARN | LT | same guide (price by size) |
| 65 | are cavapoos hypoallergenic ✓ | LEARN | LT | `/guides/are-cavapoos-hypoallergenic` |
| 66 | is a cavapoo a good family dog ✓ | LEARN | LT | `/breeds/cavapoo` (FAQ) |
| 67 | cavapoo vs maltipoo ✓ | COMPARE | LT | new guide: Cavapoo vs Maltipoo |
| 68 | reputable cavapoo breeders near me ✓ | TRUST | LT | `/breeds/cavapoo` (health tests, visit, delivery) |

## E. Poodle (Miniature first, then Toy) — 20

| # | Keyword | Intent | Type | Target page |
|---|---|---|---|---|
| 69 | mini poodles for sale near me ✓ | BUY | LT | `/breeds/poodle` |
| 70 | toy poodle puppies for sale near me ✓ | BUY | LT | `/breeds/poodle#toy` |
| 71 | red miniature poodle puppies for sale ✓ | BUY | LT | `/breeds/poodle#red` |
| 72 | red toy poodle puppies for sale ✓ | BUY | LT | `/breeds/poodle#red` |
| 73 | apricot miniature poodle puppies for sale ✓ | BUY | LT | `/breeds/poodle#apricot` |
| 74 | apricot toy poodle puppy ✓ | BUY | LT | `/breeds/poodle#apricot` |
| 75 | cafe au lait poodle puppies for sale ✓ | BUY | LT | `/breeds/poodle#cafe-au-lait` |
| 76 | cafe au lait poodle vs silver beige ✓ | COMPARE | LT | new guide: **Poodle colours** |
| 77 | silver miniature poodle puppies for sale ✓ | BUY | LT | `/breeds/poodle#silver` |
| 78 | blue miniature poodle for sale ✓ | BUY | LT | `/breeds/poodle#blue` |
| 79 | are blue poodles rare ✓ | LEARN | LT | Poodle colours guide |
| 80 | parti poodle puppies for sale ✓ | BUY | LT | `/breeds/poodle#parti` |
| 81 | miniature parti poodle for sale ✓ | BUY | LT | `#parti` |
| 82 | are parti poodles more expensive ✓ | LEARN | LT | `/guides/how-much-does-a-poodle-puppy-cost` |
| 83 | how much is a miniature poodle puppy ✓ | LEARN | LT | same guide |
| 84 | mini poodle full grown ✓ | LEARN | LT | `/guides/toy-vs-miniature-poodle` |
| 85 | toy poodle vs miniature poodle ✓ | COMPARE | LT | `/guides/toy-vs-miniature-poodle` |
| 86 | black miniature poodle puppy ✓ | BUY | LT | `/breeds/poodle#black` |
| 87 | mini poodle puppy cut ✓ | LEARN | LT | new guide: Poodle and Cavapoo grooming |
| 88 | are toy poodles hypoallergenic ✓ | LEARN | LT | `/breeds/poodle` (FAQ) |

## F. Delivery, trust and season (all three breeds) — 12

| # | Keyword | Intent | Type | Target page |
|---|---|---|---|---|
| 89 | puppies for sale with delivery ✓ | BUY | HEAD | `/` |
| 90 | puppies shipped to your door ✓ | BUY | LT | `/guides/how-flight-nanny-puppy-delivery-works` |
| 91 | can puppies be shipped ✓ | LEARN | LT | same guide (answer: yes, never as cargo) |
| 92 | puppy flight nanny service ✓ | BUY | LT | same guide |
| 93 | how do puppy scams work ✓ | TRUST | LT | `/guides/how-to-avoid-puppy-scams` |
| 94 | french bulldog puppies for sale $200 ✓ | TRUST | LT | same guide: "Why a $200 French Bulldog is a scam" |
| 95 | is it normal to put a deposit on a puppy ✓ | TRUST | LT | `/faq` (deposit section) |
| 96 | puppy deposit scam ✓ | TRUST | LT | scam guide + `/faq` |
| 97 | signs of a reputable breeder ✓ | TRUST | LT | `/guides/questions-to-ask-a-dog-breeder` |
| 98 | christmas puppies for sale ✓ | BUY | LT | new seasonal page (publish now) |
| 99 | can you get a puppy for christmas ✓ | LEARN | LT | same seasonal page |
| 100 | best puppy for first time owners ✓ | COMPARE | LT | `/breeds` (Frenchie vs Cavapoo vs Mini Poodle table) |

---

## Titles and meta descriptions

**Prices must come from live listings.** `lib/seo-copy.ts` already has `fromPrice()`, so write "from $X" with it and never as a hard-coded number. The colour lists below match today's stock. When a colour sells out, remove it from the title.

| Page | `<title>` (≤60 characters) | Meta description (≤155 characters) |
|---|---|---|
| `/` | French Bulldog, Cavapoo & Mini Poodle Puppies for Sale | Fluffy & smooth Frenchies, Mini & Toy Cavapoos and Miniature Poodles raised in Waxhaw, NC, near Charlotte. Delivered to all 50 states, never by cargo. |
| `/breeds/french-bulldog` | French Bulldog Puppies for Sale · Fluffy, Isabella, Lilac | Fluffy and smooth French Bulldog puppies in Isabella, platinum, lilac & tan, blue fawn and cream. Driven to your door or flown in-cabin, never cargo. |
| `/breeds/cavapoo` | Mini & Toy Cavapoo Puppies for Sale · F1 & F1B | Mini and Toy Cavapoo puppies, F1 and F1B, in red, ruby, apricot, Blenheim and tri-colour. Raised in Waxhaw, NC and delivered to all 50 states. |
| `/breeds/poodle` | Miniature & Toy Poodle Puppies for Sale · Red, Apricot | Miniature and Toy Poodle puppies in red, apricot, café au lait, silver, blue and parti. Low-shedding, raised in Waxhaw, NC, delivered nationwide. |
| French Bulldog colours guide (new) | French Bulldog Colors: Isabella, Platinum, Lilac & Merle | What each Frenchie colour is, how it looks as an adult, what it costs, the health questions to ask, and which colours the AKC standard accepts. |
| Cavapoo colours guide (new) | Cavapoo Colors: Red, Ruby, Apricot, Blenheim & Tri | Do red and apricot Cavapoos fade? Puppy-to-adult colour photos, what F1 and F1B mean for coat and colour, and live puppies in each shade. |
| Poodle colours guide (new) | Poodle Colors: Red, Apricot, Café au Lait, Silver & Parti | Red vs apricot, café au lait vs silver beige, are blue and parti Poodles rare, and how Poodle colours change from puppy to adult. |
| Christmas page (new) | Christmas Puppies for Sale · Reserve for the Holidays | French Bulldog, Cavapoo and Mini Poodle puppies for Christmas. See which go home in December, how holiday delivery works, and how to reserve. |

## Suggested order of work
1. **Christmas page** (#98–99). The window is closing.
2. **Titles and descriptions** for the homepage and the 3 breed hubs.
3. **Colour and type sections with anchor links** on each breed hub (#16–37, 46–62, 69–86), filled from live listings. Hide a colour's section when it has no puppies.
4. **Three colour guides**, Frenchie first, because that is where demand and price are highest.
5. **Charlotte/NC local section** (#9–14) and your Google Business Profile.
6. **FAQ blocks** on breed hubs (#40–41, 66, 88) with `FAQPage` JSON-LD.
7. Expand the scam, deposit and delivery content (#90–97). Then add the smaller guides: Cavapoo sizes, Cavapoo vs Maltipoo, Frenchie puppy care, grooming.

## Sources
- AKC, most popular breeds 2025 — https://www.akc.org/expert-advice/news/most-popular-dog-breeds-2025/
- AKC French Bulldog standard — https://www.akc.org/dog-breeds/french-bulldog/
- French Bulldog colours, prices and merle health — https://iheartdogs.com/french-bulldog-colors-stunning-variations-with-pictures/ · https://citizenshipper.com/blog/french-bulldog-price/
- Cavapoo size and shedding — https://www.chewy.com/education/dog-breeds/cavapoo · https://www.dogster.com/lifestyle/how-big-does-a-cavapoo-get/
- Poodle colours — https://spiritdogtraining.com/breeds/poodle-colors/ · https://www.dogster.com/dog-breeds/red-toy-poodle/
- Puppy scams — https://experian.com/blogs/ask-experian/how-to-avoid-puppy-scams-when-adopting-pet
- Adoption vs "for sale" search behaviour — https://adoptapetcom.zendesk.com/hc/en-us/article_attachments/31339653558683
- Competitor pages read: marketplace.akc.org, premierpups.com, uptownpuppies.com, keystonepuppies.com, pawrade.com, crockettdoodles.com
