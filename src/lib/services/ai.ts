/* =========================================
   LUXE AI REAL ESTATE - AI API SERVICE
   ========================================= */

import { fetchJSON } from './api';

export interface PropertyRecommendationInput {
  budget: number;
  location: string;
  propertyType: string;
  bedrooms: number;
  preferences: string[];
}

export interface PropertyDescriptionInput {
  title: string;
  address: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  propertyType: string;
  amenities: string[];
  features: string[];
}

export interface PriceEstimationInput {
  location: string;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  yearBuilt: number;
  amenities: string[];
}

export interface NaturalSearchInput {
  query: string;
  filters: {
    location?: string;
    priceRange?: { min: number; max: number };
    propertyType?: string;
    bedrooms?: number;
    amenities?: string[];
  };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequirements {
  budget: number | null;
  location: string | null;
  propertyType: string | null;
  bedrooms: number | null;
  preferences: string[];
  readyToSearch: boolean;
}

export const aiApi = {
  // Get property recommendations
  getRecommendations: async (input: PropertyRecommendationInput) => {
    const response = await fetchJSON<{ success: boolean; recommendations: string[] }>('/api/ai/recommendations', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return response;
  },

  // Generate property description
  generateDescription: async (input: PropertyDescriptionInput) => {
    const response = await fetchJSON<{ success: boolean; description: string }>('/api/ai/generate-description', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return response;
  },

  // Estimate property price
  estimatePrice: async (input: PriceEstimationInput) => {
    const response = await fetchJSON<{ success: boolean; estimation: any }>('/api/ai/estimate-price', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return response;
  },

  // Natural language search
  naturalSearch: async (input: NaturalSearchInput) => {
    const response = await fetchJSON<{ success: boolean; searchResult: any }>('/api/ai/search-natural', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return response;
  },

  // AI chat assistant
  chat: async (message: string, conversationHistory: ChatMessage[] = []) => {
    const response = await fetchJSON<{
      success: boolean;
      response: string;
      properties?: any[];
      requirements?: ChatRequirements;
    }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, conversationHistory }),
    });
    return response;
  },

  // Get market insights
  getMarketInsights: async (location: string) => {
    const response = await fetchJSON<{ success: boolean; insights: string }>(`/api/ai/market-insights/${location}`, {
      method: 'GET',
    });
    return response;
  },
};