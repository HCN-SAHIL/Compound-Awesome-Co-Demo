'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, MessageCircle, Trash2 } from 'lucide-react';
import { useCart } from '@/components/CartProvider';
import { formatPaise } from '@/data/catalog';
import { createWhatsAppOrderLink } from '@/lib/whatsapp';

export default function CheckoutPage() {
  const { items, subtotalPaise, clearCart, removeItem } = useCart();
  const [removingKey, setRemovingKey] = useState<string | null>(null);

  const triggerRemove = (productId: string, finish: string) => {
    const key = `${productId}-${finish}`;
    setRemovingKey(key);
    window.setTimeout(() => {
      removeItem(productId, finish);
      setRemovingKey((prev) => (prev === key ? null : prev));
    }, 250);
  };

  const shippingPaise = subtotalPaise >= 199900 || subtotalPaise === 0 ? 0 : 12000;
  const totalPaise = subtotalPaise + shippingPaise;
  const whatsappOrderUrl = createWhatsAppOrderLink(items);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-rust-600 hover:underline decoration-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-iron-700 hover:text-rust-600"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalogue
        </Link>
      </div>

      <div className="border-b-[3px] border-comic-ink pb-4 space-y-1">
        <span className="guild-stamp">WhatsApp-First Checkout</span>
        <h1 className="font-comic text-4xl sm:text-5xl text-iron-900">
          Direct WhatsApp Order &amp; Payment
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="workshop-card p-8 text-center space-y-4 bg-parchment-50">
          <p className="font-comic text-2xl text-iron-900">Your cart is empty.</p>
          <Link href="/shop" className="workshop-btn-primary">
            Browse Ready-Made Bench
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Product Details */}
          <div className="lg:col-span-7 bg-parchment-50 border-[3px] border-comic-ink shadow-[5px_5px_0px_0px_var(--comic-shadow)] p-6 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-comic-ink pb-3">
              <h2 className="font-comic text-2xl text-iron-900">
                Selected Pieces ({items.reduce((sum, i) => sum + i.quantity, 0)})
              </h2>
              <button
                type="button"
                onClick={clearCart}
                className="font-mono text-[11px] font-bold uppercase tracking-wider text-rust-600 hover:underline"
              >
                Clear Cart
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item) => {
                const key = `${item.productId}-${item.finish}`;
                return (
                <div
                  key={key}
                  className={`flex gap-4 border-2 border-comic-ink bg-parchment-100 p-3 shadow-[3px_3px_0px_0px_var(--comic-shadow)] ${
                    removingKey === key ? 'cart-removing' : ''
                  }`}
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={120}
                    height={120}
                    sizes="72px"
                    className="w-18 h-18 object-cover border-2 border-comic-ink shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-comic text-xl text-iron-900 truncate">{item.name}</h3>
                      <button
                        type="button"
                        onClick={() => triggerRemove(item.productId, item.finish)}
                        className="text-iron-700 hover:text-rust-600 transition-transform hover:scale-110"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-patina-600">
                      SKU: {item.sku} · Finish: {item.finish}
                    </p>
                    <div className="flex items-center justify-between pt-1 font-mono text-xs text-iron-800">
                      <span>
                        Qty: <strong>{item.quantity}</strong> × {formatPaise(item.unitPricePaise)}
                      </span>
                      <span className="text-sm font-bold text-iron-900">
                        {formatPaise(item.unitPricePaise * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </div>

          {/* Direct WhatsApp Payment Box */}
          <div className="lg:col-span-5 bg-parchment-50 border-[3px] border-comic-ink shadow-[5px_5px_0px_0px_var(--comic-shadow)] p-6 space-y-5">
            <h2 className="font-comic text-2xl text-iron-900 border-b-2 border-comic-ink pb-2">
              Pay Directly via WhatsApp
            </h2>

            <p className="text-sm text-iron-700 leading-relaxed">
              No lengthy forms required. Click below to send your complete product list, SKUs, finishes, and quantities directly to our workshop on WhatsApp—we&apos;ll confirm stock, shipping, and share UPI / payment details right there.
            </p>

            <div className="space-y-2 border-y-2 border-dashed border-comic-ink/30 py-4 font-mono text-xs">
              <div className="flex justify-between text-iron-800">
                <span>Merchandise Subtotal</span>
                <span>{formatPaise(subtotalPaise)}</span>
              </div>
              <div className="flex justify-between text-iron-800">
                <span>Estimated Shipping</span>
                <span>{shippingPaise === 0 ? 'FREE' : formatPaise(shippingPaise)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-iron-900 pt-2 border-t border-comic-ink/20">
                <span>Estimated Total</span>
                <span>{formatPaise(totalPaise)}</span>
              </div>
            </div>

            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="workshop-btn-primary w-full justify-center text-center"
            >
              <MessageCircle className="w-5 h-5" /> Pay &amp; Order via WhatsApp (+91 77382 60440) →
            </a>

            <p className="font-mono text-[10px] text-iron-700 text-center">
              All selected product names, SKUs, options, quantities, and totals are prefilled automatically.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
