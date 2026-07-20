/* =========================================
   LUXE AI REAL ESTATE - AI ASSISTANT PAGE
   ========================================= */

'use client';

import React from 'react';
import SidebarDashboard from '@/components/shared/SidebarDashboard';
import AIChatAssistant from '@/components/ai/AIChatAssistant';
import { withAuth } from '@/components/shared/AuthContext';

const AIAssistantPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarDashboard />

      <main className="lg:ml-64 pt-14 lg:pt-8 p-4 sm:p-6 lg:p-8 box-border">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#262626] mb-2">AI Real Estate Assistant</h1>
            <p className="text-[#89726B] text-sm sm:text-base">Get personalized real estate advice and insights powered by AI</p>
          </div>

          <AIChatAssistant />
        </div>
      </main>
    </div>
  );
};

export default withAuth(AIAssistantPage, ['USER']);