/* =========================================
   LUXE AI REAL ESTATE - USER FAVORITES PAGE
   ========================================= */

'use client';

import React from 'react';
import { useSavedProperties, useToggleSave } from '@/hooks/useProperties';
import PropertyCard from '@/components/dashboards/PropertyCard';
import Skeleton from '@/components/ui/Skeleton';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import { Heart } from 'lucide-react';

const UserFavoritesPage: React.FC = () => {
  const { data: savedPropertiesData, isLoading } = useSavedProperties();
  const savedProperties = savedPropertiesData?.properties || [];
  const toggleSave = useToggleSave();

  const handleRemove = (propertyId: string) => {
    toggleSave.mutate(propertyId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarDashboard />

      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">My Favorites</h1>
            <p className="text-[#89726B] text-sm sm:text-base">Properties you've saved for later</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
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
          ) : savedProperties.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {savedProperties.map((property: any) => {
                const isRemoving =
                  toggleSave.isPending && toggleSave.variables === property._id;

                return (
                  <div key={property._id} className="relative group">
                    <PropertyCard property={property} />

                    <button
                      onClick={() => handleRemove(property._id)}
                      disabled={isRemoving}
                      aria-label="Remove from favorites"
                      className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/95 backdrop-blur-sm shadow-md text-red-500 text-xs font-semibold hover:bg-red-50 transition-all disabled:opacity-50 z-10"
                    >
                      <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" />
                      {isRemoving ? 'Removing…' : 'Remove'}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-6 sm:p-12 text-center">
              <svg className="w-16 h-16 sm:w-20 sm:h-20 text-[#89726B] mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <h3 className="text-lg sm:text-xl font-bold text-[#262626] mb-2">No saved properties yet</h3>
              <p className="text-[#89726B] mb-6 text-sm sm:text-base">Start exploring and save properties you love</p>
              <a href="/properties" className="inline-block px-6 py-3 bg-[#FF5E14] text-white rounded-lg font-medium hover:bg-[#e54d0f] transition-colors">
                Browse Properties
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default withAuth(UserFavoritesPage, ['USER']);