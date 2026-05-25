'use client';

import { useEffect, useState } from 'react';
import { aboutApi, AboutContent } from '@/lib/firestore';
import { useToast } from '@/components/Toast';

const DEFAULT: Omit<AboutContent, 'id'> = {
  missionTitle: 'WHEN A WEIRD SKETCH TURNED INTO STUNNING MERCH.',
  missionBody1: 'BIGBOLD ORIGINAL was founded in 2023 with a single, unapologetic belief: that confidence doesn\'t need to be loud to be felt. It started with a sketch — a weird, imperfect doodle that somehow captured everything we wanted to say.',
  missionBody2: 'That sketch became a tee. That tee became a movement. Today, BIGBOLD is worn by those who understand that the quietest voice in the room is often the most powerful.',
  quote: 'In a world full of noise, sometimes the quietest voice is the loudest.',
  values: [
    { num: '01', title: 'Confidence', desc: 'We design for those who don\'t need validation. Every piece is built to make you feel powerful without trying.' },
    { num: '02', title: 'Simplicity',  desc: 'Sophistication doesn\'t require complexity. We strip away the noise and let quality speak for itself.' },
    { num: '03', title: 'Authenticity', desc: 'Made in Nigeria, for the world. We celebrate our roots and wear them with pride in every stitch.' },
    { num: '04', title: 'Quality',     desc: 'We refuse to compromise. Every fabric, every print, every detail is held to the highest standard.' },
  ],
  processSteps: [
    { step: '01', title: 'Concept', desc: 'Every piece starts as an idea — a feeling, a word, a sketch on paper.' },
    { step: '02', title: 'Design',  desc: 'We refine until it\'s perfect. No shortcuts, no compromises.' },
    { step: '03', title: 'Source',  desc: 'Premium fabrics, locally and globally sourced for maximum quality.' },
    { step: '04', title: 'Produce', desc: 'Made in Nigeria with care, precision, and pride.' },
    { step: '05', title: 'Deliver', desc: 'Packaged with intention and delivered to your door.' },
  ],
};

export default function AboutPage() {
  const toast = useToast();
  const [form, setForm] = useState<Omit<AboutContent, 'id'>>(DEFAULT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<'mission' | 'values' | 'process'>('mission');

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
    { key: 'mission', label: 'Mission & Quote' },
    { key: 'values',  label: 'Values' },
    { key: 'process', label: 'Process Steps' },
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
