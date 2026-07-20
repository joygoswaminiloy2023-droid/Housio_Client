'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import { withAuth } from '@/components/shared/AuthContext';
import { propertiesApi } from '@/lib/services/api';
import { aiApi } from '@/lib/services/ai';
import { UploadCloud, X, AlertCircle, Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';

// Unified layout configuration utility
const cn = (...classes: (string | boolean | undefined)[]) => {
  return classes.filter(Boolean).join(' ');
};

const STEPS = ['Basic Info', 'Address', 'Amenities', 'Images'];

// Modern Custom Input Component with styling
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, icon, id, ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className="space-y-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-[#1A1A1A] uppercase tracking-wider"
          >
            {label}
          </label>
        )}
        <div className="relative group w-full">
          {icon && (
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400 group-focus-within:text-[#FF5E14] transition-colors">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full bg-[#F8F6F5] border-0 rounded-2xl px-4 py-3.5',
              'text-[#1A1A1A] font-medium text-base',
              'placeholder:text-[#B8A9A3] placeholder:font-normal',
              'focus:outline-none focus:ring-2 focus:ring-[#FF5E14]/30 focus:bg-white',
              'transition-all duration-300 ease-in-out',
              'hover:bg-white hover:shadow-sm',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error && 'ring-2 ring-red-400 bg-white',
              Boolean(icon) && 'pl-10',
              className
            )}
            {...props}
          />
          {error && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </div>
        {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
        {helperText && !error && (
          <p className="text-xs text-[#B8A9A3] font-light">{helperText}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

const AddPropertyPage: React.FC = () => {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    propertyType: 'Apartment',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    amenities: [] as string[],
    images: [] as string[],
  });

  // ---- Scroll-spy step indicator ----
  const [activeStep, setActiveStep] = useState(0);

  const basicInfoRef = React.useRef<HTMLElement>(null);
  const addressRef = React.useRef<HTMLElement>(null);
  const amenitiesRef = React.useRef<HTMLElement>(null);
  const imagesRef = React.useRef<HTMLElement>(null);
  const sectionRefs = [basicInfoRef, addressRef, amenitiesRef, imagesRef];

  // Tracks which section is currently scrolled into view and updates the
  // step indicator accordingly.
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const index = sectionRefs.findIndex(
            (ref) => ref.current === visible[0].target
          );
          if (index !== -1) setActiveStep(index);
        }
      },
      {
        root: null,
        rootMargin: '-15% 0px -70% 0px',
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    sectionRefs.forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToStep = (index: number) => {
    sectionRefs[index].current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // Fixed: now goes through the shared propertiesApi.createJSON, which
  // correctly points at NEXT_PUBLIC_API_URL and uses the right
  // localStorage token key ('accessToken'), plus gets auto-refresh on 401.
  // Now also fires a toast so the vendor knows the listing was submitted
  // and is awaiting admin approval before it goes live.
  const createProperty = useMutation({
    mutationFn: (data: any) => propertiesApi.createJSON(data),
    onSuccess: () => {
      toast.success('Property submitted! It will go live once an admin approves it.');
      router.push('/dashboard/vendor');
    },
    onError: (err: any) => {
      const message = err?.message || 'Something went wrong. Please try again.';
      setFormError(message);
      toast.error(message);
    },
  });

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleAmenity = (amenity: string) => {
    setFormData(prev => {
      const amenities = prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity];

      return {
        ...prev,
        amenities
      };
    });
  };

  const addImageUrl = () => {
    if (imageUrl.trim()) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, imageUrl.trim()]
      }));
      setImageUrl('');
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  // Minimum fields needed for a useful AI description. Doesn't require
  // every field (e.g. images) — just enough for the AI to write something
  // grounded rather than generic filler.
  const canGenerateDescription =
    formData.title.trim() &&
    formData.price &&
    formData.bedrooms &&
    formData.bathrooms &&
    formData.area &&
    formData.city.trim();

  const handleGenerateDescription = async () => {
    if (!canGenerateDescription || isGeneratingDescription) return;

    setIsGeneratingDescription(true);
    try {
      const addressString = [formData.street, formData.city, formData.state, formData.country]
        .filter(Boolean)
        .join(', ');

      const response = await aiApi.generateDescription({
        title: formData.title.trim(),
        address: addressString,
        price: Number(formData.price),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        sqft: Number(formData.area),
        propertyType: formData.propertyType,
        amenities: formData.amenities,
        features: formData.amenities, // no separate features UI in this form yet
      });

      if (response.description) {
        setFormData((prev) => ({ ...prev, description: response.description }));
        toast.success('Description generated — feel free to tweak it before submitting.');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Could not generate a description right now.');
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validate required fields
    const requiredFields = ['title', 'description', 'price', 'bedrooms', 'bathrooms', 'area', 'propertyType'];
    const missingFields = requiredFields.filter(field => {
      const value = formData[field as keyof typeof formData];
      return !value || value === '' || value === '0';
    });

    // Check address fields
    const addressFields = ['street', 'city', 'state', 'zipCode', 'country'];
    const missingAddressFields = addressFields.filter(
      field => !formData[field as keyof typeof formData]
    );

    if (missingFields.length > 0 || missingAddressFields.length > 0) {
      setFormError(`Missing required fields: ${[...missingFields, ...missingAddressFields].join(', ')}`);
      return;
    }

    if (formData.images.length === 0) {
      setFormError('Please add at least one image URL.');
      return;
    }

    // Prepare the data to match server expectations
    const propertyData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms),
      area: Number(formData.area),
      address: {
        street: formData.street.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        zipCode: formData.zipCode.trim(),
        country: formData.country.trim() || 'United States'
      },
      propertyType: formData.propertyType,
      amenities: formData.amenities,
      images: formData.images
    };

    console.log('Sending property data:', propertyData);
    createProperty.mutate(propertyData);
  };

  const availableAmenities = [
    'Parking', 'Gym', 'Pool', 'Garden', 'Security',
    'Elevator', 'Balcony', 'Air Conditioning', 'Furnished',
    'Pet Friendly', 'Swimming Pool', 'Garage', 'Fireplace',
    'Walk-in Closet', 'Smart Home', 'Solar Panels',
    'Ocean View', 'City View', 'Terrace', 'Sauna',
    'Wine Cellar', 'Home Theater', 'Library', 'Study Room'
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F7]">
      <SidebarDashboard />

      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
        <div className="w-full max-w-6xl mx-auto space-y-8">

          {/* Header */}
          <div className="flex flex-col gap-2 border-l-4 border-[#FF5E14] pl-4 py-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A1A1A] tracking-tight">
              Add New Property
            </h1>
            <p className="text-[#89726B] text-sm sm:text-base lg:text-lg">
              List a new property on the Luxe AI platform
            </p>
          </div>

          {/* Navigation Progress Bar — now reflects real scroll position
              and is clickable to jump to a section */}
          <div className="flex flex-wrap items-center gap-y-4 gap-x-2 sm:gap-4 border-b border-[#E8E0DD] pb-6 px-2">
            {STEPS.map((step, index) => (
              <div key={step} className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => scrollToStep(index)}
                  className={cn(
                    'w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold shrink-0 transition-colors cursor-pointer',
                    index === activeStep
                      ? 'bg-[#FF5E14] text-white'
                      : 'bg-[#F0EBE9] text-[#89726B] hover:bg-[#E8E0DD]'
                  )}
                >
                  {index + 1}
                </button>
                <button
                  type="button"
                  onClick={() => scrollToStep(index)}
                  className={cn(
                    'text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer',
                    index === activeStep ? 'text-[#1A1A1A]' : 'text-[#B8A9A3]'
                  )}
                >
                  {step}
                </button>
                {index < 3 && (
                  <div className="w-6 sm:w-12 h-px bg-[#E8E0DD] mx-1 sm:mx-2 hidden xs:block"></div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 items-start">
            {/* Main Information Entry Fields */}
            <div className="xl:col-span-2 space-y-6 lg:space-y-8">

              {formError && (
                <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700">{formError}</p>
                </div>
              )}

              {/* Basic Details Section */}
              <section
                ref={basicInfoRef}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow space-y-5"
              >
                <div className="flex items-start gap-3 mb-2">
                  <div className="p-2 bg-[#FF5E14]/10 rounded-xl shrink-0">
                    <UploadCloud className="w-5 h-5 text-[#FF5E14]" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#1A1A1A]">Basic Information</h2>
                    <p className="text-xs sm:text-sm text-[#89726B]">The essentials buyers see first.</p>
                  </div>
                </div>

                <Input
                  label="Property Title"
                  value={formData.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  placeholder="Luxury Penthouse with Panoramic Views"
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <Input
                    label="Price ($)"
                    type="number"
                    min="0"
                    value={formData.price}
                    onChange={(e) => handleFieldChange('price', e.target.value)}
                    placeholder="1250000"
                    required
                  />
                  <Input
                    label="Area (sq ft)"
                    type="number"
                    min="0"
                    value={formData.area}
                    onChange={(e) => handleFieldChange('area', e.target.value)}
                    placeholder="2850"
                    required
                  />
                  <Input
                    label="Bedrooms"
                    type="number"
                    min="0"
                    value={formData.bedrooms}
                    onChange={(e) => handleFieldChange('bedrooms', e.target.value)}
                    placeholder="4"
                    required
                  />
                  <Input
                    label="Bathrooms"
                    type="number"
                    min="0"
                    step="0.5"
                    value={formData.bathrooms}
                    onChange={(e) => handleFieldChange('bathrooms', e.target.value)}
                    placeholder="3.5"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="block text-xs font-semibold text-[#1A1A1A] uppercase tracking-wider">
                      Description
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateDescription}
                      disabled={!canGenerateDescription || isGeneratingDescription}
                      title={
                        !canGenerateDescription
                          ? 'Fill in title, price, area, bedrooms, bathrooms, and city first'
                          : undefined
                      }
                      className={cn(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all',
                        canGenerateDescription && !isGeneratingDescription
                          ? 'bg-[#FF5E14]/10 text-[#FF5E14] hover:bg-[#FF5E14]/20 cursor-pointer'
                          : 'bg-[#F0EBE9] text-[#B8A9A3] cursor-not-allowed'
                      )}
                    >
                      {isGeneratingDescription ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          Generate with AI
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleFieldChange('description', e.target.value)}
                    placeholder="Describe your property in clear detail... or fill in the fields above and let AI draft one for you."
                    className="w-full bg-[#F8F6F5] border-0 rounded-2xl px-4 py-3.5 text-[#1A1A1A] font-medium text-base placeholder:text-[#B8A9A3] placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#FF5E14]/30 focus:bg-white transition-all duration-300 h-32 resize-none"
                    required
                  />
                </div>
              </section>

              {/* Geographic Address Data Section */}
              <section
                ref={addressRef}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow space-y-5"
              >
                <div className="flex items-start gap-3 mb-2">
                  <div className="p-2 bg-[#FF5E14]/10 rounded-xl shrink-0">
                    <svg className="w-5 h-5 text-[#FF5E14]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#1A1A1A]">Location Address</h2>
                    <p className="text-xs sm:text-sm text-[#89726B]">Where the property is located.</p>
                  </div>
                </div>

                <Input
                  label="Street Address"
                  value={formData.street}
                  onChange={(e) => handleFieldChange('street', e.target.value)}
                  placeholder="432 Park Avenue South"
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <Input
                    label="City"
                    value={formData.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    placeholder="New York"
                    required
                  />
                  <Input
                    label="State"
                    value={formData.state}
                    onChange={(e) => handleFieldChange('state', e.target.value)}
                    placeholder="NY"
                    required
                  />
                  <Input
                    label="ZIP Code"
                    value={formData.zipCode}
                    onChange={(e) => handleFieldChange('zipCode', e.target.value)}
                    placeholder="10016"
                    required
                  />
                  <Input
                    label="Country"
                    value={formData.country}
                    onChange={(e) => handleFieldChange('country', e.target.value)}
                    placeholder="United States"
                    required
                  />
                </div>
              </section>

              {/* AMENITIES SECTION */}
              <section
                ref={amenitiesRef}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-3 mb-6">
                  <div className="p-2 bg-[#FF5E14]/10 rounded-xl shrink-0">
                    <svg className="w-5 h-5 text-[#FF5E14]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#1A1A1A]">Property Amenities</h2>
                    <p className="text-xs sm:text-sm text-[#89726B]">Select all amenities this property offers</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {availableAmenities.map((amenity) => (
                    <label
                      key={amenity}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 border',
                        formData.amenities.includes(amenity)
                          ? 'bg-[#FF5E14]/10 border-[#FF5E14] text-[#FF5E14]'
                          : 'bg-[#F8F6F5] border-[#E8E0DD] text-[#1A1A1A] hover:bg-[#F0EBE9]'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={() => toggleAmenity(amenity)}
                        className="w-4 h-4 accent-[#FF5E14] cursor-pointer"
                      />
                      <span className="text-sm font-medium">{amenity}</span>
                    </label>
                  ))}
                </div>

                {formData.amenities.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-[#E8E0DD]">
                    <p className="text-sm text-[#89726B]">
                      Selected amenities: <span className="font-semibold text-[#1A1A1A]">{formData.amenities.length}</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {formData.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="px-2.5 py-1 bg-[#FF5E14]/10 text-[#FF5E14] rounded-lg text-xs font-medium"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* IMAGE URL SECTION */}
              <section
                ref={imagesRef}
                className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-3 mb-6">
                  <div className="p-2 bg-[#FF5E14]/10 rounded-xl shrink-0">
                    <svg className="w-5 h-5 text-[#FF5E14]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-[#1A1A1A]">Property Images</h2>
                    <p className="text-xs sm:text-sm text-[#89726B]">Add image URLs for your property</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-3">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Enter image URL (e.g., https://example.com/image.jpg)"
                      className="flex-1 px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl text-[#1A1A1A] placeholder:text-[#B8A9A3] focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={addImageUrl}
                      className="px-6 py-3 bg-[#FF5E14] text-white rounded-xl font-medium hover:bg-[#E54D00] transition-all whitespace-nowrap flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add URL
                    </button>
                  </div>

                  {formData.images.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-4">
                      {formData.images.map((url, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={url}
                            alt={`Property ${index + 1}`}
                            className="w-full h-32 object-cover rounded-xl border border-[#E8E0DD]"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Invalid+URL';
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {formData.images.length === 0 && (
                    <div className="text-center py-8 bg-[#F8F6F5] rounded-xl border-2 border-dashed border-[#E8E0DD]">
                      <p className="text-[#89726B] text-sm">No images added yet. Add image URLs above.</p>
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Sticky/Floating Sidebar Layout */}
            <div className="space-y-6 w-full">

              {/* Property Type Selector */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-xs sm:text-sm font-bold text-[#1A1A1A] uppercase tracking-wider mb-4">
                  Property Type
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {['House', 'Apartment', 'Villa', 'Condo', 'Penthouse', 'Studio'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={cn(
                        'px-3 py-3 rounded-2xl text-xs sm:text-sm font-medium transition-all duration-200 text-center truncate',
                        formData.propertyType === type
                          ? 'bg-[#FF5E14] text-white shadow-lg shadow-[#FF5E14]/20 scale-[1.02]'
                          : 'bg-[#F8F6F5] text-[#1A1A1A] hover:bg-[#F0EBE9]'
                      )}
                      onClick={() => handleFieldChange('propertyType', type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Amenities Summary */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-xs sm:text-sm font-bold text-[#1A1A1A] uppercase tracking-wider mb-4">
                  Selected Amenities
                </h3>
                {formData.amenities.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {formData.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="px-2.5 py-1 bg-[#FF5E14]/10 text-[#FF5E14] rounded-lg text-xs font-medium"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#89726B]">No amenities selected</p>
                )}
              </div>

              {/* Image Count */}
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow">
                <h3 className="text-xs sm:text-sm font-bold text-[#1A1A1A] uppercase tracking-wider mb-4">
                  Images
                </h3>
                <p className="text-sm text-[#89726B]">
                  {formData.images.length} image{formData.images.length !== 1 ? 's' : ''} added
                </p>
              </div>

              {/* Quick Stats */}
              <div className="bg-gradient-to-br from-[#FF5E14] to-[#E54D00] rounded-3xl p-5 sm:p-6 text-white shadow-lg shadow-[#FF5E14]/20">
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider opacity-85 mb-4">
                  Quick Stats
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center border-b border-white/10 pb-2.5">
                    <span className="opacity-80">Status</span>
                    <span className="font-semibold bg-white/20 px-2.5 py-0.5 rounded-full text-xs">
                      Pending
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/10 pb-2.5">
                    <span className="opacity-80">Type</span>
                    <span className="font-semibold truncate max-w-[100px]">{formData.propertyType}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/10 pb-2.5">
                    <span className="opacity-80">Amenities</span>
                    <span className="font-semibold">{formData.amenities.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="opacity-80">Images</span>
                    <span className="font-semibold">{formData.images.length}</span>
                  </div>
                </div>
              </div>

              {/* Submit Controls */}
              <div className="flex flex-col gap-3">
                <button
                  type="submit"
                  disabled={createProperty.isPending}
                  className="w-full py-4 bg-[#FF5E14] text-white rounded-2xl font-semibold hover:bg-[#E54D00] transition-all shadow-lg shadow-[#FF5E14]/20 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {createProperty.isPending ? 'Publishing Asset...' : 'Add Property'}
                </button>
                <button
                  type="button"
                  onClick={() => router.back()}
                  disabled={createProperty.isPending}
                  className="w-full py-4 bg-[#F8F6F5] text-[#1A1A1A] rounded-2xl font-medium hover:bg-[#F0EBE9] transition-all active:scale-[0.99] disabled:opacity-50 text-center"
                >
                  Cancel Creation
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default withAuth(AddPropertyPage, ['VENDOR', 'ADMIN']);