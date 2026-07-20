/* =========================================
   LUXE AI REAL ESTATE - FLOATING CHAT WIDGET
   Fixed launcher button (bottom-right) that
   opens the AI Concierge in a slide-up panel.
   Drop this into the Home page (or root layout
   if you want it site-wide).
   ========================================= */

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, LogIn } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import AIChatAssistant from './ai/AIChatAssistant';

const FloatingChatWidget: React.FC = () => {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);

    return (
        <>
            {/* Launcher button */}
            <motion.button
                onClick={() => setOpen((v) => !v)}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#FF5E14] hover:bg-[#e54d0f] shadow-lg shadow-[#FF5E14]/30 flex items-center justify-center transition-colors"
                aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
            >
                {/* Ambient pulse ring — only shown when closed, so it doesn't distract while chatting */}
                {!open && (
                    <span className="absolute inset-0 rounded-full bg-[#FF5E14] animate-ping opacity-20" />
                )}
                <AnimatePresence mode="wait" initial={false}>
                    {open ? (
                        <motion.span
                            key="close"
                            initial={{ rotate: -90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: 90, opacity: 0 }}
                            transition={{ duration: 0.15 }}
                        >
                            <X className="w-6 h-6 text-white" />
                        </motion.span>
                    ) : (
                        <motion.span
                            key="sparkle"
                            initial={{ rotate: 90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: -90, opacity: 0 }}
                            transition={{ duration: 0.15 }}
                        >
                            <Sparkles className="w-6 h-6 text-white" />
                        </motion.span>
                    )}
                </AnimatePresence>
            </motion.button>

            {/* Panel */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 24, scale: 0.97 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] sm:w-[400px]"
                    >
                        {user ? (
                            <AIChatAssistant />
                        ) : (
                            <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 text-center">
                                <div className="w-12 h-12 rounded-full bg-[#FF5E14]/10 border border-[#FF5E14]/20 flex items-center justify-center mx-auto mb-4">
                                    <Sparkles className="w-6 h-6 text-[#FF5E14]" />
                                </div>
                                <h4 className="font-serif text-lg text-white mb-2">Log in to chat</h4>
                                <p className="text-sm text-[#A39A93] mb-5">
                                    Sign in so the concierge can save your preferences and match you to real listings.
                                </p>
                                <Link
                                    href="/login"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FF5E14] hover:bg-[#e54d0f] text-white text-sm font-medium rounded-xl transition-colors"
                                >
                                    <LogIn className="w-4 h-4" />
                                    Log in
                                </Link>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default FloatingChatWidget;