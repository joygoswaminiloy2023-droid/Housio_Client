'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LoadingPage = () => {
    const [progress, setProgress] = useState(0);
    const [currentMessage, setCurrentMessage] = useState(0);
    const [isClient, setIsClient] = useState(false);

    const loadingMessages = [
        "Finding the perfect property...",
        "Checking availability...",
        "Loading luxury listings...",
        "Almost there...",
        "Preparing your dream home..."
    ];

    useEffect(() => {
        setIsClient(true);

        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + Math.random() * 15;
            });
        }, 300);

        const messageInterval = setInterval(() => {
            setCurrentMessage((prev) => (prev + 1) % loadingMessages.length);
        }, 2000);

        return () => {
            clearInterval(interval);
            clearInterval(messageInterval);
        };
    }, []);

    // Generate random positions only on client side
    const getRandomPosition = () => {
        if (typeof window === 'undefined') return { x: 0, y: 0 };
        return {
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight
        };
    };

    const floatingIcons = ['🏠', '🏢', '🏡', '🏘️', '🏚️', '🏗️'];

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#FAF8F7] via-white to-[#F5F0EE] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated Background Grid */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255, 94, 20, 0.03) 0%, transparent 50%),
                                      radial-gradient(circle at 80% 80%, rgba(255, 94, 20, 0.03) 0%, transparent 50%)`,
                }} />

                {/* Floating property icons - only render on client */}
                {isClient && floatingIcons.map((icon, i) => {
                    const pos = getRandomPosition();
                    return (
                        <motion.div
                            key={i}
                            className="absolute text-[#FF5E14]/5 text-4xl"
                            initial={{
                                x: pos.x,
                                y: pos.y,
                                scale: 0,
                                opacity: 0
                            }}
                            animate={{
                                y: [pos.y, pos.y + (Math.random() * 100 - 50)],
                                scale: [0, 1, 0],
                                opacity: [0, 0.3, 0]
                            }}
                            transition={{
                                duration: Math.random() * 10 + 8,
                                repeat: Infinity,
                                delay: Math.random() * 5
                            }}
                        >
                            {icon}
                        </motion.div>
                    );
                })}
            </div>

            <motion.div
                className="max-w-md w-full text-center relative z-10"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
            >
                {/* Logo/Icon */}
                <motion.div
                    className="relative mb-8"
                    animate={{
                        scale: [1, 1.1, 1],
                        rotate: [0, 5, -5, 0]
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                >
                    <div className="w-24 h-24 mx-auto bg-gradient-to-br from-[#FF5E14] to-[#E54D00] rounded-3xl flex items-center justify-center shadow-2xl shadow-[#FF5E14]/30">
                        <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>

                    {/* Pulsing rings */}
                    <motion.div
                        className="absolute inset-0 -m-4 rounded-full border-2 border-[#FF5E14]/20"
                        animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.5, 0, 0.5]
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />
                    <motion.div
                        className="absolute inset-0 -m-8 rounded-full border-2 border-[#FF5E14]/10"
                        animate={{
                            scale: [1, 1.3, 1],
                            opacity: [0.3, 0, 0.3]
                        }}
                        transition={{
                            duration: 2.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: 0.5
                        }}
                    />
                </motion.div>

                {/* Loading Message */}
                <AnimatePresence mode="wait">
                    <motion.h2
                        key={currentMessage}
                        className="text-2xl font-bold text-[#1A1A1A] mb-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                    >
                        {loadingMessages[currentMessage]}
                    </motion.h2>
                </AnimatePresence>

                <p className="text-[#89726B] text-sm mb-8">
                    Please wait while we load your content
                </p>

                {/* Progress Bar */}
                <div className="relative mb-4">
                    <div className="w-full h-2 bg-[#E8E0DD] rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-[#FF5E14] to-[#E54D00] rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(progress, 100)}%` }}
                            transition={{ duration: 0.3 }}
                            style={{
                                boxShadow: '0 0 20px rgba(255, 94, 20, 0.3)'
                            }}
                        />
                    </div>

                    {/* Glowing dot at the end */}
                    <motion.div
                        className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-[#FF5E14] rounded-full"
                        style={{
                            left: `${Math.min(progress, 100)}%`,
                            boxShadow: '0 0 20px rgba(255, 94, 20, 0.5)',
                            transform: `translateX(-50%) translateY(-50%)`
                        }}
                        animate={{
                            scale: [1, 1.3, 1]
                        }}
                        transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                    />
                </div>

                {/* Progress Percentage */}
                <div className="flex justify-between items-center text-xs text-[#89726B]">
                    <span>Loading</span>
                    <motion.span
                        key={Math.round(progress)}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="font-semibold text-[#FF5E14]"
                    >
                        {Math.round(Math.min(progress, 100))}%
                    </motion.span>
                </div>

                {/* Loading Dots */}
                <motion.div
                    className="flex items-center justify-center gap-2 mt-8"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    {[...Array(3)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="w-2 h-2 bg-[#FF5E14] rounded-full"
                            animate={{
                                scale: [1, 1.5, 1],
                                opacity: [0.3, 1, 0.3]
                            }}
                            transition={{
                                duration: 1.5,
                                repeat: Infinity,
                                delay: i * 0.2,
                                ease: "easeInOut"
                            }}
                        />
                    ))}
                </motion.div>
            </motion.div>
        </div>
    );
};

export default LoadingPage;