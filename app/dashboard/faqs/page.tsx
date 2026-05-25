'use client';

import { useEffect, useState } from 'react';
import { faqsApi, FAQ } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';

const EMPTY: Omit<FAQ, 'id'> = { question: '', answer: '', order: 0, isVisible: true };

export default function FAQsPage() {
  const toast = useToast();
  const [items, setItems] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<FAQ | null>(null);
  const [form, setForm] = useState<Omit<FAQ, 'id'>>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const data = await faqsApi.getAll();
    setItems(data.sort((a, b) => a.order - b.order));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm({ ...EMPTY, order: items.length }); setModal(true); };
  const openEdit = (f: FAQ) => { setEditing(f); setForm({ question: f.question, answer: f.answer, order: f.order, isVisible: f.isVisible }); setModal(true); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing?.id) {
        await faqsApi.update(editing.id, form);
        toast('FAQ updated!');
      } else {
        await faqsApi.create(form);
        toast('FAQ added!');
      }
      setModal(false);
      load();
    } catch {
      toast('Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await faqsApi.delete(deleteId);
    toast('FAQ deleted');
    setDeleteId(null);
    load();
  };

  const toggleVisible = async (item: FAQ) => {
    await faqsApi.update(item.id!, { isVisible: !item.isVisible });
    load();
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">FAQs</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{items.length} questions</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add FAQ</button>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading...</div>
        ) : items.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>No FAQs yet.</div>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Question</th>
                <th>Answer</th>
                <th>Visible</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.id}>
                  <td style={{ color: 'var(--muted)', fontWeight: 700 }}>{item.order + 1}</td>
                  <td style={{ fontWeight: 600, color: 'var(--fg)', maxWidth: 240 }}>{item.question}</td>
                  <td style={{ color: 'var(--muted)', fontSize: 13, maxWidth: 320 }}>
                    <span style={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {item.answer}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => toggleVisible(item)}
                      className={`badge ${item.isVisible ? 'badge-green' : 'badge-gray'}`}
                      style={{ cursor: 'pointer', border: 'none' }}>
                      {item.isVisible ? 'Visible' : 'Hidden'}
                    </button>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(item)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(item.id!)}>Delete</button>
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
              {editing ? 'Edit FAQ' : 'New FAQ'}
            </h2>
            <form onSubmit={handleSave}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Question *</label>
                  <input className="adm-input" required value={form.question} onChange={e => setForm(f => ({ ...f, question: e.target.value }))} placeholder="How long does shipping take?" />
                </div>
                <div className="form-group">
                  <label className="form-label">Answer *</label>
                  <textarea className="adm-input" required rows={4} value={form.answer} onChange={e => setForm(f => ({ ...f, answer: e.target.value }))} placeholder="Standard shipping takes 3-5 business days..." />
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Order</label>
                    <input className="adm-input" type="number" min={0} value={form.order} onChange={e => setForm(f => ({ ...f, order: Number(e.target.value) }))} />
                  </div>
                  <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--fg2)', marginTop: 24 }}>
                      <input type="checkbox" checked={form.isVisible} onChange={e => setForm(f => ({ ...f, isVisible: e.target.checked }))} style={{ accentColor: 'var(--fg)', width: 15, height: 15 }} />
                      Visible on site
                    </label>
                  </div>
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
        <ConfirmModal message="Delete this FAQ?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
      )}
    </div>
  );
}
