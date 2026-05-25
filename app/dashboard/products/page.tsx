'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { productsApi, Product, seedFromStatic } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ConfirmModal from '@/components/ConfirmModal';
import { STATIC_PRODUCTS } from '@/lib/staticProducts';

export default function ProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const load = async () => {
    setLoading(true);
    const data = await productsApi.getAll();
    setProducts(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    await productsApi.delete(deleteId);
    toast('Product deleted');
    setDeleteId(null);
    load();
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedFromStatic(STATIC_PRODUCTS);
      toast('Products seeded from static data!');
      load();
    } catch {
      toast('Seed failed', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];
  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'All' || p.category === categoryFilter;
    return matchSearch && matchCat;
  });

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Products</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{products.length} total products</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {products.length === 0 && (
            <button className="btn btn-ghost btn-sm" onClick={handleSeed} disabled={seeding}>
              {seeding ? 'Seeding...' : '↓ Seed from Static'}
            </button>
          )}
          <Link href="/dashboard/products/new">
            <button className="btn btn-primary">+ Add Product</button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          className="adm-input"
          style={{ maxWidth: 280 }}
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="adm-input" style={{ width: 'auto', minWidth: 140 }} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
            {products.length === 0 ? 'No products yet. Add one or seed from static data.' : 'No products match your search.'}
          </div>
        ) : (
          <table className="adm-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Flags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {p.images[0] && (
                        <div style={{ width: 44, height: 52, position: 'relative', flexShrink: 0, overflow: 'hidden', background: 'var(--bg3)', borderRadius: 3 }}>
                          <Image src={p.images[0]} alt={p.name} fill style={{ objectFit: 'cover' }} sizes="44px" />
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--fg)', fontSize: 13 }}>{p.name}</div>
                        <div style={{ color: 'var(--subtle)', fontSize: 11 }}>{p.id}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-blue">{p.category}</span></td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--fg)' }}>₦{p.price.toLocaleString()}</div>
                    {p.originalPrice && <div style={{ color: 'var(--subtle)', fontSize: 11, textDecoration: 'line-through' }}>₦{p.originalPrice.toLocaleString()}</div>}
                  </td>
                  <td>
                    <span className={`badge ${p.inStock ? 'badge-green' : 'badge-red'}`}>
                      {p.inStock ? 'In Stock' : 'Out'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {p.isNew && <span className="badge badge-yellow">New</span>}
                      {p.isBestSeller && <span className="badge badge-gray">Best</span>}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link href={`/dashboard/products/${p.id}`}>
                        <button className="btn btn-ghost btn-sm">Edit</button>
                      </Link>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(p.id!)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {deleteId && (
        <ConfirmModal
          message="Are you sure you want to delete this product? This cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
