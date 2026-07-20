/* =========================================
   LUXE AI REAL ESTATE - PROPERTIES PAGE
   Modernized: serif hero, sticky glass filter
   panel with dismissible chips, pill pagination.
   ========================================= */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Search, SlidersHorizontal, X, MapPin } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import PropertyCard from '@/components/dashboards/PropertyCard';
import Skeleton from '@/components/ui/Skeleton';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

const PROPERTY_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'House', label: 'House' },
  { value: 'Apartment', label: 'Apartment' },
  { value: 'Villa', label: 'Villa' },
  { value: 'Condo', label: 'Condo' },
  { value: 'Penthouse', label: 'Penthouse' },
  { value: 'Studio', label: 'Studio' },
];

const PropertiesPage: React.FC = () => {
  const [filters, setFilters] = useState({
    city: '',
    minPrice: '',
    maxPrice: '',
    type: '',
  });
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { data: propertiesData, isLoading } = useProperties({
    ...filters,
    city: filters.city || undefined,
    minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
    maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
    type: filters.type || undefined,
    page,
    limit: 12,
  });

  const properties = propertiesData?.properties || [];
  const total = propertiesData?.total ?? properties.length;
  const totalPages = propertiesData?.totalPages || 1;

  const headerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const clearFilter = (key: keyof typeof filters) => {
    setFilters(prev => ({ ...prev, [key]: '' }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters({ city: '', minPrice: '', maxPrice: '', type: '' });
    setPage(1);
  };

  const activeChips = [
    filters.city && { key: 'city' as const, label: `City: ${filters.city}` },
    filters.minPrice && { key: 'minPrice' as const, label: `Min $${Number(filters.minPrice).toLocaleString()}` },
    filters.maxPrice && { key: 'maxPrice' as const, label: `Max $${Number(filters.maxPrice).toLocaleString()}` },
    filters.type && {
      key: 'type' as const,
      label: PROPERTY_TYPES.find(t => t.value === filters.type)?.label || filters.type,
    },
  ].filter(Boolean) as { key: keyof typeof filters; label: string }[];

  // Hero + panel entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }
      );
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.6, delay: 0.12, ease: 'power2.out' }
      );
    });
    return () => ctx.revert();
  }, []);

  // Stagger reveal whenever the visible property set changes
  useEffect(() => {
    if (isLoading || properties.length === 0 || !gridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        gridRef.current!.children,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out' }
      );
    });
    return () => ctx.revert();
  }, [isLoading, properties.length, page, filters]);

  return (
    <div className="min-h-screen bg-[#FAF8F7]">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400&family=Inter:wght@400;500;600&display=swap"
      />

      <Navbar />

      {/* -------------------- HERO -------------------- */}
      <div ref={headerRef} className="bg-[#0a0a0a] pt-28 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p
            className="text-xs uppercase tracking-[0.3em] text-[#FF5E14] mb-3"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            Property Directory
          </p>
          <h1
            className="text-4xl sm:text-5xl text-white leading-[1.05]"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
          >
            Every listing,{' '}
            <span className="italic text-[#FFB088]">considered</span>.
          </h1>
          <p className="text-[#A39A93] mt-3 text-base sm:text-lg max-w-xl" style={{ fontFamily: "'Inter', sans-serif" }}>
            {isLoading ? 'Loading listings…' : `${total.toLocaleString()} propert${total === 1 ? 'y' : 'ies'} curated for you`}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 pb-16">
        {/* -------------------- STICKY CONTROL STRIP -------------------- */}
        <div
          ref={panelRef}
          className="sticky top-20 z-20 bg-white/90 backdrop-blur-md border border-[#E8E0DD] rounded-2xl shadow-sm px-4 sm:px-5 py-4 mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            {/* City search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-[#B8A9A3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by city…"
                value={filters.city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#F8F6F5] rounded-xl text-sm text-[#1A1A1A] placeholder:text-[#B8A9A3] focus:outline-none focus:ring-2 focus:ring-[#FF5E14]/25 focus:bg-white transition-all"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>

            {/* Type select */}
            <select
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              className="px-4 py-2.5 bg-[#F8F6F5] rounded-xl text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#FF5E14]/25 focus:bg-white transition-all cursor-pointer"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>

            {/* Price range toggle */}
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#1A1A1A] bg-[#F8F6F5] hover:bg-[#F0EBE9] transition-colors shrink-0"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Price
            </button>

            {activeChips.length > 0 && (
              <button
                onClick={resetFilters}
                className="text-sm font-medium text-[#FF5E14] hover:text-[#E54D00] transition-colors shrink-0 px-2"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                Clear all
              </button>
            )}
          </div>

          {/* Price range expand */}
          {filtersOpen && (
            <div className="flex flex-col sm:flex-row gap-3 mt-3 pt-3 border-t border-[#E8E0DD]">
              <input
                type="number"
                placeholder="Min price"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="flex-1 px-4 py-2.5 bg-[#F8F6F5] rounded-xl text-sm text-[#1A1A1A] placeholder:text-[#B8A9A3] focus:outline-none focus:ring-2 focus:ring-[#FF5E14]/25 focus:bg-white transition-all"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
              <input
                type="number"
                placeholder="Max price"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="flex-1 px-4 py-2.5 bg-[#F8F6F5] rounded-xl text-sm text-[#1A1A1A] placeholder:text-[#B8A9A3] focus:outline-none focus:ring-2 focus:ring-[#FF5E14]/25 focus:bg-white transition-all"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>
          )}

          {/* Active filter chips */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-[#E8E0DD]">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  onClick={() => clearFilter(chip.key)}
                  className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full bg-[#FF5E14]/10 text-[#FF5E14] text-xs font-semibold hover:bg-[#FF5E14]/15 transition-colors"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {chip.label}
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* -------------------- RESULTS -------------------- */}
        {isLoading ? (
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
          <>
            <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property: any) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>

            {/* Pill pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-12">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-full text-sm font-medium text-[#1A1A1A] hover:bg-[#F0EBE9] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Prev
                </button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
                  const num = start + i;
                  if (num > totalPages) return null;
                  const isActive = num === page;
                  return (
                    <button
                      key={num}
                      onClick={() => setPage(num)}
                      className={`w-9 h-9 rounded-full text-sm font-semibold transition-all ${isActive
                        ? 'bg-[#FF5E14] text-white shadow-md shadow-[#FF5E14]/20'
                        : 'text-[#89726B] hover:bg-[#F0EBE9]'
                        }`}
                      style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                      {num}
                    </button>
                  );
                })}

                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded-full text-sm font-medium text-[#1A1A1A] hover:bg-[#F0EBE9] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-[#E8E0DD]">
            <div className="w-16 h-16 rounded-full bg-[#F8F6F5] flex items-center justify-center mx-auto mb-5">
              <MapPin className="w-7 h-7 text-[#B8A9A3]" />
            </div>
            <h3
              className="text-xl text-[#1A1A1A] mb-2"
              style={{ fontFamily: "'Fraunces', serif", fontWeight: 500 }}
            >
              Nothing here yet
            </h3>
            <p className="text-[#89726B] mb-6 text-sm" style={{ fontFamily: "'Inter', sans-serif" }}>
              No listings match these filters. Try widening your search.
            </p>
            <button
              onClick={resetFilters}
              className="px-6 py-3 bg-[#FF5E14] text-white rounded-xl font-medium hover:bg-[#E54D00] transition-colors"
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default PropertiesPage;