'use client';

import { useEffect, useState } from 'react';
import { settingsApi, SiteSettings, CurrencyRate } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import { seedSiteSettings } from '@/lib/seed-data';

type Tab = 'brand' | 'social' | 'shipping' | 'currencies' | 'payments' | 'legal';

export default function SettingsPage() {
  const toast = useToast();
  const [form, setForm] = useState<Omit<SiteSettings, 'id'>>(seedSiteSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Tab>('brand');

  useEffect(() => {
    settingsApi.get().then(data => {
      if (data) {
        const { id: _id, updatedAt: _u, ...rest } = data as SiteSettings;
        setForm({ ...seedSiteSettings, ...rest, currencies: rest.currencies?.length ? rest.currencies : seedSiteSettings.currencies });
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
      await settingsApi.save(form);
      toast('Settings saved!');
    } catch {
      toast('Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateCurrency = (i: number, patch: Partial<CurrencyRate>) => {
    const next = [...form.currencies];
    next[i] = { ...next[i], ...patch };
    set('currencies', next);
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--muted)' }}>Loading...</div>;

  const TABS: { key: Tab; label: string }[] = [
    { key: 'brand', label: 'Brand' },
    { key: 'social', label: 'Social & Contact' },
    { key: 'shipping', label: 'Shipping' },
    { key: 'currencies', label: 'Currencies' },
    { key: 'payments', label: 'Payments' },
    { key: 'legal', label: 'Legal & Newsletter' },
  ];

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
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>Global brand, currency, payments and store configuration</p>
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
          {tab === 'brand' && (
            <Section title="Brand">
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Site Name</label><input className="adm-input" value={form.siteName} onChange={e => set('siteName', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Tagline</label><input className="adm-input" value={form.tagline} onChange={e => set('tagline', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Promo bar text</label><textarea className="adm-input" rows={2} value={form.promoBarText} onChange={e => set('promoBarText', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Footer blurb</label><textarea className="adm-input" rows={3} value={form.footerBlurb} onChange={e => set('footerBlurb', e.target.value)} /></div>
                <div className="form-group form-full"><label className="form-label">Footer copyright</label><input className="adm-input" value={form.footerCopyright} onChange={e => set('footerCopyright', e.target.value)} /></div>
              </div>
            </Section>
          )}

          {tab === 'social' && (
            <Section title="Contact & Social">
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Email</label><input className="adm-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Phone</label><input className="adm-input" value={form.phone ?? ''} onChange={e => set('phone', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Location</label><input className="adm-input" value={form.location} onChange={e => set('location', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Hours</label><input className="adm-input" value={form.hours} onChange={e => set('hours', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Instagram handle</label><input className="adm-input" value={form.instagram} onChange={e => set('instagram', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Instagram URL</label><input className="adm-input" value={form.instagramUrl} onChange={e => set('instagramUrl', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Twitter handle</label><input className="adm-input" value={form.twitter} onChange={e => set('twitter', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Twitter URL</label><input className="adm-input" value={form.twitterUrl} onChange={e => set('twitterUrl', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">TikTok handle</label><input className="adm-input" value={form.tiktok} onChange={e => set('tiktok', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">TikTok URL</label><input className="adm-input" value={form.tiktokUrl} onChange={e => set('tiktokUrl', e.target.value)} /></div>
              </div>
            </Section>
          )}

          {tab === 'shipping' && (
            <Section title="Shipping & Returns">
              <div className="form-grid">
                <div className="form-group"><label className="form-label">Free shipping threshold (₦)</label><input className="adm-input" type="number" min={0} value={form.freeShippingThreshold} onChange={e => set('freeShippingThreshold', Number(e.target.value))} /></div>
                <div className="form-group"><label className="form-label">Standard shipping cost (₦)</label><input className="adm-input" type="number" min={0} value={form.shippingCost} onChange={e => set('shippingCost', Number(e.target.value))} /></div>
                <div className="form-group"><label className="form-label">Shipping days</label><input className="adm-input" value={form.shippingDays} onChange={e => set('shippingDays', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Return window (days)</label><input className="adm-input" type="number" min={0} value={form.returnDays} onChange={e => set('returnDays', Number(e.target.value))} /></div>
                <div className="form-group form-full"><label className="form-label">Size guide</label><textarea className="adm-input" rows={6} value={form.sizeGuide} onChange={e => set('sizeGuide', e.target.value)} /></div>
              </div>
            </Section>
          )}

          {tab === 'currencies' && (
            <Section title="Currencies">
              <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>
                Product prices are stored in NGN. Rate = how many naira equal 1 unit of that currency (e.g. 1550 means $1 ≈ ₦1,550).
              </p>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Default currency</label>
                <select className="adm-input" value={form.defaultCurrency} onChange={e => set('defaultCurrency', e.target.value)} style={{ maxWidth: 240 }}>
                  {form.currencies.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
                </select>
              </div>
              {form.currencies.map((c, i) => (
                <div key={c.code} className="form-grid" style={{ background: 'var(--bg3)', padding: 12, borderRadius: 4, marginBottom: 10 }}>
                  <div className="form-group"><label className="form-label">Code</label><input className="adm-input" value={c.code} onChange={e => updateCurrency(i, { code: e.target.value.toUpperCase() })} /></div>
                  <div className="form-group"><label className="form-label">Symbol</label><input className="adm-input" value={c.symbol} onChange={e => updateCurrency(i, { symbol: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Name</label><input className="adm-input" value={c.name} onChange={e => updateCurrency(i, { name: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">NGN per 1 unit</label><input className="adm-input" type="number" min={0.0001} step="0.01" value={c.rateToNgn} onChange={e => updateCurrency(i, { rateToNgn: Number(e.target.value) })} /></div>
                  <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}>
                      <input type="checkbox" checked={c.enabled} onChange={e => updateCurrency(i, { enabled: e.target.checked })} />
                      Enabled
                    </label>
                  </div>
                </div>
              ))}
            </Section>
          )}

          {tab === 'payments' && (
            <Section title="Payment public keys">
              <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 16 }}>
                Public keys can live here so you can rotate them without a deploy. Secret keys stay in the storefront <code>.env.local</code> (<code>PAYSTACK_SECRET_KEY</code>, <code>STRIPE_SECRET_KEY</code>).
              </p>
              <div className="form-grid">
                <div className="form-group form-full"><label className="form-label">Paystack public key</label><input className="adm-input" value={form.paystackPublicKey} onChange={e => set('paystackPublicKey', e.target.value)} placeholder="pk_live_..." /></div>
                <div className="form-group form-full"><label className="form-label">Stripe publishable key</label><input className="adm-input" value={form.stripePublicKey} onChange={e => set('stripePublicKey', e.target.value)} placeholder="pk_live_..." /></div>
              </div>
            </Section>
          )}

          {tab === 'legal' && (
            <>
              <Section title="Newsletter popup">
                <div className="form-grid">
                  <div className="form-group form-full"><label className="form-label">Title</label><textarea className="adm-input" rows={2} value={form.newsletterTitle} onChange={e => set('newsletterTitle', e.target.value)} /></div>
                  <div className="form-group form-full"><label className="form-label">Body</label><textarea className="adm-input" rows={2} value={form.newsletterBody} onChange={e => set('newsletterBody', e.target.value)} /></div>
                </div>
              </Section>
              <Section title="Legal pages (HTML allowed)">
                <div className="form-group"><label className="form-label">Privacy policy</label><textarea className="adm-input" rows={8} value={form.privacyContent} onChange={e => set('privacyContent', e.target.value)} /></div>
                <div className="form-group"><label className="form-label">Terms of service</label><textarea className="adm-input" rows={8} value={form.termsContent} onChange={e => set('termsContent', e.target.value)} /></div>
              </Section>
            </>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}
