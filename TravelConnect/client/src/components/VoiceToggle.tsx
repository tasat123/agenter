import { useEffect, useState } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { VoiceService } from '../services/voice';

interface VoiceToggleProps {
  onConnectionChange?: (connected: boolean) => void;
  onRecordingChange?: (recording: boolean) => void;
  onError?: (error: string) => void;
}

export function VoiceToggle({ onConnectionChange, onRecordingChange, onError }: VoiceToggleProps) {
  const [voiceService] = useState(() => new VoiceService(
    (connected) => {
      setIsConnected(connected);
      onConnectionChange?.(connected);
    },
    (recording) => {
      setIsRecording(recording);
      onRecordingChange?.(recording);
    },
    (error) => {
      setError(error);
      onError?.(error);
    }
  ));
  
  const [isConnected, setIsConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      voiceService.disconnect();
    };
  }, [voiceService]);

  const handleToggleVoice = async () => {
    if (!isConnected && !isInitializing) {
      setIsInitializing(true);
      setError(null);
      
      const success = await voiceService.initialize();
      setIsInitializing(false);
      
      if (success) {
        await voiceService.toggleRecording();
      }
    } else if (isConnected) {
      await voiceService.toggleRecording();
    }
  };

  const getButtonColor = () => {
    if (isRecording) return 'bg-red-500 hover:bg-red-600';
    return 'bg-coral hover:bg-coral-dark';
  };

  const getIcon = () => {
    if (isInitializing) return <Loader2 className="w-8 h-8 animate-spin" />;
    if (isRecording) return <MicOff className="w-8 h-8" />;
    return <Mic className="w-8 h-8" />;
  };

  const getStatusText = () => {
    if (isInitializing) return 'Connecting...';
    if (isRecording) return 'Tap to stop talking';
    if (isConnected) return 'Tap to start talking';
    return 'Tap to connect';
  };

  const getSubtitle = () => {
    if (error) return error;
    if (isRecording) return 'Listening to your voice';
    if (isConnected) return 'Voice guide ready';
    return 'Connect to start conversation';
  };

  return (
    <div className="flex flex-col items-center justify-center px-4 py-8">
      {/* Voice Wave Animation */}
      {isRecording && (
        <div className="mb-8">
          <div className="flex items-center space-x-2">
            {Array.from({ length: 7 }, (_, i) => (
              <div
                key={i}
                className="w-2 bg-coral rounded-full animate-pulse"
                style={{
                  height: `${Math.random() * 40 + 20}px`,
                  animationDelay: `${i * 0.1}s`
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Main Voice Button */}
      <div className="relative mb-8">
        <button
          onClick={handleToggleVoice}
          disabled={isInitializing}
          className={`w-32 h-32 ${getButtonColor()} rounded-full flex items-center justify-center text-white shadow-2xl transform transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50`}
        >
          {getIcon()}
        </button>
        
        {/* Pulse animation */}
        {isRecording && (
          <div className="absolute inset-0 w-32 h-32 bg-coral rounded-full animate-ping opacity-25" />
        )}
      </div>

      {/* Status Text */}
      <div className="text-center mb-6">
        <p className="text-lg font-semibold text-gray-900 mb-2">
          {getStatusText()}
        </p>
        <p className={`text-sm ${error ? 'text-red-600' : 'text-gray-600'}`}>
          {getSubtitle()}
        </p>
      </div>

      {/* Connection Status */}
      <div className="text-center">
        <div className="flex items-center justify-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${
            isConnected ? 'bg-green-500' : 'bg-gray-400'
          }`} />
          <span className="text-xs text-gray-600">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
    </div>
  );
}
