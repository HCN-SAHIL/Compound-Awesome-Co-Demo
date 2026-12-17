'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Global scroll & tactile interaction engine:
 * - Top scroll-linked reading progress bar
 * - Below-the-fold cards & panels building/joining into place as you scroll
 * - Subtle scroll-linked depth parallax on cards & panels
 * - 3D card tilt + radial glare spotlight on desktop hover
 * - Magnetic cursor pull on primary/secondary CTA buttons
 */
export function ScrollBuildAnimator() {
  const pathname = usePathname();
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      setScrollProgress(pct);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });

    if (reduced || typeof IntersectionObserver === 'undefined') {
      return () => window.removeEventListener('scroll', updateProgress);
    }

    const main = document.querySelector('main');
    if (!main) {
      return () => window.removeEventListener('scroll', updateProgress);
    }

    // Animate below-the-fold items building & joining as you scroll down
    const targets = Array.from(
      main.querySelectorAll<HTMLElement>('article, .workshop-card, .stitched-panel')
    );

    const observer = new IntersectionObserver(
      (entries) => {
        let stagger = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.style.animationDelay = `${Math.min(stagger * 60, 240)}ms`;
          el.classList.remove('scroll-build-ready');
          el.classList.add('scroll-build-visible');
          observer.unobserve(el);
          stagger += 1;
        }
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px -20px 0px',
      }
    );

    const vh = window.innerHeight || 800;

    targets.forEach((el) => {
      el.classList.remove('scroll-build-ready', 'scroll-build-visible');
      el.style.removeProperty('--parallax-y');

      const rect = el.getBoundingClientRect();
      if (rect.top >= vh * 0.95) {
        el.classList.add('scroll-build-ready');
        observer.observe(el);
      }
    });

    // Subtle real-time depth parallax
    const parallaxEls = Array.from(
      main.querySelectorAll<HTMLElement>('.workshop-card, .stitched-panel')
    );
    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const viewportCenter = (window.innerHeight || 800) / 2;

      for (let i = 0; i < parallaxEls.length; i++) {
        const el = parallaxEls[i];
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > window.innerHeight + 120) continue;

        const elCenter = rect.top + rect.height / 2;
        const normalized = Math.max(-1, Math.min(1, (elCenter - viewportCenter) / viewportCenter));
        const speed = i % 2 === 0 ? 8 : -6;
        el.style.setProperty('--parallax-y', `${(normalized * speed).toFixed(1)}px`);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });

    // 3D Card Tilt & Glare + Magnetic Buttons (desktop fine pointer only)
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const cleanups: Array<() => void> = [];

    if (isFinePointer) {
      const cards = Array.from(main.querySelectorAll<HTMLElement>('.workshop-card'));
      for (const card of cards) {
        const onMove = (e: MouseEvent) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          const tiltY = ((px - 0.5) * 6).toFixed(2);
          const tiltX = ((0.5 - py) * 6).toFixed(2);
          card.style.setProperty('--tilt-x', `${tiltX}deg`);
          card.style.setProperty('--tilt-y', `${tiltY}deg`);
          card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
          card.style.setProperty('--glare-opacity', '1');
        };
        const onLeave = () => {
          card.style.setProperty('--tilt-x', '0deg');
          card.style.setProperty('--tilt-y', '0deg');
          card.style.setProperty('--glare-opacity', '0');
        };
        card.addEventListener('mousemove', onMove);
        card.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          card.removeEventListener('mousemove', onMove);
          card.removeEventListener('mouseleave', onLeave);
        });
      }

      const buttons = Array.from(
        document.querySelectorAll<HTMLElement>('.workshop-btn-primary, .workshop-btn-secondary')
      );
      for (const btn of buttons) {
        const onMove = (e: MouseEvent) => {
          const r = btn.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
          btn.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
          btn.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
        };
        const onLeave = () => {
          btn.style.setProperty('--mag-x', '0px');
          btn.style.setProperty('--mag-y', '0px');
        };
        btn.addEventListener('mousemove', onMove);
        btn.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          btn.removeEventListener('mousemove', onMove);
          btn.removeEventListener('mouseleave', onLeave);
        });
      }
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#FFD100] via-[#EF233C] to-[#0055CC] transition-[width] duration-75 ease-out"
        style={{ width: `${scrollProgress}%` }}
      />
    </div>
  );
}
