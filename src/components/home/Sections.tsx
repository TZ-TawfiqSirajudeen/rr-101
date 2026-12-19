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
