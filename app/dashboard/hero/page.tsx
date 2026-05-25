'use client';

import { useEffect, useState } from 'react';
import { heroApi, HeroContent } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import TagInput from '@/components/TagInput';

const DEFAULT: Omit<HeroContent, 'id'> = {
  tagline: 'EST. 2023 — NIGERIA',
  words: ['CONFIDENCE', 'SIMPLICITY', 'LIFESTYLE', 'BOLDNESS'],
  description: 'Where sophistication meets unapologetic simplicity. More than a brand — a lifestyle built for those who move with quiet confidence.',
  backgroundImage: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1600&q=80',
  ctaPrimary: 'Shop Now',
  ctaSecondary: 'Our Story',
};

export default function HeroPage() {
  const toast = useToast();
  const [form, setForm] = useState<Omit<HeroContent, 'id'>>(DEFAULT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    heroApi.get().then(data => {
      if (data) {
        const { id: _id, updatedAt: _u, ...rest } = data as HeroContent;
        setForm({ ...DEFAULT, ...rest });
      }
      setLoading(false);
    });
  }, []);

  const set = (key: keyof typeof form, val: unknown) => setForm(f => ({ ...f, [key]: val }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await heroApi.save(form);
      toast('Hero content saved!');
    } catch {
      toast('Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--muted)' }}>Loading...</div>;

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Hero Section</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>Controls the homepage hero banner</p>
        </div>
      </div>

      <div className="card" style={{ padding: 28 }}>
        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-group form-full">
              <label className="form-label">Tagline (small text above headline)</label>
              <input className="adm-input" value={form.tagline} onChange={e => set('tagline', e.target.value)} placeholder="EST. 2023 — NIGERIA" />
            </div>

            <div className="form-group form-full">
              <label className="form-label">Rotating Words (the animated words under BIG BOLD)</label>
              <TagInput values={form.words} onChange={v => set('words', v)} placeholder="Add word, press Enter" />
            </div>

            <div className="form-group form-full">
              <label className="form-label">Description Paragraph</label>
              <textarea className="adm-input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
            </div>

            <div className="form-group form-full">
              <label className="form-label">Background Image URL</label>
              <input className="adm-input" value={form.backgroundImage} onChange={e => set('backgroundImage', e.target.value)} placeholder="https://..." />
              {form.backgroundImage && (
                <div style={{ marginTop: 8, position: 'relative', height: 120, overflow: 'hidden', borderRadius: 4 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.backgroundImage} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Primary CTA Button Text</label>
              <input className="adm-input" value={form.ctaPrimary} onChange={e => set('ctaPrimary', e.target.value)} placeholder="Shop Now" />
            </div>

            <div className="form-group">
              <label className="form-label">Secondary CTA Button Text</label>
              <input className="adm-input" value={form.ctaSecondary} onChange={e => set('ctaSecondary', e.target.value)} placeholder="Our Story" />
            </div>
          </div>

          <div style={{ marginTop: 24 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Hero Content'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
