/* =========================================
   LUXE AI REAL ESTATE - HOME PAGE
   Modernized: editorial hero, GSAP orchestration,
   marquee stats, live reviews feed, insights,
   FAQ accordion, newsletter capture
   ========================================= */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, Mail, ArrowRight, Check } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import { useStats } from '@/hooks/useStats';
import { useRecentReviews } from '@/hooks/useReviews';
import PropertyCard from '@/components/dashboards/PropertyCard';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import FloatingChatWidget from '@/components/FloatingChatWidget';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-display',
});

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const STAT_META = [
  { key: 'totalProperties', label: 'Properties Curated', suffix: '' },
  { key: 'totalUsers', label: 'Clients Served', suffix: '' },
  { key: 'uniqueCities', label: 'Global Cities', suffix: '' },
  { key: 'totalRevenue', label: 'Transacted Value', suffix: 'M', divisor: 1_000_000, prefix: '$' },
];

// ⚠️ Placeholder content — there's no blog/CMS backend yet. Once you have
// one (even a simple `posts` collection), swap this array for a
// useQuery-backed fetch the same way properties/stats/reviews work.
const INSIGHTS = [
  {
    slug: 'ai-property-valuation',
    category: 'Market Intelligence',
    title: 'How AI Is Rewriting Property Valuation',
    excerpt:
      'Traditional comps take weeks to compile. Machine-driven valuation models now surface fair-price ranges in seconds — here is how the underlying signal actually works.',
    readTime: '6 min read',
  },
  {
    slug: 'buyer-checklist-2026',
    category: "Buyer's Guide",
    title: 'The 2026 First-Time Buyer Checklist',
    excerpt:
      'From pre-approval to closing day, a grounded walkthrough of every step — including the questions most buyers forget to ask their agent.',
    readTime: '8 min read',
  },
  {
    slug: 'rising-cities',
    category: 'Market Trends',
    title: '5 Cities Quietly Outperforming the Market',
    excerpt:
      'Beyond the usual headline metros, a look at the mid-size cities showing the strongest fundamentals for long-term property appreciation.',
    readTime: '5 min read',
  },
];

const FAQS = [
  {
    q: 'How does the AI actually match me to a property?',
    a: 'You chat naturally with our concierge about your budget, location, and must-haves. It extracts those requirements as you talk, then queries our live listings and explains — in plain language — why each suggested property fits what you asked for.',
  },
  {
    q: 'Are the listings verified?',
    a: 'Every property is reviewed by our team before it goes live, and vendor accounts go through an approval process before they can list at all.',
  },
  {
    q: 'Is there a fee to use Luxe AI as a buyer?',
    a: 'No — browsing, saving properties, and using the AI concierge are all free for buyers. Fees only apply on the vendor side for completed transactions.',
  },
  {
    q: 'Can I save properties and come back later?',
    a: 'Yes. Once you\'re logged in, tap the heart icon on any listing to save it to your Favorites, accessible any time from your dashboard.',
  },
  {
    q: 'How do I leave a review after a purchase?',
    a: 'Once a vendor marks your transaction as completed, a "Leave a Review" option appears on that property\'s page automatically.',
  },
];

const HomePage: React.FC = () => {
  const { data: propertiesData, isLoading: propertiesLoading } = useProperties({
    status: 'APPROVED',
    limit: 6,
  });
  const { data: statsData, isLoading: statsLoading } = useStats();
  const { data: reviewsData, isLoading: reviewsLoading } = useRecentReviews(6);

  const properties = propertiesData?.properties || [];
  const stats = statsData?.stats;
  const reviews = reviewsData?.reviews || [];

  const heroRef = useRef<HTMLDivElement>(null);
  const orb1Ref = useRef<HTMLDivElement>(null);
  const orb2Ref = useRef<HTMLDivElement>(null);
  const statNumberRefs = useRef<(HTMLDivElement | null)[]>([]);
  const propertiesGridRef = useRef<HTMLDivElement>(null);
  const reviewsGridRef = useRef<HTMLDivElement>(null);
  const insightsGridRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);
  const newsletterRef = useRef<HTMLDivElement>(null);
  const valuePropRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ctaRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Hero entrance sequence ---- */
  useEffect(() => {
    if (prefersReducedMotion) return;
    const ctx = gsap.context(() => {
      if (!heroRef.current) return;
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        '.hero-eyebrow',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.5 }
      )
        .fromTo(
          '.hero-line-mask',
          { yPercent: 100 },
          { yPercent: 0, duration: 0.9, stagger: 0.12, ease: 'expo.out' },
          '-=0.15'
        )
        .fromTo(
          '.hero-sub',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6 },
          '-=0.4'
        )
        .fromTo(
          '.hero-cta',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 },
          '-=0.3'
        );

      if (orb1Ref.current) {
        gsap.to(orb1Ref.current, {
          scale: 1.15,
          opacity: 0.18,
          duration: 5,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      }
      if (orb2Ref.current) {
        gsap.to(orb2Ref.current, {
          scale: 1.2,
          opacity: 0.14,
          duration: 6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: 0.5,
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  /* ---- Magnetic CTA hover ---- */
  useEffect(() => {
    if (prefersReducedMotion) return;
    const cleanups: (() => void)[] = [];

    ctaRefs.current.forEach((el) => {
      if (!el) return;
      const strength = 0.25;

      const onMove = (e: MouseEvent) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(el, { x: x * strength, y: y * strength, duration: 0.4, ease: 'power2.out' });
      };
      const onLeave = () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      };

      el.addEventListener('mousemove', onMove);
      el.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        el.removeEventListener('mousemove', onMove);
        el.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [prefersReducedMotion]);

  /* ---- Stat count-up on scroll into view ---- */
  useEffect(() => {
    if (statsLoading || !stats) return;
    const values = STAT_META.map((s) => (stats[s.key] || 0) / (s.divisor || 1));

    const ctx = gsap.context(() => {
      statNumberRefs.current.forEach((el, i) => {
        if (!el) return;
        const target = values[i];
        const counter = { val: 0 };
        const meta = STAT_META[i];

        const run = () => {
          gsap.to(counter, {
            val: target,
            duration: prefersReducedMotion ? 0 : 1.4,
            ease: 'power2.out',
            onUpdate: () => {
              if (!el) return;
              const num = meta.suffix === 'M' ? counter.val.toFixed(1) : Math.round(counter.val).toLocaleString();
              el.textContent = `${meta.prefix || ''}${num}${meta.suffix}`;
            },
          });
        };

        if (prefersReducedMotion) {
          run();
        } else {
          ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: run });
        }
      });
    });

    return () => ctx.revert();
  }, [statsLoading, stats, prefersReducedMotion]);

  /* ---- Featured property cards stagger reveal ---- */
  useEffect(() => {
    if (propertiesLoading || properties.length === 0 || !propertiesGridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        propertiesGridRef.current!.children,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: prefersReducedMotion ? 0 : 0.6,
          stagger: prefersReducedMotion ? 0 : 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: propertiesGridRef.current, start: 'top 85%', once: true },
        }
      );
    });
    return () => ctx.revert();
  }, [propertiesLoading, properties.length, prefersReducedMotion]);

  /* ---- Reviews stagger reveal ---- */
  useEffect(() => {
    if (reviewsLoading || reviews.length === 0 || !reviewsGridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        reviewsGridRef.current!.children,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: prefersReducedMotion ? 0 : 0.6,
          stagger: prefersReducedMotion ? 0 : 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: reviewsGridRef.current, start: 'top 85%', once: true },
        }
      );
    });
    return () => ctx.revert();
  }, [reviewsLoading, reviews.length, prefersReducedMotion]);

  /* ---- Insights stagger reveal ---- */
  useEffect(() => {
    if (!insightsGridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        insightsGridRef.current!.children,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: prefersReducedMotion ? 0 : 0.6,
          stagger: prefersReducedMotion ? 0 : 0.08,
          ease: 'power2.out',
          scrollTrigger: { trigger: insightsGridRef.current, start: 'top 85%', once: true },
        }
      );
    });
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  /* ---- FAQ + Newsletter fade reveal ---- */
  useEffect(() => {
    const ctx = gsap.context(() => {
      [faqRef.current, newsletterRef.current].forEach((el) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: prefersReducedMotion ? 0 : 0.6,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          }
        );
      });
    });
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  /* ---- Value prop cards reveal ---- */
  useEffect(() => {
    const ctx = gsap.context(() => {
      valuePropRefs.current.forEach((el, i) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: prefersReducedMotion ? 0 : 0.6,
            delay: prefersReducedMotion ? 0 : i * 0.1,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          }
        );
      });
    });
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    // ⚠️ No backend endpoint yet — this just flips local UI state.
    // Wire this up to something like POST /api/newsletter/subscribe
    // (storing { email, subscribedAt } in a `newsletter_subscribers`
    // collection) once you're ready to actually capture emails.
    setSubscribed(true);
  };

  return (
    <div className={`${fraunces.variable} min-h-screen bg-[#0a0a0a]`}>
      <Navbar />

      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <span className="hero-eyebrow inline-flex items-center gap-2 text-xs font-semibold tracking-[0.25em] uppercase text-[#FF5E14] mb-6">
              <span className="w-6 h-px bg-[#FF5E14]" />
              AI-Curated Real Estate
              <span className="w-6 h-px bg-[#FF5E14]" />
            </span>

            <h1
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-5xl md:text-7xl font-medium text-white mb-6 leading-[1.05] tracking-tight"
            >
              <span className="overflow-hidden block">
                <span className="hero-line-mask block">Real Estate,</span>
              </span>
              <span className="overflow-hidden block">
                <span className="hero-line-mask block italic text-[#FF5E14]">Redefined</span>
              </span>
              <span className="overflow-hidden block">
                <span className="hero-line-mask block">by Intelligence</span>
              </span>
            </h1>

            <p className="hero-sub text-xl text-[#89726B] max-w-2xl mx-auto mb-10">
              Luxe AI leverages cutting-edge artificial intelligence to identify, analyze, and surface the world's most exceptional property assets.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/properties"
                ref={(el) => { ctaRefs.current[0] = el; }}
                className="hero-cta inline-block"
              >
                <Button size="lg" fullWidth>
                  Explore Properties
                </Button>
              </Link>
              <Link
                href="/register"
                ref={(el) => { ctaRefs.current[1] = el; }}
                className="hero-cta inline-block"
              >
                <Button variant="outline" size="lg" fullWidth>
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div ref={orb1Ref} className="absolute -top-40 -right-40 w-80 h-80 bg-[#FF5E14] rounded-full opacity-10 blur-3xl" />
          <div ref={orb2Ref} className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#FF5E14] rounded-full opacity-10 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '32px 32px',
            }}
          />
        </div>
      </section>

      {/* Stats Rail */}
      <section className="py-16 bg-[#262626] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {statsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-y-0">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="text-center">
                  <Skeleton className="h-16 w-24 mx-auto mb-4" />
                  <Skeleton className="h-4 w-32 mx-auto" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4">
              {STAT_META.map((meta, i) => (
                <div
                  key={meta.key}
                  className="text-center px-4 md:border-l md:first:border-l-0 border-white/10"
                >
                  <div
                    ref={(el) => { statNumberRefs.current[i] = el; }}
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-4xl md:text-5xl font-medium text-[#FF5E14] mb-2 tabular-nums"
                  >
                    0
                  </div>
                  <div className="text-xs uppercase tracking-[0.15em] text-[#89726B]">
                    {meta.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-24 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-12">
            <div>
              <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[#FF5E14] mb-3 block">
                Featured
              </span>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-3xl md:text-4xl font-medium text-white mb-2"
              >
                Handpicked by our AI
              </h2>
              <p className="text-[#89726B]">Premium assets, surfaced from thousands of listings.</p>
            </div>
            <Link href="/properties">
              <Button variant="outline">View All</Button>
            </Link>
          </div>

          {propertiesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-xl overflow-hidden">
                  <Skeleton className="h-56 w-full" />
                  <div className="p-5">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2 mb-4" />
                    <Skeleton className="h-8 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : properties.length > 0 ? (
            <div ref={propertiesGridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property: any) => (
                <div
                  key={property._id}
                  className="transition-transform duration-300 hover:-translate-y-1"
                >
                  <PropertyCard property={property} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-[#89726B]">No featured properties available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Recent Reviews / Testimonials */}
      <section className="py-24 bg-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[#FF5E14] mb-3 block">
              Testimonials
            </span>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl md:text-4xl font-medium text-white mb-2"
            >
              What our clients say
            </h2>
            <p className="text-[#89726B]">Real feedback from real buyers.</p>
          </div>

          {reviewsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-[#0a0a0a] rounded-xl p-6">
                  <Skeleton className="h-4 w-24 mb-3" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3 mb-4" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          ) : reviews.length > 0 ? (
            <div ref={reviewsGridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((review: any) => (
                <div
                  key={review._id}
                  className="bg-[#0a0a0a] rounded-xl p-6 flex flex-col relative transition-transform duration-300 hover:-translate-y-1"
                >
                  <span
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="absolute top-4 right-5 text-5xl text-[#FF5E14]/15 italic select-none"
                  >
                    "
                  </span>

                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg
                        key={i}
                        className={`w-4 h-4 ${i < review.rating ? 'text-[#FF5E14]' : 'text-[#3a3a3a]'}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.958a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.447a1 1 0 00-.363 1.118l1.287 3.957c.3.922-.755 1.688-1.538 1.118l-3.367-2.446a1 1 0 00-1.176 0l-3.367 2.446c-.783.57-1.838-.196-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.385c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 00.95-.69l1.285-3.958z" />
                      </svg>
                    ))}
                  </div>

                  <p className="text-[#89726B] mb-4 flex-1 relative z-10">{review.comment}</p>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10">
                    <span className="text-sm font-semibold text-white">
                      {review.user?.fullName || 'Anonymous'}
                    </span>
                    {review.property?.title && (
                      <span className="text-xs text-[#89726B] truncate max-w-[45%]">
                        {review.property.title}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-[#89726B]">No reviews yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* Insights / Blog */}
      <section className="py-24 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-12">
            <div>
              <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[#FF5E14] mb-3 block">
                Insights
              </span>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-3xl md:text-4xl font-medium text-white mb-2"
              >
                Read before you buy
              </h2>
              <p className="text-[#89726B]">Market context and buyer guidance, without the fluff.</p>
            </div>
          </div>

          <div ref={insightsGridRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {INSIGHTS.map((post) => (
              <article
                key={post.slug}
                className="bg-[#131313] border border-white/10 hover:border-[#FF5E14]/40 rounded-xl p-6 transition-colors duration-300 group cursor-pointer flex flex-col"
              >
                <span className="text-xs font-semibold tracking-[0.15em] uppercase text-[#FF5E14] mb-4">
                  {post.category}
                </span>
                <h3
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xl font-medium text-white mb-3 leading-snug group-hover:text-[#FFB088] transition-colors"
                >
                  {post.title}
                </h3>
                <p className="text-sm text-[#89726B] leading-relaxed mb-6 flex-1">{post.excerpt}</p>
                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="text-xs text-[#89726B]">{post.readTime}</span>
                  <ArrowRight className="w-4 h-4 text-[#FF5E14] group-hover:translate-x-1 transition-transform" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="py-24 bg-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[#FF5E14] mb-3 block">
              Why Luxe AI
            </span>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl md:text-4xl font-medium text-white mb-2"
            >
              The future of real estate
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'AI-Powered Analysis',
                desc: 'Our neural networks analyze thousands of data points to find the perfect property for you.',
                path: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
              },
              {
                title: 'Verified Listings',
                desc: 'Every property is verified by our team to ensure accuracy and authenticity.',
                path: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
              },
              {
                title: 'Instant Matching',
                desc: 'Get matched with properties that fit your criteria in seconds, not days.',
                path: 'M13 10V3L4 14h7v7l9-11h-7z',
              },
            ].map((item, i) => (
              <div
                key={item.title}
                ref={(el) => { valuePropRefs.current[i] = el; }}
                className="bg-[#0a0a0a] p-6 rounded-xl hover:-translate-y-1 transition-transform duration-300 group"
              >
                <div className="w-12 h-12 bg-[#FF5E14] rounded-lg flex items-center justify-center mb-4 transition-transform duration-300 group-hover:rotate-6">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.path} />
                  </svg>
                </div>
                <h3
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xl font-medium text-white mb-2"
                >
                  {item.title}
                </h3>
                <p className="text-[#89726B]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-[#0a0a0a]">
        <div ref={faqRef} className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[#FF5E14] mb-3 block">
              FAQ
            </span>
            <h2
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-3xl md:text-4xl font-medium text-white mb-2"
            >
              Questions, answered
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, i) => {
              const isOpen = openFaq === i;
              return (
                <div
                  key={item.q}
                  className="bg-[#131313] border border-white/10 rounded-xl overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-white font-medium">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#FF5E14] flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''
                        }`}
                    />
                  </button>
                  <div
                    className="grid transition-all duration-300 ease-out"
                    style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-5 text-sm text-[#89726B] leading-relaxed">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 bg-[#262626]">
        <div
          ref={newsletterRef}
          className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-[#FF5E14]/10 border border-[#FF5E14]/20 flex items-center justify-center mx-auto mb-6">
            <Mail className="w-6 h-6 text-[#FF5E14]" />
          </div>
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl md:text-4xl font-medium text-white mb-3"
          >
            Stay ahead of the market
          </h2>
          <p className="text-[#89726B] mb-8 max-w-md mx-auto">
            New listings, market shifts, and buyer guidance — straight to your inbox, no spam.
          </p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF5E14]/10 border border-[#FF5E14]/30 text-[#FFB088]">
              <Check className="w-5 h-5" />
              <span className="font-medium">You're on the list — thanks!</span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="flex-1 px-5 py-3.5 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-[#6b6560] focus:outline-none focus:ring-2 focus:ring-[#FF5E14]/40 focus:border-[#FF5E14]/40 transition-colors"
              />
              <button
                type="submit"
                className="px-6 py-3.5 bg-[#FF5E14] hover:bg-[#e54d0f] text-white text-sm font-medium rounded-xl transition-colors whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      <Footer />
      <FloatingChatWidget />
    </div>
  );
};

export default HomePage;