import { useLocation } from "wouter";
import { useTravelStore } from "../store/travel-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Clock, Star, MessageCircle } from "lucide-react";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const { userPreferences, currentItinerary } = useTravelStore();

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <h1 className="text-xl font-bold text-gray-900">Let's Travel</h1>
        <p className="text-gray-600 text-sm">
          Welcome to {userPreferences?.destination || 'your adventure'}
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => setLocation('/chat')}
            className="h-20 gradient-blue-pink text-white rounded-xl flex flex-col items-center justify-center space-y-2"
          >
            <MessageCircle size={24} />
            <span className="text-sm">Chat Guide</span>
          </Button>
          <Button
            onClick={() => setLocation('/map')}
            variant="outline"
            className="h-20 border-2 border-blue-500 text-blue-600 rounded-xl flex flex-col items-center justify-center space-y-2"
          >
            <MapPin size={24} />
            <span className="text-sm">Explore Map</span>
          </Button>
        </div>

        {/* Current Itinerary Preview */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <h3 className="font-semibold text-gray-900 mb-3">Today's Plan</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 gradient-blue-pink rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Morning</p>
                  <p className="text-sm text-gray-600">Sagrada Familia Tour</p>
                </div>
                <div className="flex items-center text-yellow-500">
                  <Star size={16} />
                  <span className="text-sm ml-1">4.8</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Recommended for You</h3>
          <div className="space-y-3">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-3">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">Park Güell</h4>
                    <p className="text-sm text-gray-600">Artistic public park</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}