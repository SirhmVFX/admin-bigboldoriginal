'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { blogApi, BlogPost } from '@/lib/firestore';
import { useToast } from '@/components/Toast';
import BlogPostForm from '@/components/BlogPostForm';

export default function EditBlogPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    blogApi.getOne(id).then(data => {
      setPost(data);
      setLoading(false);
    });
  }, [id]);

  const handleSave = async (data: Omit<BlogPost, 'id'>) => {
    setSaving(true);
    try {
      await blogApi.update(id, data);
      toast('Post updated!', 'success');
      router.push('/dashboard/blog');
    } catch (err) {
      toast('Failed to update post', 'error');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</div>
  );

  if (!post) return (
    <div>
      <p style={{ color: 'var(--red)' }}>Post not found.</p>
      <Link href="/dashboard/blog"><button className="btn btn-ghost" style={{ marginTop: 12 }}>← Back to Blog</button></Link>
    </div>
  );

  return (
    <div>
      <div className="section-header" style={{ marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Link href="/dashboard/blog" style={{ color: 'var(--muted)', textDecoration: 'none', fontSize: 13 }}>Blog</Link>
            <span style={{ color: 'var(--subtle)' }}>›</span>
            <span style={{ color: 'var(--fg)', fontSize: 13 }}>Edit Post</span>
          </div>
          <h1 className="section-title">Edit Blog Post</h1>
        </div>
      </div>

      <div className="card" style={{ padding: 24 }}>
        <BlogPostForm initial={post} onSave={handleSave} saving={saving} />
      </div>
    </div>
  );
}
