'use client';

import { useEffect, useState } from 'react';
import { homepageApi, HomepageContent } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ImageUpload from '@/components/ImageUpload';
import { seedHomepage } from '@/lib/seed-data';

type Tab = 'ticker' | 'why' | 'editorial' | 'promos' | 'about' | 'rewards' | 'instagram';

export default function HomepageEditorPage() {
  const toast = useToast();
  const [form, setForm] = useState<Omit<HomepageContent, 'id'>>(seedHomepage);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Tab>('ticker');

  useEffect(() => {
    homepageApi.get().then(data => {
      if (data) {
        const { id: _id, updatedAt: _u, ...rest } = data as HomepageContent;
        setForm({ ...seedHomepage, ...rest });
      }
      setLoading(false);
    });
  }, []);

  const set = <K extends keyof typeof form>(key: K, val: (typeof form)[K]) =>
    setForm(f => ({ ...f, [key]: val }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await homepageApi.save(form);
      toast('Homepage saved!');
    } catch {
      toast('Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--muted)' }}>Loading...</div>;

  const TABS: { key: Tab; label: string }[] = [
    { key: 'ticker', label: 'Ticker & Stats' },
    { key: 'why', label: 'Why BIGBOLD' },
    { key: 'editorial', label: 'Editorial' },
    { key: 'promos', label: 'Promos' },
    { key: 'about', label: 'About Strip' },
    { key: 'rewards', label: 'Rewards' },
    { key: 'instagram', label: 'Instagram & CTA' },
  ];

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Homepage</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>Every homepage section is editable here</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border)', marginBottom: 24, overflowX: 'auto' }}>
        {TABS.map(t => (
          <button key={t.key} type="button" onClick={() => setTab(t.key)}
            style={{ padding: '10px 16px', background: 'none', border: 'none', borderBottom: `2px solid ${tab === t.key ? 'var(--fg)' : 'transparent'}`, color: tab === t.key ? 'var(--fg)' : 'var(--muted)', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginBottom: -1, whiteSpace: 'nowrap' }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 28 }}>
        <form onSubmit={handleSave}>
          {tab === 'ticker' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Ticker text</label>
                <input className="adm-input" value={form.tickerText} onChange={e => set('tickerText', e.target.value)} />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Featured tag</label>
                  <input className="adm-input" value={form.featuredTag} onChange={e => set('featuredTag', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Featured title</label>
                  <input className="adm-input" value={form.featuredTitle} onChange={e => set('featuredTitle', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">New arrivals tag</label>
                  <input className="adm-input" value={form.newArrivalsTag} onChange={e => set('newArrivalsTag', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">New arrivals title</label>
                  <input className="adm-input" value={form.newArrivalsTitle} onChange={e => set('newArrivalsTitle', e.target.value)} />
                </div>
              </div>
              <h3 style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)' }}>Stats</h3>
              {form.stats.map((s, i) => (
                <div key={i} className="form-grid" style={{ background: 'var(--bg3)', padding: 12, borderRadius: 4 }}>
                  <div className="form-group">
                    <label className="form-label">Label</label>
                    <input className="adm-input" value={s.label} onChange={e => {
                      const next = [...form.stats]; next[i] = { ...s, label: e.target.value }; set('stats', next);
                    }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Count-up target</label>
                    <input className="adm-input" type="number" value={s.target} onChange={e => {
                      const next = [...form.stats]; next[i] = { ...s, target: Number(e.target.value) }; set('stats', next);
                    }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Suffix</label>
                    <input className="adm-input" value={s.suffix} onChange={e => {
                      const next = [...form.stats]; next[i] = { ...s, suffix: e.target.value }; set('stats', next);
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'why' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Section title</label>
                <input className="adm-input" value={form.whyTitle} onChange={e => set('whyTitle', e.target.value)} />
              </div>
              {form.whyItems.map((item, i) => (
                <div key={i} style={{ background: 'var(--bg3)', padding: 16, borderRadius: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10 }}>ITEM {item.num}</div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Title</label>
                      <input className="adm-input" value={item.title} onChange={e => {
                        const next = [...form.whyItems]; next[i] = { ...item, title: e.target.value }; set('whyItems', next);
                      }} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Subtitle</label>
                      <input className="adm-input" value={item.sub} onChange={e => {
                        const next = [...form.whyItems]; next[i] = { ...item, sub: e.target.value }; set('whyItems', next);
                      }} />
                    </div>
                    <div className="form-group form-full">
                      <label className="form-label">Description</label>
                      <textarea className="adm-input" rows={2} value={item.desc} onChange={e => {
                        const next = [...form.whyItems]; next[i] = { ...item, desc: e.target.value }; set('whyItems', next);
                      }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'editorial' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <ImageUpload value={form.editorialImage} onChange={url => set('editorialImage', url)} label="Editorial image" />
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Tag</label>
                  <input className="adm-input" value={form.editorialTag} onChange={e => set('editorialTag', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input className="adm-input" value={form.editorialTitle} onChange={e => set('editorialTitle', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Italic line</label>
                  <input className="adm-input" value={form.editorialItalic} onChange={e => set('editorialItalic', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">CTA</label>
                  <input className="adm-input" value={form.editorialCta} onChange={e => set('editorialCta', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {tab === 'promos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h3 style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)' }}>New arrivals banner</h3>
              <ImageUpload value={form.promoNewImage} onChange={url => set('promoNewImage', url)} label="Banner image" />
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Tag</label><input className="adm-input" value={form.promoNewTag} onChange={e => set('promoNewTag', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">CTA</label><input className="adm-input" value={form.promoNewCta} onChange={e => set('promoNewCta', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Title (use line breaks)</label><textarea className="adm-input" rows={2} value={form.promoNewTitle} onChange={e => set('promoNewTitle', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Link</label><input className="adm-input" value={form.promoNewHref} onChange={e => set('promoNewHref', e.target.value)} /></div>
              </div>
              <h3 style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)' }}>Sale banner</h3>
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Tag</label><input className="adm-input" value={form.promoSaleTag} onChange={e => set('promoSaleTag', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">CTA</label><input className="adm-input" value={form.promoSaleCta} onChange={e => set('promoSaleCta', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Title</label><textarea className="adm-input" rows={3} value={form.promoSaleTitle} onChange={e => set('promoSaleTitle', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Link</label><input className="adm-input" value={form.promoSaleHref} onChange={e => set('promoSaleHref', e.target.value)} /></div>
              </div>
              <h3 style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)' }}>Shipping / promo code bar</h3>
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Label</label><input className="adm-input" value={form.promoShippingLabel} onChange={e => set('promoShippingLabel', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Title</label><input className="adm-input" value={form.promoShippingTitle} onChange={e => set('promoShippingTitle', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Code label</label><input className="adm-input" value={form.promoCodeLabel} onChange={e => set('promoCodeLabel', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Code</label><input className="adm-input" value={form.promoCode} onChange={e => set('promoCode', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Code subtitle</label><input className="adm-input" value={form.promoCodeSub} onChange={e => set('promoCodeSub', e.target.value)} /></div>
              </div>
            </div>
          )}

          {tab === 'about' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <ImageUpload value={form.aboutImage} onChange={url => set('aboutImage', url)} label="About strip image" />
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Tag</label><input className="adm-input" value={form.aboutTag} onChange={e => set('aboutTag', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">CTA</label><input className="adm-input" value={form.aboutCta} onChange={e => set('aboutCta', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Title</label><input className="adm-input" value={form.aboutTitle} onChange={e => set('aboutTitle', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Accent line</label><input className="adm-input" value={form.aboutTitleAccent} onChange={e => set('aboutTitleAccent', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Body</label><textarea className="adm-input" rows={4} value={form.aboutBody} onChange={e => set('aboutBody', e.target.value)} /></div>
              </div>
            </div>
          )}

          {tab === 'rewards' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Tag</label><input className="adm-input" value={form.rewardsTag} onChange={e => set('rewardsTag', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">CTA</label><input className="adm-input" value={form.rewardsCta} onChange={e => set('rewardsCta', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Title</label><textarea className="adm-input" rows={2} value={form.rewardsTitle} onChange={e => set('rewardsTitle', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Subtitle</label><textarea className="adm-input" rows={2} value={form.rewardsSubtitle} onChange={e => set('rewardsSubtitle', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Footer note</label><textarea className="adm-input" rows={2} value={form.rewardsFooter} onChange={e => set('rewardsFooter', e.target.value)} /></div>
              </div>
              {form.rewards.map((card, i) => (
                <div key={i} style={{ background: 'var(--bg3)', padding: 16, borderRadius: 4 }}>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10 }}>TIER {i + 1}</div>
                  <div className="form-grid">
                    {(['tier', 'badge', 'range', 'discount', 'label'] as const).map(key => (
                      <div key={key} className="form-group">
                        <label className="form-label">{key}</label>
                        <input className="adm-input" value={card[key]} onChange={e => {
                          const next = [...form.rewards]; next[i] = { ...card, [key]: e.target.value }; set('rewards', next);
                        }} />
                      </div>
                    ))}
                    <div className="form-group form-full">
                      <label className="form-label">Description</label>
                      <textarea className="adm-input" rows={2} value={card.desc} onChange={e => {
                        const next = [...form.rewards]; next[i] = { ...card, desc: e.target.value }; set('rewards', next);
                      }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'instagram' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Instagram handle</label><input className="adm-input" value={form.instagramHandle} onChange={e => set('instagramHandle', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Title</label><input className="adm-input" value={form.instagramTitle} onChange={e => set('instagramTitle', e.target.value)} /></div>
              </div>
              {form.instagramImages.map((url, i) => (
                <ImageUpload key={i} value={url} onChange={next => {
                  const imgs = [...form.instagramImages]; imgs[i] = next; set('instagramImages', imgs);
                }} label={`Instagram image ${i + 1}`} />
              ))}
              <h3 style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)' }}>Bottom CTA</h3>
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Tag</label><input className="adm-input" value={form.ctaTag} onChange={e => set('ctaTag', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Button</label><input className="adm-input" value={form.ctaButton} onChange={e => set('ctaButton', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Title</label><textarea className="adm-input" rows={2} value={form.ctaTitle} onChange={e => set('ctaTitle', e.target.value)} /></div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 24 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Homepage'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
