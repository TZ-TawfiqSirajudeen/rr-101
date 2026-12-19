// Runs the assistant against src/data/catalog.json. Usage: node scripts/assistant-test.mjs
// Compiles src/lib/assistant/*.ts to CommonJS in a temp dir with the local tsc (no tsx needed).
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const out = mkdtempSync(join(tmpdir(), 'assistant-'));
execSync(`npx tsc src/lib/assistant/index.ts src/lib/types.ts --outDir "${out}" --module commonjs --target es2020 --moduleResolution node --skipLibCheck --esModuleInterop`, { stdio: 'inherit' });
writeFileSync(join(out, 'package.json'), '{"type":"commonjs"}');
const require = createRequire(import.meta.url);
const A = require(join(out, 'assistant', 'index.js'));
const catalog = JSON.parse(readFileSync('src/data/catalog.json', 'utf8')).map((p) => ({ ...p, image: p.images?.[0] || '', colors: 0 }));

const natural = [
  'bro enakitta 1500 iruku, gym ku nalla neckband venum',
  'mujhe 2000 ke andar gaming ke liye headphones chahiye',
  'best TWS earbuds for calls under 2500',
  'machan 3000 kulla smartwatch venum, girlfriend kooda gift ku, nalaiku',
  'bhai party ke liye bass wala speaker dikhao 5000 tak',
  'bro enakitta 1500 iruku, gym ku earbuds venum',
  'mere paas 2000 hai, gaming headphones chahiye',
  'best smartwatch under 3000',
  'enakku bass nalla irukura speaker venum',
];
const plain = ['airdopes 141', 'boat stone', 'earbuds', 'rockerz 255'];
let bad = 0;
for (const s of natural) {
  const r = A.understand(s, catalog);
  console.log('\n> ' + s);
  if (!r.isNatural) { console.log('  NOT natural (unexpected)'); bad++; continue; }
  console.log('  lang=%s chips=%j', r.req.lang, A.chips(r.req));
  console.log('  reply:', r.reply);
  r.result.items.forEach((p, i) => console.log(`  ${i + 1}. ${p.name} | Rs.${p.price} | ${p.category} | ${r.why[i]}`));
  console.log('  link:', r.result.filterUrl, `(${r.result.total} matches)`);
  if (!r.result.items.length) bad++;
}
for (const s of plain) {
  const r = A.understand(s, catalog);
  console.log(`\nplain "${s}" -> ${r.isNatural ? 'CARD (unexpected)' : 'normal search'}`);
  if (r.isNatural) bad++;
}
console.log(bad ? `\n${bad} problem(s)` : '\nall ok');
process.exit(bad ? 1 : 0);
