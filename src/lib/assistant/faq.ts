// Store-help answers ("ask anything"): warranty, returns, delivery, EMI, coupons, tracking... PURE, rule-based.
// Facts come ONLY from what boAt's site shows (benefit strip, announcement bar, nav). Anything else is phrased as
// "see the product page / checkout". Tanglish and Hinglish lines are the most reliable; other styles fall back to English.
export type Faq = {
  id: string; title: string; words: string[]; link: string; linkLabel: string;
  en: string; tanglish?: string; hinglish?: string;
};

export const FAQS: Faq[] = [
  {
    id: 'warranty', title: 'Warranty', link: '/collections/true-wireless-earbuds', linkLabel: 'Browse earbuds',
    words: ['warranty', 'waranty', 'warrenty', 'guarantee', 'garranty', 'warrantee', 'kaaranti'],
    en: 'boAt products show a 12+3 months warranty on the site. The exact terms are on each product page and your invoice.',
    tanglish: 'boAt site la 12+3 month warranty nu kaattuthu. Exact terms product page la, invoice la irukkum.',
    hinglish: 'boAt site par 12+3 mahine ki warranty dikhai gayi hai. Exact terms product page aur invoice par milenge.',
  },
  {
    id: 'returns', title: 'Replacement and returns', link: '/search?q=', linkLabel: 'Keep shopping',
    words: ['return', 'returns', 'refund', 'refunds', 'replacement', 'replace', 'exchange', 'wapas', 'wapis', 'thirumba', 'thirupi', 'cancel'],
    en: 'boAt lists a 7-day replacement on the site. Check the product page for what is covered. In this demo store, checkout takes no payment.',
    tanglish: 'boAt site la 7-day replacement irukku nu kaattuthu. Enna cover aagum nu product page la paarunga. Intha demo la payment edukkala.',
    hinglish: 'boAt site par 7-day replacement likha hai. Kya cover hai ye product page par dekhiye. Is demo mein payment nahi liya jata.',
  },
  {
    id: 'delivery', title: 'Delivery', link: '/cart', linkLabel: 'Go to cart',
    words: ['delivery', 'deliver', 'shipping', 'ship', 'dispatch', 'courier', 'arrive', 'delivered', 'milega', 'eppo', 'pincode'],
    en: 'The site advertises free express delivery (terms apply). Enter your pincode on a product page to see the delivery date. Delivery dates in this demo are sample data.',
    tanglish: 'Free express delivery nu site la kaattuthu (terms undu). Product page la pincode potta delivery date theriyum. Demo la date ellam sample data.',
    hinglish: 'Site par free express delivery likhi hai (shartein lagu). Product page par pincode daalkar date dekhiye. Demo mein dates sample data hain.',
  },
  {
    id: 'emi', title: 'EMI and payments', link: '/cart', linkLabel: 'Go to cart',
    words: ['emi', 'upi', 'cod', 'payment', 'payments', 'installment', 'instalment', 'snapmint', 'paylater', 'cards', 'card'],
    en: 'The home page shows 0% EMI on UPI via partners, and an extra 5% off on prepaid orders. Payment options appear at checkout; this demo checkout takes no real payment.',
    tanglish: 'Home page la UPI la 0% EMI, prepaid ku extra 5% off nu kaattuthu. Payment options checkout la varum; intha demo la real payment illa.',
    hinglish: 'Home page par UPI par 0% EMI aur prepaid par extra 5% off dikhaya gaya hai. Payment options checkout par milenge; demo mein real payment nahi hai.',
  },
  {
    id: 'coupons', title: 'Offers and coupons', link: '/cart', linkLabel: 'Apply in cart',
    words: ['coupon', 'coupons', 'code', 'promo', 'offer', 'offers', 'discount', 'discounts', 'deal', 'deals', 'boathead', 'xmas26', 'sale', 'voucher'],
    en: 'Use code BOATHEAD or XMAS26 for an extra 5% off on prepaid orders. Apply it on the cart page.',
    tanglish: 'BOATHEAD illa XMAS26 code use pannunga, prepaid order ku extra 5% off. Cart page la apply pannunga.',
    hinglish: 'BOATHEAD ya XMAS26 code use kijiye, prepaid order par extra 5% off. Cart page par apply karein.',
  },
  {
    id: 'track', title: 'Track your order', link: '/account', linkLabel: 'Open my account',
    words: ['track', 'tracking', 'status', 'where', 'orders', 'order'],
    en: 'Track Your Order is in the More menu. In this demo, orders you place appear under My Account.',
    tanglish: 'Track Your Order More menu la irukku. Intha demo la nee podura orders My Account la theriyum.',
    hinglish: 'Track Your Order More menu mein hai. Is demo mein aapke orders My Account mein dikhte hain.',
  },
  {
    id: 'store', title: 'Store locator', link: '/search?q=', linkLabel: 'Browse products',
    words: ['store', 'stores', 'showroom', 'shop', 'locator', 'nearby', 'branch', 'outlet'],
    en: 'Store Locator is in the More menu on boAt. This demo store is online only.',
    tanglish: 'Store Locator More menu la irukku. Intha demo online only.',
    hinglish: 'Store Locator More menu mein hai. Ye demo sirf online hai.',
  },
  {
    id: 'support', title: 'Customer support', link: '/', linkLabel: 'Back to home',
    words: ['support', 'contact', 'helpline', 'complaint', 'care', 'customer', 'service', 'email', 'phone', 'call'],
    en: 'For real boAt support use the contact details on boat-lifestyle.com. This demo does not have a support desk.',
    tanglish: 'Real boAt support ku boat-lifestyle.com la contact details paarunga. Intha demo la support desk illa.',
    hinglish: 'Real boAt support ke liye boat-lifestyle.com ke contact details dekhiye. Is demo mein support desk nahi hai.',
  },
  {
    id: 'gst', title: 'GST invoice', link: '/checkout', linkLabel: 'Go to checkout',
    words: ['gst', 'invoice', 'bill', 'billing', 'tax', 'taxes'],
    en: 'GST billing is offered (shown in the benefits strip). Prices include all taxes.',
    tanglish: 'GST billing kidaikkum (benefits strip la irukku). Price la ella tax um include.',
    hinglish: 'GST billing milti hai (benefits strip mein dikhta hai). Price mein sab tax shamil hain.',
  },
  {
    id: 'gifting', title: 'Gifting, corporate and personalisation', link: '/search?q=gift', linkLabel: 'See gift picks',
    words: ['gifting', 'corporate', 'bulk', 'personalised', 'personalized', 'personalisation', 'personalization', 'custom', 'engraving'],
    en: 'boAt has a Gifting Store, Corporate Orders and boAt Personalisation in the main menu. This demo links them to gift-friendly products.',
    tanglish: 'Gifting Store, Corporate Orders, boAt Personalisation menu la irukku. Intha demo la gift products ku link pannirukken.',
    hinglish: 'Gifting Store, Corporate Orders aur boAt Personalisation menu mein hain. Is demo mein ye gift products se jude hain.',
  },
];

export const FAQ_OPENERS: Record<string, string> = { en: '', tanglish: 'Bro,', hinglish: 'Bhai,', manglish: 'Bro,', tenglish: 'Bro,', kanglish: 'Bro,' };

export const HELP_EXAMPLES = [
  'bro enakitta 1500 iruku, gym ku earbuds venum',
  'airdopes 141 vs airdopes 161',
  'warranty enna',
  'best smartwatch under 3000',
];

export const HELP: Record<string, string> = {
  en: "I didn't catch that. Try a budget and a product (\"earbuds under 1500 for gym\"), compare two products (\"airdopes 141 vs 161\"), or ask about warranty, delivery, EMI or coupons.",
  tanglish: 'Puriyala bro. Budget + product sollunga ("1500 ku gym earbuds"), illa rendu product compare pannunga ("airdopes 141 vs 161"), illa warranty, delivery, EMI, coupon pathi kelunga.',
  hinglish: 'Samjha nahi bhai. Budget aur product bolo ("1500 ke andar gym earbuds"), do products compare karo ("airdopes 141 vs 161"), ya warranty, delivery, EMI, coupon ke baare mein pucho.',
};
