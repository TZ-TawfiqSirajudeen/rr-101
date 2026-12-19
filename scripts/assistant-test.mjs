// Runs the assistant against the real catalog: node scripts/assistant-test.mjs  (no extra dependencies: uses the project's typescript)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const src = 'src/lib/assistant', out = path.join(os.tmpdir(), 'boat-assistant-test');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(src).filter((f) => f.endsWith('.ts'))) {
  const js = ts.transpileModule(fs.readFileSync(path.join(src, f), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  fs.writeFileSync(path.join(out, f.replace(/\.ts$/, '.js')), js);
}
const A = require(path.join(out, 'index.js'));
const raw = JSON.parse(fs.readFileSync('src/data/catalog.json', 'utf8'));
const catalog = raw.map((p) => ({ id: p.id, handle: p.handle, title: p.title, category: p.category, price: p.price, mrp: p.mrp, discount: p.discount, rating: p.rating, reviews: p.reviews, tags: p.tags, available: p.available, image: p.images[0] || '', colors: p.variants.length }));

let pass = 0, fail = 0;
const t = (name, ok, info = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + info}`); };
const run = (q) => A.answer(q, catalog);

// shopping sentences: kind, language, budget respected
const shop = [
  ['bro enakitta 1500 iruku, gym ku earbuds venum', 'tanglish', 1500, 'earbuds'],
  ['mere paas 2000 hai, gaming headphones chahiye', 'hinglish', 2000, 'headphones'],
  ['best smartwatch under 3000', 'en', 3000, 'smartwatch'],
  ['enakku bass nalla irukura speaker venum', 'tanglish', null, 'speaker'],
  ['naaku 2500 lo calls kosam neckband kavali', 'tenglish', 2500, 'neckband'],
  ['enikku 1000 rupees il travel nu earphones venam', 'manglish', 1000, 'earphones'],
  ['nanage 3000 olage gift ge smartwatch beku', 'kanglish', 3000, 'smartwatch'],
  ['suggest a good trimmer under 1200', 'en', 1200, 'trimmer'],
  ['power bank chahiye 1500 ke andar', 'hinglish', 1500, 'powerbank'],
];
for (const [q, lang, budget, group] of shop) {
  const a = run(q);
  const okKind = a.kind === 'recommend';
  const okLang = okKind && a.req.lang === lang;
  const okBudget = okKind && (budget == null || a.result.items.every((p) => p.price <= budget));
  const okGroup = okKind && a.req.groups.includes(group);
  t(`shop: ${q}`, okKind && okLang && okBudget && okGroup && (a.result.items.length > 0 || a.result.over.length > 0), `kind=${a.kind} lang=${a.req.lang} groups=${a.req.groups} n=${a.result?.items.length}`);
}
// faq
const faq = [['warranty enna', 'warranty'], ['what is the return policy', 'returns'], ['delivery evlo naal aagum', 'delivery'], ['emi available hai kya', 'emi'], ['any coupon code for prepaid', 'coupons'], ['how do i track my order', 'track'], ['gst invoice kidaikkuma', 'gst'], ['customer care contact number', 'support']];
for (const [q, id] of faq) { const a = run(q); t(`faq: ${q}`, a.kind === 'faq' && a.faq.id === id, `kind=${a.kind} ${a.faq?.id}`); }
// product look-up and compare
const p = run('airdopes 141 price'); t('product: airdopes 141 price', p.kind === 'product' && /141/.test(p.item.name), `kind=${p.kind} ${p.item?.name}`);
const c = run('airdopes 141 vs airdopes 161'); t('compare: airdopes 141 vs airdopes 161', c.kind === 'compare' && /141/.test(c.a.name) && /161/.test(c.b.name), `kind=${c.kind} ${c.a?.name} | ${c.b?.name}`);
// must stay plain search
for (const q of ['earbuds', 'boat', 'airdopes', 'speaker', 'trimmer 1200']) { const a = run(q); t(`plain: ${q}`, a.kind === 'plain' || a.kind === 'recommend' && q.includes('1200'), `kind=${a.kind}`); }
// safety: weird input never throws
for (const q of ['', '   ', '₹₹₹', '!!!!', 'a'.repeat(900), '<script>alert(1)</script> earbuds 1500 gym', 'நாளைக்கு 1500 ரூபாய் இயர்பட்ஸ் வேணும்', '1500 रुपये में जिम के लिए ईयरबड्स चाहिए']) {
  try { const a = run(q); t(`robust: ${q.slice(0, 30)}`, !!a.kind); } catch (e) { t(`robust: ${q.slice(0, 30)}`, false, String(e)); }
}
const ta = run('நாளைக்கு 1500 ரூபாய் இயர்பட்ஸ் வேணும்'); t('native script (Tamil) -> earbuds under 1500', ta.kind === 'recommend' && ta.result.items.every((x) => x.price <= 1500), ta.kind);
const hi = run('1500 रुपये में जिम के लिए ईयरबड्स चाहिए'); t('native script (Hindi) -> earbuds', hi.kind === 'recommend' && hi.req.groups.includes('earbuds'), hi.kind);
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
