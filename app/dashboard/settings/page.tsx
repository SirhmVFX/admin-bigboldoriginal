'use client';

import { useEffect, useState } from 'react';
import { settingsApi, SiteSettings } from '@/lib/firestore';
import { useToast } from '@/components/Toast';

const DEFAULT: Omit<SiteSettings, 'id'> = {
  siteName: 'BIGBOLD ORIGINAL',
  tagline: 'Confidence, Simplified.',
  email: 'hello@bigboldoriginal.com',
  instagram: '@bigboldoriginal_',
  twitter: '@bigboldoriginal',
  tiktok: '@bigboldoriginal_',
  promoBarText: 'FREE SHIPPING ON ORDERS OVER ₦50,000 · EST. 2023 · CONFIDENCE, SIMPLIFIED · MORE THAN A BRAND. A LIFESTYLE',
  freeShippingThreshold: 50000,
  shippingCost: 3500,
  returnDays: 14,
};

export default function SettingsPage() {
  const toast = useToast();
  const [form, setForm] = useState<Omit<SiteSettings, 'id'>>(DEFAULT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    settingsApi.get().then(data => {
      if (data) {
        const { id: _id, updatedAt: _u, ...rest } = data as SiteSettings;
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
      await settingsApi.save(form);
      toast('Settings saved!');
    } catch {
      toast('Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--muted)' }}>Loading...</div>;

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div style={{ marginBottom: 28 }}>
      <h3 style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16, paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>{title}</h3>
      {children}
    </div>
  );

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Site Settings</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>Global brand and store configuration</p>
        </div>
      </div>

      <div className="card" style={{ padding: 28 }}>
        <form onSubmit={handleSave}>
          <Section title="Brand">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Site Name</label>
                <input className="adm-input" value={form.siteName} onChange={e => set('siteName', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Tagline</label>
                <input className="adm-input" value={form.tagline} onChange={e => set('tagline', e.target.value)} />
              </div>
              <div className="form-group form-full">
                <label className="form-label">Contact Email</label>
                <input className="adm-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
            </div>
          </Section>

          <Section title="Social Media">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Instagram Handle</label>
                <input className="adm-input" value={form.instagram} onChange={e => set('instagram', e.target.value)} placeholder="@bigboldoriginal_" />
              </div>
              <div className="form-group">
                <label className="form-label">Twitter Handle</label>
                <input className="adm-input" value={form.twitter} onChange={e => set('twitter', e.target.value)} placeholder="@bigboldoriginal" />
              </div>
              <div className="form-group">
                <label className="form-label">TikTok Handle</label>
                <input className="adm-input" value={form.tiktok} onChange={e => set('tiktok', e.target.value)} placeholder="@bigboldoriginal_" />
              </div>
            </div>
          </Section>

          <Section title="Promo Bar">
            <div className="form-group">
              <label className="form-label">Scrolling Promo Bar Text</label>
              <textarea className="adm-input" rows={2} value={form.promoBarText} onChange={e => set('promoBarText', e.target.value)} />
              <p style={{ color: 'var(--subtle)', fontSize: 11, marginTop: 4 }}>Use · to separate items. This scrolls across the top of the site.</p>
            </div>
          </Section>

          <Section title="Shipping & Returns">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Free Shipping Threshold (₦)</label>
                <input className="adm-input" type="number" min={0} value={form.freeShippingThreshold} onChange={e => set('freeShippingThreshold', Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">Standard Shipping Cost (₦)</label>
                <input className="adm-input" type="number" min={0} value={form.shippingCost} onChange={e => set('shippingCost', Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">Return Window (days)</label>
                <input className="adm-input" type="number" min={0} value={form.returnDays} onChange={e => set('returnDays', Number(e.target.value))} />
              </div>
            </div>
          </Section>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}
