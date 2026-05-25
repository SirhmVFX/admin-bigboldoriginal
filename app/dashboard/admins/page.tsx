'use client';

import { useEffect, useState } from 'react';
import { adminsApi, AdminProfileDoc } from '@/lib/firestore';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';
import { PERMISSION_GROUPS, ROLE_PRESETS, Permission, AdminRole } from '@/lib/roles';
import { Timestamp } from 'firebase/firestore';

interface AdminFormState {
  email: string;
  displayName: string;
  role: AdminRole;
  permissions: Permission[];
  isActive: boolean;
}

const EMPTY_FORM: AdminFormState = {
  email: '',
  displayName: '',
  role: 'admin',
  permissions: [],
  isActive: true,
};

export default function AdminsPage() {
  const { adminProfile } = useAuth();
  const toast = useToast();
  const [admins, setAdmins] = useState<AdminProfileDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [form, setForm] = useState<AdminFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteUid, setDeleteUid] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const data = await adminsApi.getAll();
    setAdmins(data);
    setLoading(false);
  };

  useEffect(() => { void load(); }, []);

  // Access restricted for non-super_admin
  if (adminProfile && adminProfile.role !== 'super_admin') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 16 }}>
        <div style={{ fontSize: 40 }}>🔒</div>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--fg)' }}>Access Restricted</h1>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Only super admins can manage admin accounts.</p>
      </div>
    );
  }

  const openNew = () => {
    setEditingUid(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (admin: AdminProfileDoc) => {
    setEditingUid(admin.uid);
    setForm({
      email: admin.email,
      displayName: admin.displayName,
      role: admin.role as AdminRole,
      permissions: admin.permissions as Permission[],
      isActive: admin.isActive,
    });
    setShowForm(true);
  };

  const togglePerm = (perm: Permission) => {
    setForm(f => ({
      ...f,
      permissions: f.permissions.includes(perm)
        ? f.permissions.filter(p => p !== perm)
        : [...f.permissions, perm],
    }));
  };

  const applyPreset = (perms: Permission[]) => {
    setForm(f => ({ ...f, permissions: perms }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingUid) {
        await adminsApi.upsert(editingUid, {
          email: form.email,
          displayName: form.displayName,
          role: form.role,
          permissions: form.permissions,
          isActive: form.isActive,
          updatedAt: Timestamp.now(),
        });
        toast('Admin updated!', 'success');
      } else {
        // For new admins, we create a placeholder doc — they'll need to sign in to activate
        const uid = `pending_${Date.now()}`;
        await adminsApi.upsert(uid, {
          uid,
          email: form.email,
          displayName: form.displayName,
          role: form.role,
          permissions: form.permissions,
          isActive: form.isActive,
          createdBy: adminProfile?.uid,
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        });
        toast('Admin profile created. They must sign in with this email to activate.', 'success');
      }
      setShowForm(false);
      await load();
    } catch {
      toast('Failed to save admin', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (admin: AdminProfileDoc) => {
    await adminsApi.upsert(admin.uid, { isActive: !admin.isActive });
    setAdmins(as => as.map(a => a.uid === admin.uid ? { ...a, isActive: !a.isActive } : a));
    toast(admin.isActive ? 'Admin deactivated' : 'Admin activated', 'success');
  };

  const handleDelete = async () => {
    if (!deleteUid) return;
    await adminsApi.delete(deleteUid);
    setAdmins(as => as.filter(a => a.uid !== deleteUid));
    setDeleteUid(null);
    toast('Admin removed', 'success');
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Admin Management</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{admins.length} admins</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Add Admin</button>
      </div>

      {loading ? (
        <div style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</div>
      ) : (
        <div className="card">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Admin</th>
                <th>Role</th>
                <th>Permissions</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map(admin => {
                const isSelf = admin.uid === adminProfile?.uid;
                return (
                  <tr key={admin.uid}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--fg)' }}>
                        {admin.displayName}
                        {isSelf && <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--muted)' }}>(you)</span>}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--subtle)' }}>{admin.email}</div>
                    </td>
                    <td>
                      <span className={`badge ${admin.role === 'super_admin' ? 'badge-yellow' : 'badge-blue'}`}>
                        {admin.role === 'super_admin' ? '⭐ Super Admin' : 'Admin'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: 12 }}>
                      {admin.role === 'super_admin' ? 'All permissions' : `${admin.permissions.length} permissions`}
                    </td>
                    <td>
                      <button
                        className={`badge ${admin.isActive ? 'badge-green' : 'badge-red'}`}
                        style={{ cursor: isSelf ? 'not-allowed' : 'pointer', border: 'none', background: 'none', opacity: isSelf ? 0.5 : 1 }}
                        onClick={() => !isSelf && toggleActive(admin)}
                        disabled={isSelf}
                      >
                        {admin.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(admin)}>Edit</button>
                        {!isSelf && (
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleteUid(admin.uid)}>Remove</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="modal-box" style={{ padding: 24, maxWidth: 720 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--fg)' }}>
                {editingUid ? 'Edit Admin' : 'Add Admin'}
              </h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 20 }}>×</button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-grid" style={{ marginBottom: 20 }}>
                <div className="form-group">
                  <label className="form-label">Display Name *</label>
                  <input className="adm-input" required value={form.displayName} onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="adm-input" type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="adm-input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as AdminRole }))}>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: 'var(--fg2)', marginTop: 24 }}>
                    <input type="checkbox" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} style={{ accentColor: 'var(--fg)', width: 15, height: 15 }} />
                    Active
                  </label>
                </div>
              </div>

              {form.role !== 'super_admin' && (
                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div className="form-label">Permissions</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {ROLE_PRESETS.map(preset => (
                        <button
                          key={preset.label}
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => applyPreset(preset.perms)}
                        >
                          {preset.label}
                        </button>
                      ))}
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm(f => ({ ...f, permissions: [] }))}>
                        Clear All
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                    {PERMISSION_GROUPS.map(group => (
                      <div key={group.label} style={{ background: 'var(--bg3)', borderRadius: 4, padding: 12 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
                          {group.label}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {group.perms.map(perm => (
                            <label key={perm} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: 'var(--fg2)' }}>
                              <input
                                type="checkbox"
                                checked={form.permissions.includes(perm)}
                                onChange={() => togglePerm(perm)}
                                style={{ accentColor: 'var(--fg)', width: 13, height: 13 }}
                              />
                              {perm.split(':')[1]}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8 }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteUid && (
        <ConfirmModal
          message="Remove this admin? They will lose all access."
          onConfirm={handleDelete}
          onCancel={() => setDeleteUid(null)}
        />
      )}
    </div>
  );
}
