'use client';

import { useEffect, useState } from 'react';
import { promoCodesApi, PromoCode } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';

const EMPTY: Omit<PromoCode, 'id'> = { code: '', discount: 10, type: 'percentage', isActive: true, usageCount: 0 };

export default function PromoCodesPage() {
  const toast = useToast();
  const [items, setItems] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<PromoCode | null>(null);
  const [form, setForm] = useState<Omit<PromoCode, 'id'>>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setItems(await promoCodesApi.getAll());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (p: PromoCode) => {
    setEditing(p);
    setForm({ code: p.code, discount: p.discount, type: p.type, isActive: p.isActive, usageCount: p.usageCount });
    setModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { ...form, code: form.code.toUpperCase() };
      if (editing?.id) {
        await promoCodesApi.update(editing.id, data);
        toast('Promo code updated!');
      } else {
        await promoCodesApi.create(data);
        toast('Promo code created!');
      }
      setModal(false);
      load();
    } catch {
      toast('Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (p: PromoCode) => {
    await promoCodesApi.update(p.id!, { isActive: !p.isActive });
    load();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await promoCodesApi.delete(deleteId);
    toast('Promo code deleted');
    setDeleteId(null);
    load();
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Promo Codes</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{items.filter(p => p.isActive).length} active codes</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add Code</button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading...</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>No promo codes yet.</div>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Type</th>
                <th>Usage</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(p => (
                <tr key={p.id}>
                  <td>
                    <code style={{ background: 'var(--bg3)', padding: '4px 10px', borderRadius: 3, fontSize: 13, fontWeight: 700, color: 'var(--fg)', letterSpacing: '0.08em' }}>
                      {p.code}
                    </code>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--green)', fontSize: 15 }}>
                    {p.type === 'percentage' ? `${p.discount}%` : `₦${p.discount.toLocaleString()}`}
                  </td>
                  <td><span className="badge badge-blue">{p.type}</span></td>
                  <td style={{ color: 'var(--muted)' }}>{p.usageCount} uses</td>
                  <td>
                    <button onClick={() => toggleActive(p)}
                      className={`badge ${p.isActive ? 'badge-green' : 'badge-red'}`}
                      style={{ cursor: 'pointer', border: 'none' }}>
                      {p.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(p.id!)}>Delete</button>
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
              {editing ? 'Edit Promo Code' : 'New Promo Code'}
            </h2>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group form-full">
                  <label className="form-label">Code *</label>
                  <input className="adm-input" required value={form.code}
                    onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                    placeholder="BOLD10" style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount Value *</label>
                  <input className="adm-input" type="number" required min={1} value={form.discount}
                    onChange={e => setForm(f => ({ ...f, discount: Number(e.target.value) }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="adm-input" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as 'percentage' | 'fixed' }))}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₦)</option>
                  </select>
                </div>
                <div className="form-group form-full">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--fg2)' }}>
                    <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} style={{ accentColor: 'var(--fg)', width: 15, height: 15 }} />
                    Active (usable on checkout)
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
        <ConfirmModal message="Delete this promo code?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
      )}
    </div>
  );
}
