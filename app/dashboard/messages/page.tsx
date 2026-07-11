'use client';

import { useEffect, useState } from 'react';
import { contactMessagesApi, ContactMessage } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';

export default function MessagesPage() {
    const toast = useToast();
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<ContactMessage | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const load = async () => {
        setLoading(true);
        const data = await contactMessagesApi.getAll();
        data.sort((a, b) => {
            const ta = (a.createdAt as any)?.seconds ?? 0;
            const tb = (b.createdAt as any)?.seconds ?? 0;
            return tb - ta;
        });
        setMessages(data);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const handleOpen = async (msg: ContactMessage) => {
        setSelected(msg);
        if (!msg.read && msg.id) {
            await contactMessagesApi.markRead(msg.id);
            setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, read: true } : m));
        }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        await contactMessagesApi.delete(deleteId);
        setMessages(prev => prev.filter(m => m.id !== deleteId));
        if (selected?.id === deleteId) setSelected(null);
        setDeleteId(null);
        toast('Message deleted', 'success');
    };

    const unread = messages.filter(m => !m.read).length;

    return (
        <div>
            <div className="section-header">
                <div>
                    <h1 className="section-title">Contact Messages</h1>
                    <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>
                        {messages.length} messages · {unread} unread
                    </p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 400px' : '1fr', gap: 16, alignItems: 'start' }}>
                {/* Message list */}
                <div className="card" style={{ overflow: 'hidden' }}>
                    {loading ? (
                        <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading...</div>
                    ) : messages.length === 0 ? (
                        <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                            No messages yet. Messages appear here when customers submit the contact form.
                        </div>
                    ) : (
                        <table className="adm-table">
                            <thead>
                                <tr>
                                    <th>From</th>
                                    <th>Subject</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {messages.map(msg => (
                                    <tr key={msg.id} style={{ cursor: 'pointer' }} onClick={() => handleOpen(msg)}>
                                        <td>
                                            <div style={{ fontWeight: msg.read ? 500 : 700, color: 'var(--fg)' }}>{msg.name}</div>
                                            <div style={{ fontSize: 12, color: 'var(--muted)' }}>{msg.email}</div>
                                        </td>
                                        <td style={{ color: 'var(--fg2)', fontWeight: msg.read ? 400 : 600 }}>{msg.subject}</td>
                                        <td style={{ color: 'var(--muted)', fontSize: 12 }}>
                                            {msg.createdAt
                                                ? new Date((msg.createdAt as any).seconds * 1000).toLocaleDateString()
                                                : '—'}
                                        </td>
                                        <td>
                                            <span className={`badge ${msg.read ? 'badge-gray' : 'badge-blue'}`}>
                                                {msg.read ? 'Read' : 'New'}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={e => { e.stopPropagation(); setDeleteId(msg.id!); }}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Message detail */}
                {selected && (
                    <div className="card" style={{ padding: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--fg)' }}>{selected.name}</div>
                                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{selected.email}</div>
                            </div>
                            <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 18 }}>×</button>
                        </div>

                        <div style={{ background: 'var(--bg3)', borderRadius: 4, padding: '10px 14px', marginBottom: 16 }}>
                            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Subject</div>
                            <div style={{ fontWeight: 600, color: 'var(--fg)' }}>{selected.subject}</div>
                        </div>

                        <div style={{ background: 'var(--bg3)', borderRadius: 4, padding: '12px 14px', marginBottom: 16 }}>
                            <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Message</div>
                            <p style={{ color: 'var(--fg2)', fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{selected.message}</p>
                        </div>

                        <div style={{ display: 'flex', gap: 8 }}>
                            <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`} className="btn btn-primary" style={{ textDecoration: 'none', fontSize: 13 }}>
                                Reply via Email →
                            </a>
                            <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(selected.id!)}>Delete</button>
                        </div>
                    </div>
                )}
            </div>

            {deleteId && (
                <ConfirmModal
                    message="Delete this message permanently?"
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteId(null)}
                />
            )}
        </div>
    );
}
