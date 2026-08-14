'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { canAccess } from '@/lib/roles';
import Sidebar from '@/components/Sidebar';
import { ToastProvider } from '@/components/Toast';

// Map URL path segments to permission sections
const SEGMENT_MAP: Record<string, string> = {
  orders:       'orders',
  users:        'users',
  products:     'products',
  categories:   'products',
  blog:         'blog',
  testimonials: 'testimonials',
  faqs:         'faqs',
  team:         'team',
  newsletter:   'newsletter',
  hero:         'content',
  homepage:     'content',
  about:        'content',
  settings:     'settings',
  seed:         'settings',
  'promo-codes':'promos',
  admins:       'admins',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, adminProfile, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/');
  }, [user, loading, router]);

  if (loading || !user) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div style={{ color: 'var(--muted)', fontSize: 13 }}>Loading...</div>
    </div>
  );

  // Check if account is deactivated
  if (adminProfile && !adminProfile.isActive) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 40 }}>🚫</div>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--fg)' }}>Account Deactivated</h1>
        <p style={{ color: 'var(--muted)', fontSize: 14, textAlign: 'center', maxWidth: 360 }}>
          Your admin account has been deactivated. Please contact a super admin for assistance.
        </p>
        <button
          onClick={() => { void import('@/lib/firebase').then(m => import('firebase/auth').then(a => a.signOut(m.auth))); router.replace('/'); }}
          className="btn btn-ghost"
        >
          Sign Out
        </button>
      </div>
    );
  }

  // Check section permissions (skip for dashboard root)
  if (adminProfile && pathname !== '/dashboard') {
    const segments = pathname.split('/').filter(Boolean);
    // segments[0] = 'dashboard', segments[1] = section
    const section = segments[1];
    if (section && SEGMENT_MAP[section]) {
      const requiredSection = SEGMENT_MAP[section];
      if (!canAccess(adminProfile, requiredSection)) {
        return (
          <ToastProvider>
            <div style={{ display: 'flex', minHeight: '100vh' }}>
              <Sidebar />
              <main style={{ flex: 1, padding: '28px 32px', overflowY: 'auto', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 40, marginBottom: 16 }}>🔒</div>
                  <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--fg)', marginBottom: 8 }}>Access Denied</h1>
                  <p style={{ color: 'var(--muted)', fontSize: 14 }}>
                    You don&apos;t have permission to access this section.
                  </p>
                </div>
              </main>
            </div>
          </ToastProvider>
        );
      }
    }
  }

  return (
    <ToastProvider>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <main style={{ flex: 1, padding: '28px 32px', overflowY: 'auto', background: 'var(--bg)' }}>
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
