'use client';

import { useEffect, useState } from 'react';
import { testimonialsApi, Testimonial } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';

const EMPTY: Omit<Testimonial, 'id'> = { name: '', location: '', text: '', rating: 5, isVisible: true };

export default function TestimonialsPage() {
  const toast = useToast();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form, setForm] = useState<Omit<Testimonial, 'id'>>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setItems(await testimonialsApi.getAll());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setForm({ name: t.name, location: t.location, text: t.text, rating: t.rating, isVisible: t.isVisible });
    setModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing?.id) {
        await testimonialsApi.update(editing.id, form);
        toast('Testimonial updated!');
      } else {
        await testimonialsApi.create(form);
        toast('Testimonial added!');
      }
      setModal(false);
      load();
    } catch {
      toast('Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisible = async (t: Testimonial) => {
    await testimonialsApi.update(t.id!, { isVisible: !t.isVisible });
    toast(t.isVisible ? 'Hidden' : 'Visible');
    load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await testimonialsApi.delete(deleteId);
    toast('Deleted');
    setDeleteId(null);
    load();
  };

  const Stars = ({ n }: { n: number }) => (
    <span style={{ color: 'var(--yellow)', fontSize: 13 }}>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>
  );

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Testimonials</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{items.length} reviews · {items.filter(t => t.isVisible).length} visible</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add Testimonial</button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading...</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>No testimonials yet.</div>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Review</th>
                <th>Rating</th>
                <th>Visible</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(t => (
                <tr key={t.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--fg)' }}>{t.name}</div>
                    <div style={{ color: 'var(--muted)', fontSize: 12 }}>{t.location}</div>
                  </td>
                  <td style={{ maxWidth: 320 }}>
                    <p style={{ color: 'var(--fg2)', fontSize: 13, lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      "{t.text}"
                    </p>
                  </td>
                  <td><Stars n={t.rating} /></td>
                  <td>
                    <button
                      onClick={() => toggleVisible(t)}
                      className={`badge ${t.isVisible ? 'badge-green' : 'badge-gray'}`}
                      style={{ cursor: 'pointer', border: 'none', background: t.isVisible ? 'rgba(34,197,94,0.15)' : 'var(--bg3)' }}>
                      {t.isVisible ? 'Visible' : 'Hidden'}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(t)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(t.id!)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box" style={{ padding: 28 }} onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--fg)', marginBottom: 20 }}>
              {editing ? 'Edit Testimonial' : 'New Testimonial'}
            </h2>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Customer Name *</label>
                  <input className="adm-input" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Adaeze O." />
                </div>
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input className="adm-input" required value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Lagos" />
                </div>
                <div className="form-group form-full">
                  <label className="form-label">Review Text *</label>
                  <textarea className="adm-input" required rows={4} value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))} placeholder="Customer review..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Rating (1–5)</label>
                  <select className="adm-input" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: Number(e.target.value) }))}>
                    {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Star{n !== 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--fg2)', marginTop: 24 }}>
                    <input type="checkbox" checked={form.isVisible} onChange={e => setForm(f => ({ ...f, isVisible: e.target.checked }))} style={{ accentColor: 'var(--fg)', width: 15, height: 15 }} />
                    Visible on site
                  </label>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <ConfirmModal message="Delete this testimonial?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
      )}
    </div>
  );
}
