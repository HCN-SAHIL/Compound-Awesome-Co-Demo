'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import {
  CRAFT_CATEGORIES,
  CRAFT_PRODUCTS,
  CraftCategory,
  CraftProduct,
  MAKERS,
  MakerProfile,
  formatPaise,
} from '@/data/catalog';

export function AdminCatalogManager() {
  const [products, setProducts] = useState<CraftProduct[]>(CRAFT_PRODUCTS);
  const [makers, setMakers] = useState<MakerProfile[]>(MAKERS);
  const [tab, setTab] = useState<'products' | 'craftsman'>('products');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Add Product
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<CraftCategory>('Cosplay Props');
  const [newPrice, setNewPrice] = useState('');
  const [newFulfilment, setNewFulfilment] = useState<'ready' | 'made_to_order'>('ready');
  const [newDesc, setNewDesc] = useState('');
  const [newImage, setNewImage] = useState('');

  // Full inline Edit Product
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    category: CraftCategory;
    priceRupees: string;
    fulfilment: 'ready' | 'made_to_order';
    shortDescription: string;
    image: string;
  } | null>(null);

  // Craftsman edit state
  const founder = makers.find((m) => m.isOwner) ?? makers[0];
  const [cTitle, setCTitle] = useState(founder.title);
  const [cLocation, setCLocation] = useState(founder.location);
  const [cStory, setCStory] = useState(founder.story);
  const [cExtUrl, setCExtUrl] = useState(founder.externalProfileUrl ?? '');
  const [cPortrait, setCPortrait] = useState('');
  const [cosplayTitle, setCosplayTitle] = useState('');
  const [cosplayRole, setCosplayRole] = useState('');
  const [cosplayImg, setCosplayImg] = useState('');
  const [winTitle, setWinTitle] = useState('');
  const [winEvent, setWinEvent] = useState('');
  const [winYear, setWinYear] = useState('');

  useEffect(() => {
    fetch('/api/catalog')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.products) setProducts(d.products);
        if (d?.makers) {
          setMakers(d.makers);
          const f = (d.makers as MakerProfile[]).find((m) => m.isOwner) ?? d.makers[0];
          if (f) {
            setCTitle(f.title);
            setCLocation(f.location);
            setCStory(f.story);
            setCExtUrl(f.externalProfileUrl ?? '');
          }
        }
      })
      .catch(() => {});
  }, []);

  const readDataUrl = (file: File, cb: (url: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') cb(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch('/api/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'product',
          name: newName,
          category: newCategory,
          priceRupees: Number(newPrice),
          fulfilment: newFulfilment,
          shortDescription: newDesc,
          image: newImage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to add product');
      setProducts(data.products);
      setNewName('');
      setNewPrice('');
      setNewDesc('');
      setNewImage('');
      setStatus('Product added to catalogue.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error adding product');
    } finally {
      setBusy(false);
    }
  };

  const startEditProduct = (p: CraftProduct) => {
    setEditingId(p.id);
    setEditDraft({
      name: p.name,
      category: p.category,
      priceRupees: String(Math.round(p.pricePaise / 100)),
      fulfilment: p.fulfilment,
      shortDescription: p.shortDescription,
      image: p.images[0],
    });
  };

  const handleSaveProductEdit = async () => {
    if (!editingId || !editDraft) return;
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch('/api/catalog', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'product_update',
          id: editingId,
          name: editDraft.name,
          category: editDraft.category,
          priceRupees: Number(editDraft.priceRupees),
          fulfilment: editDraft.fulfilment,
          shortDescription: editDraft.shortDescription,
          image: editDraft.image,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to save product');
      setProducts(data.products);
      setEditingId(null);
      setEditDraft(null);
      setStatus('Product updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving product');
    } finally {
      setBusy(false);
    }
  };

  const moveProduct = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= products.length) return;
    const prev = products;
    const next = [...products];
    [next[idx], next[target]] = [next[target], next[idx]];
    setProducts(next);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch('/api/catalog', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'product_reorder', orderIds: next.map((p) => p.id) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to reorder products');
      setStatus('Product display order updated.');
    } catch (err) {
      setProducts(prev);
      setError(err instanceof Error ? err.message : 'Unable to reorder products');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch(`/api/catalog?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to remove product');
      setProducts(data.products);
      setStatus('Product removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove product');
    } finally {
      setBusy(false);
    }
  };

  const patchMaker = async (payload: Record<string, unknown>, msg: string) => {
    setBusy(true);
    try {
      const res = await fetch('/api/catalog', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'maker_update', slug: founder.slug, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setMakers(data.makers);
      setStatus(msg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setBusy(false);
    }
  };

  const moveArrayItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    return copy;
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap gap-3 border-b-[3px] border-comic-ink pb-4">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`px-4 py-2 font-mono text-xs font-bold uppercase border-2 border-comic-ink shadow-[3px_3px_0px_0px_var(--comic-shadow)] ${
            tab === 'products' ? 'bg-brass-400 text-[#0D0F18]' : 'bg-parchment-50 text-iron-900'
          }`}
        >
          Products, Pricing &amp; Order ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('craftsman')}
          className={`px-4 py-2 font-mono text-xs font-bold uppercase border-2 border-comic-ink shadow-[3px_3px_0px_0px_var(--comic-shadow)] ${
            tab === 'craftsman' ? 'bg-brass-400 text-[#0D0F18]' : 'bg-parchment-50 text-iron-900'
          }`}
        >
          Craftsman Panel Editor
        </button>
      </div>

      {status && (
        <div className="bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] p-3 font-mono text-xs font-bold">
          ✓ {status}
        </div>
      )}
      {error && (
        <div className="bg-rust-600/15 text-rust-700 border-2 border-rust-600 p-3 font-mono text-xs font-bold">
          {error}
        </div>
      )}

      {tab === 'products' ? (
        <div className="space-y-8">
          <form onSubmit={handleAddProduct} className="stitched-panel space-y-4">
            <h3 className="font-comic text-2xl text-iron-900">Add New Product with Photo</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Product Name" className="sm:col-span-2 bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as CraftCategory)} className="bg-parchment-100 border-2 border-comic-ink px-3 py-2.5 text-sm text-iron-900">
                {CRAFT_CATEGORIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
              <input required type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="Price ₹" className="bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select value={newFulfilment} onChange={(e) => setNewFulfilment(e.target.value as 'ready' | 'made_to_order')} className="bg-parchment-100 border-2 border-comic-ink px-3 py-2.5 text-sm text-iron-900">
                <option value="ready">Ready-Made</option>
                <option value="made_to_order">Made to Order</option>
              </select>
              <input required value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Short description..." className="sm:col-span-2 bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <label className="workshop-btn-secondary cursor-pointer">
                <Upload className="w-4 h-4" /> {newImage ? 'Change Photo' : 'Upload Photo'}
                <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && readDataUrl(e.target.files[0], setNewImage)} className="hidden" />
              </label>
              {newImage && <Image src={newImage} alt="Preview" width={64} height={64} sizes="64px" className="w-16 h-16 object-cover border-2 border-comic-ink" />}
              <button type="submit" disabled={busy || !newImage} className="workshop-btn-primary ml-auto"><Plus className="w-4 h-4" /> Add Product</button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p, idx) => {
              const isEditing = editingId === p.id && editDraft;
              return (
                <div key={p.id} className="workshop-card overflow-hidden flex flex-col">
                  <div className="relative aspect-[4/3] bg-parchment-200 border-b-[3px] border-comic-ink">
                    <Image src={isEditing ? editDraft.image : p.images[0]} alt={p.name} width={800} height={600} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="w-full h-full object-cover" />
                    <div className="absolute top-2 right-2 flex gap-1">
                      <button type="button" onClick={() => moveProduct(idx, -1)} className="bg-parchment-50 border-2 border-comic-ink p-1 text-iron-900" title="Move Up"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => moveProduct(idx, 1)} className="bg-parchment-50 border-2 border-comic-ink p-1 text-iron-900" title="Move Down"><ArrowDown className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <div className="p-4 space-y-3 bg-parchment-50 flex-1 flex flex-col justify-between">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input value={editDraft.name} onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })} className="w-full bg-parchment-100 border-2 border-comic-ink px-2 py-1 text-xs text-iron-900" />
                        <div className="grid grid-cols-2 gap-2">
                          <select value={editDraft.category} onChange={(e) => setEditDraft({ ...editDraft, category: e.target.value as CraftCategory })} className="bg-parchment-100 border-2 border-comic-ink px-2 py-1 text-xs text-iron-900">
                            {CRAFT_CATEGORIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                          </select>
                          <input type="number" value={editDraft.priceRupees} onChange={(e) => setEditDraft({ ...editDraft, priceRupees: e.target.value })} className="bg-parchment-100 border-2 border-comic-ink px-2 py-1 text-xs text-iron-900" />
                        </div>
                        <select value={editDraft.fulfilment} onChange={(e) => setEditDraft({ ...editDraft, fulfilment: e.target.value as 'ready' | 'made_to_order' })} className="w-full bg-parchment-100 border-2 border-comic-ink px-2 py-1 text-xs text-iron-900">
                          <option value="ready">Ready-Made</option>
                          <option value="made_to_order">Made to Order</option>
                        </select>
                        <textarea rows={2} value={editDraft.shortDescription} onChange={(e) => setEditDraft({ ...editDraft, shortDescription: e.target.value })} className="w-full bg-parchment-100 border-2 border-comic-ink px-2 py-1 text-xs text-iron-900" />
                        <div className="flex items-center gap-2 pt-1">
                          <label className="bg-parchment-200 border-2 border-comic-ink px-2 py-1 font-mono text-[10px] font-bold uppercase cursor-pointer">
                            New Photo
                            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && readDataUrl(e.target.files[0], (img) => setEditDraft({ ...editDraft, image: img }))} className="hidden" />
                          </label>
                          <button type="button" onClick={handleSaveProductEdit} className="bg-brass-400 text-[#0D0F18] border-2 border-comic-ink px-2.5 py-1 font-mono text-[10px] font-bold uppercase inline-flex items-center gap-1"><Save className="w-3 h-3" /> Save</button>
                          <button type="button" onClick={() => setEditingId(null)} className="bg-parchment-200 border-2 border-comic-ink px-2 py-1 text-iron-900"><X className="w-3 h-3" /></button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <span className="makers-mark">{p.category}</span>
                          <h4 className="font-comic text-2xl text-iron-900 mt-1">{p.name}</h4>
                          <p className="text-xs text-iron-700 line-clamp-2 mt-1">{p.shortDescription}</p>
                          <p className="font-mono text-sm font-bold text-iron-900 mt-1">{formatPaise(p.pricePaise)}</p>
                        </div>
                        <div className="flex items-center gap-2 pt-2 border-t-2 border-dashed border-comic-ink/25">
                          <button type="button" onClick={() => startEditProduct(p)} className="inline-flex items-center gap-1 bg-brass-400 text-[#0D0F18] border-2 border-comic-ink px-2.5 py-1 font-mono text-[10px] font-bold uppercase">
                            <Pencil className="w-3 h-3" /> Edit All
                          </button>
                          <button type="button" disabled={busy} onClick={() => handleDeleteProduct(p.id)} className="ml-auto inline-flex items-center gap-1 bg-rust-600 text-white border-2 border-comic-ink px-2.5 py-1 font-mono text-[10px] font-bold uppercase">
                            <Trash2 className="w-3 h-3" /> Remove
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <form onSubmit={(e) => { e.preventDefault(); patchMaker({ title: cTitle, location: cLocation, story: cStory, externalProfileUrl: cExtUrl, portrait: cPortrait || undefined }, 'Craftsman profile updated.'); }} className="stitched-panel space-y-4">
            <h3 className="font-comic text-2xl text-iron-900">Edit Craftsman Profile &amp; Photo</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Role / Title" className="bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
              <input value={cLocation} onChange={(e) => setCLocation(e.target.value)} placeholder="Location" className="bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
            </div>
            <input value={cExtUrl} onChange={(e) => setCExtUrl(e.target.value)} placeholder="Instagram / Full Profile URL" className="w-full bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
            <textarea rows={3} value={cStory} onChange={(e) => setCStory(e.target.value)} placeholder="Bio / Resume summary" className="w-full bg-parchment-100 border-2 border-comic-ink px-3.5 py-2.5 text-sm text-iron-900" />
            <div className="flex flex-wrap items-center gap-3">
              <label className="workshop-btn-secondary cursor-pointer">
                <Upload className="w-4 h-4" /> Change Portrait
                <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && readDataUrl(e.target.files[0], setCPortrait)} className="hidden" />
              </label>
              <button type="submit" disabled={busy} className="workshop-btn-primary"><Save className="w-4 h-4" /> Save Profile</button>
            </div>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="stitched-panel space-y-4">
              <h3 className="font-comic text-2xl text-iron-900">Cosplay Showcase (Add, Reorder, Remove)</h3>
              <div className="grid grid-cols-2 gap-2">
                <input value={cosplayTitle} onChange={(e) => setCosplayTitle(e.target.value)} placeholder="Build Title" className="bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-xs text-iron-900" />
                <input value={cosplayRole} onChange={(e) => setCosplayRole(e.target.value)} placeholder="Tag / Role" className="bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-xs text-iron-900" />
              </div>
              <div className="flex items-center gap-2">
                <label className="workshop-btn-secondary cursor-pointer">
                  <Upload className="w-4 h-4" /> Photo
                  <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && readDataUrl(e.target.files[0], setCosplayImg)} className="hidden" />
                </label>
                <button type="button" onClick={() => {
                  if (!cosplayTitle || !cosplayImg) return;
                  patchMaker({ cosplayShowcase: [{ title: cosplayTitle, role: cosplayRole || 'Cosplay Showcase', image: cosplayImg, notes: 'Added via Admin' }, ...(founder.cosplayShowcase ?? [])] }, 'Cosplay Showcase updated.');
                  setCosplayTitle(''); setCosplayRole(''); setCosplayImg('');
                }} className="workshop-btn-primary"><Plus className="w-4 h-4" /> Add</button>
              </div>
              <div className="space-y-2 pt-2">
                {(founder.cosplayShowcase ?? []).map((item, idx) => (
                  <div key={item.title + idx} className="flex items-center justify-between gap-2 border-2 border-comic-ink p-2 bg-parchment-100">
                    <div className="flex items-center gap-2 min-w-0">
                      <Image src={item.image} alt={item.title} width={40} height={40} sizes="40px" className="w-10 h-10 object-cover border border-comic-ink shrink-0" />
                      <span className="font-mono text-xs font-bold truncate">{item.title}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => patchMaker({ cosplayShowcase: moveArrayItem(founder.cosplayShowcase ?? [], idx, -1) }, 'Reordered Cosplay Showcase.')} className="border border-comic-ink p-1 bg-parchment-50"><ArrowUp className="w-3 h-3" /></button>
                      <button type="button" onClick={() => patchMaker({ cosplayShowcase: moveArrayItem(founder.cosplayShowcase ?? [], idx, 1) }, 'Reordered Cosplay Showcase.')} className="border border-comic-ink p-1 bg-parchment-50"><ArrowDown className="w-3 h-3" /></button>
                      <button type="button" onClick={() => patchMaker({ cosplayShowcase: (founder.cosplayShowcase ?? []).filter((_, i) => i !== idx) }, 'Removed item.')} className="bg-rust-600 text-white px-2 py-1 font-mono text-[10px] font-bold">✕</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="stitched-panel space-y-4">
              <h3 className="font-comic text-2xl text-iron-900">Wins &amp; Credibility (Add, Reorder, Remove)</h3>
              <input value={winTitle} onChange={(e) => setWinTitle(e.target.value)} placeholder="Win / Award Title" className="w-full bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-xs text-iron-900" />
              <div className="grid grid-cols-3 gap-2">
                <input value={winEvent} onChange={(e) => setWinEvent(e.target.value)} placeholder="Event" className="col-span-2 bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-xs text-iron-900" />
                <input value={winYear} onChange={(e) => setWinYear(e.target.value)} placeholder="Year" className="bg-parchment-100 border-2 border-comic-ink px-3 py-2 text-xs text-iron-900" />
              </div>
              <button type="button" onClick={() => {
                if (!winTitle) return;
                patchMaker({ wins: [{ title: winTitle, event: winEvent || 'CACo.', year: winYear || '2026', detail: 'Verified in Admin' }, ...(founder.wins ?? [])] }, 'Wins updated.');
                setWinTitle(''); setWinEvent(''); setWinYear('');
              }} className="workshop-btn-primary"><Plus className="w-4 h-4" /> Add Win</button>
              <div className="space-y-2 pt-2">
                {(founder.wins ?? []).map((w, idx) => (
                  <div key={w.title + idx} className="flex items-center justify-between gap-2 border-2 border-comic-ink p-2 bg-parchment-100">
                    <span className="font-mono text-xs font-bold truncate">{w.title}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => patchMaker({ wins: moveArrayItem(founder.wins ?? [], idx, -1) }, 'Reordered Wins.')} className="border border-comic-ink p-1 bg-parchment-50"><ArrowUp className="w-3 h-3" /></button>
                      <button type="button" onClick={() => patchMaker({ wins: moveArrayItem(founder.wins ?? [], idx, 1) }, 'Reordered Wins.')} className="border border-comic-ink p-1 bg-parchment-50"><ArrowDown className="w-3 h-3" /></button>
                      <button type="button" onClick={() => patchMaker({ wins: (founder.wins ?? []).filter((_, i) => i !== idx) }, 'Removed win.')} className="bg-rust-600 text-white px-2 py-1 font-mono text-[10px] font-bold">✕</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
