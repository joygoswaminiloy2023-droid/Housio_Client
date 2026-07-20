/* =========================================
   LUXE AI REAL ESTATE - NAVBAR COMPONENT
   ========================================= */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // `avatar` isn't on every User type yet — add `avatar?: string` to the
  // User interface in useAuth once the backend returns a profile photo URL.
  const avatarUrl = (user as any)?.avatar || (user as any)?.avatarUrl || (user as any)?.image || null;

  const initials =
    (user?.fullName || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('') || 'U';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Reset broken-image state if the user (and their avatar URL) changes
  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarUrl]);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/properties', label: 'Properties' },
    { href: '/about', label: 'About Us' },
    { href: '/contact', label: 'Contact' },
  ];

  const dashboardLinks = user
    ? [
      { href: '/dashboard/user', label: 'Dashboard', roles: ['USER'] },
      { href: '/dashboard/vendor', label: 'Vendor Portal', roles: ['VENDOR'] },
      { href: '/dashboard/admin', label: 'Admin Panel', roles: ['ADMIN'] },
    ]
    : [];

  const availableDashboardLinks = dashboardLinks.filter(
    (link) => user && link.roles.includes(user.role)
  );

  const UserAvatar = ({ size = 36 }: { size?: number }) => (
    <div
      className="rounded-full overflow-hidden bg-[#FF5E14]/10 border border-[#FF5E14]/30 flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      {avatarUrl && !avatarFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={user?.fullName || 'User avatar'}
          className="w-full h-full object-cover"
          onError={() => setAvatarFailed(true)}
        />
      ) : (
        <span className="text-xs font-semibold text-[#FF5E14]">{initials}</span>
      )}
    </div>
  );

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'bg-white shadow-md' : 'bg-white/95 backdrop-blur-sm'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#FF5E14] rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <span className="text-xl font-bold text-[#262626]">Luxe AI</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-[#FF5E14]',
                  pathname === link.href ? 'text-[#FF5E14]' : 'text-[#262626]'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth area */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <UserAvatar size={32} />
                  <span className="text-sm font-medium text-[#262626]">
                    {user?.fullName?.split(' ')[0]}
                  </span>
                  <svg
                    className={cn('w-4 h-4 text-[#89726B] transition-transform', userMenuOpen && 'rotate-180')}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {userMenuOpen && (
                  <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden">
                    <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
                      <UserAvatar size={40} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#262626] truncate">{user?.fullName}</p>
                        <p className="text-xs text-[#89726B] uppercase tracking-wide">{user?.role}</p>
                      </div>
                    </div>
                    {availableDashboardLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="block px-4 py-2 text-sm text-[#262626] hover:bg-gray-50 hover:text-[#FF5E14]"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        {link.label}
                      </Link>
                    ))}
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="block w-full text-left px-4 py-2 text-sm text-[#262626] hover:bg-gray-50 hover:text-[#FF5E14] border-t border-gray-100"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-[#262626] hover:text-[#FF5E14]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#FF5E14] rounded-lg hover:bg-[#e54d0f] transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-[#FF5E14]"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2 text-sm font-medium text-[#262626] hover:text-[#FF5E14]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 py-3 border-t border-gray-100 mt-2">
                  <UserAvatar size={40} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#262626] truncate">{user?.fullName}</p>
                    <p className="text-xs text-[#89726B] uppercase tracking-wide">{user?.role}</p>
                  </div>
                </div>
                {availableDashboardLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block py-2 text-sm font-medium text-[#262626] hover:text-[#FF5E14]"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2 text-sm font-medium text-[#262626] hover:text-[#FF5E14] border-t border-gray-100 pt-3 mt-1"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="block py-2 text-sm font-medium text-[#262626] hover:text-[#FF5E14]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="block py-2 text-sm font-medium text-[#FF5E14] hover:text-[#e54d0f]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;