'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
    FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock,
    FaFacebook, FaTwitter, FaInstagram, FaLinkedinIn
} from 'react-icons/fa';
import { IoSend } from 'react-icons/io5';
import { MdCheck, MdErrorOutline } from 'react-icons/md';
import FadeIn from '@/components/animations/FadeIn';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

// Dynamically import the map layer with SSR disabled
const ContactMap = dynamic(() => import('@/components/ContactMap'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full min-h-[400px] lg:min-h-full bg-stone-100 flex items-center justify-center rounded-3xl animate-pulse">
            <p className="text-sm text-stone-400 font-medium">Loading interactive map...</p>
        </div>
    )
});

const ContactPage = () => {
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const position: [number, number] = [40.7614, -73.9776];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus({ type: null, message: '' });

        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setStatus({ type: 'success', message: 'Thank you! Your message has been sent successfully.' });
            setFormData({ name: '', email: '', subject: '', message: '' });
        }, 1800);
    };

    const contactDetails = [
        { icon: <FaMapMarkerAlt />, title: "Our Office", detail: "123 Luxury Avenue, New York, NY 10001", link: "https://maps.google.com" },
        { icon: <FaPhone />, title: "Call Us", detail: "+1 (555) 019-2834", link: "tel:+15550192834" },
        { icon: <FaEnvelope />, title: "Email Us", detail: "hello@luxeai.com", link: "mailto:hello@luxeai.com" },
        { icon: <FaClock />, title: "Working Hours", detail: "Mon - Fri: 9:00 AM - 6:00 PM", link: null },
    ];

    return (
        <>
            <Navbar></Navbar>
            <div className="min-h-screen bg-gradient-to-b from-[#FAF8F7] to-[#F5F0EE] text-[#1A1A1A] py-16 md:py-24 selection:bg-[#FF5E14]/10 selection:text-[#FF5E14]">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">

                    {/* Header Section */}
                    <div className="text-center max-w-3xl mx-auto mb-16 md:mb-24">
                        <motion.span
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-xs font-bold tracking-widest text-[#FF5E14] uppercase bg-[#FF5E14]/5 px-4 py-2 rounded-full"
                        >
                            Get In Touch
                        </motion.span>
                        <motion.h1
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-4xl md:text-5xl lg:text-6xl font-serif font-light tracking-tight mt-6 mb-6"
                        >
                            Let's start a <span className="font-normal italic text-[#FF5E14]">conversation</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-base md:text-lg text-[#89726B] font-light leading-relaxed"
                        >
                            Whether you are looking to purchase your dream home, invest in premium portfolios, or just want to grab a coffee—we are ready to guide you.
                        </motion.p>
                    </div>

                    {/* Main Split Interface */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">

                        {/* Left Column: Form Card */}
                        <div className="lg:col-span-7 bg-white/70 backdrop-blur-md rounded-3xl p-8 md:p-12 border border-white/60 shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col justify-between">
                            <div>
                                <h2 className="text-2xl font-serif font-medium mb-2">Send us a Message</h2>
                                <p className="text-sm text-[#89726B] font-light mb-8">Expect a detailed response within 24 business hours.</p>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div className="relative group">
                                            <input
                                                type="text"
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full bg-stone-50/50 border border-stone-200 focus:border-[#FF5E14] focus:bg-white rounded-xl px-4 py-3 text-sm transition-all duration-300 outline-none placeholder:text-stone-400"
                                                placeholder="Your Name"
                                            />
                                        </div>
                                        <div className="relative group">
                                            <input
                                                type="email"
                                                required
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full bg-stone-50/50 border border-stone-200 focus:border-[#FF5E14] focus:bg-white rounded-xl px-4 py-3 text-sm transition-all duration-300 outline-none placeholder:text-stone-400"
                                                placeholder="Email Address"
                                            />
                                        </div>
                                    </div>

                                    <div className="relative group">
                                        <input
                                            type="text"
                                            required
                                            value={formData.subject}
                                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                            className="w-full bg-stone-50/50 border border-stone-200 focus:border-[#FF5E14] focus:bg-white rounded-xl px-4 py-3 text-sm transition-all duration-300 outline-none placeholder:text-stone-400"
                                            placeholder="Subject Context"
                                        />
                                    </div>

                                    <div className="relative group">
                                        <textarea
                                            rows={5}
                                            required
                                            value={formData.message}
                                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                            className="w-full bg-stone-50/50 border border-stone-200 focus:border-[#FF5E14] focus:bg-white rounded-xl px-4 py-3 text-sm transition-all duration-300 outline-none resize-none placeholder:text-stone-400"
                                            placeholder="Tell us about your requirements..."
                                        />
                                    </div>

                                    {/* Status Notifications */}
                                    <AnimatePresence mode="wait">
                                        {status.type && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className={`flex items-center gap-3 p-4 rounded-xl text-sm ${status.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}
                                            >
                                                {status.type === 'success' ? <MdCheck className="w-5 h-5 text-emerald-600 shrink-0" /> : <MdErrorOutline className="w-5 h-5 text-rose-600 shrink-0" />}
                                                <p>{status.message}</p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full sm:w-auto bg-[#1A1A1A] hover:bg-[#FF5E14] disabled:bg-stone-400 text-white font-medium text-sm rounded-xl px-8 py-4 transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-[#FF5E14]/20 flex items-center justify-center gap-2 group"
                                    >
                                        {isSubmitting ? (
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                <span>Send Message</span>
                                                <IoSend className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-0.5" />
                                            </>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Right Column: Contact Details & Leaflet Map Context */}
                        <div className="lg:col-span-5 flex flex-col gap-6">

                            {/* Info Cards Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {contactDetails.map((item, index) => {
                                    const CardWrapper = item.link ? 'a' : 'div';
                                    return (
                                        <CardWrapper
                                            key={index}
                                            href={item.link || undefined}
                                            target={item.link ? "_blank" : undefined}
                                            rel={item.link ? "noopener noreferrer" : undefined}
                                            className={`p-5 bg-white rounded-2xl border border-stone-100 flex items-start gap-4 transition-all duration-200 ${item.link ? 'hover:border-[#FF5E14]/30 hover:shadow-sm group/card' : ''}`}
                                        >
                                            <div className="w-10 h-10 bg-[#FF5E14]/5 rounded-xl flex items-center justify-center text-[#FF5E14] text-lg shrink-0 group-hover/card:bg-[#FF5E14] group-hover/card:text-white transition-colors duration-200">
                                                {item.icon}
                                            </div>
                                            <div>
                                                <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider">{item.title}</h4>
                                                <p className="text-sm font-medium text-[#1A1A1A] mt-1 leading-snug">{item.detail}</p>
                                            </div>
                                        </CardWrapper>
                                    );
                                })}
                            </div>

                            {/* Interactive Map Box */}
                            <div className="flex-1 min-h-[400px] lg:min-h-0 relative bg-white border border-stone-100 p-3 rounded-3xl overflow-hidden shadow-sm">
                                <div className="w-full h-full rounded-2xl overflow-hidden relative">
                                    <ContactMap position={position} />
                                </div>
                            </div>

                            {/* Social Links Row */}
                            <div className="bg-white rounded-2xl p-5 border border-stone-100 flex items-center justify-between">
                                <span className="text-sm font-light text-[#89726B]">Follow our updates</span>
                                <div className="flex gap-2">
                                    {[
                                        { icon: <FaFacebook />, href: "#" },
                                        { icon: <FaTwitter />, href: "#" },
                                        { icon: <FaInstagram />, href: "#" },
                                        { icon: <FaLinkedinIn />, href: "#" }
                                    ].map((soc, idx) => (
                                        <Link
                                            key={idx}
                                            href={soc.href}
                                            className="w-9 h-9 border border-stone-200 rounded-xl flex items-center justify-center text-sm text-stone-600 hover:text-[#FF5E14] hover:border-[#FF5E14] transition-all duration-200"
                                        >
                                            {soc.icon}
                                        </Link>
                                    ))}
                                </div>
                            </div>

                        </div>
                    </div>

                </div>

                {/* Global Leaflet Scoping */}
                <style jsx global>{`
                .leaflet-container {
                    font-family: inherit;
                }
                .leaflet-popup-content-wrapper { 
                    border-radius: 1.25rem !important; 
                    padding: 4px !important;
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05) !important;
                }
                .leaflet-popup-tip { background: white !important; }
                .leaflet-control-zoom { 
                    border-radius: 0.75rem !important; 
                    overflow: hidden; 
                    border: 1px solid rgba(0,0,0,0.05) !important; 
                    box-shadow: none !important;
                }
                .leaflet-control-zoom a { 
                    background: white !important; 
                    color: #1A1A1A !important; 
                    width: 32px !important; 
                    height: 32px !important; 
                    line-height: 32px !important;
                    transition: all 0.2s;
                }
                .leaflet-control-zoom a:hover { background: #F5F0EE !important; color: #FF5E14 !important; }
                .custom-marker { background: transparent; border: none; }
            `}</style>
            </div>
            <Footer></Footer>
        </>
    );
};

export default ContactPage;