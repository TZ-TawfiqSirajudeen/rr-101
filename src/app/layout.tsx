import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
const font = Montserrat({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-sans' });
export const metadata: Metadata = { title: 'boAt Lifestyle: Earbuds, Smartwatches, Speakers & More', description: 'Shop boAt true wireless earbuds, smartwatches, headphones, speakers and more.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body className="min-h-screen bg-white text-ink antialiased">
        <Providers><Header /><main>{children}</main><Footer /></Providers>
      </body>
    </html>
  );
}
