'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { productsApi, Product } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import ProductForm from '@/components/ProductForm';

export default function NewProductPage() {
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const handleSave = async (data: Omit<Product, 'id'>) => {
    setSaving(true);
    try {
      await productsApi.create(data);
      toast('Product created!');
      router.push('/dashboard/products');
    } catch {
      toast('Failed to create product', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Link href="/dashboard/products" style={{ color: 'var(--muted)', fontSize: 13, textDecoration: 'none' }}>Products</Link>
            <span style={{ color: 'var(--subtle)' }}>›</span>
            <span style={{ color: 'var(--fg)', fontSize: 13 }}>New Product</span>
          </div>
          <h1 className="section-title">Add New Product</h1>
        </div>
      </div>
      <div className="card" style={{ padding: 28 }}>
        <ProductForm onSave={handleSave} saving={saving} />
      </div>
    </div>
  );
}
