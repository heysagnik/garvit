import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'latin-ext'], display: 'swap' });

export const metadata = {
  title: 'Team GarVIT Racing · Electric ATV and support',
  description: 'The Team GarVIT electric ATV: price, specs, test drives and 24/7 support.',
  icons: { icon: '/assets/shield.png' },
};

export const viewport = {
  themeColor: '#bcaaee',
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}
