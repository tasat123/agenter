import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserPreferences, UserSettings, Place, ItineraryWithStops, ChatMessage } from '@shared/schema';

interface OnboardingData {
  name?: string;
  language?: 'en' | 'es';
  interests?: string[];
  destination?: string;
  startDate?: string;
  days?: number;
  budget?: 'low' | 'medium' | 'high';
  pace?: 'relaxed' | 'balanced' | 'intensive';
  walkingPreference?: 'love' | 'prefer_transport';
}

interface TravelState {
  // User data
  user: {
    name: string;
    location: string;
    preferences: UserPreferences;
    settings: UserSettings;
  } | null;
  
  // App language
  currentLanguage: 'en' | 'es';
  
  // Onboarding
  hasCompletedOnboarding: boolean;
  onboardingData: Partial<OnboardingData>;
  
  // Current itinerary
  currentItinerary: ItineraryWithStops | null;
  selectedPlace: Place | null;
  activeStopId: string | null;
  userPreferences: UserPreferences | null;
  
  // Chat
  chatMessages: ChatMessage[];
  isVoiceConnected: boolean;
  isVoiceRecording: boolean;
  
  // Navigation
  currentScreen: 'onboarding' | 'home' | 'place-detail' | 'chat' | 'voice-chat' | 'calendar' | 'user';
  
  // Actions
  setUser: (user: TravelState['user']) => void;
  setCurrentLanguage: (language: 'en' | 'es') => void;
  updateOnboardingData: (data: Partial<OnboardingData>) => void;
  completeOnboarding: () => void;
  setCurrentItinerary: (itinerary: ItineraryWithStops | null) => void;
  setSelectedPlace: (place: Place | null) => void;
  setActiveStop: (stopId: string | null) => void;
  addChatMessage: (message: Omit<ChatMessage, 'id'>) => void;
  setChatMessages: (messages: ChatMessage[]) => void;
  setVoiceConnected: (connected: boolean) => void;
  setVoiceRecording: (recording: boolean) => void;
  setCurrentScreen: (screen: TravelState['currentScreen']) => void;
  setUserPreferences: (preferences: UserPreferences | null) => void;
  regenerateItinerary: () => Promise<void>;
}

export const useTravelStore = create<TravelState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      currentLanguage: 'en',
      hasCompletedOnboarding: false,
      onboardingData: {},
      currentItinerary: null,
      selectedPlace: null,
      activeStopId: null,
      userPreferences: null,
      chatMessages: [],
      isVoiceConnected: false,
      isVoiceRecording: false,
      currentScreen: 'onboarding',

      // Actions
      setUser: (user) => set({ user }),
      setCurrentLanguage: (language) => set({ currentLanguage: language }),
      
      updateOnboardingData: (data) => set((state) => ({
        onboardingData: { ...state.onboardingData, ...data }
      })),
      
      completeOnboarding: () => {
        const { onboardingData } = get();
        set({
          hasCompletedOnboarding: true,
          currentScreen: 'chat',
          currentLanguage: onboardingData.language || 'en',
          user: {
            name: onboardingData.name || 'Travel Enthusiast',
            location: onboardingData.destination || 'Barcelona',
            preferences: {
              destination: onboardingData.destination || 'Barcelona',
              interests: onboardingData.interests || [],
              budget: onboardingData.budget || 'medium',
              pace: onboardingData.pace || 'balanced',
              walkingPreference: onboardingData.walkingPreference || 'love'
            },
            settings: {
              language: onboardingData.language || 'en',
              voiceNarration: true,
              notifications: true
            }
          }
        });
      },
      
      setCurrentItinerary: (itinerary) => set({ currentItinerary: itinerary }),
      setSelectedPlace: (place) => set({ selectedPlace: place }),
      setActiveStop: (stopId) => set({ activeStopId: stopId }),
      addChatMessage: (message) => set((state) => ({
        chatMessages: [...state.chatMessages, { 
          ...message, 
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9)
        }]
      })),
      setChatMessages: (messages) => set({ chatMessages: messages }),
      setVoiceConnected: (connected) => set({ isVoiceConnected: connected }),
      setVoiceRecording: (recording) => set({ isVoiceRecording: recording }),
      setCurrentScreen: (screen) => set({ currentScreen: screen }),
      setUserPreferences: (preferences) => set({ userPreferences: preferences }),
      
      regenerateItinerary: async () => {
        const { onboardingData, user } = get();
        if (!user || !onboardingData.destination) return;
        
        try {
          const response = await fetch('/api/itinerary/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              city: onboardingData.destination,
              days: onboardingData.days || 3,
              interests: user.preferences.interests,
              budget: user.preferences.budget,
              pace: user.preferences.pace
            })
          });
          
          if (response.ok) {
            const itinerary = await response.json();
            set({ currentItinerary: itinerary });
          }
        } catch (error) {
          console.error('Failed to regenerate itinerary:', error);
        }
      }
    }),
    {
      name: 'travel-store',
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        onboardingData: state.onboardingData,
        user: state.user
      })
    }
  )
);
