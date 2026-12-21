'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { DEFAULT_HERO_PANELS, type HeroPanel } from '@/data/hero-panels';

export function AdminPanelsManager() {
  const [panels, setPanels] = useState<HeroPanel[]>(DEFAULT_HERO_PANELS);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/catalog')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.panels) && d.panels.length === 3) {
          setPanels(d.panels);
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

  const updateLocal = (id: HeroPanel['id'], patch: Partial<HeroPanel>) => {
    setPanels((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleSave = async (panel: HeroPanel) => {
    setBusyId(panel.id);
    setError(null);
    setStatus(null);
    try {
      const res = await fetch('/api/catalog', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'panel_update',
          id: panel.id,
          title: panel.title,
          badge: panel.badge,
          image: panel.image,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update panel');
      if (Array.isArray(data.panels)) setPanels(data.panels);
      setStatus(`${panel.label} updated on the homepage.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save panel');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="border-b-[3px] border-comic-ink pb-3">
        <span className="guild-stamp">Admin Control Panel</span>
        <h2 className="font-comic text-3xl text-iron-900 mt-2">
          Homepage Hero Panels Manager
        </h2>
        <p className="text-xs font-mono text-iron-700 mt-1">
          Swap the images, titles, and badges shown in Panel 01, Panel 02, and Panel 03 on the homepage.
        </p>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {panels.map((panel) => (
          <div key={panel.id} className="workshop-card overflow-hidden flex flex-col bg-parchment-50">
            <div className="relative aspect-[4/3] bg-parchment-200 border-b-[3px] border-comic-ink">
              <Image
                src={panel.image}
                alt={panel.title}
                width={600}
                height={450}
                sizes="(max-width: 768px) 100vw, 33vw"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 bg-brass-400 text-[#0D0F18] border-2 border-[#0D0F18] px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                {panel.label}
              </span>
            </div>

            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <input
                  value={panel.title}
                  onChange={(e) => updateLocal(panel.id, { title: e.target.value })}
                  placeholder="Panel Title"
                  className="w-full bg-parchment-100 border-2 border-comic-ink px-3 py-1.5 text-xs text-iron-900"
                />
                <input
                  value={panel.badge}
                  onChange={(e) => updateLocal(panel.id, { badge: e.target.value })}
                  placeholder="Badge Label"
                  className="w-full bg-parchment-100 border-2 border-comic-ink px-3 py-1.5 text-xs text-iron-900"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <label className="inline-flex items-center gap-1.5 bg-parchment-200 hover:bg-brass-400 hover:text-[#0D0F18] border-2 border-comic-ink px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" /> Change Pic
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      e.target.files?.[0] &&
                      readDataUrl(e.target.files[0], (url) => updateLocal(panel.id, { image: url }))
                    }
                  />
                </label>

                <button
                  type="button"
                  disabled={busyId === panel.id}
                  onClick={() => handleSave(panel)}
                  className="ml-auto inline-flex items-center gap-1.5 bg-brass-400 hover:bg-rust-600 hover:text-white text-[#0D0F18] border-2 border-comic-ink px-3 py-1.5 font-mono text-[10px] font-bold uppercase transition-colors"
                >
                  <Save className="w-3.5 h-3.5" /> {busyId === panel.id ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
