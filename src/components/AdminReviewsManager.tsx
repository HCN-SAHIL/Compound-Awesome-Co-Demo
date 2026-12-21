'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { COLLECTOR_REVIEWS, CollectorReview } from '@/data/catalog';

export function AdminReviewsManager() {
  const [reviews, setReviews] = useState<CollectorReview[]>(COLLECTOR_REVIEWS);
  const [collector, setCollector] = useState('');
  const [city, setCity] = useState('');
  const [item, setItem] = useState('');
  const [quote, setQuote] = useState('');
  const [image, setImage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<CollectorReview | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch('/api/reviews')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.reviews) setReviews(data.reviews);
      })
      .catch(() => {});
  }, []);

  const readPhoto = (file: File, cb: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collector, city, item, quote, image }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add review');
      setReviews(data.reviews);
      setCollector('');
      setCity('');
      setItem('');
      setQuote('');
      setImage('');
      setStatus('Review added with photo.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add review');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editDraft) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editDraft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update review');
      setReviews(data.reviews);
      setEditingId(null);
      setEditDraft(null);
      setStatus('Review updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update review');
    } finally {
      setBusy(false);
    }
  };

  const moveReview = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= reviews.length) return;
    const prev = reviews;
    const next = [...reviews];
    [next[idx], next[target]] = [next[target], next[idx]];
    setReviews(next);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'reorder', orderIds: next.map((r) => r.id) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reorder reviews');
      setStatus('Review order updated.');
    } catch (err) {
      setReviews(prev);
      setError(err instanceof Error ? err.message : 'Unable to reorder reviews');
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch(`/api/reviews?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to remove review');
      setReviews(data.reviews);
      setStatus('Review removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove review');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="border-b-[3px] border-comic-ink pb-3">
        <span className="guild-stamp">Admin Control Panel</span>
        <h2 className="font-comic text-3xl text-iron-900 mt-2">
          Collector Reviews &amp; Photo Manager
        </h2>
      </div>

      {status && <div className="bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] p-3 font-mono text-xs font-bold">✓ {status}</div>}
      {error && <div className="bg-rust-600/15 text-rust-700 border-2 border-rust-600 p-3 font-mono text-xs font-bold">{error}</div>}

      <form onSubmit={handleAdd} className="stitched-panel space-y-4">
        <h3 className="font-comic text-2xl text-iron-900">Add New Collector Review</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input required value={collector} onChange={(e) => setCollector(e.target.value)} placeholder="Collector Name" className="bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
          <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
          <input required value={item} onChange={(e) => setItem(e.target.value)} placeholder="Piece Purchased" className="bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
        </div>
        <textarea required rows={2} value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="Collector quote..." className="w-full bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
        <div className="flex flex-wrap items-center gap-4">
          <label className="workshop-btn-secondary cursor-pointer">
            <Upload className="w-4 h-4" /> {image ? 'Change Photo' : 'Upload Review Photo'}
            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && readPhoto(e.target.files[0], setImage)} className="hidden" />
          </label>
          {image && <Image src={image} alt="Review preview" width={64} height={64} sizes="64px" className="w-16 h-16 object-cover border-2 border-comic-ink" />}
          <button type="submit" disabled={busy || !image} className="workshop-btn-primary ml-auto"><Plus className="w-4 h-4" /> Publish Review</button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.map((rev, idx) => {
          const isEditing = editingId === rev.id && editDraft;
          return (
            <div key={rev.id} className="workshop-card overflow-hidden flex flex-col">
              <div className="relative aspect-[4/3] bg-parchment-200 border-b-[3px] border-comic-ink">
                <Image src={isEditing ? editDraft.image : rev.image} alt={rev.collector} width={800} height={600} sizes="(max-width: 768px) 100vw, 33vw" className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2 flex gap-1">
                  <button type="button" onClick={() => moveReview(idx, -1)} className="bg-parchment-50 border-2 border-comic-ink p-1 text-iron-900"><ArrowUp className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => moveReview(idx, 1)} className="bg-parchment-50 border-2 border-comic-ink p-1 text-iron-900"><ArrowDown className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between bg-parchment-50">
                {isEditing ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input value={editDraft.collector} onChange={(e) => setEditDraft({ ...editDraft, collector: e.target.value })} className="bg-parchment-100 border-2 border-comic-ink px-2 py-1 text-xs text-iron-900" />
                      <input value={editDraft.city} onChange={(e) => setEditDraft({ ...editDraft, city: e.target.value })} className="bg-parchment-100 border-2 border-comic-ink px-2 py-1 text-xs text-iron-900" />
                    </div>
                    <input value={editDraft.item} onChange={(e) => setEditDraft({ ...editDraft, item: e.target.value })} className="w-full bg-parchment-100 border-2 border-comic-ink px-2 py-1 text-xs text-iron-900" />
                    <textarea rows={2} value={editDraft.quote} onChange={(e) => setEditDraft({ ...editDraft, quote: e.target.value })} className="w-full bg-parchment-100 border-2 border-comic-ink px-2 py-1 text-xs text-iron-900" />
                    <div className="flex items-center gap-2">
                      <label className="bg-parchment-200 border-2 border-comic-ink px-2 py-1 font-mono text-[10px] font-bold uppercase cursor-pointer">
                        New Photo
                        <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && readPhoto(e.target.files[0], (img) => setEditDraft({ ...editDraft, image: img }))} className="hidden" />
                      </label>
                      <button type="button" onClick={handleSaveEdit} className="bg-brass-400 text-[#0D0F18] border-2 border-comic-ink px-2.5 py-1 font-mono text-[10px] font-bold uppercase inline-flex items-center gap-1"><Save className="w-3 h-3" /> Save</button>
                      <button type="button" onClick={() => setEditingId(null)} className="bg-parchment-200 border-2 border-comic-ink px-2 py-1 text-iron-900"><X className="w-3 h-3" /></button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-iron-800 italic">“{rev.quote}”</p>
                    <div className="pt-2 border-t-2 border-dashed border-comic-ink/25 flex items-center justify-between gap-2">
                      <div className="font-mono text-[10px]">
                        <p className="font-bold text-iron-900">{rev.collector} · {rev.city}</p>
                        <p className="text-patina-600 font-bold">{rev.item}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => { setEditingId(rev.id); setEditDraft({ ...rev }); }} className="inline-flex items-center gap-1 bg-brass-400 text-[#0D0F18] border-2 border-comic-ink px-2 py-1 font-mono text-[10px] font-bold uppercase">
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                        <button type="button" disabled={busy} onClick={() => handleDelete(rev.id)} className="inline-flex items-center gap-1 bg-rust-600 text-white border-2 border-comic-ink px-2 py-1 font-mono text-[10px] font-bold uppercase">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
