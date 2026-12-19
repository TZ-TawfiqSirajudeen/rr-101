import fs from 'node:fs';
const raw = [1,2].flatMap(p => JSON.parse(fs.readFileSync(`scripts/products_p${p}.json`,'utf8')).products);
const catOf = (p) => {
  const t = (p.title+' '+(p.tags||[]).join(' ')+' '+p.product_type).toLowerCase();
  if (/watch|wave|storm|lunar|ultima|xtend|enigma|celestial/.test(t) && /smart|watch/.test(t)) return 'smart-watches';
  if (/soundbar|aavante bar|bar /.test(t)) return 'soundbars';
  if (/speaker|stone|party|partypal/.test(t)) return 'wireless-speakers';
  if (/trimmer|groom|shaver/.test(t)) return 'trimmers';
  if (/power ?bank/.test(t)) return 'power-banks';
  if (/charger|cable|adapter/.test(t)) return 'chargers-cables';
  if (/neckband|rockerz/.test(t)) return 'wireless-neckbands';
  if (/airdopes|earbuds|true wireless|tws|immortal|nirvana ion/.test(t)) return 'true-wireless-earbuds';
  if (/headphone|rockerz|nirvana|over[- ]ear|on[- ]ear/.test(t)) return 'headphones';
  if (/earphone|bassheads|wired/.test(t)) return 'wired-earphones';
  if (/dashcam|projector/.test(t)) return 'others';
  return 'others';
};
const out = raw.filter(p => p.variants?.length && p.images?.length).map(p => {
  const v = p.variants.filter(x=>x.price);
  const price = Math.min(...v.map(x=>+x.price));
  const cmp = Math.max(...v.map(x=>+(x.compare_at_price||0)), price);
  const copt = (p.options||[]).find(o=>/colou?r/i.test(o.name));
  return {
    id: String(p.id), handle: p.handle, title: p.title, brand: 'boAt',
    category: catOf(p), type: p.product_type, tags: (p.tags||[]).slice(0,12),
    price, mrp: cmp, discount: cmp>price ? Math.round((cmp-price)/cmp*100) : 0,
    available: v.some(x=>x.available),
    options: (p.options||[]).map(o=>({name:o.name, values:o.values})),
    variants: v.map(x=>({id:String(x.id), title:x.title, option1:x.option1, price:+x.price, mrp:+(x.compare_at_price||x.price), available:x.available, image: x.featured_image?.src || null})),
    images: p.images.slice(0,6).map(i=>i.src),
    colorOption: copt?.name || null,
    published: p.published_at,
  };
}).filter(p=>p.price>0);
// stable pseudo-rating/reviews
let s=7; const rnd=()=> (s=(s*9301+49297)%233280)/233280;
out.forEach(p=>{ p.rating = +(3.9+rnd()*1.0).toFixed(1); p.reviews = Math.floor(40+rnd()*5200); });
fs.writeFileSync('public/data/catalog.json', JSON.stringify(out));
const c={}; out.forEach(p=>c[p.category]=(c[p.category]||0)+1);
console.log(out.length, c);
