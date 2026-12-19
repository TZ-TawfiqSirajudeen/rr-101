import Link from 'next/link';

const CDN = 'https://www.boat-lifestyle.com/cdn/shop/files/';
const ICON = (f: string) => CDN + f;

export const MOBILE_CATS: [string, string, string][] = [
  ['Best Sellers', '/search?q=', 'best_seller_100X100.svg?v=1748341370'],
  ['True Wireless Earbuds', '/collections/true-wireless-earbuds', 'tws_aa22d83e-8823-4d76-91e9-e75fd34fb51d_100X100.png?v=1748428298'],
  ['Wireless Headphones', '/collections/headphones', 'WH_b225905d-9064-4f64-9772-07fbcc521f0f_100X100.png?v=1748428298'],
  ['Neckbands', '/collections/wireless-neckbands', 'neckband_660318e8-a68d-4572-bf8f-359f22319765_100X100.png?v=1748428772'],
  ['Smart Watches', '/collections/smart-watches', 'smartwatch_4b47c9df-5ea9-4149-9cf8-ff5a9c8f5cc1_100X100.png?v=1748428298'],
  ['Wireless Speakers', '/collections/wireless-speakers', 'WS_100X100.png?v=1748428298'],
  ['Soundbars', '/collections/soundbars', 'LA_100X100.png?v=1748428298'],
  ['Party Speakers', '/search?q=party', 'PS_100X100.png?v=1748428298'],
  ['Power Banks', '/collections/power-banks', 'Powerbank_978fc76c-bfa8-4923-93e4-a4a40f4269fb_100X100.png?v=1748428298'],
  ['Wired Headphones', '/collections/wired-earphones', 'Wired-Headphones_edbd6983-7c3e-43d9-b769-a153189effa0_100X100.png?v=1748428298'],
  ['Dashcams', '/search?q=dashcam', '1080x1080_057c11d1-93b5-47c6-a947-e146c8046470_100X100.png?v=1769063408'],
  ['Projectors', '/search?q=projector', 'Projector_e1_100X100.png?v=1776665704'],
  ['Trimmers', '/collections/trimmers', 'K100_category-2_100X100.png?v=1779430781'],
  ['Wired Earphones', '/collections/wired-earphones', 'Wired-H_100X100.png?v=1748428297'],
  ['Chargers and Cables', '/collections/chargers-cables', '15_14617b40-f00b-44d3-a798-219200e99409_100X100.png?v=1767870363'],
  ['Nirvana Series', '/search?q=nirvana', 'NIrvana_d128f925-4744-4758-aa38-d68064d357f1_100X100.png?v=1748428298'],
  ['Gaming Series', '/search?q=gaming', 'Gaming_fa0a62ed-24ee-4d59-91a1-f792f114ee6e_100X100.png?v=1748428298'],
];

export function MobileCategoryRow() {
  return (
    <section className="md:hidden">
      <div className="no-scrollbar flex gap-[14px] overflow-x-auto px-3 py-3">
        {MOBILE_CATS.map(([label, href, f]) => (
          <Link key={label} href={href} className="flex w-[84px] shrink-0 flex-col items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICON(f)} alt={label} width={64} height={64} className="h-16 w-16 object-contain" />
            <span className="mt-2 text-[12px] font-medium leading-[14px] text-ink">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function EmiStrip() {
  return (
    <Link href="/search?q=emi" className="block bg-[#f9c933]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ICON('Property_1_Variant4_190441b4-cb21-44f1-9056-93e37c496a68_2400x.png?v=1737718002')} alt="0% EMI on UPI" className="block h-auto w-full md:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ICON('Group_1707479128_3000x.png?v=1737718244')} alt="0% EMI on UPI" className="hidden h-auto w-full md:block" />
    </Link>
  );
}

const PROMISE: [string, string, string, string][] = [
  ['12+3 Months', 'Warranty', 'jshf_2-01-final-01_small.svg?v=1744365804', ''],
  ['GST', 'Billing', 'Group_334302_small.svg?v=1682336123', ''],
  ['Free Express', 'Delivery*', 'Group_334303_small.svg?v=1682336123', ''],
  ['7-day', 'Replacement', 'Group_334304_small.svg?v=1682336123', ''],
];
export function PromiseStrip() {
  return (
    <section className="bg-[#f6faff]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-4 py-3 md:px-10 md:py-[10px]">
        {PROMISE.map(([a, b, f]) => (
          <div key={a} className="flex flex-col items-center justify-center text-center text-[12px] leading-[16px] md:flex-row md:justify-start md:gap-4 md:text-left md:text-[13px] md:leading-[17px] md:pl-[2.5rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICON(f)} alt="" width={58} height={58} className="h-[44px] w-[44px] md:h-[58px] md:w-[58px]" />
            <div className="mt-1 md:mt-0"><b className="block font-semibold text-ink">{a}</b><span className="text-ink/70">{b}</span></div>
          </div>
        ))}
      </div>
    </section>
  );
}

const DESK_CATS: [string, string, string][] = [
  ['True Wireless Earbuds', '/collections/true-wireless-earbuds', 'True-wireless-earbuds_small.png?v=1684842854'],
  ['Neckbands', '/collections/wireless-neckbands', 'Neckbands_bc6343f4-622f-4ebd-bb36-205643c3bf78_small.png?v=1684842854'],
  ['Smart Watches', '/collections/smart-watches', 'Smartwatches_88f12bcf-24bd-4e3a-aacb-ecc204f62179_small.png?v=1684842853'],
  ['Nirvana', '/search?q=nirvana', 'nirvana_52689447-c1bb-4bb8-8fa0-0496e3715fc0_small.png?v=1727229889'],
  ['Wireless Headphones', '/collections/headphones', 'Wireless-Headphones_small.png?v=1684842854'],
  ['Wireless Speakers', '/collections/wireless-speakers', 'Wireless-Speaker_small.png?v=1684842854'],
  ['Dashcams', '/search?q=dashcam', '100x100_small.png?v=1769063407'],
  ['Projectors', '/search?q=projector', 'Projector_e1_category_small.png?v=1776665705'],
  ['Soundbars', '/collections/soundbars', 'Soundbars_d9a7bdfd-e780-4581-ab85-f2e86f84cd28_small.png?v=1684842854'],
  ['Trimmers', '/collections/trimmers', 'K100_category_small.png?v=1779430781'],
];
const ViewAllIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="7" r="6.2" /><path d="M4.5 7h5M7.5 5l2 2-2 2" /></svg>
);
export function SectionHeading({ title, href }: { title: string; href?: string }) {
  const w = title.split(' ');
  const last = w.pop();
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-2xl font-medium leading-[29px] text-ink">{w.join(' ')}{w.length ? ' ' : ''}<b className="font-bold">{last}</b></h2>
      {href && <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-bold text-ink md:text-[15px]">View All <ViewAllIcon /></Link>}
    </div>
  );
}
export function ShopByCategories() {
  return (
    <section className="mx-auto hidden max-w-[1440px] px-10 py-5 md:block">
      <SectionHeading title="Shop by Categories" href="/search?q=" />
      <div className="grid grid-cols-10 gap-2">
        {DESK_CATS.map(([label, href, f]) => (
          <Link key={label} href={href} className="flex flex-col items-center px-1 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICON(f)} alt={label} className="h-[100px] w-[100px] object-contain" loading="lazy" />
            <span className="mt-2 text-[13px] font-medium leading-[16px] text-ink">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const LIFE: [string, string, string][] = [
  ['For Fitness', '/search?q=fitness', 'smart_watch_party-MEW-2_c92fbd93-14c3-477e-942a-700cb529e86c_429X322.png?v=1784030858'],
  ['For Parties', '/search?q=party', 'Runnn-Bir__1_429X322.png?v=1782799138'],
  ['For Work', '/search?q=work', 'Aman_429X322.png?v=1726038424'],
  ['For Audiophiles', '/search?q=audiophile', 'Headphone_party-MEW-2_5d3719e5-288d-4d1d-891c-c4956035e890_429X322.png?v=1784030859'],
];
export function ShopByLifestyle() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-5 md:px-10">
      <SectionHeading title="Shop by Lifestyle" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {LIFE.map(([label, href, f]) => (
          <Link key={label} href={href} className="block overflow-hidden rounded-[10px] bg-[#eef3f8] text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ICON(f)} alt={label} loading="lazy" className="aspect-[322/429] w-full object-cover" />
            <div className="pb-3 pt-2">
              <div className="text-base font-semibold text-ink md:text-lg">{label}</div>
              <div className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-[#0a3fa8]">View All <ViewAllIcon /></div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const BLOGS: [string, string, string, string, string][] = [
  ['30 Nov, 2026', 'boAt Crest AI Earbuds and Headphones for Everyday Listening', 'boAt Crest AI earbuds or headphones? Discover what Crest AI brings to your everyday listening, and which audio accessory is the best choice for your routine.', 'rockerz_650_pro_e2af5885-4198-41f4-a2e0-dfb471dede15_800x.png?v=1796037314', 'boat-crest-ai-earbuds-and-headphones-for-everyday-listening'],
  ['26 Nov, 2026', 'Stay Active and Achieve More with boAt Fitness Smartwatches', 'Stay on top of your health and fitness goals with fitness watches that track your activity, monitor key health metrics, and keep you moving.', 'wave_astra_4_800x.png?v=1795682021', 'stay-active-and-achieve-more-with-boat-fitness-smartwatches'],
  ['26 Nov, 2026', 'Explore the Best AMOLED Screen Smartwatches Under ₹5,000', 'Give your wrist an upgrade and your eyes a bigger screen to look at. Here are some of the best smartwatches under ₹5,000 with AMOLED displays.', 'ultima_vogue_2_800x.png?v=1795681347', 'explore-the-best-amoled-screen-smartwatches-under-5-000'],
];

export function Blogs() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-5 md:px-10">
      <div className="mb-3 flex items-end justify-between">
        <h2 className="text-xl font-semibold md:text-[28px]"><b>Blogs</b></h2>
        <a href="https://www.boat-lifestyle.com/pages/boat-blogs" className="pb-1 text-sm font-bold text-[#2F5B96]">View All</a>
      </div>
      <div className="mb-4 flex gap-2 text-sm font-semibold"><span className="rounded-full bg-[#1a2024] px-4 py-1.5 text-white">Latest</span><span className="rounded-full bg-[#eef1f3] px-4 py-1.5 text-[#5b656b]">Popular</span></div>
      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:px-0">
        {BLOGS.map(([date, title, desc, f, slug]) => (
          <a key={slug} href={`https://www.boat-lifestyle.com/blogs/blog/${slug}`} className="block w-[80vw] shrink-0 overflow-hidden rounded-[10px] border border-[#e8eaed] bg-white md:w-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://www.boat-lifestyle.com/cdn/shop/articles/${f}`} alt={title} loading="lazy" className="aspect-[2/1] w-full object-cover" />
            <div className="p-4">
              <div className="text-xs text-[#5b656b]">{date}</div>
              <h3 className="mt-1 line-clamp-2 text-base font-semibold leading-snug">{title}</h3>
              <p className="mt-1.5 line-clamp-3 text-sm text-[#5b656b]">{desc}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-[#2F5B96]">Read more</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

const PRESS: [string, string][] = [
  ['Business_World_231x.png?v=1705038093', 'boAt is the first company from the consumer lifestyle electronics industry to collaborate with the ICEA to bring out the Indigenous IP.'],
  ['Fashion_Network_231x.png?v=1705038134', 'Boat, India’s leading wearables brand has named Indian cricketer Jemimah Rodrigues as the newest brand ambassador.'],
  ['Business_Standard_231x.png?v=1705038171', 'Audio brand boAt scales up to Rs 4,000 crore in net sales for FY 2022-23.'],
  ['Hindustan_Times_1737c601-8f79-48c9-bca8-a1e0243acb3f_231x.png?v=1705038206', 'boAt co-founder Aman Gupta took to Twitter to spread awareness about the mushrooming fake websites; www.boat-lifestyle.com is its only official website.'],
  ['TOI_1_231x.png?v=1705555311', 'Boat launches its first 4G calling smartwatch, Boat Lunar Pro LTE.'],
];

export function InThePress() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-8 md:px-10">
      <h2 className="mb-5 text-xl font-semibold md:text-[28px]">In the <b>Press</b></h2>
      <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-5 md:gap-5 md:overflow-visible md:px-0">
        {PRESS.map(([f, quote]) => (
          <figure key={f} className="flex w-[75vw] shrink-0 snap-start flex-col justify-between rounded-[10px] bg-[#f4f5f7] p-5 md:w-auto">
            <blockquote className="text-sm leading-relaxed text-[#1a2024]"><span aria-hidden className="mb-1 block text-4xl leading-none text-[#c9ced3]">&ldquo;</span>{quote}</blockquote>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://www.boat-lifestyle.com/cdn/shop/files/${f}`} alt="" loading="lazy" className="mt-5 h-10 w-auto max-w-[160px] object-contain object-left" />
          </figure>
        ))}
      </div>
    </section>
  );
}
