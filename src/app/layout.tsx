import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/components/CartProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { FloatingCart } from '@/components/FloatingCart';
import { PromoWheelPopup } from '@/components/PromoWheelPopup';
import { ScrollBuildAnimator } from '@/components/ScrollBuildAnimator';
import { PrintIntroPreloader } from '@/components/PrintIntroPreloader';

export const metadata: Metadata = {
  title: 'Compound Awesome Co. | Superhero Collectibles, Cosplay Props & 3D Engineering',
  description:
    'Hand-finished superhero collectibles, battle-weathered cosplay props, engineering desk hardware, and bespoke 3D-printed commissions.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <CartProvider>
          <Navbar />
          <CartDrawer />
          <FloatingCart />
          <PromoWheelPopup />
          <ScrollBuildAnimator />
          <PrintIntroPreloader durationMs={5000} />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
