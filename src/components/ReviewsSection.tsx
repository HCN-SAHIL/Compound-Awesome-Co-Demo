'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { COLLECTOR_REVIEWS, CollectorReview } from '@/data/catalog';

export function ReviewsSection() {
  const [reviews, setReviews] = useState<CollectorReview[]>(COLLECTOR_REVIEWS);

  useEffect(() => {
    let active = true;
    fetch('/api/reviews')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.reviews) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="reviews" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20">
      <div className="pb-6 border-b-[3px] border-comic-ink flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="makers-mark">Field Reports</span>
          <h2 className="font-comic text-3xl sm:text-4xl text-iron-900 mt-2">
            From Cosplayers &amp; Collectors
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        {reviews.map((rev) => (
          <div key={rev.id} className="workshop-card overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-parchment-200 border-b-[3px] border-comic-ink">
              <Image src={rev.image} alt={rev.collector} width={800} height={600} sizes="(max-width: 768px) 100vw, 33vw" className="w-full h-full object-cover" />
            </div>
            <div className="p-5 space-y-3 flex-1 flex flex-col justify-between bg-parchment-50">
              <p className="text-sm text-iron-800 italic leading-relaxed">“{rev.quote}”</p>
              <div className="pt-3 border-t-2 border-dashed border-comic-ink/25 flex items-center justify-between font-mono text-[11px]">
                <span className="font-bold text-iron-900">
                  {rev.collector} · {rev.city}
                </span>
                <span className="font-bold text-patina-600">{rev.item}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
