// Word lists for the multilingual shopping assistant. PURE DATA: no imports.
//
// Romanised Indian languages have no standard spelling ("iruku", "irukku", "irukkuthu"), so parse.js also
// accepts near-misses (one character off) for words of 6+ letters. These lists are the main quality lever:
// a native speaker should review and extend them. Mark anything unsure and test with real sentences.

export const LANG_LABEL: Record<string, string> = {
  en: 'English', tanglish: 'Tanglish', hinglish: 'Hinglish', manglish: 'Manglish', tenglish: 'Tenglish', kanglish: 'Kanglish',
};

// Marker words: if a sentence contains these, it is probably written in that language mix.
export const LANG_MARKERS: Record<string, string[]> = {
  tanglish: ['enakku', 'enaku', 'enakitta', 'enkitta', 'iruku', 'irukku', 'irukkuthu', 'irukkum', 'venum', 'vendum', 'venumnu',
    'nalaiku', 'naalaiku', 'nalaikku', 'nalai', 'naalai', 'paatu', 'sound', 'solla', 'sollu', 'sollunga', 'mudiuma', 'mudiyuma', 'pora', 'poren',
    'kooda', 'koodave', 'ku', 'kela', 'keela', 'kammiya', 'nalla', 'romba', 'konjam', 'thevai', 'kudu', 'kudunga', 'kaattu',
    'kaatunga', 'ennoda', 'ungalukku', 'machan', 'machi', 'idhula', 'ithula', 'athula', 'pannunga', 'pannu', 'inniku',
    'innaiku', 'innikku', 'vachirukken', 'vechirukken', 'kulla', 'kulle'],
  hinglish: ['mujhe', 'mereko', 'mere', 'chahiye', 'chahie', 'hai', 'hain', 'kal', 'aaj', 'batao', 'bataiye', 'bataye', 'dikhao',
    'dikhaiye', 'ke', 'liye', 'saath', 'sath', 'kitna', 'kitne', 'sasta', 'accha', 'achha', 'acha', 'yaar', 'bhai', 'kya', 'mein',
    'tak', 'andar', 'wala', 'wali', 'dena', 'dijiye', 'paas', 'zyada', 'kuch'],
  manglish: ['enikku', 'venam', 'venamo', 'aanu', 'undu', 'und', 'nale', 'parayamo', 'parayu', 'parayoo', 'ente', 'evide',
    'kollam', 'njan', 'ninte', 'kaanikku', 'kaanikkamo', 'ithu', 'ithil', 'nokku', 'vendi', 'cheyyu', 'cheyyamo', 'kittumo',
    'aayirikkum', 'pokunnu', 'koode'],
  tenglish: ['naaku', 'naku', 'kavali', 'kavalsindi', 'kavalante', 'unnadi', 'undi', 'unnayi', 'repu', 'ivala', 'ivvala', 'cheppu',
    'cheppandi', 'ela', 'enti', 'chala', 'bagundi', 'tho', 'meeru', 'nuvvu', 'lopu', 'velthunna', 'velthunte', 'kosam', 'oka',
    'chupinchu', 'chupinchandi', 'konali'],
  kanglish: ['nanage', 'nange', 'beku', 'beka', 'ide', 'idhe', 'nale', 'heli', 'helidri', 'helu', 'yaavdu', 'yavdu', 'thumba',
    'tumba', 'chennagide', 'nimge', 'nimage', 'hogtidini', 'hogtidivi', 'alli', 'jote', 'olage', 'torisi', 'sigutta', 'agutte'],
};

// Speech recognition returns native script (ta-IN gives Tamil letters). Map the common words to the Roman markers above.
export const SCRIPT_MAP: Record<string, string> = {
  // Tamil
  'எனக்கு': 'enakku', 'இருக்கு': 'iruku', 'இருக்கிறது': 'iruku', 'வேணும்': 'venum', 'வேண்டும்': 'venum', 'நாளைக்கு': 'nalaiku',
  'நாளை': 'nalai', 'இன்னைக்கு': 'inniku', 'இன்று': 'indru', 'சொல்ல': 'solla', 'சொல்லு': 'sollu', 'சொல்லுங்க': 'sollunga',
  'முடியுமா': 'mudiuma', 'போற': 'pora', 'கூட': 'kooda', 'பார்ட்டி': 'party', 'பார்ட்டிக்கு': 'party', 'ஷர்ட்': 'shirt',
  'சட்டை': 'sattai', 'பட்ஜெட்': 'budget', 'ரூபாய்': 'rs', 'ரூபா': 'rs', 'காதலி': 'girlfriend', 'கேர்ள்பிரண்ட்': 'girlfriend',
  'கீழ': 'kela', 'கீழே': 'kela', 'நல்ல': 'nalla', 'செருப்பு': 'cheruppu', 'வாட்ச்': 'watch', 'கடிகாரம்': 'kadigaram',
  'கண்ணாடி': 'kannadi', 'ஷூ': 'shoe', 'நாற்காலி': 'naarkaali', 'மேசை': 'mesai', 'விளக்கு': 'vilakku', 'க்கு': 'ku', 'பெஸ்ட்': 'best',
  // Hindi
  'मुझे': 'mujhe', 'चाहिए': 'chahiye', 'कल': 'kal', 'आज': 'aaj', 'पार्टी': 'party', 'शर्ट': 'shirt', 'कमीज': 'kamiz',
  'बजट': 'budget', 'रुपये': 'rs', 'रुपए': 'rs', 'गर्लफ्रेंड': 'girlfriend', 'के': 'ke', 'लिए': 'liye', 'साथ': 'saath',
  'अंदर': 'andar', 'बताओ': 'batao', 'दिखाओ': 'dikhao', 'जूते': 'joote', 'घड़ी': 'ghadi', 'चश्मा': 'chashma', 'कुर्सी': 'kursi',
  'मेज': 'mez', 'है': 'hai', 'में': 'mein', 'अच्छा': 'achha', 'सस्ता': 'sasta', 'भाई': 'bhai', 'यार': 'yaar', 'तक': 'tak', 'बेस्ट': 'best',
  // Telugu
  'నాకు': 'naaku', 'కావాలి': 'kavali', 'రేపు': 'repu', 'పార్టీ': 'party', 'షర్ట్': 'shirt', 'బడ్జెట్': 'budget',
  'రూపాయలు': 'rs', 'లో': 'lo', 'కోసం': 'kosam', 'చెప్పు': 'cheppu', 'బెస్ట్': 'best',
  // Kannada
  'ನನಗೆ': 'nanage', 'ಬೇಕು': 'beku', 'ನಾಳೆ': 'nale', 'ಪಾರ್ಟಿ': 'party', 'ಶರ್ಟ್': 'shirt', 'ಬಜೆಟ್': 'budget',
  'ರೂಪಾಯಿ': 'rs', 'ಒಳಗೆ': 'olage', 'ಗೆ': 'ge', 'ಬೆಸ್ಟ್': 'best',
  // Malayalam
  'എനിക്ക്': 'enikku', 'വേണം': 'venam', 'നാളെ': 'nale', 'പാർട്ടി': 'party', 'ഷർട്ട്': 'shirt', 'ബജറ്റ്': 'budget',
  'രൂപ': 'rs', 'പറയാമോ': 'parayamo', 'ബെസ്റ്റ്': 'best',
};

// Script fallback when no marker word was recognised: which reply style to use.
export const SCRIPT_LANG: [RegExp, string][] = [
  [/[஀-௿]/, 'tanglish'], [/[ऀ-ॿ]/, 'hinglish'], [/[ఀ-౿]/, 'tenglish'],
  [/[ಀ-೿]/, 'kanglish'], [/[ഀ-ൿ]/, 'manglish'],
];

// Native or colloquial product words -> canonical group (see GROUPS).
export const NATIVE_NOUNS: Record<string, string> = {
  kadigaram: 'smartwatch', ghadi: 'smartwatch', gadiyaram: 'smartwatch', gadiyara: 'smartwatch', ghadiyal: 'smartwatch',
  kaathu: 'earbuds', kaan: 'earbuds', bluetooth: 'earbuds', headset: 'headphones',
};

// English aliases per group. Each group is also a boAt collection (see CATEGORY_GROUP / GROUP_HANDLE).
export const GROUPS: Record<string, string[]> = {
  earbuds: ['earbud', 'earbuds', 'tws', 'airdopes', 'true-wireless', 'truewireless', 'buds'],
  neckband: ['neckband', 'neckbands', 'rockerz', 'wireless-neckband'],
  earphones: ['earphone', 'earphones', 'wired', 'bassheads', 'in-ear', 'earpods'],
  headphones: ['headphone', 'headphones', 'headset', 'over-ear', 'on-ear', 'gaming-headset'],
  smartwatch: ['watch', 'watches', 'smartwatch', 'smartwatches', 'wave', 'xtend', 'lunar', 'ultima', 'wearable', 'wearables', 'band'],
  speaker: ['speaker', 'speakers', 'stone', 'party-speaker'],
  soundbar: ['soundbar', 'soundbars', 'home-theatre', 'hometheatre'],
  trimmer: ['trimmer', 'trimmers', 'grooming', 'shaver', 'beard'],
  powerbank: ['powerbank', 'power-bank', 'powerbanks'],
  charger: ['charger', 'chargers', 'adapter', 'cable', 'cables', 'wall-charger'],
};

// Slim.category (collection handle) -> group. Makes membership exact; unknown categories fall back to word matching.
export const CATEGORY_GROUP: Record<string, string> = {
  'true-wireless-earbuds': 'earbuds', 'wireless-neckbands': 'neckband', 'wired-earphones': 'earphones', headphones: 'headphones',
  'smart-watches': 'smartwatch', 'wireless-speakers': 'speaker', soundbars: 'soundbar', trimmers: 'trimmer',
  'power-banks': 'powerbank', 'chargers-cables': 'charger',
};
export const GROUP_HANDLE: Record<string, string> = Object.fromEntries(Object.entries(CATEGORY_GROUP).map(([h, g]) => [g, h]));

export const OCCASIONS: Record<string, string[]> = {
  gym: ['gym', 'workout', 'exercise', 'running', 'jogging', 'sweat', 'sports', 'fitness'],
  gaming: ['gaming', 'game', 'gamer', 'pubg', 'bgmi', 'valorant', 'esports', 'lag'],
  travel: ['travel', 'trip', 'flight', 'commute', 'journey', 'metro', 'train', 'trek'],
  calls: ['calls', 'call', 'meeting', 'meetings', 'wfh', 'office', 'online-class', 'class', 'mic', 'zoom'],
  bass: ['bass', 'bassy', 'bassheads', 'thump', 'deep-bass', 'party', 'dj'],
  gift: ['gift', 'present', 'parisu', 'tohfa', 'birthday', 'brother', 'sister'],
  casual: ['daily', 'everyday', 'college', 'casual', 'campus'],
};

// Words (matched against title, tags, category) that make a product a better fit for an occasion.
export const OCCASION_HINTS: Record<string, string[]> = {
  gym: ['ipx', 'sweatproof', 'waterproof', 'neckband', 'rockerz', 'sports', 'fitness', 'secure', 'band'],
  gaming: ['gaming', 'beast', 'low-latency', 'latency', 'rgb', 'headset', 'airdopes', 'bass'],
  travel: ['anc', 'noise', 'cancellation', 'enx', 'battery', 'playback', 'lightweight', 'neckband', 'case'],
  calls: ['enx', 'mic', 'microphone', 'noise', 'call', 'calling', 'btcall', 'airdopes'],
  bass: ['bass', 'bassheads', 'boomin', 'stone', 'speaker', 'nirvana', 'rockerz', 'party', 'thunder'],
  gift: ['gift', 'smartwatch', 'airdopes', 'speaker', 'stone', 'premium'],
  casual: ['everyday', 'airdopes', 'neckband', 'wave', 'smartwatch'],
};

export const COMPANIONS: Record<string, string[]> = {
  date: ['girlfriend', 'gf', 'boyfriend', 'bf', 'date', 'wife', 'husband', 'pondatti', 'lover', 'partner', 'crush', 'kadhali', 'premika'],
  family: ['amma', 'appa', 'mom', 'dad', 'mother', 'father', 'family', 'parents', 'anna', 'akka', 'thambi', 'thangai', 'sister', 'brother'],
  friends: ['friends', 'friend', 'nanban', 'dost', 'buddies'],
};

export const TOMORROW = ['tomorrow', 'tmrw', 'tomorow', 'nalaiku', 'naalaiku', 'nalaikku', 'nalai', 'naalai', 'naale', 'nale', 'repu', 'kal'];
export const TODAY = ['today', 'tonight', 'inniku', 'innaiku', 'innikku', 'inniki', 'indru', 'aaj', 'ivala', 'ivvala'];
export const URGENT = ['urgent', 'asap', 'express', 'immediately', 'udane', 'jaldi', 'turant'];
export const BEST = ['best', 'finest', 'better', 'nalla', 'sirandha', 'achha', 'accha', 'acha', 'kollam'];
export const CHEAP = ['cheap', 'cheapest', 'sasta', 'affordable', 'kammi', 'kammiya'];
export const PREMIUM = ['premium', 'costly', 'luxury', 'expensive'];
export const ASK = ['suggest', 'recommend', 'show', 'tell', 'give', 'find', 'looking', 'need', 'want', 'wanna', 'solla', 'sollu',
  'sollunga', 'mudiuma', 'mudiyuma', 'batao', 'bataiye', 'bataye', 'dikhao', 'dikhaiye', 'cheppu', 'cheppandi', 'parayamo',
  'parayu', 'heli', 'helidri', 'kaanikku', 'kaatu', 'kaattu', 'kaatunga', 'chupinchu', 'chupinchandi', 'torisi',
  'venum', 'vendum', 'chahiye', 'chahie', 'venam', 'kavali', 'kavalante', 'beku', 'beka'];
export const MIN_WORDS = ['above', 'over', 'minimum', 'min', 'atleast', 'mele', 'mela', 'upar'];

// Sentences shown as clickable examples in the search box.
export const EXAMPLES: { lang: string; text: string }[] = [
  { lang: 'tanglish', text: 'bro enakitta 1500 iruku, gym ku earbuds venum' },
  { lang: 'hinglish', text: 'mere paas 2000 hai, gaming headphones chahiye' },
  { lang: 'en', text: 'best smartwatch under 3000' },
  { lang: 'tanglish', text: 'enakku bass nalla irukura speaker venum' },
  { lang: 'en', text: 'airdopes 141 vs airdopes 161' },
  { lang: 'tanglish', text: 'warranty enna' },
];

// Extra native-script product words (speech recognition output).
Object.assign(SCRIPT_MAP, {
  'ஹெட்போன்': 'headphones', 'இயர்பட்ஸ்': 'earbuds', 'ஸ்பீக்கர்': 'speaker', 'ஸ்மார்ட்வாட்ச்': 'smartwatch',
  'ईयरबड्स': 'earbuds', 'हेडफोन': 'headphones', 'स्पीकर': 'speaker', 'स्मार्टवॉच': 'smartwatch', 'गेमिंग': 'gaming', 'जिम': 'gym',
});
