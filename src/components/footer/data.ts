export type Group = { title: string; blocks: { sub?: string; links: string[] }[] };
export const SEO: Group[][] = [
  [
    { title: 'Wireless Earphones', blocks: [{ sub: 'Shop by Features', links: ['Noise Cancellation Earbuds', 'Best Immortal and Airdopes', 'Large Playback Earbuds'] }, { sub: 'Shop by Price', links: ['Earbuds Under 1000', 'Earbuds Under 2000', 'Earbuds Under 3000', 'Earbuds Under 4000', 'Earbuds Under 5000'] }] },
    { title: 'Neckbands', blocks: [{ sub: 'Shop by Features', links: ['Clear Calling Earphone'] }, { sub: 'Shop by Price', links: ['Neckbands Under 1000', 'Neckbands Under 2000', 'Neckbands Under 3000'] }] },
    { title: 'Headphones', blocks: [{ sub: 'Shop by Features', links: ['Noise Cancelling Headphones', 'Long Playback Headphones'] }, { sub: 'Shop by Price', links: ['Wireless Headphones Under 3000', 'Wireless Headphones Under 2000', 'Wireless Headphones Under 4000', 'Wireless Headphones Under 5000'] }] },
    { title: 'Smart Watches', blocks: [{ sub: 'Shop by Features', links: ['Bluetooth Calling Smartwatches', 'Fitness Tracker Smartwatch', 'Big Display Smartwatch'] }, { sub: 'Shop by Identity', links: ['Smartwatches For Girls', 'Smartwatches For Men'] }, { sub: 'Shop by Price', links: ['Smartwatch Under 2000', 'Smartwatch Under 3000', 'Smartwatch Under 4000', 'Smartwatch Under 5000', 'Smartwatch Under 10000'] }] },
  ],
  [
    { title: 'Speakers', blocks: [{ sub: 'Shop by Features', links: ['Portable Speakers', 'Long Playback Speakers', 'Party Speaker with RGB Lights', 'Speaker with Karaoke Mic'] }, { sub: 'Shop by Price', links: ['Bluetooth Speakers Under 1000', 'Bluetooth Speakers Under 2000', 'Bluetooth Speakers Under 3000', 'Bluetooth Speakers Under 5000', 'Bluetooth Speakers Under 8000'] }] },
    { title: 'Party Speakers', blocks: [{ sub: 'Shop by Price', links: ['Party Speakers Under 10000'] }] },
    { title: 'Home Audio', blocks: [{ sub: 'Shop by Features', links: ['Soundbar with Wireless Subwoofer', 'Dolby Soundbars', 'Soundbar with Wired Subwoofer', 'Alexa Enabled Soundbar'] }, { sub: 'Shop by Price', links: ['Soundbars Under 5000', 'Soundbars Under 10000', 'Soundbars Under 20000'] }] },
    { title: 'Power Banks', blocks: [{ sub: 'Shop by Features', links: ['Power Bank 10000mah', 'Mobile Power Bank', 'Fast Charging Power Bank', 'Power Bank for iPhone'] }, { sub: 'Shop by Price', links: ['Power Bank Under 1000', 'Power Bank Under 1500', 'Power Bank Under 2000'] }] },
    { title: 'Chargers & Cables', blocks: [] },
  ],
  [
    { title: 'Lifestyle Tech', blocks: [{ sub: 'Shop by Features', links: ['Dashcams', 'Cinehead Projectors', 'Slazer Trimmers'] }] },
  ],
];
export const SHOP: [string, string][] = [['True Wireless Earbuds', '/collections/true-wireless-earbuds'], ['Headphones', '/collections/headphones'], ['Wireless Speakers', '/collections/wireless-speakers'], ['Home Audio', '/collections/soundbars'], ['Smart Watches', '/collections/smart-watches'], ['Dashcams', '/search?q=dashcam'], ['Projectors', '/search?q=projector'], ['Trimmers', '/collections/trimmers'], ['Mobile Accessories', '/collections/chargers-cables'], ['Refer & Earn', '/']];
export const HELP: [string, string][] = [['Track Your Order', '/account'], ['Warranty & Support', '/'], ['Return Policy', '/'], ['Service Centers', '/'], ['Bulk Orders', '/search?q=corporate'], ['Why Buy Direct', '/']];
export const COMPANY: [string, string][] = [['About boAt', '/'], ['News', '/'], ['Read Our Blog', '/'], ['Careers', '/'], ['Security', '/'], ['Investor Relations', '/']];
