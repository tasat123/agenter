import { useState, useEffect } from "react";
import { Mic, MicOff, Phone, PhoneOff } from "lucide-react";
import { useLocation } from "wouter";
import { useTravelStore } from "../store/travel-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type VoiceState = 'idle' | 'listening' | 'speaking' | 'connecting';

export default function VoiceChatPage() {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [, setLocation] = useLocation();
  const { userPreferences } = useTravelStore();

  // Mock voice connection logic
  const handleVoiceToggle = () => {
    if (voiceState === 'idle') {
      setVoiceState('connecting');
      setTimeout(() => setVoiceState('listening'), 1000);
    } else {
      setVoiceState('idle');
    }
  };

  // Mock state changes for demo
  useEffect(() => {
    if (voiceState === 'listening') {
      const timer = setTimeout(() => {
        setVoiceState('speaking');
        setTimeout(() => setVoiceState('listening'), 2000);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [voiceState]);

  const getStatusText = () => {
    switch (voiceState) {
      case 'idle':
        return 'Tap to start voice conversation';
      case 'connecting':
        return 'Connecting...';
      case 'listening':
        return 'Listening...';
      case 'speaking':
        return 'Speaking...';
      default:
        return 'Not connected';
    }
  };

  const getVoiceIcon = () => {
    if (voiceState === 'idle') {
      return <Mic size={32} />;
    }
    return <MicOff size={32} />;
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Let's Travel</h1>
          <Button
            variant="ghost"
            onClick={() => setLocation('/chat')}
            className="text-gray-600 hover:text-gray-900"
          >
            Back to Chat
          </Button>
        </div>
      </div>

      {/* Main Voice Interface */}
      <div className="flex-1 flex flex-col items-center justify-center px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Voice Guide</h2>
          <p className="text-gray-600">
            Talk with your AI travel companion for {userPreferences?.destination || 'your destination'}
          </p>
        </div>

        {/* Voice Visualizer Circle */}
        <div className="relative mb-8">
          {/* Outer pulsing ring */}
          <div
            className={cn(
              "absolute inset-0 rounded-full",
              voiceState !== 'idle' && "animate-pulse gradient-blue-pink opacity-30"
            )}
            style={{
              width: '200px',
              height: '200px',
              transform: 'scale(1.2)',
            }}
          />
          
          {/* Main circle */}
          <div
            className={cn(
              "w-48 h-48 rounded-full flex items-center justify-center transition-all duration-300 relative overflow-hidden",
              voiceState === 'idle' 
                ? "border-4 border-blue-500" 
                : "gradient-blue-pink shadow-xl"
            )}
          >
            {/* Voice wave animation */}
            {voiceState === 'listening' || voiceState === 'speaking' ? (
              <div className="flex items-center justify-center space-x-2">
                {[...Array(7)].map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "w-1 bg-white rounded-full voice-wave",
                      voiceState === 'speaking' ? 'h-12' : 'h-6'
                    )}
                    style={{
                      animationDelay: `${i * 0.1}s`,
                      height: voiceState === 'speaking' ? '48px' : '24px'
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className={cn(
                "transition-colors",
                voiceState === 'idle' ? "text-blue-500" : "text-white"
              )}>
                {getVoiceIcon()}
              </div>
            )}
          </div>

          {/* Floating action button */}
          <Button
            onClick={handleVoiceToggle}
            size="icon"
            className={cn(
              "absolute -bottom-6 left-1/2 transform -translate-x-1/2 w-12 h-12 rounded-full shadow-lg transition-all",
              voiceState === 'idle'
                ? "border-2 border-blue-500 bg-white text-blue-500 hover:bg-blue-50"
                : "gradient-blue-pink text-white hover:scale-105",
              voiceState !== 'idle' && "animate-pulse"
            )}
          >
            {voiceState === 'idle' ? (
              <Phone size={20} />
            ) : (
              <PhoneOff size={20} />
            )}
          </Button>
        </div>

        {/* Status Text */}
        <p className={cn(
          "text-center font-medium",
          voiceState === 'idle' 
            ? "text-gray-600" 
            : "text-gradient-blue-pink"
        )}>
          {getStatusText()}
        </p>

        {/* TODO: Integration Hook */}
        {/* 
          TODO: Connect to ElevenLabs agent (ID: agent_4401k2f8e8xyfja8t7ezweevx5dq)
          - Generate signed WebSocket URL
          - Handle real voice state changes
          - Process audio streaming
        */}
      </div>
    </div>
  );
}