'use client';

import { useEffect, useState } from 'react';
import { teamApi, TeamMember } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';
import ImageUpload from '@/components/ImageUpload';

const DEFAULT_MEMBERS: Omit<TeamMember, 'id'>[] = [
  {
    name: 'Adaeze Okonkwo',
    role: 'Founder & Creative Director',
    bio: 'Adaeze founded BIGBOLD in 2023 with a vision to redefine Nigerian fashion. Her eye for detail and passion for quiet confidence drives every collection.',
    image: '',
    order: 1,
    isVisible: true,
  },
  {
    name: 'Emeka Nwosu',
    role: 'Head of Design',
    bio: 'Emeka brings over 8 years of fashion design experience to BIGBOLD. He leads the creative team in crafting pieces that balance boldness with simplicity.',
    image: '',
    order: 2,
    isVisible: true,
  },
  {
    name: 'Chisom Adeyemi',
    role: 'Brand & Marketing Lead',
    bio: 'Chisom shapes the BIGBOLD story across all channels. Her strategic approach to brand storytelling has helped build a loyal community of bold individuals.',
    image: '',
    order: 3,
    isVisible: true,
  },
];

interface MemberFormState {
  name: string;
  role: string;
  bio: string;
  image: string;
  order: number;
  isVisible: boolean;
}

const EMPTY_FORM: MemberFormState = {
  name: '', role: '', bio: '', image: '', order: 1, isVisible: true,
};

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<MemberFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    const data = await teamApi.getAll();
    data.sort((a, b) => a.order - b.order);
    setMembers(data);
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      for (const m of DEFAULT_MEMBERS) {
        await teamApi.create(m);
      }
      toast('Default team members added!', 'success');
      await load();
    } catch {
      toast('Failed to seed members', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const openEdit = (member: TeamMember) => {
    setEditingId(member.id!);
    setForm({
      name: member.name,
      role: member.role,
      bio: member.bio,
      image: member.image,
      order: member.order,
      isVisible: member.isVisible,
    });
    setShowForm(true);
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: members.length + 1 });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await teamApi.update(editingId, form);
        toast('Member updated!', 'success');
      } else {
        await teamApi.create(form);
        toast('Member added!', 'success');
      }
      setShowForm(false);
      await load();
    } catch {
      toast('Failed to save member', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleVisible = async (member: TeamMember) => {
    if (!member.id) return;
    await teamApi.update(member.id, { isVisible: !member.isVisible });
    setMembers(ms => ms.map(m => m.id === member.id ? { ...m, isVisible: !m.isVisible } : m));
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await teamApi.delete(deleteId);
    setMembers(ms => ms.filter(m => m.id !== deleteId));
    setDeleteId(null);
    toast('Member deleted', 'success');
  };

  const set = (key: keyof MemberFormState, val: unknown) =>
    setForm(f => ({ ...f, [key]: val }));

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Team Members</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{members.length} members</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {members.length === 0 && (
            <button className="btn btn-ghost" onClick={handleSeed} disabled={seeding}>
              {seeding ? 'Seeding...' : '🌱 Seed Default Members'}
            </button>
          )}
          <button className="btn btn-primary" onClick={openNew}>+ Add Member</button>
        </div>
      </div>

      {loading ? (
        <div style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</div>
      ) : members.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 16 }}>No team members yet.</p>
          <button className="btn btn-ghost" onClick={handleSeed} disabled={seeding}>
            {seeding ? 'Seeding...' : '🌱 Add Default Members'}
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {members.map(member => (
            <div key={member.id} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
                {member.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={member.image} alt={member.name} style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--bg3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                    {member.name.charAt(0)}
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: 'var(--fg)', fontSize: 14 }}>{member.name}</div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>{member.role}</div>
                  <div style={{ fontSize: 11, color: 'var(--subtle)', marginTop: 2 }}>Order: {member.order}</div>
                </div>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: 12, lineHeight: 1.6, marginBottom: 16 }}>
                {member.bio.length > 100 ? member.bio.slice(0, 100) + '...' : member.bio}
              </p>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(member)}>Edit</button>
                <button
                  className={`badge ${member.isVisible ? 'badge-green' : 'badge-gray'}`}
                  style={{ cursor: 'pointer', border: 'none', background: 'none' }}
                  onClick={() => toggleVisible(member)}
                >
                  {member.isVisible ? 'Visible' : 'Hidden'}
                </button>
                <button className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={() => setDeleteId(member.id!)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="modal-box" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--fg)' }}>
                {editingId ? 'Edit Member' : 'Add Member'}
              </h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 20 }}>×</button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input className="adm-input" required value={form.name} onChange={e => set('name', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Role *</label>
                  <input className="adm-input" required value={form.role} onChange={e => set('role', e.target.value)} placeholder="e.g. Creative Director" />
                </div>
                <div className="form-group form-full">
                  <label className="form-label">Bio</label>
                  <textarea className="adm-input" rows={3} value={form.bio} onChange={e => set('bio', e.target.value)} />
                </div>
                <div className="form-group form-full">
                  <label className="form-label">Photo</label>
                  <ImageUpload value={form.image} onChange={url => set('image', url)} folder="team" />
                </div>
                <div className="form-group">
                  <label className="form-label">Display Order</label>
                  <input className="adm-input" type="number" min={1} value={form.order} onChange={e => set('order', Number(e.target.value))} />
                </div>
                <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--fg2)', marginTop: 24 }}>
                    <input type="checkbox" checked={form.isVisible} onChange={e => set('isVisible', e.target.checked)} style={{ accentColor: 'var(--fg)', width: 15, height: 15 }} />
                    Visible on site
                  </label>
                </div>
              </div>
              <div style={{ marginTop: 20, display: 'flex', gap: 8 }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <ConfirmModal
          message="Delete this team member?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
