/* =========================================
   LUXE AI REAL ESTATE - PROPERTY DETAILS PAGE
   This is the dynamic route: /properties/[id]
   Added: "Leave a Review" button under Buy
   Now/Sold, shown only when useReviewEligibility
   says the current user is eligible. Clicking it
   jumps to the Reviews tab and scrolls it into view.

   Also: vendors cannot buy properties (buyer flow is
   for the USER role only). The Buy Now button is
   disabled with an explanatory label for vendors,
   and checkout can't be triggered even if a vendor
   somehow gets around the disabled state.
   ========================================= */

'use client';

import React, { useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bed,
  Bath,
  Ruler,
  Star,
  MapPin,
  Heart,
  Check,
  MessageSquarePlus,
} from 'lucide-react';
import { useProperty, useToggleSave } from '@/hooks/useProperties';
import { useReviewEligibility } from '@/hooks/useReviews';
import { useAuth } from '@/hooks/useAuth';
import CheckoutModal from '@/components/shared/CheckoutModal';
import ReviewSection from '@/components/shared/ReviewSection';
import { formatPrice } from '@/lib/utils';
import Button from '@/components/ui/Button';
import Skeleton from '@/components/ui/Skeleton';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

/* -----------------------------------------
   Design tokens (see inline comments)
   bg base        #0a0a0a
   panel          #131313 / white-3% glass
   border         white/10
   accent         #FF5E14
   accent-soft    #FFB088
   text muted     #A39A93
   ----------------------------------------- */

type TabKey = 'overview' | 'features' | 'amenities' | 'reviews';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'features', label: 'Features' },
  { key: 'amenities', label: 'Amenities' },
  { key: 'reviews', label: 'Reviews' },
];

const PropertyDetailsPage: React.FC = () => {
  const { id } = useParams();
  const { data: propertyData, isLoading } = useProperty(id as string);
  const toggleSave = useToggleSave();
  const { user } = useAuth();

  const property = propertyData?.property;

  const { data: eligibility } = useReviewEligibility(property?._id || '');

  const [activeImage, setActiveImage] = useState(0);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [showCheckout, setShowCheckout] = useState(false);

  const tabsRef = useRef<HTMLDivElement>(null);

  const isVendor = user?.role === 'VENDOR';

  const handleSaveProperty = () => {
    if (property?._id) {
      toggleSave.mutate(property._id);
    }
  };

  const handleBuyNow = () => {
    // Belt-and-suspenders: even if the disabled state is somehow bypassed
    // client-side, never actually open checkout for a vendor account.
    if (isVendor) return;
    setShowCheckout(true);
  };

  const handleLeaveReview = () => {
    setActiveTab('reviews');
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        <Navbar />
        <div className="pt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8">
              <Skeleton className="h-[520px] w-full rounded-2xl" />
              <div className="space-y-4">
                <Skeleton className="h-8 w-3/4 rounded-lg" />
                <Skeleton className="h-4 w-1/2 rounded-lg" />
                <Skeleton className="h-72 w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.3em] text-[#FF5E14] mb-3">
              404 / Listing
            </p>
            <h1 className="text-3xl font-serif text-white mb-6">
              This property has left the market.
            </h1>
            <Button onClick={() => window.history.back()}>Back to listings</Button>
          </div>
        </div>
      </div>
    );
  }

  const gallery: string[] = property.images?.length ? property.images : [];
  const featureEntries = property.features
    ? Object.entries(property.features).filter(([, value]) => Boolean(value))
    : [];

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />

      <div className="pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Eyebrow / breadcrumb */}
          <div className="flex items-center gap-2 mb-6 text-sm text-[#A39A93]">
            <MapPin className="w-4 h-4 text-[#FF5E14]" />
            <span>
              {property.address.city}, {property.address.state}
            </span>
            <span className="text-white/20">/</span>
            <span className="uppercase tracking-wider text-xs text-[#FF5E14] font-semibold">
              {property.propertyType}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 items-start">
            {/* -------------------- GALLERY -------------------- */}
            <div>
              <motion.div
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="relative rounded-2xl overflow-hidden bg-[#131313] border border-white/10"
              >
                {gallery[activeImage] ? (
                  <img
                    src={gallery[activeImage]}
                    alt={property.title}
                    className="w-full h-[420px] sm:h-[500px] object-cover"
                  />
                ) : (
                  <div className="w-full h-[420px] sm:h-[500px] flex items-center justify-center">
                    <svg
                      className="w-16 h-16 text-white/20"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                      />
                    </svg>
                  </div>
                )}

                <button
                  onClick={handleSaveProperty}
                  disabled={toggleSave.isPending}
                  aria-label={property.isSaved ? 'Remove from favorites' : 'Save to favorites'}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center transition hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF5E14]"
                >
                  <Heart
                    className={`w-5 h-5 transition ${property.isSaved ? 'fill-[#FF5E14] text-[#FF5E14]' : 'text-white'
                      }`}
                  />
                </button>
              </motion.div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-5 gap-2 mt-3">
                  {gallery.slice(0, 5).map((image, index) => (
                    <button
                      key={image + index}
                      onClick={() => setActiveImage(index)}
                      className={`relative rounded-lg overflow-hidden aspect-square border transition ${activeImage === index
                        ? 'border-[#FF5E14] ring-1 ring-[#FF5E14]'
                        : 'border-white/10 hover:border-white/30'
                        }`}
                    >
                      <img
                        src={image}
                        alt={`${property.title} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {activeImage === index && (
                        <div className="absolute inset-0 bg-[#FF5E14]/10" />
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* -------------------- TABS -------------------- */}
              <div ref={tabsRef} className="mt-10">
                <div className="flex gap-6 border-b border-white/10">
                  {TABS.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`relative pb-3 text-sm font-medium tracking-wide transition ${activeTab === tab.key ? 'text-white' : 'text-[#A39A93] hover:text-white'
                        }`}
                    >
                      {tab.label}
                      {activeTab === tab.key && (
                        <motion.div
                          layoutId="tab-underline"
                          className="absolute -bottom-px left-0 right-0 h-[2px] bg-[#FF5E14]"
                        />
                      )}
                    </button>
                  ))}
                </div>

                <div className="py-6">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                    >
                      {activeTab === 'overview' && (
                        <p className="text-[#A39A93] leading-relaxed text-[15px]">
                          {property.description}
                        </p>
                      )}

                      {activeTab === 'features' && (
                        <>
                          {featureEntries.length ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {featureEntries.map(([key]) => (
                                <div
                                  key={key}
                                  className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2.5"
                                >
                                  <Check className="w-4 h-4 text-[#FF5E14] shrink-0" />
                                  <span className="text-sm text-white/80 capitalize">{key}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-[#A39A93]">No features listed yet.</p>
                          )}
                        </>
                      )}

                      {activeTab === 'amenities' && (
                        <>
                          {property.amenities && property.amenities.length ? (
                            <div className="flex flex-wrap gap-2">
                              {property.amenities.map((amenity: string) => (
                                <span
                                  key={amenity}
                                  className="px-3 py-1.5 text-sm rounded-full border border-white/10 bg-white/[0.03] text-white/80"
                                >
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-[#A39A93]">No amenities listed yet.</p>
                          )}
                        </>
                      )}

                      {activeTab === 'reviews' && (
                        <ReviewSection propertyId={property._id} />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* -------------------- STICKY DETAIL CARD -------------------- */}
            <div className="lg:sticky lg:top-28">
              <div className="rounded-2xl border border-white/10 bg-[#131313] p-6">
                <h1 className="text-2xl sm:text-3xl font-serif text-white leading-tight">
                  {property.title}
                </h1>
                <p className="text-sm text-[#A39A93] mt-2">
                  {property.address.street}, {property.address.city}, {property.address.state}{' '}
                  {property.address.zipCode}
                </p>

                <div className="flex items-end justify-between mt-5">
                  <div>
                    <div className="text-3xl font-serif text-[#FF5E14]">
                      {formatPrice(property.price)}
                    </div>
                  </div>
                  {property.averageRating && (
                    <div className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-[#FFB84D] fill-[#FFB84D]" />
                      <span className="text-sm font-medium text-white">
                        {property.averageRating.toFixed(1)}
                      </span>
                      <span className="text-xs text-[#A39A93]">
                        ({property.totalReviews})
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 mt-6 py-5 border-y border-white/10">
                  <div className="text-center">
                    <Bed className="w-4 h-4 mx-auto mb-1 text-[#FF5E14]" />
                    <div className="text-lg font-semibold text-white">{property.bedrooms}</div>
                    <div className="text-xs text-[#A39A93] uppercase tracking-wide">Beds</div>
                  </div>
                  <div className="text-center border-x border-white/10">
                    <Bath className="w-4 h-4 mx-auto mb-1 text-[#FF5E14]" />
                    <div className="text-lg font-semibold text-white">{property.bathrooms}</div>
                    <div className="text-xs text-[#A39A93] uppercase tracking-wide">Baths</div>
                  </div>
                  <div className="text-center">
                    <Ruler className="w-4 h-4 mx-auto mb-1 text-[#FF5E14]" />
                    <div className="text-lg font-semibold text-white">
                      {property.area.toLocaleString()}
                    </div>
                    <div className="text-xs text-[#A39A93] uppercase tracking-wide">Sq Ft</div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 mt-6">
                  <Button fullWidth onClick={handleSaveProperty} disabled={toggleSave.isPending}>
                    {property.isSaved ? 'Remove from Favorites' : 'Save to Favorites'}
                  </Button>
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={handleBuyNow}
                    disabled={property.status === 'SOLD' || isVendor}
                    title={isVendor ? 'Vendor accounts cannot purchase properties' : undefined}
                  >
                    {property.status === 'SOLD'
                      ? 'Sold'
                      : isVendor
                        ? 'Vendors Cannot Purchase'
                        : 'Buy Now'}
                  </Button>
                  {isVendor && property.status !== 'SOLD' && (
                    <p className="text-xs text-[#A39A93] text-center -mt-1">
                      Buying is only available for buyer accounts.
                    </p>
                  )}

                  {/* Only shown once the vendor has approved this user's
                      purchase of THIS property — same eligibility check
                      ReviewSection uses internally. */}
                  {eligibility?.eligible && (
                    <button
                      onClick={handleLeaveReview}
                      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-lg border border-[#FF5E14]/40 text-[#FF5E14] text-sm font-medium hover:bg-[#FF5E14]/10 transition-colors"
                    >
                      <MessageSquarePlus className="w-4 h-4" />
                      Leave a Review
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {showCheckout && !isVendor && (
        <CheckoutModal
          propertyId={property._id}
          propertyTitle={property.title}
          propertyPrice={property.price}
          onClose={() => setShowCheckout(false)}
        />
      )}
    </div>
  );
};

export default PropertyDetailsPage;