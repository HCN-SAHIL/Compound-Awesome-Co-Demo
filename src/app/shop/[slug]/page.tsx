import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CRAFT_PRODUCTS } from '@/data/catalog';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export function generateStaticParams() {
  return CRAFT_PRODUCTS.map((product) => ({ slug: product.slug }));
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = CRAFT_PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="font-mono text-xs uppercase tracking-[0.16em] text-iron-700">
        <Link href="/shop" className="hover:text-rust-600">
          Ready-Made Bench
        </Link>{' '}
        / <span className="text-iron-900">{product.name}</span>
      </div>

      <ProductDetailClient product={product} />
    </div>
  );
}
