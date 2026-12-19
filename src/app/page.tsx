import { allSlim, byHandle } from '@/lib/catalog';
import ProductRow from '@/components/ProductRow';
import HeroCarousel, { type HeroSlide } from '@/components/home/HeroCarousel';
import { MobileCategoryRow, EmiStrip, PromiseStrip, ShopByCategories, ShopByLifestyle, Blogs, InThePress } from '@/components/home/Sections';

const CDN = 'https://www.boat-lifestyle.com/cdn/shop/files/';
// Real banners (desktop, mobile, target). Product targets fall back to search when the handle is not in the local catalog.
const BANNERS: [string, string, string, string][] = [
  ['/search?q=deal', 'Holiday_Sale_Desktop_0417125e-f154-4e8d-8586-47a9977bb2c7.png?v=1797324999', 'Holiday_Sale_Mobile_5f09614d-da11-48e7-8b6f-a7d64159cbdf.png?v=1797324999', 'Holiday Sale'],
  ['/search?q=harry potter', 'HP_desktop_Landing_page_banner.png?v=1796621243', 'Mobile_3_8302b174-443d-40eb-aaaa-edb69ab96200.png?v=1796621243', 'Harry Potter Edition'],
  ['boat-slazer-o100-trimmer', 'Slazer_O100_Banner_-_Desk.png?v=1797582873', 'Slazer_O100_Banner_-_Mob.png?v=1797582873', 'boAt Slazer O100 Trimmer'],
  ['/search?q=coho', 'CARLYNK_M1_desktop_banner.png?v=1797325701', 'Mobile_2_998cdfff-40b8-4e82-8971-91c9650e50c7.png?v=1797325701', 'Carlynk M1'],
  ['boat-stone-1100-portable-bluetooth-speaker', 'Desktop_Landing_page_banner_1_ec3f4385-9944-42cb-9512-da62568a6ea6.png?v=1797496020', 'Mobile_18_1.png?v=1797496020', 'boAt Stone 1100'],
  ['/search?q=crest', 'D2C_Banners.png?v=1797424681', 'Mobile_19.png?v=1797424681', 'boAt Crest AI'],
  ['boat-lunar-discovery-pro-2-smartwatch', 'LD_Pro_2_-_desktop_Compressed_3c48e772-d3be-4611-bb23-0589d1068cb0.png?v=1797582463', 'LD_Pro_2_-_mobile_Compressed_71834376-7c50-4492-9520-d5d7bd92880f.png?v=1797582463', 'boAt Lunar Discovery Pro 2'],
  ['/search?q=dashcam', 'desktop_f2752106-0b5a-4043-8a8b-44e2fb1ecde5.png?v=1792995633', 'mobile_56157ff0-f2a4-4eed-9f85-a8296f563441.png?v=1792995633', 'Dashcams'],
  ['/search?q=ar', 'Frame_2147235155_532d64ec-8f8f-4748-91ed-ff84ace067ef.png?v=1794293267', 'Frame_2147235154_e2129ad4-b78a-4900-bc26-469116960866.png?v=1794293280', 'boAt AR'],
];
const SLIDES: HeroSlide[] = BANNERS.map(([t, d, m, alt]) => ({
  href: t.startsWith('/') ? t : byHandle(t) ? `/products/${t}` : `/search?q=${encodeURIComponent(alt)}`,
  d: CDN + d, m: CDN + m, alt,
}));

export default function Home() {
  const all = allSlim().filter(p => p.image && p.available);
  const byDisc = [...all].sort((a, b) => b.discount - a.discount);
  const cat = (h: string | RegExp, n = 12) => all.filter(p => (typeof h === 'string' ? p.category === h : h.test(p.category))).sort((a, b) => b.reviews - a.reviews).slice(0, n);
  const exclusive = byDisc.filter(p => p.price >= 500 && !/cover|silicone|cable|skin/i.test(p.title)).slice(0, 12);
  const exIds = new Set(exclusive.map(p => p.id));
  const topDeals = byDisc.filter(p => p.price >= 500 && p.available && !exIds.has(p.id) && !/cover|silicone|cable|skin/i.test(p.title)).sort((a, b) => b.reviews * b.discount - a.reviews * a.discount).slice(0, 12);
  const hot = [...all].sort((a, b) => b.rating * Math.log(b.reviews + 2) - a.rating * Math.log(a.reviews + 2)).slice(0, 12);
  const best = [...all].sort((a, b) => b.reviews - a.reviews).slice(0, 12);
  const personal = all.filter(p => /personali[sz]ed|engrav/i.test(p.title + p.tags.join(' '))).slice(0, 12);
  const dealCat = (h: string | RegExp) => byDisc.filter(p => p.price >= 500 && (typeof h === 'string' ? p.category === h : h.test(p.category))).slice(0, 12);

  return (
    <>
      <MobileCategoryRow />
      <HeroCarousel slides={SLIDES} />
      <EmiStrip />
      <PromiseStrip />
      <ProductRow title="Exclusive Offers" items={exclusive} href="/search?q=deal" />
      <ProductRow title="Top Deals" items={topDeals} href="/search?q=" tabs={[
        { label: 'All Deals', items: topDeals },
        { label: 'True Wireless Earbuds', items: dealCat('true-wireless-earbuds') },
        { label: 'Smartwatches', items: dealCat('smart-watches') },
        { label: 'Speakers And Soundbars', items: dealCat(/speaker|soundbar/) },
        { label: 'Neckbands And Headphones', items: dealCat(/neckband|headphone/) },
      ].filter(t => t.items.length)} />
      <ShopByCategories />
      <ProductRow title="Hot Picks For You" items={hot} href="/search?q=" tabs={[
        { label: 'New Launches', items: hot },
        ...(personal.length ? [{ label: 'Personalisation', items: personal }] : []),
      ]} />
      <ShopByLifestyle />
      <ProductRow title="Best Of boAt" items={best} href="/collections/true-wireless-earbuds" tabs={[
        { label: 'Best Sellers', items: best },
        { label: 'Home Theatre Systems & Soundbars', items: cat('soundbars') },
        { label: 'Top Earbuds', items: cat('true-wireless-earbuds') },
        { label: 'Top Watches', items: cat('smart-watches') },
      ].filter(t => t.items.length)} />
      <Blogs />
      <InThePress />
    </>
  );
}
