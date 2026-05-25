'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { blogApi, BlogPost } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import BlogPostForm from '@/components/BlogPostForm';

export default function NewBlogPostPage() {
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const handleSave = async (data: Omit<BlogPost, 'id'>) => {
    setSaving(true);
    try {
      await blogApi.create(data);
      toast('Blog post created!', 'success');
      router.push('/dashboard/blog');
    } catch (err) {
      toast('Failed to create post', 'error');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="section-header" style={{ marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Link href="/dashboard/blog" style={{ color: 'var(--muted)', textDecoration: 'none', fontSize: 13 }}>Blog</Link>
            <span style={{ color: 'var(--subtle)' }}>›</span>
            <span style={{ color: 'var(--fg)', fontSize: 13 }}>New Post</span>
          </div>
          <h1 className="section-title">New Blog Post</h1>
        </div>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <BlogPostForm onSave={handleSave} saving={saving} />
      </div>
    </div>
  );
}
