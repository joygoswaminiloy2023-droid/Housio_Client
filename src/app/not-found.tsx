'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, Search } from 'lucide-react';

const NotFoundPage = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth - 0.5) * 20,
                y: (e.clientY / window.innerHeight - 0.5) * 20
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#FAF8F7] via-white to-[#F5F0EE] flex items-center justify-center p-4 overflow-hidden relative">
            {/* Animated background particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(50)].map((_, i) => {
                    // vw/vh strings instead of window.innerWidth/innerHeight — these work
                    // identically but don't need the `window` object, so they're safe
                    // to compute during server-side rendering (no more crash).
                    const startX = `${Math.random() * 100}vw`;
                    const startY = `${Math.random() * 100}vh`;
                    const endX = `${Math.random() * 100}vw`;
                    const endY = `${Math.random() * 100}vh`;

                    return (
                        <motion.div
                            key={i}
                            className="absolute w-1 h-1 bg-[#FF5E14]/10 rounded-full"
                            initial={{
                                x: startX,
                                y: startY,
                                scale: 0
                            }}
                            animate={{
                                x: endX,
                                y: endY,
                                scale: [0, 1, 0],
                                opacity: [0, 0.5, 0]
                            }}
                            transition={{
                                duration: Math.random() * 10 + 5,
                                repeat: Infinity,
                                delay: Math.random() * 5
                            }}
                        />
                    );
                })}
            </div>

            <motion.div
                className="max-w-2xl w-full text-center relative z-10"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            >
                {/* Animated 404 Number */}
                <div className="relative mb-8">
                    <motion.div
                        className="text-[200px] font-bold leading-none text-[#FF5E14]/10 select-none"
                        animate={{
                            scale: [1, 1.05, 1],
                            rotate: [0, -2, 2, 0]
                        }}
                        transition={{
                            duration: 6,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        style={{
                            transform: `translate(${mousePosition.x * 0.02}px, ${mousePosition.y * 0.02}px)`
                        }}
                    >
                        404
                    </motion.div>

                    <motion.div
                        className="absolute inset-0 flex items-center justify-center"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                    >
                        <div className="relative">
                            <div className="w-32 h-32 bg-[#FF5E14]/10 rounded-full blur-3xl animate-pulse" />
                            <motion.div
                                className="absolute inset-0 flex items-center justify-center"
                                animate={{
                                    rotate: 360
                                }}
                                transition={{
                                    duration: 20,
                                    repeat: Infinity,
                                    ease: "linear"
                                }}
                            >
                                <div className="w-16 h-16 border-4 border-[#FF5E14]/30 rounded-full border-t-[#FF5E14]" />
                            </motion.div>
                        </div>
                    </motion.div>
                </div>

                {/* Error Message */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <h1 className="text-4xl md:text-5xl font-bold text-[#1A1A1A] mb-4">
                        Oops! Page Not Found
                    </h1>
                    <p className="text-[#89726B] text-lg md:text-xl mb-8 max-w-md mx-auto">
                        The property you're looking for seems to have been sold or moved to a different address.
                    </p>
                </motion.div>

                {/* Search Bar */}
                <motion.div
                    className="relative max-w-md mx-auto mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <div className="relative group">
                        <input
                            type="text"
                            placeholder="Search for properties..."
                            className="w-full px-6 py-4 pl-14 bg-white/80 backdrop-blur-sm border-2 border-[#E8E0DD] rounded-2xl focus:outline-none focus:border-[#FF5E14] focus:ring-4 focus:ring-[#FF5E14]/20 transition-all duration-300 shadow-lg text-[#1A1A1A]"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    window.location.href = `/properties?search=${encodeURIComponent((e.target as HTMLInputElement).value)}`;
                                }
                            }}
                        />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-[#89726B] group-focus-within:text-[#FF5E14] transition-colors" />
                    </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                >
                    <Link
                        href="/"
                        className="group flex items-center gap-3 px-8 py-4 bg-[#FF5E14] text-white rounded-2xl font-semibold hover:bg-[#E54D00] transition-all duration-300 shadow-lg shadow-[#FF5E14]/20 hover:shadow-xl hover:scale-105 active:scale-95"
                    >
                        <Home className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        Back to Home
                    </Link>

                    <button
                        onClick={() => window.history.back()}
                        className="group flex items-center gap-3 px-8 py-4 bg-white/80 backdrop-blur-sm text-[#1A1A1A] rounded-2xl font-medium border-2 border-[#E8E0DD] hover:border-[#FF5E14] hover:bg-white transition-all duration-300 hover:scale-105 active:scale-95"
                    >
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                        Go Back
                    </button>
                </motion.div>

                {/* Helpful Links */}
                <motion.div
                    className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-[#89726B]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9 }}
                >
                    <Link href="/properties" className="hover:text-[#FF5E14] transition-colors hover:underline">
                        Browse Properties
                    </Link>
                    <span className="w-1 h-1 bg-[#89726B]/30 rounded-full" />
                    <Link href="/contact" className="hover:text-[#FF5E14] transition-colors hover:underline">
                        Contact Support
                    </Link>
                    <span className="w-1 h-1 bg-[#89726B]/30 rounded-full" />
                    <Link href="/about" className="hover:text-[#FF5E14] transition-colors hover:underline">
                        About Us
                    </Link>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default NotFoundPage;