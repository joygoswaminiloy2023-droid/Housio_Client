/* =========================================
   LUXE AI REAL ESTATE - ADMIN PROPERTIES PAGE
   FIXED: added optional chaining + fallbacks throughout.
   This page intentionally shows PENDING (incomplete/unreviewed)
   properties, so unlike the public listing page, we must NOT
   filter these out -- we just need to render missing fields safely.

   MOBILE RESPONSIVE FIX:
   - <main> was "ml-64 p-8" unconditionally, which reserves 256px for the
     sidebar at EVERY screen width -- on a ~400px phone that alone eats
     over half the viewport and clips everything to the right.
     Changed to "lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8" so the sidebar
     margin only applies at desktop widths (matches the fix already
     applied on the user dashboard/favorites/AI assistant pages), and
     pt-14 reserves space for SidebarDashboard's mobile top bar.
   - Each pending-property card used a single "flex items-start
     justify-between" row with the Approve/Reject buttons pinned to the
     right ("ml-4") -- on narrow screens this squeezed the text column
     and could push/clip the buttons off-screen. Changed the row to
     "flex-col sm:flex-row" so info stacks above the actions on mobile
     and sits side-by-side from sm: up; removed the fixed "ml-4" in favor
     of gap on the parent flex container.
   - Meta row (bedrooms/bathrooms/sqft/price) used "flex items-center
     gap-6", which forces one line and can overflow horizontally on
     small screens. Changed to "flex flex-wrap gap-x-6 gap-y-1" so it
     wraps instead of overflowing.
   - Reduced heading/text sizes and card padding slightly on mobile
     (p-4 sm:p-6, text-xl sm:text-3xl, etc.) for better fit, same as the
     other dashboard pages.
   - Thumbnail row: shrink each image with "shrink-0" so a long
     description/title can't compress them, and let the row scroll
     horizontally on very narrow screens instead of wrapping awkwardly.
   ========================================= */

'use client';

import React from 'react';
import { useProperties } from '@/hooks/useProperties';
import { useApproveProperty } from '@/hooks/useProperties';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';

const AdminPropertiesPage: React.FC = () => {
  const { data: pendingData, isLoading } = useProperties({ status: 'PENDING' });
  const approveProperty = useApproveProperty();

  const pendingProperties = pendingData?.properties || [];

  const handleApprove = (id: string) => {
    approveProperty.mutate({ id, status: 'APPROVED' });
  };

  const handleReject = (id: string) => {
    approveProperty.mutate({ id, status: 'REJECTED' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarDashboard />

      {/* CHANGED: ml-64 p-8 -> lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 */}
      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6 sm:mb-8">
            {/* CHANGED: text-3xl -> text-2xl sm:text-3xl */}
            <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">Property Approvals</h1>
            <p className="text-[#89726B] text-sm sm:text-base">Review and manage pending property submissions</p>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                  <Skeleton className="h-6 w-3/4 mb-4" />
                  <Skeleton className="h-4 w-1/2 mb-2" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ))}
            </div>
          ) : pendingProperties.length > 0 ? (
            <div className="space-y-4">
              {pendingProperties.map((property: any) => {
                // Safe fallbacks -- this list intentionally includes
                // incomplete/unfinished submissions, so any field
                // may be missing.
                const title = property?.title || 'Untitled submission';
                const propertyType = property?.propertyType || 'Unknown type';
                const street = property?.address?.street || 'No street provided';
                const city = property?.address?.city || 'Unknown city';
                const state = property?.address?.state || '';
                const bedrooms = property?.bedrooms ?? '—';
                const bathrooms = property?.bathrooms ?? '—';
                const area = typeof property?.area === 'number'
                  ? property.area.toLocaleString()
                  : '—';
                const price = typeof property?.price === 'number'
                  ? property.price.toLocaleString()
                  : '0';
                const description = property?.description || 'No description provided yet.';
                const images: string[] = Array.isArray(property?.images) ? property.images : [];

                return (
                  /* CHANGED: p-6 -> p-4 sm:p-6 */
                  <div key={property._id} className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                    {/* CHANGED: "flex items-start justify-between" -> "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4"
                        so the info column stacks above the action buttons on mobile
                        instead of squeezing them into the same row */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h3 className="text-base sm:text-lg font-bold text-[#262626]">{title}</h3>
                          <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                            {propertyType}
                          </span>
                        </div>

                        <p className="text-sm text-[#89726B] mb-3">
                          {street}, {city}{state ? `, ${state}` : ''}
                        </p>

                        {/* CHANGED: "flex items-center gap-6" -> "flex flex-wrap gap-x-6 gap-y-1"
                            so this row wraps instead of overflowing horizontally on narrow screens */}
                        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#89726B] mb-3">
                          <span>{bedrooms} bedrooms</span>
                          <span>{bathrooms} bathrooms</span>
                          <span>{area} sqft</span>
                          <span className="font-bold text-[#FF5E14]">
                            ${price}
                          </span>
                        </div>

                        <p className="text-sm text-[#262626] line-clamp-2">
                          {description}
                        </p>
                      </div>

                      {/* CHANGED: removed fixed "ml-4" (parent gap-4 now handles spacing);
                          buttons take full width on mobile, auto width from sm: up */}
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          onClick={() => handleApprove(property._id)}
                          disabled={approveProperty.isPending}
                          className="flex-1 sm:flex-none"
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReject(property._id)}
                          disabled={approveProperty.isPending}
                          className="flex-1 sm:flex-none"
                        >
                          Reject
                        </Button>
                      </div>
                    </div>

                    {images.length > 0 && (
                      /* CHANGED: added overflow-x-auto so extra thumbnails scroll
                         horizontally on narrow screens instead of forcing overflow */
                      <div className="mt-4 flex gap-2 overflow-x-auto">
                        {images.slice(0, 3).map((image: string, index: number) => (
                          <img
                            key={index}
                            src={image}
                            alt={`${title} ${index + 1}`}
                            className="w-20 h-20 object-cover rounded-lg shrink-0"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 sm:p-12 text-center">
              <svg className="w-16 h-16 text-[#89726B] mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg sm:text-xl font-bold text-[#262626] mb-2">All Caught Up!</h3>
              <p className="text-[#89726B] text-sm sm:text-base">No pending properties to review</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default withAuth(AdminPropertiesPage, ['ADMIN']);