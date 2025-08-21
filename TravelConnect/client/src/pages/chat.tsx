import { useState, useEffect, useRef } from "react";
import { Send, Mic, MapPin } from "lucide-react";
import { useLocation } from "wouter";
import { useTravelStore } from "../store/travel-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { liaService } from "../services/lia";
import { LiaChatContext, LiaItinerary } from "@shared/schema";

export default function ChatPage() {
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentItinerary, setCurrentItinerary] = useState<LiaItinerary | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [, setLocation] = useLocation();
  const { userPreferences, addChatMessage, chatMessages, hasCompletedOnboarding, onboardingData } = useTravelStore();

  // Sample conversation data
  const sampleMessages = [
    {
      id: '1',
      content: 'Welcome to Barcelona! I can help you discover amazing places. What would you like to explore?',
      isUser: false,
      timestamp: new Date(Date.now() - 1000 * 60 * 30) // 30 minutes ago
    },
    {
      id: '2', 
      content: 'I\'d love to see some famous architecture',
      isUser: true,
      timestamp: new Date(Date.now() - 1000 * 60 * 25)
    },
    {
      id: '3',
      content: 'Perfect! I recommend starting with La Sagrada Familia - it\'s Gaudí\'s masterpiece and absolutely breathtaking.',
      isUser: false,
      timestamp: new Date(Date.now() - 1000 * 60 * 24)
    }
  ];

  const messages = chatMessages.length > 0 ? chatMessages : sampleMessages;

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize conversation with Lía on component mount
  useEffect(() => {
    const initializeChat = async () => {
      if (chatMessages.length === 0) {
        try {
          // Check if user has completed onboarding
          const hasValidData = hasCompletedOnboarding && onboardingData.name && onboardingData.destination;
          
          const context: LiaChatContext = {
            city: hasValidData ? onboardingData.destination : undefined,
            language: (onboardingData.language === "en" ? "EN" : "ES") as "ES" | "EN",
            name: hasValidData ? onboardingData.name : undefined,
            interests: hasValidData ? onboardingData.interests : undefined,
            budget: hasValidData ? (onboardingData.budget === "low" ? "low" : 
                   onboardingData.budget === "high" ? "high" : "mid") : undefined,
            pace: hasValidData ? (onboardingData.pace === "relaxed" ? "relaxed" :
                  onboardingData.pace === "intensive" ? "intense" : "balanced") : undefined
          };

          const response = await liaService.startConversation(context);
          
          addChatMessage({
            content: response.reply,
            isUser: false,
            timestamp: new Date(),
            userId: null
          });

          if (response.itinerary) {
            setCurrentItinerary(response.itinerary);
          }
        } catch (error) {
          console.error("Failed to initialize chat:", error);
          const isSpanish = onboardingData.language === "es";
          addChatMessage({
            content: isSpanish 
              ? "¡Hola! Soy Lía, tu guía turística personalizada. Para poder ayudarte mejor, necesito conocer un poco sobre tus preferencias de viaje. ¿Podrías completar tu perfil primero?"
              : "Hello! I'm Lía, your personalized travel guide. To help you better, I need to know about your travel preferences. Could you complete your profile first?",
            isUser: false,
            timestamp: new Date(),
            userId: null
          });
        }
      }
    };

    initializeChat();
  }, [hasCompletedOnboarding, onboardingData]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const messageContent = inputMessage.trim();
    setInputMessage("");
    setIsLoading(true);

    // Add user message to store
    addChatMessage({
      content: messageContent,
      isUser: true,
      timestamp: new Date(),
      userId: null
    });

    try {
      const hasValidData = hasCompletedOnboarding && onboardingData.name && onboardingData.destination;
      
      const context: LiaChatContext = {
        city: hasValidData ? onboardingData.destination : undefined,
        language: (onboardingData.language === "en" ? "EN" : "ES") as "ES" | "EN",
        name: hasValidData ? onboardingData.name : undefined,
        interests: hasValidData ? onboardingData.interests : undefined,
        budget: hasValidData ? (onboardingData.budget === "low" ? "low" : 
               onboardingData.budget === "high" ? "high" : "mid") : undefined,
        pace: hasValidData ? (onboardingData.pace === "relaxed" ? "relaxed" :
              onboardingData.pace === "intensive" ? "intense" : "balanced") : undefined
      };

      const response = await liaService.chat(messageContent, context);

      addChatMessage({
        content: response.reply,
        isUser: false,
        timestamp: new Date(),
        userId: null
      });

      if (response.itinerary) {
        setCurrentItinerary(response.itinerary);
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      const isSpanish = onboardingData.language === "es";
      addChatMessage({
        content: isSpanish 
          ? "Lo siento, tengo problemas para conectarme en este momento. Por favor intenta de nuevo."
          : "Sorry, I'm having trouble connecting right now. Please try again.",
        isUser: false,
        timestamp: new Date(),
        userId: null
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceMode = () => {
    setLocation('/voice');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Let's Travel</h1>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div key={message.id || index} className={cn(
            "flex",
            message.isUser ? "justify-end" : "justify-start"
          )}>
            <div className={cn(
              "max-w-[80%] px-4 py-3 rounded-2xl",
              message.isUser 
                ? "gradient-blue-pink text-white rounded-br-sm" 
                : "bg-gray-100 text-gray-900 rounded-bl-sm"
            )}>
              <p className="text-sm leading-relaxed">{message.content}</p>
              <p className={cn(
                "text-xs mt-1",
                message.isUser ? "text-white/70" : "text-gray-500"
              )}>
                {new Date(message.timestamp || new Date()).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </p>
            </div>
          </div>
        ))}

        {/* Current Itinerary Card */}
        {currentItinerary && (
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-12 h-12 gradient-blue-pink rounded-lg flex items-center justify-center">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-1">Itinerario para {currentItinerary.city}</p>
                <h3 className="font-semibold text-gray-900">{currentItinerary.days} días</h3>
              </div>
            </div>
            <div className="space-y-2">
              {currentItinerary.stops.slice(0, 3).map((stop) => (
                <div key={stop.id} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-700">{stop.title}</span>
                </div>
              ))}
              {currentItinerary.stops.length > 3 && (
                <p className="text-xs text-gray-500">+{currentItinerary.stops.length - 3} más lugares</p>
              )}
            </div>
          </div>
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-[80%] px-4 py-3 rounded-2xl bg-gray-100 text-gray-900 rounded-bl-sm">
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce animate-delay-100"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce animate-delay-200"></div>
                </div>
                <span className="text-sm text-gray-600">Lía está escribiendo...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="relative bg-gray-50 rounded-full border-2 border-transparent shadow-lg focus-within:border-blue-500 transition-colors">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Pregúntale a Lía sobre tu destino..."
            disabled={isLoading}
            className="border-0 bg-transparent rounded-full px-6 py-4 pr-14 focus:ring-0 focus:border-0 text-base"
          />
          <Button
            onClick={handleVoiceMode}
            size="icon"
            disabled={isLoading}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 rounded-full w-10 h-10 gradient-blue-pink shadow-lg disabled:opacity-50"
          >
            <Mic size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}