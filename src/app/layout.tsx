import type { Metadata } from 'next';
import { Bangers, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/components/CartProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { FloatingCart } from '@/components/FloatingCart';
import { PromoWheelPopup } from '@/components/PromoWheelPopup';
import { ScrollBuildAnimator } from '@/components/ScrollBuildAnimator';

const bangers = Bangers({ weight: '400', subsets: ['latin'], variable: '--font-bangers' });
const jetBrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });

export const metadata: Metadata = {
  title: 'Compound Awesome Co. | Superhero Collectibles, Cosplay Props & 3D Engineering',
  description:
    'Hand-finished superhero collectibles, battle-weathered cosplay props, engineering desk hardware, and bespoke 3D-printed commissions.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${bangers.variable} ${jetBrainsMono.variable} ${spaceGrotesk.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <CartProvider>
          <Navbar />
          <CartDrawer />
          <FloatingCart />
          <PromoWheelPopup />
          <ScrollBuildAnimator />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
