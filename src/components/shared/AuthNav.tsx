'use client';

import Link from 'next/link';

const AuthNav: React.FC = () => {
    const links = [
        { href: '/', label: 'Home' },
        { href: '/about', label: 'About Us' },
        { href: '/contact', label: 'Contact' },
    ];

    return (
        <nav className="absolute top-8 right-6 sm:right-12 lg:right-16 z-30 flex items-center gap-6 sm:gap-8">
            {links.map((link) => (
                <Link
                    key={link.href}
                    href={link.href}
                    className="text-xs tracking-[0.15em] uppercase text-white/70 hover:text-[#FF5E14] transition-colors"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                >
                    {link.label}
                </Link>
            ))}
        </nav>
    );
};

export default AuthNav;