import type { Req } from './parse';
import type { Item, Result } from './recommend';
// Reply templates: the assistant answers in the same language mix the shopper used. PURE.
// Tanglish and Hinglish wording is the most reliable; Manglish / Tenglish / Kanglish templates follow the same pattern
// but SHOULD BE REVIEWED by a native speaker before a demo. Edit the strings below freely.

export const inr = (n: number): string => `Rs.${Math.round(n).toLocaleString('en-IN')}`;

const budgetLabel = (b: Req['budget']) => (!b ? '' : Number.isFinite(b.max) ? inr(b.max) : `${inr(b.min)}+`);
const join = (...xs: (string | false | null | undefined)[]) => xs.filter(Boolean).join(' ');

// Each language: opener, pick(), more(), date, when(), ok(), late(), cta, over(), none.
type LangT = {
  opener: string; pick: (a: PickArgs) => string; more: (n: number) => string; date: string; when: (d: number) => string;
  ok: (w: string) => string; late: (w: string, f: number | null) => string; cta: string; over: (a: OverArgs) => string; none: string;
};
type PickArgs = { B: string; O: string; name: string; price: string; rating: number | string };
type OverArgs = { B: string; noun?: string; name: string; price: string };
const LANGS: Record<string, LangT> = {
  en: {
    opener: '',
    pick: ({ B, O, name, price, rating }) => `Here's my pick${B ? ` under ${B}` : ''}${O ? ` for ${O}` : ''}: ${name}, ${price}, ${rating} stars.`,
    more: (n) => `${n} more option${n > 1 ? 's' : ''} below.`,
    date: 'It will look sharp for a date.',
    when: (d) => (d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`),
    ok: (w) => `For delivery ${w}, choose express delivery.`,
    late: (w, f) => `Delivery ${w} isn't possible; the fastest is ${f} day${f === 1 ? '' : 's'}. Try store pickup.`,
    cta: 'Want me to add it to your cart?',
    over: ({ B, noun, name, price }) => `Nothing${noun ? ` in ${noun}` : ''} under ${B}. Closest: ${name}, ${price}.`,
    none: "I couldn't find a match. Try describing it differently.",
  },
  tanglish: {
    opener: 'Bro,',
    pick: ({ B, O, name, price, rating }) => `${join(B && `${B} budget la`, O && `${O} ku`, `${name} irukku`)}, ${price}, ${rating} star.`,
    more: (n) => `Innum ${n} option irukku.`,
    date: 'Date ku pora so idhu stylish ah irukkum.',
    when: (d) => (d === 0 ? 'Innaiku' : d === 1 ? 'Nalaiku' : `${d} naal la`),
    ok: (w) => `${w} venum na express delivery select pannunga.`,
    late: (w, f) => `${w} delivery kidaikkathu, ${f} naal aagum. Store pickup try pannunga.`,
    cta: 'Cart la add pannattuma?',
    over: ({ B, noun, name, price }) => `${B} budget la ${noun || 'idhu'} edhuvum kedaikala. Close ah ${name} irukku, ${price}.`,
    none: 'Edhuvum kedaikala bro. Vera maadhiri sollunga.',
  },
  hinglish: {
    opener: 'Bhai,',
    pick: ({ B, O, name, price, rating }) => `${join(B && `${B} ke budget mein`, O && `${O} ke liye`, `ye ${name} hai`)}, ${price}, ${rating} star.`,
    more: (n) => `Aur ${n} option hain.`,
    date: 'Date par ja rahe ho toh ye stylish lagega.',
    when: (d) => (d === 0 ? 'Aaj' : d === 1 ? 'Kal' : `${d} din mein`),
    ok: (w) => `${w} ke liye express delivery chuniye.`,
    late: (w, f) => `${w} tak delivery nahi ho payegi, ${f} din lagenge. Store pickup dekhiye.`,
    cta: 'Cart mein add kar doon?',
    over: ({ B, noun, name, price }) => `${B} ke budget mein ${noun || 'kuch'} nahi mila. Sabse kareeb ${name} hai, ${price}.`,
    none: 'Kuch nahi mila bhai. Thoda alag tareeke se bolo.',
  },
  manglish: {
    opener: 'Bro,',
    pick: ({ B, O, name, price, rating }) => `${join(B && `${B} budget il`, O && `${O} nu`, `${name} und`)}, ${price}, ${rating} star.`,
    more: (n) => `Koodathe ${n} option und.`,
    date: 'Date inu pokunnath kondu ithu stylish aayirikkum.',
    when: (d) => (d === 0 ? 'Innu' : d === 1 ? 'Nale' : `${d} divasam kondu`),
    ok: (w) => `${w} vendi express delivery select cheyyu.`,
    late: (w, f) => `${w} delivery kittilla, ${f} divasam edukkum. Store pickup nokku.`,
    cta: 'Cart il add cheyyatte?',
    over: ({ B, noun, name, price }) => `${B} budget il ${noun || 'onnum'} kittiyilla. Ettavum aduthulla ${name}, ${price}.`,
    none: 'Onnum kittiyilla bro. Mattoru reethiyil parayamo?',
  },
  tenglish: {
    opener: 'Bro,',
    pick: ({ B, O, name, price, rating }) => `${join(B && `${B} budget lo`, O && `${O} ki`, `${name} undi`)}, ${price}, ${rating} star.`,
    more: (n) => `Inka ${n} options unnayi.`,
    date: 'Date ki velthunte idi stylish ga untundi.',
    when: (d) => (d === 0 ? 'Ivvala' : d === 1 ? 'Repu' : `${d} rojullo`),
    ok: (w) => `${w} kavalante express delivery select cheyyandi.`,
    late: (w, f) => `${w} delivery avvadu, ${f} rojulu pattachu. Store pickup chudandi.`,
    cta: 'Cart lo add cheyyana?',
    over: ({ B, noun, name, price }) => `${B} budget lo ${noun || 'emi'} dorakaledu. Daggara ga ${name}, ${price}.`,
    none: 'Emi dorakaledu bro. Inkoka laga cheppandi.',
  },
  kanglish: {
    opener: 'Bro,',
    pick: ({ B, O, name, price, rating }) => `${join(B && `${B} budget alli`, O && `${O} ge`, `${name} ide`)}, ${price}, ${rating} star.`,
    more: (n) => `Innu ${n} options ive.`,
    date: 'Date ge hogtidre idu stylish aagi kaanutte.',
    when: (d) => (d === 0 ? 'Ivattu' : d === 1 ? 'Nale' : `${d} dinadalli`),
    ok: (w) => `${w} beku andre express delivery select maadi.`,
    late: (w, f) => `${w} delivery sigalla, ${f} dina aagutte. Store pickup nodi.`,
    cta: 'Cart ge add maadla?',
    over: ({ B, noun, name, price }) => `${B} budget alli ${noun || 'yenu'} sigalilla. Hattira ${name}, ${price}.`,
    none: 'Yenu sigalilla bro. Bere tara heli.',
  },
};

/** Writes the spoken/printed answer in the shopper's language style. */
export function buildReply(req: Req, result: Result): string {
  const L = LANGS[req.lang] || LANGS.en;
  const B = budgetLabel(req.budget);
  const O = req.occasion || '';
  const lead = (s: string) => (L.opener ? `${L.opener} ${s}` : s);
  const out: (string | null | undefined | '')[] = [];
  const { items, over, deadline } = result;

  const deadlineLine = () => deadline && (deadline.anyMeets
    ? L.ok(L.when(deadline.days))
    : L.late(L.when(deadline.days), deadline.fastest));

  if (items.length) {
    const top = items[0];
    out.push(lead(L.pick({ B, O, name: top.name, price: inr(top.price), rating: top.rating ?? '4.0' })));
    if (items.length > 1) out.push(L.more(items.length - 1));
    if (req.companion === 'date') out.push(L.date);
    out.push(deadlineLine());
    out.push(L.cta);
  } else if (over.length) {
    out.push(lead(L.over({ B, noun: req.groups[0], name: over[0].name, price: inr(over[0].price) })));
    out.push(deadlineLine());
    out.push(L.cta);
  } else {
    out.push(lead(L.none));
  }
  return out.filter(Boolean).join(' ');
}

/** "Why this pick" line built only from real catalog facts. */
export function whyPick(req: Req, p: Item, hints: string[] = []): string {
  const bits: string[] = [];
  if (p.rating) bits.push(`${p.rating} stars${p.reviews ? ` from ${p.reviews.toLocaleString('en-IN')} reviews` : ''}`);
  if (p.mrp > p.price && p.discount) bits.push(`${Math.round(p.discount)}% off MRP`);
  if (req.occasion && hints.length) bits.push(`${hints[0].toUpperCase() === hints[0] ? hints[0] : hints[0]} fits ${req.occasion}`);
  else if (req.occasion) bits.push(`${req.occasion} pick`);
  const max = req.budget?.max;
  if (max != null && Number.isFinite(max)) bits.push(p.price <= max ? `${inr(max - p.price)} under your ${inr(max)}` : `above your ${inr(max)}`);
  return bits.join(', ');
}
