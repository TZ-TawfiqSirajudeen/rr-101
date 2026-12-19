# INNOVATION.md - boAt Lifestyle: "Ask boAt" multilingual shopping assistant

Site: boAt Lifestyle (audio + wearables, prices in INR). Stack: Next.js App Router + TypeScript.
Source: `~/.claude/skills/multilingual-assistant/code/` (plain JS, copy it, do not rewrite it).

## Honest statement (say this to the judges)
- Rule-based: a lexicon plus an edit-distance tolerant parser. It is NOT AI/LLM.
- Offline, on-device, no API key, no server call, nothing to leak. No credentials anywhere in this repo.
- Understands budget, product, use-case, companion and deadline words. Unknown words are ignored.
- Tanglish and Hinglish are the strongest. Manglish/Tenglish/Kanglish replies are not native-reviewed: do not demo them.
- Delivery days are mock data (default 4). The card already says so.
- Voice (mic) is Chrome/Edge only, needs internet, optional. Demo with typed text; voice is a bonus.
- Recommendations always come from our own catalog, so it cannot suggest a product that does not exist.

## 1. Port plan (Next.js App Router + TS)
1. Pure TS module (no React, no browser APIs) at `src/lib/assistant/`:
   `lexicon.ts`, `parse.ts`, `recommend.ts`, `reply.ts`, `index.ts`. Rename `.js` to `.ts`, add types (`Product`, `Req`, `Result`), keep logic identical. `index.ts` exports `understand(text, catalog, { buildUrl })`.
2. Client component `src/components/assistant/AssistantSearch.tsx` with `'use client'` at the top. It wraps the header search input (replace the existing SearchBox). Uses `useRouter()` from `next/navigation` for `router.push(filterUrl)` on Enter and "See all N matches".
3. `src/components/assistant/AssistantCard.tsx` (`'use client'`): chips, reply, up to 3 picks with Add to cart, "why this pick" line, "See all N matches".
4. `src/hooks/useVoice.ts` (`'use client'`, guard `window`/`webkitSpeechRecognition` inside `useEffect` so SSR does not crash). Optional.
5. Catalog: import the product array on the client (`import products from '@/data/products'`) or pass it as a prop from a server layout. 100-300 products is fine for the client bundle. No API route needed.
6. Catalog field mapping (in `recommend.ts`): `name, category(=product type), price, mrp, rating, reviews, tags, stock`. boAt/Shopify: map `product_type` to `category`, `variants[0].price` to `price`, `compare_at_price` to `mrp`. Keep `tags` (e.g. `bassheads`, `gaming`, `anc`).
7. Scripts: copy `scripts/assistant.test.mjs`, add boAt cases (section 6), run with `npx tsx scripts/assistant.test.ts`. Do not fall back to the `/shop` default URL.
8. `npm run build` and a typecheck must pass. Test: type `earbuds` (normal search still works), a sentence, Enter, clear X, 390 px width, console clean.

## 2. boAt GROUPS lexicon edits (`lexicon.ts`)
Split the starter's single `earphones` group so each boAt category is its own filter. Remove unused groups (shirt, sofa, etc.) so they never fire.
```ts
export const GROUPS = {
  earbuds:    ['earbud','earbuds','tws','airdopes','true-wireless','truewireless','buds'],
  neckband:   ['neckband','neckbands','rockerz','wireless-neckband'],
  earphones:  ['earphone','earphones','wired','bassheads','in-ear','earpods'],
  headphones: ['headphone','headphones','headset','over-ear','on-ear','gaming-headset'],
  smartwatch: ['watch','watches','smartwatch','smartwatches','wave','xtend','lunar','ultima','wearable','wearables','band'],
  speaker:    ['speaker','speakers','stone','aavante','party-speaker'],
  soundbar:   ['soundbar','soundbars','home-theatre','hometheatre'],
  trimmer:    ['trimmer','trimmers','grooming','shaver','beard'],
  charger:    ['charger','chargers','adapter','cable','cables','powerbank','power-bank','wall-charger'],
};
```
Add to `NATIVE_NOUNS`: `earphone`-like colloquials: `headset: 'headphones'`, `kaathu: 'earbuds'` (Tamil "ear", flag as unreviewed), `kaan: 'earbuds'`, `ghadi: 'smartwatch'`, `kadigaram: 'smartwatch'`, `gadiyaram: 'smartwatch'`, `bluetooth: 'earbuds'`. Add to `SCRIPT_MAP`: `'ஹெட்போன்': 'headphones'`, `'இயர்பட்ஸ்': 'earbuds'`, `'ஸ்பீக்கர்': 'speaker'`, `'ईयरबड्स': 'earbuds'`, `'हेडफोन': 'headphones'`, `'स्पीकर': 'speaker'`, `'स्मार्टवॉच': 'smartwatch'`.

Use-cases (replace `OCCASIONS` and `OCCASION_HINTS`; hints are matched against name/tags/category/description):
```ts
OCCASIONS = {
  gym:    ['gym','workout','exercise','running','jogging','sweat','sports','fitness'],
  gaming: ['gaming','game','gamer','pubg','bgmi','valorant','esports','lag'],
  travel: ['travel','trip','flight','commute','journey','metro','train','trek'],
  calls:  ['calls','call','meeting','meetings','wfh','office','online-class','class','mic','zoom'],
  bass:   ['bass','bassy','bassheads','thump','deep-bass','party','dj'],
  gift:   ['gift','present','parisu','tohfa','birthday','brother','sister'],
  casual: ['daily','everyday','college','casual','campus'],
};
OCCASION_HINTS = {
  gym:    ['ipx','sweatproof','waterproof','neckband','rockerz','sports','fitness','secure','band'],
  gaming: ['gaming','beast','low-latency','latency','rgb','headset','airdopes','bass'],
  travel: ['anc','noise','cancellation','enx','battery','playback','lightweight','neckband','case'],
  calls:  ['enx','mic','microphone','noise','call','calling','bluetooth-calling','airdopes'],
  bass:   ['bass','bassheads','boomin','stone','speaker','nirvana','rockerz','party'],
  gift:   ['gift','smartwatch','airdopes','speaker','stone'],
  casual: ['everyday','airdopes','neckband','wave','smartwatch'],
};
```
Budgets: the existing parser already handles `1500`, `1.5k`, `under/ke andar/kela/kulla/kammiya`, ranges and `lakh`. Add a test for `rs 999`, `1k`, `500 ku kela`, `2000 ke andar`. boAt price band: INR 299 to roughly 9,999, so no changes to the parser.
Also add boAt words to `LANG_MARKERS.tanglish` only if missing: `kaathu`, `paatu`, `sound`. Keep edits small and re-run the tests after each one.
Caveat (not yet verified): `parse.ts` and `reply.ts` may reference the old occasion keys (`party`, `wedding`, `office`, `trek`) in reply wording. After changing `OCCASIONS`, grep for those keys and run the tests. New keys `gaming/calls/bass/travel` need a one-line label in reply/chips.

## 3. filterUrl mapping (`buildUrl` passed to `understand`)
Default is `/shop?cat=&max=&min=&sort=`. boAt is Shopify-style, so route to collection handles with our own query params. Confirm the real handles during site-recon; these are the expected ones:
```ts
const HANDLE: Record<string,string> = {
  earbuds:'true-wireless-earbuds', neckband:'neckbands', earphones:'wired-earphones',
  headphones:'headphones', smartwatch:'smart-watches', speaker:'wireless-speakers',
  soundbar:'soundbars', trimmer:'trimmers', charger:'chargers-cables',
};
const buildUrl = (req) => {
  const g = req.groups.length === 1 ? HANDLE[req.groups[0]] : null;
  const p = new URLSearchParams();
  if (req.budget) { if (Number.isFinite(req.budget.max)) p.set('max', String(req.budget.max)); if (req.budget.min) p.set('min', String(req.budget.min)); }
  if (req.occasion) p.set('use', req.occasion);          // gym | gaming | travel | calls | bass
  p.set('sort', req.wantsBest ? 'rating' : req.pref==='cheap' ? 'price-asc' : req.pref==='premium' ? 'price-desc' : 'best-selling');
  return `${g ? `/collections/${g}` : '/collections/all'}?${p}`;
};
```
The collection page (`app/collections/[handle]/page.tsx`) must read `min`, `max`, `sort`, `use` from `searchParams` and apply them, otherwise the "See all N matches" link will land on an unfiltered page. `use` filters by tag/hints. If there is no time for `use`, drop it from the URL.

## 4. INR currency
`inr()` in `reply.ts` already formats `₹1,499` with `toLocaleString('en-IN')`. Use the same helper in the card and the cart (one shared `formatINR`). No other change. Show MRP struck through and the discount percent next to the price, as boAt does.

## 5. "Why this pick" line
Add `whyPick(req, product, result): string` in `reply.ts`, built from facts already in the data, no invention:
- budget: `Rs 1,299, within your Rs 1,500` (or `Rs 201 under budget`)
- rating: `4.3 stars from 18,200 reviews`
- discount: `45% off MRP` when `mrp > price`
- use-case: the first matched hint word, e.g. `has ANC for travel`, `IPX7 sweatproof for the gym`, `ENx mic for calls`
- deadline: `arrives in 2 days (sample data)` when a deadline was asked
Render as a small grey line under each pick: `Why: 4.3 stars from 18,200 reviews, 45% off, ANC for travel, Rs 201 under budget.` Say it in the reply language for the top pick only (Tanglish/Hinglish template strings), English for the other two.

## 6. Five rehearsed demo sentences
Run each one against the final catalog the day-of and write the real top pick into the test file. "Expected" is the intended behaviour; exact product names depend on the scraped catalog and are NOT verified yet.
1. Tanglish: `bro enakitta 1500 iruku, gym ku nalla neckband venum`
   Chips: Budget up to Rs 1,500 / neckband / Gym. Reply in Tanglish. Picks: top-rated Rockerz neckband(s) at or below 1,500 (IPX sweatproof preferred). Link: `/collections/neckbands?max=1500&use=gym&sort=best-selling`.
2. Hinglish: `mujhe 2000 ke andar gaming ke liye headphones chahiye`
   Chips: Budget up to Rs 2,000 / headphones / Gaming. Picks: headphones at or below 2,000 with gaming/low-latency/RGB hints. Link: `/collections/headphones?max=2000&use=gaming`.
3. English: `best TWS earbuds for calls under 2500`
   Chips: Budget up to Rs 2,500 / earbuds / Calls / Best rated. Picks: highest-rated Airdopes at or below 2,500 with ENx/mic hints. Link: `/collections/true-wireless-earbuds?max=2500&use=calls&sort=rating`.
4. Tanglish: `machan 3000 kulla smartwatch venum, girlfriend kooda gift ku, nalaiku`
   Chips: Budget up to Rs 3,000 / smartwatch / Gift / Date / Needed tomorrow. Picks: smartwatch within budget, in-time delivery first (mock days). Link: `/collections/smart-watches?max=3000&use=gift`.
5. Hinglish: `bhai party ke liye bass wala speaker dikhao 5000 tak`
   Chips: Budget up to Rs 5,000 / speaker / Bass (or Party). Picks: Stone/Aavante speakers at or below 5,000 with bass hints. Link: `/collections/wireless-speakers?max=5000&use=bass`.
Fallback line if a catalog gap breaks one: the "closest over budget" reply (`over[]`) is built in, so it never shows an empty card.
Sanity negatives (must NOT trigger the card): `airdopes 141` and `boat stone` (normal search keeps working).

## 7. 20-second demo script
- 0-4s: type `airdopes` and show normal suggestions and results (normal search is untouched).
- 4-8s: clear it, click the example chip `bro enakitta 1500 iruku, gym ku nalla neckband venum`.
- 8-15s: point at the chips (budget, neckband, gym), the Tanglish reply, the top pick with the "Why: rating, discount, sweatproof, under budget" line, and tap Add to cart (INR prices).
- 15-18s: click "See all N matches", landing on `/collections/neckbands?max=1500&use=gym` already filtered.
- 18-20s: one sentence: "Rule-based lexicon and spelling-tolerant parser, no AI, no API key, runs on-device, so it is instant and private. boAt buyers write in Tanglish and Hinglish, but the site only has English search."

## 8. Ported file list
| Source (skill) | Target in Next.js app |
|---|---|
| `lib/assistant/lexicon.js` | `src/lib/assistant/lexicon.ts` (boAt GROUPS and OCCASIONS above) |
| `lib/assistant/parse.js` | `src/lib/assistant/parse.ts` |
| `lib/assistant/recommend.js` | `src/lib/assistant/recommend.ts` (field mapping, buildUrl option) |
| `lib/assistant/reply.js` | `src/lib/assistant/reply.ts` (`inr`, add `whyPick`) |
| `lib/assistant/index.js` | `src/lib/assistant/index.ts` |
| `hooks/useVoice.js` | `src/hooks/useVoice.ts` (`'use client'`, SSR guard) |
| `components/assistant/AssistantCard.jsx` | `src/components/assistant/AssistantCard.tsx` |
| `components/SearchBox.jsx` | `src/components/assistant/AssistantSearch.tsx` (`'use client'`, `next/navigation` router) |
| `scripts/assistant.test.mjs` | `scripts/assistant.test.ts` (add the 5 sentences) |
| (new) | `app/collections/[handle]/page.tsx` must honour `min`, `max`, `sort`, `use` |

## 9. Minutes needed (about 40 total)
- Copy and convert to TS, fix types: 10
- boAt lexicon (GROUPS, OCCASIONS, hints, native words): 8
- AssistantSearch client component plus router/Next wiring, catalog import: 8
- buildUrl plus collection page reading params: 6
- `whyPick` line plus INR check: 4
- Tests with the 5 sentences against the real catalog, fix misses: 6
- Build, 390 px check, console check: 4
Cut order if short on time: voice, `use` param, `whyPick` for picks 2 and 3, native-script map. Never cut: the card, the chips, the filter link.
