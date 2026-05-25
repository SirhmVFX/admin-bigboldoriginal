'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { productsApi, Product } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ProductForm from '@/components/ProductForm';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    productsApi.getOne(id).then(p => {
      setProduct(p);
      setLoading(false);
    });
  }, [id]);

  const handleSave = async (data: Omit<Product, 'id'>) => {
    setSaving(true);
    try {
      await productsApi.update(id, data);
      toast('Product updated!');
      router.push('/dashboard/products');
    } catch {
      toast('Failed to update product', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 40, color: 'var(--muted)' }}>Loading...</div>;
  if (!product) return <div style={{ padding: 40, color: 'var(--red)' }}>Product not found.</div>;

  return (
    <div>
      <div className="section-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Link href="/dashboard/products" style={{ color: 'var(--muted)', fontSize: 13, textDecoration: 'none' }}>Products</Link>
            <span style={{ color: 'var(--subtle)' }}>›</span>
            <span style={{ color: 'var(--fg)', fontSize: 13 }}>Edit</span>
          </div>
          <h1 className="section-title">Edit: {product.name}</h1>
        </div>
      </div>
      <div className="card" style={{ padding: 28 }}>
        <ProductForm initial={product} onSave={handleSave} saving={saving} />
      </div>
    </div>
  );
}
