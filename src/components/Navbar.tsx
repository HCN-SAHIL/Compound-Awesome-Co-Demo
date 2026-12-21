'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Menu, X, Moon, Sun, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import { ThemeFireBurnOverlay } from './ThemeFireBurnOverlay';

export function Navbar() {
  const { totalItems, setIsOpen, lastAddedAt, lastRemovedAt } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [fireBurn, setFireBurn] = useState<{ key: number; from: 'dark' | 'light' } | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('cac_theme') : null;
      if (saved === 'dark') {
        document.documentElement.classList.add('dark');
        setDarkMode(true);
      }
    });
  }, []);

  const handleBurnDone = useCallback(() => {
    setFireBurn(null);
  }, []);

  const toggleTheme = () => {
    const prevTheme = darkMode ? 'dark' : 'light';
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('cac_theme', next ? 'dark' : 'light');

    setFireBurn((prev) => ({
      key: (prev?.key ?? 0) + 1,
      from: prevTheme,
    }));
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 bg-parchment-50 border-b-[3px] border-comic-ink transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <Image
            src="/images/logo.png"
            alt="Compound Awesome Co."
            width={176}
            height={44}
            sizes="176px"
            className="h-10 sm:h-11 w-auto object-contain invert dark:invert-0 group-hover:scale-105 transition-transform"
          />
          <span className="hidden md:block font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-patina-600 border-l-2 border-comic-ink/30 pl-3">
            Awesomeness Formulated
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 font-mono text-xs font-bold uppercase tracking-[0.14em] text-iron-900">
          <Link href="/" className="hover:text-rust-600 hover:underline decoration-[3px] underline-offset-4 transition-colors">
            Home
          </Link>
          <Link href="/shop" className="hover:text-rust-600 hover:underline decoration-[3px] underline-offset-4 transition-colors">
            Catalogue
          </Link>
          <Link href="/commissions" className="hover:text-rust-600 hover:underline decoration-[3px] underline-offset-4 transition-colors">
            Commissions
          </Link>
          <Link href="/makers" className="hover:text-rust-600 hover:underline decoration-[3px] underline-offset-4 transition-colors">
            Craftsman
          </Link>
          <Link href="/workshop" className="hover:text-rust-600 hover:underline decoration-[3px] underline-offset-4 transition-colors">
            The Workshop
          </Link>
          <Link href="/definitions" className="hover:text-rust-600 hover:underline decoration-[3px] underline-offset-4 transition-colors">
            Guide
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 border-[2.5px] border-comic-ink bg-parchment-200 px-2.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-iron-900 shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
            aria-label={darkMode ? 'Switch to GenZ Mode (Light)' : 'Switch to Boomer Mode (Dark)'}
            title={darkMode ? 'Back to GenZ Mode (Light)' : 'Go Boomer Mode (Dark)'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-brass-400" /> : <Moon className="w-4 h-4 text-iron-900" />}
            <span className="hidden sm:inline">{darkMode ? 'GENZ' : 'BOOMER'}</span>
          </button>

          <button
            key={`nav-cart-${lastAddedAt}-${lastRemovedAt}`}
            onClick={() => setIsOpen(true)}
            className={`inline-flex items-center gap-2 border-[2.5px] border-comic-ink bg-brass-400 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#0D0F18] shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:bg-brass-300 hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all ${
              lastAddedAt || lastRemovedAt ? 'cart-pop' : ''
            }`}
            aria-label="Open workshop cart"
          >
            <ShoppingBag className="w-4 h-4 text-rust-600" />
            <span>Cart</span>
            <span className="bg-rust-600 text-white border border-[#0D0F18] px-1.5 py-0.5 text-[10px] font-bold">
              {totalItems}
            </span>
          </button>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 border-[2.5px] border-comic-ink bg-parchment-200 text-iron-900 shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t-[3px] border-comic-ink bg-parchment-100 px-4 py-4 space-y-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em] shadow-[0_6px_0_0_var(--comic-shadow)] max-h-[calc(100dvh-67px)] overflow-y-auto"
        >
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block border-[2.5px] border-comic-ink bg-parchment-50 px-3.5 py-2.5 text-iron-900 shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:bg-brass-400 hover:text-[#0D0F18] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
          >
            Home
          </Link>
          <Link
            href="/shop"
            onClick={() => setMobileOpen(false)}
            className="block border-[2.5px] border-comic-ink bg-parchment-50 px-3.5 py-2.5 text-iron-900 shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:bg-brass-400 hover:text-[#0D0F18] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
          >
            Catalogue
          </Link>
          <Link
            href="/commissions"
            onClick={() => setMobileOpen(false)}
            className="block border-[2.5px] border-comic-ink bg-parchment-50 px-3.5 py-2.5 text-iron-900 shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:bg-brass-400 hover:text-[#0D0F18] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
          >
            Commissions
          </Link>
          <Link
            href="/makers"
            onClick={() => setMobileOpen(false)}
            className="block border-[2.5px] border-comic-ink bg-parchment-50 px-3.5 py-2.5 text-iron-900 shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:bg-brass-400 hover:text-[#0D0F18] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
          >
            Craftsman
          </Link>
          <Link
            href="/workshop"
            onClick={() => setMobileOpen(false)}
            className="block border-[2.5px] border-comic-ink bg-parchment-50 px-3.5 py-2.5 text-iron-900 shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:bg-brass-400 hover:text-[#0D0F18] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
          >
            The Workshop
          </Link>
          <Link
            href="/definitions"
            onClick={() => setMobileOpen(false)}
            className="block border-[2.5px] border-comic-ink bg-parchment-50 px-3.5 py-2.5 text-iron-900 shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:bg-brass-400 hover:text-[#0D0F18] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
          >
            Guide
          </Link>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              window.dispatchEvent(new Event('cac:replay-intro'));
            }}
            className="w-full flex items-center gap-2 border-[2.5px] border-comic-ink bg-[#0D0F18] px-3.5 py-2.5 text-brass-400 shadow-[3px_3px_0px_0px_var(--comic-shadow)] hover:bg-rust-600 hover:text-white hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all uppercase tracking-[0.16em]"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Replay Intro
          </button>
        </nav>
      )}

      {fireBurn && (
        <ThemeFireBurnOverlay
          key={fireBurn.key}
          fromTheme={fireBurn.from}
          onDone={handleBurnDone}
        />
      )}
    </header>
    <div className="h-[67px] shrink-0" aria-hidden="true" />
    </>
  );
}
