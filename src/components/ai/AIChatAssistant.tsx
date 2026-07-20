/* =========================================
   LUXE AI REAL ESTATE - AI CHAT ASSISTANT
   Redesigned to match the app's dark/glass
   design system (see Property Details page):
   bg #0a0a0a, panel #131313, accent #FF5E14,
   accent-soft #FFB088, muted text #A39A93.

   Signature element: the "requirement chips"
   row under the header. It fills in live as
   the assistant extracts budget / location /
   beds / type from the conversation, so the
   person can see the concierge actually
   building an understanding of them turn by
   turn, rather than chatting into a void.
   ========================================= */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Sparkles, Send, MapPin, DollarSign, BedDouble, Building2 } from 'lucide-react';
import { aiApi, ChatRequirements } from '@/lib/services/ai';
import { useAuth } from '@/hooks/useAuth';
import { formatPrice } from '@/lib/utils';

interface RecommendedProperty {
  _id: string;
  title: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  propertyType: string;
  address?: { city?: string; state?: string };
  images?: string[];
  reason?: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  properties?: RecommendedProperty[];
}

const emptyRequirements: ChatRequirements = {
  budget: null,
  location: null,
  propertyType: null,
  bedrooms: null,
  preferences: [],
  readyToSearch: false,
};

const AIChatAssistant: React.FC = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [requirements, setRequirements] = useState<ChatRequirements>(emptyRequirements);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await aiApi.chat(
        input,
        messages.map((m) => ({ role: m.role, content: m.content }))
      );

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
        properties: response.properties,
      };

      setMessages((prev) => [...prev, assistantMessage]);
      if (response.requirements) setRequirements(response.requirements);
    } catch (error: any) {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: `Sorry, I hit an error: ${error.message || 'please try again.'}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const suggestedPrompts = [
    "I'm looking for a 3-bedroom house under $400k",
    'Find me a pet-friendly apartment with parking',
    'What should I look for when buying a home?',
    'Is now a good time to invest in real estate?',
  ];

  const chips = [
    {
      key: 'budget',
      label: 'Budget',
      icon: DollarSign,
      value: requirements.budget ? formatPrice(requirements.budget) : null,
    },
    {
      key: 'location',
      label: 'Location',
      icon: MapPin,
      value: requirements.location,
    },
    {
      key: 'bedrooms',
      label: 'Beds',
      icon: BedDouble,
      value: requirements.bedrooms ? `${requirements.bedrooms}+` : null,
    },
    {
      key: 'propertyType',
      label: 'Type',
      icon: Building2,
      value: requirements.propertyType,
    },
  ];

  return (
    <div className="flex flex-col h-[640px] bg-[#0a0a0a] rounded-2xl border border-white/10 overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-white/10 bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#FF5E14]/15 border border-[#FF5E14]/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#FF5E14]" />
          </div>
          <div>
            <h3 className="font-serif text-lg text-white leading-tight">Luxe Concierge</h3>
            <p className="text-xs text-[#A39A93]">Tell me what you're looking for — I'll find it</p>
          </div>
        </div>

        {/* Signature element: live requirement chips */}
        <div className="flex flex-wrap gap-2 mt-4">
          {chips.map((chip) => {
            const Icon = chip.icon;
            const known = Boolean(chip.value);
            return (
              <motion.div
                key={chip.key}
                animate={known ? { scale: [1, 1.08, 1] } : {}}
                transition={{ duration: 0.3 }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-colors ${known
                    ? 'bg-[#FF5E14]/10 border-[#FF5E14]/40 text-[#FFB088]'
                    : 'bg-white/[0.02] border-white/10 text-[#6b6560] border-dashed'
                  }`}
              >
                <Icon className="w-3 h-3" />
                <span className="uppercase tracking-wide text-[10px] font-medium">{chip.label}</span>
                {known && <span className="text-white/90 font-medium">· {chip.value}</span>}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {messages.length === 0 && (
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-full bg-[#FF5E14]/10 border border-[#FF5E14]/20 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6 text-[#FF5E14]" />
            </div>
            <h4 className="font-serif text-xl text-white mb-2">Let's find your property</h4>
            <p className="text-sm text-[#A39A93] mb-5 max-w-xs mx-auto">
              Chat naturally about your budget, location, and must-haves — real listings, matched to you.
            </p>
            <div className="space-y-2 max-w-sm mx-auto">
              {suggestedPrompts.map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => setInput(prompt)}
                  className="block w-full text-left px-4 py-2.5 bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-[#FF5E14]/30 rounded-xl text-sm text-white/80 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${message.role === 'user'
                  ? 'bg-[#FF5E14] text-white rounded-br-sm'
                  : 'bg-white/[0.04] border border-white/10 text-white/90 rounded-bl-sm'
                }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              <p className={`text-[10px] mt-1.5 ${message.role === 'user' ? 'text-white/60' : 'text-[#6b6560]'}`}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {/* Recommended property cards */}
            {message.properties && message.properties.length > 0 && (
              <div className="mt-3 w-full max-w-[92%] space-y-2.5">
                {message.properties.map((property, i) => (
                  <motion.button
                    key={property._id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.25 }}
                    onClick={() => router.push(`/properties/${property._id}`)}
                    className="w-full text-left flex gap-3 bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-[#FF5E14]/40 rounded-xl p-3 transition-colors group"
                  >
                    {property.images?.[0] ? (
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-6 h-6 text-white/20" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-white truncate group-hover:text-[#FFB088] transition-colors">
                          {property.title}
                        </p>
                        <p className="font-serif text-[#FF5E14] whitespace-nowrap text-sm">
                          {formatPrice(property.price)}
                        </p>
                      </div>
                      <p className="text-xs text-[#A39A93] mt-0.5 mb-1.5">
                        {property.propertyType} · {property.bedrooms}bd/{property.bathrooms}ba
                        {property.address?.city ? ` · ${property.address.city}` : ''}
                      </p>
                      {property.reason && (
                        <p className="text-xs text-white/70 italic leading-snug">"{property.reason}"</p>
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/[0.04] border border-white/10 rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex space-x-1.5">
                <span className="w-1.5 h-1.5 bg-[#FF5E14]/70 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 bg-[#FF5E14]/70 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 bg-[#FF5E14]/70 rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-white/10 bg-white/[0.02]">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell me what you're looking for..."
            className="flex-1 px-4 py-2.5 bg-white/[0.03] border border-white/10 rounded-xl text-sm text-white placeholder:text-[#6b6560] focus:outline-none focus:ring-2 focus:ring-[#FF5E14]/40 focus:border-[#FF5E14]/40 transition-colors"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 bg-[#FF5E14] hover:bg-[#e54d0f] text-white rounded-xl disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default AIChatAssistant;