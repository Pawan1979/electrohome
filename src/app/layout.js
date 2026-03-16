import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: {
    default: 'ElectroHome — Electronics & Household Shop',
    template: '%s | ElectroHome',
  },
  description:
    'Shop the latest electronics, home appliances, and kitchen gadgets at ElectroHome. Best prices, fast delivery, and top brands.',
  keywords: ['electronics', 'home appliances', 'kitchen', 'TV', 'phone', 'laptop', 'refrigerator', 'washing machine'],
  authors: [{ name: 'ElectroHome' }],
  openGraph: {
    title: 'ElectroHome — Electronics & Household Shop',
    description: 'Shop the latest electronics, home appliances, and kitchen gadgets.',
    type: 'website',
    locale: 'en_IN',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#2563eb',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
