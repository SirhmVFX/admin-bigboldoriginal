'use client';

import { useEffect, useState } from 'react';
import { ordersApi, Order, OrderStatus } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'badge-yellow',
  confirmed: 'badge-blue',
  shipped: 'badge-blue',
  delivered: 'badge-green',
  cancelled: 'badge-red',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');
  const [selected, setSelected] = useState<Order | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    const data = await ordersApi.getAll();
    // Sort newest first
    data.sort((a, b) => {
      const at = (a.createdAt as any)?.seconds ?? 0;
      const bt = (b.createdAt as any)?.seconds ?? 0;
      return bt - at;
    });
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = orders.filter(o => {
    const matchSearch =
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(search.toLowerCase()) ||
      (o.id ?? '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleStatusChange = async (order: Order, status: OrderStatus) => {
    if (!order.id) return;
    setUpdatingId(order.id);
    await ordersApi.update(order.id, { status });
    toast('Status updated', 'success');
    setUpdatingId(null);
    if (selected?.id === order.id) setSelected({ ...selected, status });
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status } : o));
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id) return;
    await ordersApi.delete(deleteTarget.id);
    toast('Order deleted', 'success');
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setSelected(null);
    load();
  };

  const fmt = (n: number) => `₦${n.toLocaleString()}`;

  // Summary stats
  const totalRevenue = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((s, o) => s + o.total, 0);
  const pending = orders.filter(o => o.status === 'pending').length;
  const delivered = orders.filter(o => o.status === 'delivered').length;

  return (
    <div>
      <div className="section-header">
        <h1 className="section-title">Orders</h1>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total Orders', value: orders.length, color: 'var(--blue)' },
          { label: 'Revenue', value: fmt(totalRevenue), color: 'var(--green)' },
          { label: 'Pending', value: pending, color: 'var(--yellow)' },
          { label: 'Delivered', value: delivered, color: 'var(--green)' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ fontSize: 26, fontWeight: 900, color: s.color, letterSpacing: '-0.02em', marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 400px' : '1fr', gap: 16, alignItems: 'start' }}>
        {/* Order list */}
        <div className="card">
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 10 }}>
            <input
              className="adm-input"
              placeholder="Search by name, email, or order ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ flex: 1 }}
            />
            <select
              className="adm-input"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as OrderStatus | 'all')}
              style={{ width: 140 }}
            >
              <option value="all">All statuses</option>
              {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>

          {loading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading...</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
              {orders.length === 0
                ? 'No orders yet. Orders appear here when customers check out.'
                : 'No orders match your filters.'}
            </div>
          ) : (
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => (
                  <tr key={order.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(order)}>
                    <td style={{ fontWeight: 700, color: 'var(--fg)', fontFamily: 'monospace', fontSize: 12 }}>
                      #{order.id?.slice(-6).toUpperCase()}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{order.customerName}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{order.customerEmail}</div>
                    </td>
                    <td style={{ color: 'var(--muted)' }}>{order.items.length}</td>
                    <td style={{ fontWeight: 700 }}>{fmt(order.total)}</td>
                    <td>
                      <span className={`badge ${STATUS_COLOR[order.status] ?? 'badge-gray'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: 12 }}>
                      {order.createdAt
                        ? new Date((order.createdAt as any).seconds * 1000).toLocaleDateString()
                        : '—'}
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); setSelected(order); }}>
                        View →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Order detail panel */}
        {selected && (
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--fg)', fontFamily: 'monospace' }}>
                  #{selected.id?.slice(-6).toUpperCase()}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                  {selected.createdAt
                    ? new Date((selected.createdAt as any).seconds * 1000).toLocaleString()
                    : '—'}
                </div>
              </div>
              <button
                style={{ background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: 18 }}
                onClick={() => setSelected(null)}
              >×</button>
            </div>

            {/* Status changer */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Status</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {STATUSES.map(s => (
                  <button
                    key={s}
                    className={`btn btn-sm ${selected.status === s ? 'btn-primary' : 'btn-ghost'}`}
                    disabled={updatingId === selected.id}
                    onClick={() => handleStatusChange(selected, s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer */}
            <div style={{ background: 'var(--bg3)', borderRadius: 4, padding: '12px 14px', marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Customer</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg)' }}>{selected.customerName}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{selected.customerEmail}</div>
              {selected.customerPhone && <div style={{ fontSize: 12, color: 'var(--muted)' }}>{selected.customerPhone}</div>}
            </div>

            {/* Shipping address */}
            <div style={{ background: 'var(--bg3)', borderRadius: 4, padding: '12px 14px', marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Shipping Address</div>
              <div style={{ fontSize: 13, color: 'var(--fg2)', lineHeight: 1.6 }}>
                {selected.shippingAddress.street}<br />
                {selected.shippingAddress.city}, {selected.shippingAddress.state}<br />
                {selected.shippingAddress.country}
              </div>
            </div>

            {/* Items */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Items</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selected.items.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg3)', borderRadius: 4, padding: '8px 12px' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg)' }}>{item.productName}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                        {[item.size, item.color].filter(Boolean).join(' · ')} × {item.quantity}
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{fmt(item.price * item.quantity)}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div style={{ background: 'var(--bg3)', borderRadius: 4, padding: '12px 14px', marginBottom: 16 }}>
              {[
                { label: 'Subtotal', value: fmt(selected.subtotal) },
                { label: 'Shipping', value: fmt(selected.shippingCost) },
                ...(selected.discount > 0 ? [{ label: `Promo (${selected.promoCode ?? ''})`, value: `-${fmt(selected.discount)}` }] : []),
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--muted)', marginBottom: 6 }}>
                  <span>{row.label}</span><span>{row.value}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 800, color: 'var(--fg)', borderTop: '1px solid var(--border)', paddingTop: 8, marginTop: 4 }}>
                <span>Total</span><span>{fmt(selected.total)}</span>
              </div>
            </div>

            {selected.notes && (
              <div style={{ background: 'var(--bg3)', borderRadius: 4, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: 'var(--muted)' }}>
                <strong style={{ color: 'var(--fg2)' }}>Notes:</strong> {selected.notes}
              </div>
            )}

            <div style={{ background: 'var(--bg3)', borderRadius: 4, padding: '12px 14px', marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Payment</div>
              <div style={{ fontSize: 13, color: 'var(--fg2)', lineHeight: 1.7 }}>
                Method: {selected.paymentMethod ?? '—'}<br />
                Status: {selected.paymentStatus ?? '—'}<br />
                Ref: {selected.paymentRef ?? '—'}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Tracking</div>
              <input
                className="adm-input"
                placeholder="Tracking number"
                defaultValue={selected.trackingNumber ?? ''}
                key={`tn-${selected.id}`}
                onBlur={async e => {
                  if (!selected.id) return;
                  const trackingNumber = e.target.value.trim();
                  await ordersApi.update(selected.id, { trackingNumber });
                  setSelected({ ...selected, trackingNumber });
                  toast('Tracking number saved', 'success');
                }}
              />
              <input
                className="adm-input"
                placeholder="Tracking URL (optional)"
                defaultValue={selected.trackingUrl ?? ''}
                key={`tu-${selected.id}`}
                style={{ marginTop: 8 }}
                onBlur={async e => {
                  if (!selected.id) return;
                  const trackingUrl = e.target.value.trim();
                  await ordersApi.update(selected.id, { trackingUrl });
                  setSelected({ ...selected, trackingUrl });
                  toast('Tracking URL saved', 'success');
                }}
              />
            </div>

            <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(selected)}>
              Delete Order
            </button>
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmModal
          message={`Delete order #${deleteTarget.id?.slice(-6).toUpperCase()}? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
