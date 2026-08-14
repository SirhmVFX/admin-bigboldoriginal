'use client';

import { useEffect, useState } from 'react';
import { aboutApi, AboutContent } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ImageUpload from '@/components/ImageUpload';
import { seedAbout } from '@/lib/seed-data';

const DEFAULT: Omit<AboutContent, 'id'> = seedAbout;

export default function AboutPage() {
  const toast = useToast();
  const [form, setForm] = useState<Omit<AboutContent, 'id'>>(DEFAULT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<'hero' | 'mission' | 'values' | 'process' | 'gallery'>('hero');

  useEffect(() => {
    aboutApi.get().then(data => {
      if (data) {
        const { id: _id, updatedAt: _u, ...rest } = data as AboutContent;
        setForm({ ...DEFAULT, ...rest });
      }
      setLoading(false);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await aboutApi.save(form);
      toast('About content saved!');
    } catch {
      toast('Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateValue = (i: number, key: 'title' | 'desc', val: string) => {
    const updated = [...form.values];
    updated[i] = { ...updated[i], [key]: val };
    setForm(f => ({ ...f, values: updated }));
  };

  const updateStep = (i: number, key: 'title' | 'desc', val: string) => {
    const updated = [...form.processSteps];
    updated[i] = { ...updated[i], [key]: val };
    setForm(f => ({ ...f, processSteps: updated }));
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--muted)' }}>Loading...</div>;

  const TABS = [
    { key: 'hero', label: 'Hero & CTA' },
    { key: 'mission', label: 'Mission & Quote' },
    { key: 'values',  label: 'Values' },
    { key: 'process', label: 'Process Steps' },
    { key: 'gallery', label: 'Gallery' },
  ] as const;

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">About Page</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>Edit the About page content</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{ padding: '10px 20px', background: 'none', border: 'none', borderBottom: `2px solid ${tab === t.key ? 'var(--fg)' : 'transparent'}`, color: tab === t.key ? 'var(--fg)' : 'var(--muted)', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginBottom: -1 }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 28 }}>
        <form onSubmit={handleSave}>
          {tab === 'hero' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Hero tag</label>
                <input className="adm-input" value={form.heroTag} onChange={e => setForm(f => ({ ...f, heroTag: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Hero title (use line breaks)</label>
                <textarea className="adm-input" rows={3} value={form.heroTitle} onChange={e => setForm(f => ({ ...f, heroTitle: e.target.value }))} />
              </div>
              <ImageUpload value={form.heroImage} onChange={url => setForm(f => ({ ...f, heroImage: url }))} label="Hero background" />
              <div className="form-group">
                <label className="form-label">CTA title</label>
                <input className="adm-input" value={form.ctaTitle} onChange={e => setForm(f => ({ ...f, ctaTitle: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">CTA subtitle</label>
                <input className="adm-input" value={form.ctaSubtitle} onChange={e => setForm(f => ({ ...f, ctaSubtitle: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">CTA button</label>
                <input className="adm-input" value={form.ctaButton} onChange={e => setForm(f => ({ ...f, ctaButton: e.target.value }))} />
              </div>
            </div>
          )}

          {tab === 'mission' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Mission Section Title</label>
                <input className="adm-input" value={form.missionTitle} onChange={e => setForm(f => ({ ...f, missionTitle: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Mission Body Paragraph 1</label>
                <textarea className="adm-input" rows={4} value={form.missionBody1} onChange={e => setForm(f => ({ ...f, missionBody1: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Mission Body Paragraph 2</label>
                <textarea className="adm-input" rows={4} value={form.missionBody2} onChange={e => setForm(f => ({ ...f, missionBody2: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Brand Quote</label>
                <textarea className="adm-input" rows={2} value={form.quote} onChange={e => setForm(f => ({ ...f, quote: e.target.value }))} />
              </div>
              <ImageUpload value={form.missionImage} onChange={url => setForm(f => ({ ...f, missionImage: url }))} label="Mission image" />
              <div className="form-group">
                <label className="form-label">Founded year</label>
                <input className="adm-input" value={form.foundedYear} onChange={e => setForm(f => ({ ...f, foundedYear: e.target.value }))} />
              </div>
            </div>
          )}

          {tab === 'values' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {form.values.map((v, i) => (
                <div key={i} style={{ padding: 16, background: 'var(--bg3)', borderRadius: 4 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', marginBottom: 12 }}>VALUE {v.num}</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Title</label>
                      <input className="adm-input" value={v.title} onChange={e => updateValue(i, 'title', e.target.value)} />
                    </div>
                    <div className="form-group form-full">
                      <label className="form-label">Description</label>
                      <textarea className="adm-input" rows={2} value={v.desc} onChange={e => updateValue(i, 'desc', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'process' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {form.processSteps.map((s, i) => (
                <div key={i} style={{ padding: 16, background: 'var(--bg3)', borderRadius: 4 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', marginBottom: 12 }}>STEP {s.step}</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Title</label>
                      <input className="adm-input" value={s.title} onChange={e => updateStep(i, 'title', e.target.value)} />
                    </div>
                    <div className="form-group form-full">
                      <label className="form-label">Description</label>
                      <textarea className="adm-input" rows={2} value={s.desc} onChange={e => updateStep(i, 'desc', e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'gallery' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {(form.galleryImages ?? []).map((url, i) => (
                <ImageUpload key={i} value={url} onChange={next => {
                  const imgs = [...(form.galleryImages ?? [])];
                  imgs[i] = next;
                  setForm(f => ({ ...f, galleryImages: imgs }));
                }} label={`Gallery image ${i + 1}`} />
              ))}
            </div>
          )}

          <div style={{ marginTop: 24 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save About Content'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
