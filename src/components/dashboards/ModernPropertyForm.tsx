/* =========================================
   LUXE AI REAL ESTATE - MODERN PROPERTY FORM
   FIXED: Added amenities section with checkboxes
   FIXED: Image URL input instead of file upload
   ========================================= */

import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

interface PropertyFormData {
    title: string;
    description: string;
    price: string;
    bedrooms: string;
    bathrooms: string;
    area: string;
    address: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
    propertyType: string;
    amenities: string[];
    images: string[];
}

const ModernPropertyForm = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [imageUrl, setImageUrl] = useState('');
    const [formData, setFormData] = useState<PropertyFormData>({
        title: '',
        description: '',
        price: '',
        bedrooms: '',
        bathrooms: '',
        area: '',
        address: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: 'United States'
        },
        propertyType: 'Apartment',
        amenities: [],
        images: []
    });

    const handleChange = (field: string, value: string) => {
        if (field.startsWith('address.')) {
            const addressField = field.split('.')[1];
            setFormData(prev => ({
                ...prev,
                address: {
                    ...prev.address,
                    [addressField]: value
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validate required fields
            const requiredFields = ['title', 'description', 'price', 'bedrooms', 'bathrooms', 'area', 'propertyType'];
            const missingFields = requiredFields.filter(field => {
                const value = formData[field as keyof PropertyFormData];
                return !value || value === '' || value === '0';
            });

            // Check address fields
            const addressFields = ['street', 'city', 'state', 'zipCode', 'country'];
            const missingAddressFields = addressFields.filter(
                field => !formData.address[field as keyof typeof formData.address]
            );

            if (missingFields.length > 0 || missingAddressFields.length > 0) {
                toast.error(`Missing required fields: ${[...missingFields, ...missingAddressFields].join(', ')}`);
                setLoading(false);
                return;
            }

            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please login first');
                setLoading(false);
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
                    street: formData.address.street.trim(),
                    city: formData.address.city.trim(),
                    state: formData.address.state.trim(),
                    zipCode: formData.address.zipCode.trim(),
                    country: formData.address.country.trim() || 'United States'
                },
                propertyType: formData.propertyType,
                amenities: formData.amenities || [],
                images: formData.images || []
            };

            console.log('Sending property data:', propertyData);

            const response = await fetch('/api/properties', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(propertyData)
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 400) {
                    toast.error(data.message || 'Please fill in all required fields correctly');
                } else if (response.status === 401) {
                    toast.error('Please login again');
                    router.push('/login');
                } else if (response.status === 403) {
                    toast.error('Only vendors can create properties');
                } else {
                    toast.error(data.message || 'Failed to create property');
                }
                setLoading(false);
                return;
            }

            toast.success('Property created successfully!');
            router.push('/properties');
        } catch (error) {
            console.error('Error creating property:', error);
            toast.error('Failed to create property');
        } finally {
            setLoading(false);
        }
    };

    const availableAmenities = [
        'Parking', 'Gym', 'Pool', 'Garden', 'Security',
        'Elevator', 'Balcony', 'Air Conditioning', 'Furnished',
        'Pet Friendly', 'Swimming Pool', 'Garage', 'Fireplace',
        'Walk-in Closet', 'Smart Home', 'Solar Panels',
        'Ocean View', 'City View', 'Terrace', 'Sauna'
    ];

    return (
        <form onSubmit={handleSubmit} className="w-full min-h-screen bg-gradient-to-br from-[#FAF8F7] via-white to-[#F5F0EE] p-4 sm:p-6 lg:p-8 box-border">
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

                {/* Responsive Progress Steps */}
                <div className="flex flex-wrap items-center gap-y-4 gap-x-2 sm:gap-4 border-b border-[#E8E0DD] pb-6 px-2">
                    {['Basic Info', 'Address', 'Amenities', 'Images', 'Submit'].map((step, index) => (
                        <div key={step} className="flex items-center gap-2 sm:gap-3">
                            <div className={cn(
                                'w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-semibold shrink-0',
                                index === 0
                                    ? 'bg-[#FF5E14] text-white'
                                    : 'bg-[#F0EBE9] text-[#89726B]'
                            )}>
                                {index + 1}
                            </div>
                            <span className={cn(
                                'text-xs sm:text-sm font-medium whitespace-nowrap',
                                index === 0 ? 'text-[#1A1A1A]' : 'text-[#B8A9A3]'
                            )}>
                                {step}
                            </span>
                            {index < 4 && (
                                <div className="w-6 sm:w-12 h-px bg-[#E8E0DD] mx-1 sm:mx-2 hidden xs:block"></div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 items-start">
                    {/* Main Form Area */}
                    <div className="xl:col-span-2 space-y-6 lg:space-y-8">
                        {/* Basic Information Section */}
                        <section className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-3 mb-6">
                                <div className="p-2 bg-[#FF5E14]/10 rounded-xl shrink-0">
                                    <svg className="w-5 h-5 text-[#FF5E14]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-lg sm:text-xl font-bold text-[#1A1A1A]">Basic Information</h2>
                                    <p className="text-xs sm:text-sm text-[#89726B]">The essentials buyers see first.</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                <div className="sm:col-span-2">
                                    <div>
                                        <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                            Property Title *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => handleChange('title', e.target.value)}
                                            placeholder="Enter a captivating title"
                                            className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                            required
                                        />
                                        <p className="text-xs text-[#89726B] mt-1.5">A compelling title attracts more buyers</p>
                                    </div>
                                </div>

                                <div className="sm:col-span-2">
                                    <div>
                                        <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                            Description *
                                        </label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => handleChange('description', e.target.value)}
                                            placeholder="Describe your property in detail..."
                                            rows={4}
                                            className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all resize-none"
                                            required
                                        />
                                        <p className="text-xs text-[#89726B] mt-1.5">Highlight unique features and selling points</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                        Price ($) *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.price}
                                        onChange={(e) => handleChange('price', e.target.value)}
                                        placeholder="0"
                                        className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                        Area (sq ft) *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.area}
                                        onChange={(e) => handleChange('area', e.target.value)}
                                        placeholder="0"
                                        className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                        Bedrooms *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.bedrooms}
                                        onChange={(e) => handleChange('bedrooms', e.target.value)}
                                        placeholder="0"
                                        className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                        Bathrooms *
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.bathrooms}
                                        onChange={(e) => handleChange('bathrooms', e.target.value)}
                                        placeholder="0"
                                        className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                        required
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Address Section */}
                        <section className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-3 mb-6">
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

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                        Street Address *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.address.street}
                                        onChange={(e) => handleChange('address.street', e.target.value)}
                                        placeholder="Enter street address"
                                        className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                        City *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.address.city}
                                        onChange={(e) => handleChange('address.city', e.target.value)}
                                        placeholder="Enter city"
                                        className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                        State *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.address.state}
                                        onChange={(e) => handleChange('address.state', e.target.value)}
                                        placeholder="Enter state"
                                        className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                        ZIP Code *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.address.zipCode}
                                        onChange={(e) => handleChange('address.zipCode', e.target.value)}
                                        placeholder="Enter ZIP code"
                                        className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1.5">
                                        Country *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.address.country}
                                        onChange={(e) => handleChange('address.country', e.target.value)}
                                        placeholder="Enter country"
                                        className="w-full px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                        required
                                    />
                                </div>
                            </div>
                        </section>

                        {/* AMENITIES SECTION - NOW VISIBLE */}
                        <section className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow">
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

                            {/* Selected amenities display */}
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

                        {/* IMAGES SECTION - URL INPUT INSTEAD OF FILE UPLOAD */}
                        <section className="bg-white/80 backdrop-blur-sm rounded-3xl p-5 sm:p-8 shadow-sm hover:shadow-md transition-shadow">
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
                                        className="flex-1 px-4 py-3 bg-[#F8F6F5] border border-[#E8E0DD] rounded-xl focus:outline-none focus:border-[#FF5E14] focus:ring-2 focus:ring-[#FF5E14]/20 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={addImageUrl}
                                        className="px-6 py-3 bg-[#FF5E14] text-white rounded-xl font-medium hover:bg-[#E54D00] transition-all whitespace-nowrap"
                                    >
                                        Add URL
                                    </button>
                                </div>

                                {/* Display added images */}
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
                                                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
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

                    {/* Sidebar */}
                    <div className="space-y-6 w-full">
                        {/* Property Type Quick Select */}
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
                                            'px-3 py-2.5 rounded-2xl text-xs sm:text-sm font-medium transition-all duration-200 text-center truncate',
                                            formData.propertyType === type
                                                ? 'bg-[#FF5E14] text-white shadow-lg shadow-[#FF5E14]/20 scale-[1.02]'
                                                : 'bg-[#F8F6F5] text-[#1A1A1A] hover:bg-[#F0EBE9] hover:scale-[1.01]'
                                        )}
                                        onClick={() => handleChange('propertyType', type)}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Amenities Summary */}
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

                        {/* Quick Stats Card */}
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

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 bg-[#FF5E14] text-white rounded-2xl font-semibold hover:bg-[#E54D00] transition-all shadow-lg shadow-[#FF5E14]/20 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Creating...' : 'Add Property'}
                            </button>
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="w-full py-3.5 bg-[#F8F6F5] text-[#1A1A1A] rounded-2xl font-medium hover:bg-[#F0EBE9] transition-all active:scale-[0.99]"
                            >
                                Cancel Creation
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
};

export default ModernPropertyForm;