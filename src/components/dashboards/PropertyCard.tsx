/* =========================================
   LUXE AI REAL ESTATE - PROPERTY CARD COMPONENT
   FIXED: guards against incomplete/draft properties
   so no more "Untitled Property / $0 / Unknown City" cards
   ========================================= */

import React from 'react';
import Link from 'next/link';
import { formatPrice, formatRating } from '@/lib/utils';
import type { Property } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PropertyCardProps {
  property: Property;
  variant?: 'default' | 'compact' | 'detailed';
  featured?: boolean;
}

const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  variant = 'default',
  featured = false
}) => {
  // Safely access property data with fallbacks
  const propertyData = {
    id: property?._id || '',
    title: property?.title || 'Untitled Property',
    price: property?.price || 0,
    type: property?.propertyType || 'Property',
    bedrooms: property?.bedrooms || 0,
    bathrooms: property?.bathrooms || 0,
    area: property?.area || 0,
    city: property?.address?.city || 'Unknown City',
    country: property?.address?.country || 'Unknown Country',
    street: property?.address?.street || '',
    images: property?.images || [],
    rating: property?.averageRating || 0,
    reviews: property?.totalReviews || 0,
    status: property?.status || 'PENDING',
    description: property?.description || '',
    features: property?.features || [],
  };

  // -----------------------------------------
  // NEW: refuse to render incomplete / draft listings.
  // A property that never finished the add-property wizard
  // (missing title, price, or city, or explicitly a DRAFT)
  // should never reach the grid in the first place.
  // This is a client-side safety net — see properties/page.tsx
  // and your backend route for the real server-side filter.
  // -----------------------------------------
  const isIncomplete =
    !property?.title ||
    !property?.price ||
    !property?.address?.city ||
    (property?.status as string) === 'DRAFT';
  if (isIncomplete) return null;

  const imageSrc = propertyData.images.length > 0 ? propertyData.images[0] : null;
  const price = formatPrice(propertyData.price);

  const renderRating = () => {
    if (!propertyData.rating) return null;

    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10">
        <svg
          className="w-3.5 h-3.5 text-[#FF5E14] fill-current"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
        <span className="text-xs font-semibold text-white">
          {formatRating(propertyData.rating)}
        </span>
        {propertyData.reviews > 0 && (
          <span className="text-[11px] text-white/50">
            ({propertyData.reviews})
          </span>
        )}
      </div>
    );
  };

  const renderPropertyTypeBadge = () => (
    <span
      className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white bg-[#FF5E14] rounded-full shadow-lg shadow-[#FF5E14]/30"
    >
      {propertyData.type}
    </span>
  );

  const renderStatusBadge = () => {
    if ((propertyData.status as string) !== 'APPROVED' && (propertyData.status as string) !== 'VERIFIED') return null;

    return (
      <span
        className="flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white bg-black/50 backdrop-blur-md border border-emerald-400/40 rounded-full"
      >
        <svg className="w-3 h-3 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
        Verified
      </span>
    );
  };

  const renderFeatureIcons = () => (
    <div className="flex items-center gap-4 text-sm text-[#B5ACA8] border-t border-white/10 pt-4">
      <div className="flex items-center gap-1.5">
        <svg className="w-4 h-4 text-[#89726B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        <span>{propertyData.bedrooms} {propertyData.bedrooms === 1 ? 'bd' : 'bds'}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <svg className="w-4 h-4 text-[#89726B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
        </svg>
        <span>{propertyData.bathrooms} {propertyData.bathrooms === 1 ? 'ba' : 'bas'}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <svg className="w-4 h-4 text-[#89726B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
        </svg>
        <span>{propertyData.area.toLocaleString()} sqft</span>
      </div>
    </div>
  );

  // =========================================
  // COMPACT VARIANT
  // =========================================
  if (variant === 'compact') {
    return (
      <Link href={`/properties/${propertyData.id}`}>
        <div className="group relative bg-[#0F0F0F] border border-white/10 rounded-xl overflow-hidden hover:border-white/25 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer">
          <div className="relative h-40 overflow-hidden">
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={propertyData.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] flex items-center justify-center">
                <svg className="w-12 h-12 text-white/10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/10" />
            <div className="absolute top-2.5 right-2.5">{renderRating()}</div>
            <div className="absolute top-2.5 left-2.5">
              {renderPropertyTypeBadge()}
            </div>
          </div>
          <div className="p-3.5">
            <h3 className="text-sm text-white truncate group-hover:text-[#FF5E14] transition-colors font-semibold">
              {propertyData.title}
            </h3>
            <p className="text-xs text-[#89726B] mt-1">
              {propertyData.city}
            </p>
            <p className="text-white mt-2 text-base font-bold">
              {price}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  // =========================================
  // DEFAULT VARIANT
  // =========================================
  return (
    <Link href={`/properties/${propertyData.id}`}>
      <div className={cn(
        "group relative bg-[#0F0F0F] rounded-2xl overflow-hidden border border-white/10",
        "hover:border-white/25 hover:-translate-y-1 transition-all duration-300 cursor-pointer",
        "shadow-[0_0_0_1px_rgba(255,255,255,0.02)] hover:shadow-2xl hover:shadow-black/40",
        featured && "ring-2 ring-[#FF5E14]/30"
      )}>
        {featured && (
          <div className="absolute top-4 left-4 z-20">
            <span className="px-3 py-1.5 bg-[#FF5E14] text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-lg shadow-[#FF5E14]/30">
              Featured
            </span>
          </div>
        )}

        <div className="relative h-56 overflow-hidden">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={propertyData.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#1A1A1A] to-[#0F0F0F] flex items-center justify-center">
              <svg className="w-16 h-16 text-white/10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />

          {/* Top badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2 items-start">
            {!featured && renderPropertyTypeBadge()}
            {renderStatusBadge()}
          </div>

          {/* Rating badge */}
          <div className="absolute top-4 right-4">{renderRating()}</div>

          {/* Price badge */}
          <div className="absolute bottom-4 left-5">
            <span className="text-[1.75rem] text-white leading-none font-bold">
              {price}
            </span>
          </div>
        </div>

        <div className="p-5">
          <h3 className="text-lg text-white mb-2 line-clamp-1 group-hover:text-[#FF5E14] transition-colors font-bold">
            {propertyData.title}
          </h3>

          <p className="text-sm text-[#89726B] mb-4 flex items-center gap-1.5">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {propertyData.city}, {propertyData.country}
          </p>

          {renderFeatureIcons()}
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;