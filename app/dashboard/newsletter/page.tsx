'use client';

import { useEffect, useState } from 'react';
import { newsletterApi, NewsletterSubscriber } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';

function exportToCSV(subscribers: NewsletterSubscriber[]) {
  const headers = ['Email', 'Source', 'Subscribed At'];
  const rows = subscribers.map(s => [
    s.email,
    s.source,
    s.subscribedAt ? new Date(s.subscribedAt.toMillis()).toLocaleString() : '',
  ]);
  const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function NewsletterPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    const data = await newsletterApi.getAll();
    data.sort((a, b) => {
      const ta = a.subscribedAt?.toMillis() ?? 0;
      const tb = b.subscribedAt?.toMillis() ?? 0;
      return tb - ta;
    });
    setSubscribers(data);
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    await newsletterApi.delete(deleteId);
    setSubscribers(ss => ss.filter(s => s.id !== deleteId));
    setDeleteId(null);
    toast('Subscriber removed', 'success');
  };

  const bySource = {
    popup:    subscribers.filter(s => s.source === 'popup').length,
    footer:   subscribers.filter(s => s.source === 'footer').length,
    checkout: subscribers.filter(s => s.source === 'checkout').length,
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Newsletter Subscribers</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{subscribers.length} total subscribers</p>
        </div>
        <button
          className="btn btn-ghost"
          onClick={() => exportToCSV(subscribers)}
          disabled={subscribers.length === 0}
        >
          ↓ Export CSV
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total',    value: subscribers.length, color: 'var(--blue)' },
          { label: 'Popup',    value: bySource.popup,     color: 'var(--green)' },
          { label: 'Footer',   value: bySource.footer,    color: 'var(--yellow)' },
          { label: 'Checkout', value: bySource.checkout,  color: 'var(--muted)' },
        ].map(stat => (
          <div key={stat.label} className="stat-card">
            <div style={{ fontSize: 28, fontWeight: 900, color: stat.color, letterSpacing: '-0.02em', marginBottom: 4 }}>
              {loading ? '—' : stat.value}
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</div>
      ) : subscribers.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>No subscribers yet.</p>
        </div>
      ) : (
        <div className="card">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Source</th>
                <th>Subscribed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map(sub => (
                <tr key={sub.id}>
                  <td style={{ color: 'var(--fg)', fontWeight: 500 }}>{sub.email}</td>
                  <td>
                    <span className={`badge ${
                      sub.source === 'popup' ? 'badge-green' :
                      sub.source === 'footer' ? 'badge-yellow' :
                      'badge-blue'
                    }`}>
                      {sub.source}
                    </span>
                  </td>
                  <td style={{ color: 'var(--muted)', fontSize: 12 }}>
                    {sub.subscribedAt
                      ? new Date(sub.subscribedAt.toMillis()).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' })
                      : '—'}
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(sub.id!)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteId && (
        <ConfirmModal
          message="Remove this subscriber from the newsletter list?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
