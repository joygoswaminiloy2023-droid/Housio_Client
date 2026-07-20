/* =========================================
   LUXE AI REAL ESTATE - REGISTER PAGE
   Split layout: curated property imagery (left)
   editorial sign-up form (right)
   Animated with GSAP — "unveiling a listing" motion language
   ========================================= */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { gsap } from 'gsap';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import AuthNav from '@/components/shared/AuthNav';

const CURATED_ADDRESSES = [
  '14 Belgrave Sq, London',
  'Villa Serrano, Marbella',
  'The Meridian, Dubai Marina',
  '221 Park Ave, New York',
  'Casa Alta, Lake Como',
];

const RegisterPage: React.FC = () => {
  const router = useRouter();
  const { register, googleLogin } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    avatar: '',
    role: 'USER' as 'USER' | 'VENDOR',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // ---- animation refs ----
  const curtainRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const cornersRef = useRef<HTMLDivElement>(null);
  const tickerTrackRef = useRef<HTMLDivElement>(null);
  const formPanelRef = useRef<HTMLDivElement>(null);
  const roleCardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set([curtainRef.current], { autoAlpha: 0 });
        gsap.set(panelRef.current?.querySelectorAll('.reveal-item') || [], { opacity: 1, y: 0 });
        gsap.set(formPanelRef.current?.querySelectorAll('.form-item') || [], { opacity: 1, y: 0 });
        return;
      }

      // 1. Property "unveiling" — curtain slides away like opening blinds on a viewing
      const tl = gsap.timeline({ defaults: { ease: 'power4.inOut' } });
      tl.set(imageRef.current, { scale: 1.12 })
        .to(imageRef.current, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .fromTo(
          curtainRef.current,
          { scaleX: 1 },
          { scaleX: 0, duration: 1.1, transformOrigin: 'left' },
          0.1
        )
        // 2. Blueprint corner marks draw in, like a floor-plan being sketched
        .fromTo(
          cornersRef.current?.querySelectorAll('path') || [],
          { strokeDashoffset: 40 },
          { strokeDashoffset: 0, duration: 0.8, stagger: 0.08, ease: 'power2.out' },
          0.6
        )
        // 3. Brand mark, eyebrow, quote, ticker rise into place
        .fromTo(
          panelRef.current?.querySelectorAll('.reveal-item') || [],
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.12, ease: 'power3.out' },
          0.7
        )
        // 4. Form side walks in right after
        .fromTo(
          formPanelRef.current?.querySelectorAll('.form-item') || [],
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out' },
          0.9
        );

      // 5. Address ticker — a slow, continuous "walkthrough" of listings
      if (tickerTrackRef.current) {
        const trackHeight = tickerTrackRef.current.scrollHeight / 2;
        gsap.to(tickerTrackRef.current, {
          y: -trackHeight,
          duration: CURATED_ADDRESSES.length * 2.8,
          ease: 'none',
          repeat: -1,
        });
      }

      // 6. Subtle parallax on the image as the cursor moves through the "room"
      const panel = panelRef.current;
      if (panel && imageRef.current) {
        const quickX = gsap.quickTo(imageRef.current, 'xPercent', { duration: 0.8, ease: 'power3.out' });
        const quickY = gsap.quickTo(imageRef.current, 'yPercent', { duration: 0.8, ease: 'power3.out' });
        const onMove = (e: MouseEvent) => {
          const rect = panel.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width - 0.5;
          const relY = (e.clientY - rect.top) / rect.height - 0.5;
          quickX(relX * -3);
          quickY(relY * -3);
        };
        panel.addEventListener('mousemove', onMove);
        return () => panel.removeEventListener('mousemove', onMove);
      }
    });

    return () => ctx.revert();
  }, []);

  // Little "snap into place" pulse when switching Buyer / Vendor — like flipping a for-sale sign
  const pulseRoleCard = (el: HTMLButtonElement | null) => {
    if (!el) return;
    gsap.fromTo(el, { scale: 0.96 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      await register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        avatar: formData.avatar,
        role: formData.role,
      });
      setSuccess('Registration successful! Redirecting to dashboard...');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialRegister = async (provider: 'google' | 'facebook') => {
    if (provider === 'google') {
      try {
        await googleLogin();
      } catch (error: any) {
        setError(error.message || 'Google registration failed');
      }
    } else {
      // TODO: Implement social registration
      console.log('Facebook registration not yet implemented');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* Fonts */}
      <AuthNav />

      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400&family=Inter:wght@400;500;600&display=swap"
      />

      {/* Keep Chrome's saved-password autofill from painting fields white */}
      <style>{`
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus {
          -webkit-text-fill-color: #ffffff;
          -webkit-box-shadow: 0 0 0px 1000px #16130f inset;
          box-shadow: 0 0 0px 1000px #16130f inset;
          caret-color: #ffffff;
          transition: background-color 9999s ease-in-out 0s;
        }
        input[type='checkbox'] {
          accent-color: #FF5E14;
        }
      `}</style>

      {/* ================= LEFT — CURATED IMAGE PANEL ================= */}
      <div ref={panelRef} className="relative hidden lg:block overflow-hidden">
        <div
          ref={imageRef}
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/40 to-[#0A0A0A]/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0A0A0A]/30" />

        {/* Curtain — reveals the property on load */}
        <div ref={curtainRef} className="absolute inset-0 bg-[#0A0A0A] z-20" />

        {/* Blueprint corner marks — four independent L-brackets, framing the shot like a floor-plan */}
        <div ref={cornersRef} className="absolute inset-6 pointer-events-none z-10">
          {[
            'top-0 left-0',
            'top-0 right-0 rotate-90',
            'bottom-0 right-0 rotate-180',
            'bottom-0 left-0 -rotate-90',
          ].map((pos, i) => (
            <svg key={i} className={`absolute ${pos} w-6 h-6`} viewBox="0 0 24 24" fill="none">
              <path d="M0,24 L0,0 L24,0" stroke="#FF5E14" strokeWidth="1.5" strokeDasharray="40" strokeDashoffset="40" />
            </svg>
          ))}
        </div>

        {/* Brand mark */}
        <Link href="/" className="reveal-item absolute top-10 left-10 inline-flex items-center gap-2.5 z-10">
          <div className="w-9 h-9 bg-[#FF5E14] rounded-md flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <span className="text-lg font-medium text-white tracking-wide" style={{ fontFamily: "'Inter', sans-serif" }}>
            Luxe AI
          </span>
        </Link>

        {/* Editorial quote */}
        <div className="absolute bottom-40 left-10 right-10 z-10">
          <p
            className="reveal-item text-[#FF5E14] text-xs tracking-[0.25em] uppercase mb-4"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Member Access — 01 / Create Account
          </p>
          <p
            className="reveal-item text-white text-[2.1rem] leading-[1.15] max-w-md"
            style={{ fontFamily: "'Fraunces', serif", fontStyle: 'italic', fontWeight: 400 }}
          >
            An account here is a standing instruction to our intelligence: find what actually fits you.
          </p>
        </div>

        {/* Curated address ticker — signature element, GSAP-driven */}
        <div className="reveal-item absolute bottom-10 left-10 right-10 z-10 border-t border-white/10 pt-4">
          <div className="overflow-hidden h-5">
            <div ref={tickerTrackRef} className="flex flex-col will-change-transform">
              {[...CURATED_ADDRESSES, ...CURATED_ADDRESSES].map((addr, i) => (
                <span
                  key={i}
                  className="h-5 text-[#89726B] text-xs tracking-wide"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Recently curated · {addr}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ================= RIGHT — FORM PANEL ================= */}
      <div ref={formPanelRef} className="flex items-center justify-center px-6 py-16 sm:px-12 lg:px-16">
        <div className="w-full max-w-sm">
          {/* Mobile-only brand mark */}
          <Link href="/" className="form-item lg:hidden inline-flex items-center gap-2.5 mb-10">
            <div className="w-9 h-9 bg-[#FF5E14] rounded-md flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <span className="text-lg font-medium text-white" style={{ fontFamily: "'Inter', sans-serif" }}>Luxe AI</span>
          </Link>

          <p
            className="form-item text-[#FF5E14] text-xs tracking-[0.25em] uppercase mb-3"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Get started
          </p>
          <h1
            className="form-item text-white text-4xl mb-2"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
          >
            Create account
          </h1>
          <p className="form-item text-[#89726B] mb-10" style={{ fontFamily: "'Inter', sans-serif" }}>
            Join Luxe AI Real Estate today.
          </p>

          {error && (
            <div className="mb-6 px-4 py-3 bg-red-500/10 border-l-2 border-red-500 rounded-r">
              <p className="text-sm text-red-400" style={{ fontFamily: "'Inter', sans-serif" }}>{error}</p>
            </div>
          )}
          {success && (
            <div className="mb-6 px-4 py-3 bg-green-500/10 border-l-2 border-green-500 rounded-r">
              <p className="text-sm text-green-400" style={{ fontFamily: "'Inter', sans-serif" }}>{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="form-item">
              <label
                className="block text-xs tracking-[0.15em] uppercase text-[#89726B] mb-2"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Full Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:border-[#FF5E14] focus:bg-white/[0.06] transition-all"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>

            <div className="form-item">
              <label
                className="block text-xs tracking-[0.15em] uppercase text-[#89726B] mb-2"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Email Address
              </label>
              <input
                type="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:border-[#FF5E14] focus:bg-white/[0.06] transition-all"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>

            <div className="form-item">
              <label
                className="block text-xs tracking-[0.15em] uppercase text-[#89726B] mb-2"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Password
              </label>
              <input
                type="password"
                placeholder="•••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:border-[#FF5E14] focus:bg-white/[0.06] transition-all"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
              <p className="text-xs text-[#89726B] mt-2" style={{ fontFamily: "'Inter', sans-serif" }}>Must be at least 6 characters</p>
            </div>

            <div className="form-item">
              <label
                className="block text-xs tracking-[0.15em] uppercase text-[#89726B] mb-2"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Confirm Password
              </label>
              <input
                type="password"
                placeholder="•••••••••"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                required
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:border-[#FF5E14] focus:bg-white/[0.06] transition-all"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>

            {/* Profile Image URL — optional, used as avatar / vendor listing photo */}
            <div className="form-item">
              <label
                className="block text-xs tracking-[0.15em] uppercase text-[#89726B] mb-2"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Profile Image URL <span className="normal-case text-white/20">(optional)</span>
              </label>
              <input
                type="url"
                placeholder="https://example.com/your-photo.jpg"
                value={formData.avatar}
                onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3.5 text-white placeholder-white/30 focus:outline-none focus:border-[#FF5E14] focus:bg-white/[0.06] transition-all"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
              {formData.avatar && (
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={formData.avatar}
                    alt="Profile preview"
                    className="w-10 h-10 rounded-full object-cover border border-white/10"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <span className="text-xs text-[#89726B]" style={{ fontFamily: "'Inter', sans-serif" }}>
                    Preview
                  </span>
                </div>
              )}
            </div>

            {/* Role Selection */}
            <div className="form-item">
              <label
                className="block text-xs tracking-[0.15em] uppercase text-[#89726B] mb-3"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                I want to register as
              </label>
              <div ref={roleCardsRef} className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    setFormData({ ...formData, role: 'USER' });
                    pulseRoleCard(e.currentTarget);
                  }}
                  className={`p-4 rounded-lg border text-left transition-all ${formData.role === 'USER'
                    ? 'border-[#FF5E14] bg-[#FF5E14]/10'
                    : 'border-white/15 hover:border-white/30'
                    }`}
                >
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <svg className="w-4 h-4 text-[#FF5E14]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="font-medium text-white text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>Buyer</span>
                  </div>
                  <p className="text-xs text-[#89726B]" style={{ fontFamily: "'Inter', sans-serif" }}>Browse and purchase properties</p>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    setFormData({ ...formData, role: 'VENDOR' });
                    pulseRoleCard(e.currentTarget);
                  }}
                  className={`p-4 rounded-lg border text-left transition-all ${formData.role === 'VENDOR'
                    ? 'border-[#FF5E14] bg-[#FF5E14]/10'
                    : 'border-white/15 hover:border-white/30'
                    }`}
                >
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <svg className="w-4 h-4 text-[#FF5E14]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <span className="font-medium text-white text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>Vendor</span>
                  </div>
                  <p className="text-xs text-[#89726B]" style={{ fontFamily: "'Inter', sans-serif" }}>List and sell properties</p>
                </button>
              </div>
            </div>

            <div className="form-item">
              <Button
                type="submit"
                fullWidth
                loading={loading}
                className="bg-[#FF5E14] hover:bg-[#e54d0f] text-white rounded-md py-3.5 transition-transform active:scale-[0.98]"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </Button>
            </div>
          </form>

          <div className="form-item my-8 flex items-center">
            <div className="flex-1 border-t border-white/10"></div>
            <span className="px-4 text-xs tracking-widest uppercase text-[#89726B]" style={{ fontFamily: "'Inter', sans-serif" }}>or</span>
            <div className="flex-1 border-t border-white/10"></div>
          </div>

          <div className="form-item grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSocialRegister('google')}
              className="flex items-center justify-center gap-2 border-white/15 text-white hover:bg-white/5 hover:border-white/25 rounded-md"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span style={{ fontFamily: "'Inter', sans-serif" }} className="text-sm">Google</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSocialRegister('facebook')}
              className="flex items-center justify-center gap-2 border-white/15 text-white hover:bg-white/5 hover:border-white/25 rounded-md"
            >
              <svg className="w-4 h-4" fill="#1877F2" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span style={{ fontFamily: "'Inter', sans-serif" }} className="text-sm">Facebook</span>
            </Button>
          </div>

          <p className="form-item mt-8 text-sm text-[#89726B]" style={{ fontFamily: "'Inter', sans-serif" }}>
            Already have an account?{' '}
            <Link href="/login" className="text-[#FF5E14] hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;