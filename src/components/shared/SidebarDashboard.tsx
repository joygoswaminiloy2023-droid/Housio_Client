/* =========================================
   LUXE AI REAL ESTATE - DASHBOARD SIDEBAR
   ========================================= */

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { Menu, X } from 'lucide-react';

interface SidebarItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles?: string[];
}

interface SidebarGroup {
  title: string | null;
  items: SidebarItem[];
}

const SidebarDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // Close the mobile drawer automatically whenever the route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Prevent body scroll when the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Reset broken-image state if the user (and their avatar URL) changes
  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  const groups: SidebarGroup[] = [
    {
      title: null,
      items: [
        {
          href: '/dashboard/user',
          label: 'Overview',
          roles: ['USER'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          ),
        },
      ],
    },
    {
      title: 'Buying',
      items: [
        {
          href: '/dashboard/user/favorites',
          label: 'Favorites',
          roles: ['USER'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          ),
        },
        {
          href: '/dashboard/user/transactions',
          label: 'Transaction History',
          roles: ['USER'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          ),
        },
        {
          href: '/dashboard/user/ai-assistant',
          label: 'AI Assistant',
          roles: ['USER'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          ),
        },
      ],
    },
    {
      title: 'Vendor',
      items: [
        {
          href: '/dashboard/vendor',
          label: 'My Properties',
          roles: ['VENDOR'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          ),
        },
        {
          href: '/dashboard/vendor/add',
          label: 'Add Property',
          roles: ['VENDOR'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          ),
        },
        {
          href: '/dashboard/vendor/pending-sales',
          label: 'Pending Sales',
          roles: ['VENDOR'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ),
        },
        {
          href: '/dashboard/vendor/sales',
          label: 'Sales Analytics',
          roles: ['VENDOR'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          ),
        },
      ],
    },
    {
      title: 'Admin',
      items: [
        {
          href: '/dashboard/admin',
          label: 'Admin Overview',
          roles: ['ADMIN'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          ),
        },
        {
          href: '/dashboard/admin/properties',
          label: 'Property Approvals',
          roles: ['ADMIN'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ),
        },
        {
          href: '/dashboard/admin/pending-sales',
          label: 'Pending Sales',
          roles: ['ADMIN'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ),
        },
        {
          href: '/dashboard/admin/sales-analytics',
          label: 'Sales Analytics',
          roles: ['ADMIN'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          ),
        },
        {
          href: '/dashboard/admin/transactions',
          label: 'Transactions',
          roles: ['ADMIN'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          ),
        },
        {
          href: '/dashboard/admin/users',
          label: 'Users',
          roles: ['ADMIN'],
          icon: (
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-3a4 4 0 100-8 4 4 0 000 8zm6 3a4 4 0 00-4-4H7a4 4 0 00-4 4v2h14v-2z" />
            </svg>
          ),
        },
      ],
    },
  ];

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.roles || (user && item.roles.includes(user.role))),
    }))
    .filter((group) => group.items.length > 0);

  const initials = (user?.fullName || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('') || 'U';

  // Shared avatar element — shows the user's photo if present and loadable,
  // falls back to initials otherwise. Works the same for USER, VENDOR, ADMIN
  // since it only depends on user.avatar, not on role.
  const SidebarAvatar = ({ size = 36 }: { size?: number }) => (
    <div
      className="rounded-full overflow-hidden bg-[#FF5E14]/15 border border-[#FF5E14]/30 flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      {user?.avatar && !avatarFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.avatar}
          alt={user?.fullName || 'User avatar'}
          className="w-full h-full object-cover"
          onError={() => setAvatarFailed(true)}
        />
      ) : (
        <span className="text-xs font-semibold text-[#FF5E14]" style={{ fontFamily: "'Inter', sans-serif" }}>
          {initials}
        </span>
      )}
    </div>
  );

  const sidebarContent = (
    <>
      {/* Brand mark */}
      <div className="px-5 pt-6 pb-5 border-b border-white/10 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[#FF5E14] rounded-md flex items-center justify-center shrink-0">
            <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <span className="text-base text-white tracking-wide" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>
            Luxe AI
          </span>
        </Link>

        {/* Close button — mobile only */}
        <button
          onClick={() => setIsOpen(false)}
          aria-label="Close menu"
          className="lg:hidden text-[#89726B] hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User card */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <SidebarAvatar size={36} />
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate" style={{ fontFamily: "'Inter', sans-serif" }}>
              {user?.fullName || 'Guest'}
            </p>
            <p className="text-[11px] tracking-[0.15em] uppercase text-[#89726B]" style={{ fontFamily: "'Inter', sans-serif" }}>
              {user?.role || '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {visibleGroups.map((group, gi) => (
          <div key={group.title ?? `group-${gi}`}>
            {group.title && (
              <p
                className="px-3 mb-2 text-[10px] tracking-[0.2em] uppercase text-[#89726B]/70"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {group.title}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'group relative flex items-center gap-3 pl-3 pr-3 py-2.5 rounded-md text-sm transition-colors',
                      isActive
                        ? 'text-white bg-white/[0.06]'
                        : 'text-[#B5ACA8] hover:text-white hover:bg-white/[0.04]'
                    )}
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    <span
                      className={cn(
                        'absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[2px] rounded-r bg-[#FF5E14] transition-transform origin-center',
                        isActive ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-50'
                      )}
                    />
                    <span className={cn('shrink-0 transition-colors', isActive ? 'text-[#FF5E14]' : 'text-[#89726B] group-hover:text-white')}>
                      {item.icon}
                    </span>
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={logout}
          className="flex items-center gap-3 pl-3 pr-3 py-2.5 rounded-md text-sm font-medium text-[#B5ACA8] hover:text-white hover:bg-white/[0.04] w-full transition-colors"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          <svg className="w-[18px] h-[18px] text-[#89726B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Logout
        </button>
      </div>
    </>
  );

  return (
    <>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,400&family=Inter:wght@400;500;600&display=swap"
      />

      {/* Mobile top bar with hamburger trigger */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-[#0A0A0A] border-b border-white/10 flex items-center justify-between px-4 z-40">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="w-7 h-7 bg-[#FF5E14] rounded-md flex items-center justify-center shrink-0">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <span className="text-sm text-white tracking-wide" style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}>
            Luxe AI
          </span>
        </Link>
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open menu"
          className="text-white hover:text-[#FF5E14] transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Backdrop — mobile only, shown when drawer is open */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/60 z-40"
          aria-hidden="true"
        />
      )}

      {/* Desktop sidebar — always visible, fixed position */}
      <aside className="hidden lg:flex w-64 bg-[#0A0A0A] border-r border-white/10 min-h-screen fixed left-0 top-0 pt-16 flex-col z-30">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar — slide-in drawer */}
      <aside
        className={cn(
          'lg:hidden w-72 max-w-[85vw] bg-[#0A0A0A] border-r border-white/10 min-h-screen fixed left-0 top-0 flex flex-col z-50 transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
};

export default SidebarDashboard;