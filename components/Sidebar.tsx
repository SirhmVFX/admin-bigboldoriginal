'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { canAccess } from '@/lib/roles';

interface NavItem {
  href: string;
  icon: string;
  label: string;
  section?: string; // permission section key
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Store',
    items: [
      { href: '/dashboard', icon: '▦', label: 'Dashboard' },
      { href: '/dashboard/orders', icon: '◫', label: 'Orders', section: 'orders' },
      { href: '/dashboard/users', icon: '◎', label: 'Users', section: 'users' },
      { href: '/dashboard/products', icon: '◈', label: 'Products', section: 'products' },
      { href: '/dashboard/categories', icon: '◉', label: 'Categories', section: 'products' },
      { href: '/dashboard/promo-codes', icon: '%', label: 'Promo Codes', section: 'promos' },
    ],
  },
  {
    label: 'Content',
    items: [
      { href: '/dashboard/blog', icon: '✍', label: 'Blog / CMS', section: 'blog' },
      { href: '/dashboard/testimonials', icon: '❝', label: 'Testimonials', section: 'testimonials' },
      { href: '/dashboard/faqs', icon: '?', label: 'FAQs', section: 'faqs' },
      { href: '/dashboard/team', icon: '◑', label: 'Team', section: 'team' },
      { href: '/dashboard/newsletter', icon: '✉', label: 'Newsletter', section: 'newsletter' },
      { href: '/dashboard/messages', icon: '◈', label: 'Messages', section: 'newsletter' },
    ],
  },
  {
    label: 'Site',
    items: [
      { href: '/dashboard/hero', icon: '◐', label: 'Hero Content', section: 'content' },
      { href: '/dashboard/homepage', icon: '▣', label: 'Homepage', section: 'content' },
      { href: '/dashboard/about', icon: '◑', label: 'About Page', section: 'content' },
      { href: '/dashboard/settings', icon: '⚙', label: 'Settings', section: 'settings' },
      { href: '/dashboard/seed', icon: '↓', label: 'Seed Data', section: 'settings' },
    ],
  },
  {
    label: 'Admin',
    items: [
      { href: '/dashboard/admins', icon: '🔑', label: 'Admin Management', section: 'admins' },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, adminProfile, signOut } = useAuth();

  const isVisible = (item: NavItem): boolean => {
    if (!item.section) return true; // Dashboard always visible
    return canAccess(adminProfile, item.section);
  };

  return (
    <aside style={{
      width: 220,
      minHeight: '100vh',
      background: 'var(--bg2)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0,
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: 'var(--fg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 14, color: 'var(--bg)', borderRadius: 4 }}>B</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.08em', color: 'var(--fg)' }}>BIGBOLD</div>
            <div style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Admin</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 0, overflowY: 'auto' }}>
        {NAV_GROUPS.map(group => {
          const visibleItems = group.items.filter(isVisible);
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label} style={{ marginBottom: 8 }}>
              <div style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--subtle)',
                padding: '8px 14px 4px',
              }}>
                {group.label}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {visibleItems.map(item => {
                  const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                  return (
                    <Link key={item.href} href={item.href} className={`nav-item ${active ? 'active' : ''}`}>
                      <span style={{ fontSize: 14, width: 18, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* User */}
      <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)' }}>
        <div style={{ padding: '8px 14px', marginBottom: 4 }}>
          <div style={{ fontSize: 12, color: 'var(--fg2)', fontWeight: 600, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {adminProfile?.displayName ?? user?.email?.split('@')[0]}
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {adminProfile?.role === 'super_admin' ? '⭐ Super Admin' : 'Admin'}
          </div>
        </div>
        <button onClick={signOut} className="nav-item" style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left', color: 'var(--red)' }}>
          <span style={{ fontSize: 14, width: 18, textAlign: 'center' }}>→</span>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
