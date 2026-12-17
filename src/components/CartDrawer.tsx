'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from './CartProvider';
import { formatPaise } from '@/data/catalog';
import { createWhatsAppOrderLink } from '@/lib/whatsapp';

export function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQty, removeItem, subtotalPaise } = useCart();
  const [removingKey, setRemovingKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const triggerRemove = (productId: string, finish: string) => {
    const key = `${productId}-${finish}`;
    setRemovingKey(key);
    window.setTimeout(() => {
      removeItem(productId, finish);
      setRemovingKey((prev) => (prev === key ? null : prev));
    }, 250);
  };

  const freeShippingThreshold = 199900;
  const remaining = Math.max(0, freeShippingThreshold - subtotalPaise);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-parchment-100 border-l-[3px] border-comic-ink h-full flex flex-col shadow-2xl">
        <div className="px-6 py-5 border-b-[3px] border-comic-ink flex items-center justify-between bg-brass-400">
          <div>
            <h2 className="font-comic text-2xl tracking-wide text-[#0D0F18]">Workshop Cart</h2>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#0D0F18]/80">
              Ready-Made Artifacts
            </p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 border-2 border-[#0D0F18] bg-white hover:bg-rust-600 hover:text-white text-[#0D0F18] shadow-[2px_2px_0px_0px_#0D0F18] transition-colors"
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-2.5 bg-[#0D0F18] text-brass-400 font-mono text-[11px] font-bold tracking-[0.12em]">
          {remaining === 0
            ? '✓ Complimentary workshop shipping unlocked.'
            : `Add ${formatPaise(remaining)} more for complimentary shipping.`}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <p className="font-comic text-2xl text-iron-900">Your cart is currently empty.</p>
              <p className="text-sm text-iron-700">
                Browse the Ready-Made Bench or commission a custom piece from raw files.
              </p>
              <div className="pt-2 flex flex-col gap-3">
                <Link href="/shop" onClick={() => setIsOpen(false)} className="workshop-btn-primary">
                  Explore Ready-Made Bench
                </Link>
                <Link href="/commissions" onClick={() => setIsOpen(false)} className="workshop-btn-secondary">
                  Request Custom Commission
                </Link>
              </div>
            </div>
          ) : (
            items.map((item) => {
              const key = `${item.productId}-${item.finish}`;
              const isRemoving = removingKey === key;
              return (
              <div
                key={key}
                className={`flex gap-4 bg-parchment-50 border-[2.5px] border-comic-ink p-3 shadow-[4px_4px_0px_0px_var(--comic-shadow)] ${
                  isRemoving ? 'cart-removing' : ''
                }`}
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  width={160}
                  height={160}
                  sizes="80px"
                  className="w-20 h-20 object-cover border-2 border-comic-ink shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <h3 className="font-comic text-lg tracking-wide text-iron-900 truncate">{item.name}</h3>
                    <button
                      onClick={() => triggerRemove(item.productId, item.finish)}
                      className="text-iron-700 hover:text-rust-600 transition-transform hover:scale-110"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-patina-600 mt-0.5">
                    Finish: {item.finish}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border-2 border-comic-ink bg-parchment-100">
                      <button
                        onClick={() => {
                          if (item.quantity <= 1) {
                            triggerRemove(item.productId, item.finish);
                          } else {
                            updateQty(item.productId, item.finish, item.quantity - 1);
                          }
                        }}
                        className="p-1.5 hover:bg-brass-400 hover:text-[#0D0F18] transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 font-mono text-xs font-bold text-iron-900">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.productId, item.finish, item.quantity + 1)}
                        className="p-1.5 hover:bg-brass-400 hover:text-[#0D0F18] transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-bold text-iron-900">
                      {formatPaise(item.unitPricePaise * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t-[3px] border-comic-ink bg-parchment-50 space-y-4">
            <div className="flex items-center justify-between font-mono text-sm">
              <span className="uppercase tracking-[0.14em] font-bold text-iron-700">Subtotal (GST Incl.)</span>
              <span className="text-lg font-bold text-iron-900">{formatPaise(subtotalPaise)}</span>
            </div>
            <a
              href={createWhatsAppOrderLink(items)}
              target="_blank"
              rel="noopener noreferrer"
              className="workshop-btn-primary w-full text-center"
            >
              Order via WhatsApp (+91 77382 60440) →
            </a>
            <Link
              href="/checkout"
              onClick={() => setIsOpen(false)}
              className="workshop-btn-secondary w-full"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
