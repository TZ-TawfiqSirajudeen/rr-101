const CDN = 'https://www.boat-lifestyle.com/cdn/shop/collections/';
// Real boAt "Categories" mega-menu entries: [label, our collection handle, real CDN image]
export const MEGA: [string, string, string][] = [
  ['True Wireless Earbuds', 'true-wireless-earbuds', 'dropdown-TWS_320x.png?v=1788336611'],
  ['Neckbands', 'wireless-neckbands', 'Neckbands_06214c1a-5e30-48ea-ac14-4a6bff679f48_320x.png?v=1788428626'],
  ['Smart Watches', 'smart-watches', 'smartwatches_320x.png?v=1788336916'],
  ['Headphones', 'headphones', 'Rectangle271_320x.png?v=1788336627'],
  ['Wireless Speakers', 'wireless-speakers', 'box-5_320x.png?v=1788336885'],
  ['Soundbars', 'soundbars', 'Collections_5baef8f1-a67a-40a5-a537-4258c6caae6a_320x.png?v=1788336640'],
  ['Party Speakers', 'wireless-speakers', 'Group_533_c05b1661-572c-48d9-84e3-f80b3778ebd0_320x.png?v=1795774383'],
  ['Power Banks', 'power-banks', 'powerbank_100x.png?v=1795774472'],
  ['Dashcams', '', 'dashcam_pp.1173_1_9f6f999b-d2ed-4944-8039-65197f537989_320x.png?v=1795774434'],
  ['Projectors', '', 'Projector_e1_category_2a1a257d-f580-4454-9c40-75312e6cf825_320x.png?v=1788368362'],
  ['Trimmers', 'trimmers', 'K100_category_748dbfa9-1b6c-45e6-b7df-a88d16288eaa_320x.png?v=1788368383'],
  ['Gaming Series', '', 'Immortal_category_Image_320x.png?v=1788336653'],
  ['Chargers and Cables', 'chargers-cables', 'Group_1707479022_280x.png?v=1788338016'],
  ['Wired Earphones', 'wired-earphones', 'Wiredearphones_100x.webp?v=1705399424'],
  ['Limited Edition', '', 'Limited-Edition_37047a04-2d15-43d7-9083-510bc21b6381_280x.png?v=1788338023'],
];
export const megaHref = (label: string, handle: string) => (handle ? `/collections/${handle}` : `/search?q=${encodeURIComponent(label.replace(/s$/, ''))}`);
export const megaImg = (f: string) => CDN + f;

export const MORE: [string, string][] = [
  ['Daily Deals', '/search?q=deal'], ['Installation Services', '/'], ['Blogs', '/'], ['Refer & Earn', '/'], ['Careers', '/'], ['Store Locator', '/'],
];

export const CHIPS: [string, string, string][] = [
  ['True Wireless Earphones', '/collections/true-wireless-earbuds', 'dropdown-TWS_320x.png?v=1788336611'],
  ['Personalized Products', '/search?q=personalized', ''],
  ['Smart Watches', '/collections/smart-watches', 'smartwatches_320x.png?v=1788336916'],
  ['Nirvana', '/search?q=nirvana', ''],
  ['Wireless Neckbands', '/collections/wireless-neckbands', 'Neckbands_06214c1a-5e30-48ea-ac14-4a6bff679f48_320x.png?v=1788428626'],
  ['Bluetooth Speakers', '/collections/wireless-speakers', 'box-5_320x.png?v=1788336885'],
  ['Wireless Headphones', '/collections/headphones', 'Rectangle271_320x.png?v=1788336627'],
  ['Powerbanks', '/collections/power-banks', 'powerbank_100x.png?v=1795774472'],
  ['Dashcams', '/search?q=dashcam', 'dashcam_pp.1173_1_9f6f999b-d2ed-4944-8039-65197f537989_320x.png?v=1795774434'],
  ['Projectors', '/search?q=projector', 'Projector_e1_category_2a1a257d-f580-4454-9c40-75312e6cf825_320x.png?v=1788368362'],
  ['Trimmers', '/collections/trimmers', 'K100_category_748dbfa9-1b6c-45e6-b7df-a88d16288eaa_320x.png?v=1788368383'],
  ['Wired Earphones', '/collections/wired-earphones', 'Wiredearphones_100x.webp?v=1705399424'],
  ['Soundbars', '/collections/soundbars', 'Collections_5baef8f1-a67a-40a5-a537-4258c6caae6a_320x.png?v=1788336640'],
];
