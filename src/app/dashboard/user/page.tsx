/* =========================================
   LUXE AI REAL ESTATE - USER DASHBOARD
   ========================================= */

'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useSavedProperties } from '@/hooks/useProperties';
import { useTransactions } from '@/hooks/usePayments';
import PropertyCard from '@/components/dashboards/PropertyCard';
import Skeleton from '@/components/ui/Skeleton';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import Button from '@/components/ui/Button';
import { withAuth } from '@/components/shared/AuthContext';

const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const { data: savedPropertiesData, isLoading } = useSavedProperties();
  const savedProperties = savedPropertiesData?.properties || [];

  const { data: transactionsData, isLoading: isLoadingTransactions } = useTransactions();
  const transactions = Array.isArray(transactionsData) ? transactionsData : [];
  const completedTransactions = transactions.filter((t: any) => t.status === 'COMPLETED');
  const purchasedProperties = completedTransactions
    .map((t: any) => t.property)
    .filter(Boolean); // drop any transaction whose property was deleted

  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarDashboard />

      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
        <div className="max-w-6xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">
              Welcome back, {user?.fullName?.split(' ')[0]}!
            </h1>
            <p className="text-[#89726B] text-sm sm:text-base">Here's an overview of your real estate journey</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-8">
            <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-[#FF5E14]/10 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#FF5E14]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-[#262626] mb-1">{savedProperties.length}</div>
              <div className="text-sm text-[#89726B]">Saved Properties</div>
            </div>

            <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-[#262626] mb-1">
                {isLoadingTransactions ? '—' : completedTransactions.length}
              </div>
              <div className="text-sm text-[#89726B]">Purchased Properties</div>
            </div>

            <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm sm:col-span-2 md:col-span-1">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <div className="text-3xl font-bold text-[#262626] mb-1">Active</div>
              <div className="text-sm text-[#89726B]">Account Status</div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8">
            <Link href="/properties">
              <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#FF5E14] rounded-lg flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-[#262626] mb-1">Browse Properties</h3>
                    <p className="text-sm text-[#89726B]">Discover new listings</p>
                  </div>
                </div>
              </div>
            </Link>

            <Link href="/dashboard/user/ai-assistant">
              <div className="bg-white rounded-xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-[#262626] mb-1">AI Assistant</h3>
                    <p className="text-sm text-[#89726B]">Get personalized recommendations</p>
                  </div>
                </div>
              </div>
            </Link>
          </div>

          {/* Purchased Properties */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#262626]">Purchased Properties</h2>
            </div>

            {isLoadingTransactions ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {[1, 2].map((i) => (
                  <div key={i} className="bg-white rounded-xl overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <div className="p-4">
                      <Skeleton className="h-5 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : purchasedProperties.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {purchasedProperties.map((property: any) => (
                  <PropertyCard key={property._id} property={property} variant="compact" />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-6 sm:p-8 text-center">
                <svg className="w-16 h-16 text-[#89726B] mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-bold text-[#262626] mb-2">No purchases yet</h3>
                <p className="text-[#89726B] mb-4">Properties you buy will show up here</p>
                <Link href="/properties">
                  <Button>Browse Properties</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Saved Properties */}
          <div>
            <div className="flex items-center justify-between mb-4 gap-3">
              <h2 className="text-xl font-bold text-[#262626]">Saved Properties</h2>
              <Link href="/dashboard/user/favorites">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white rounded-xl overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <div className="p-4">
                      <Skeleton className="h-5 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : savedProperties.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {savedProperties.slice(0, 3).map((property: any) => (
                  <PropertyCard key={property._id} property={property} variant="compact" />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-6 sm:p-8 text-center">
                <svg className="w-16 h-16 text-[#89726B] mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <h3 className="text-lg font-bold text-[#262626] mb-2">No saved properties yet</h3>
                <p className="text-[#89726B] mb-4">Start browsing and save your favorite properties</p>
                <Link href="/properties">
                  <Button>Browse Properties</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default withAuth(UserDashboard, ['USER']);