import { ArrowLeft, Heart, Play, Navigation, Plus, Star, MapPin, Clock, Users, Footprints } from "lucide-react";
import { useTravelStore } from "../store/travel-store";

export default function PlaceDetailPage() {
  const { selectedPlace, setCurrentScreen, setSelectedPlace } = useTravelStore();

  if (!selectedPlace) {
    return (
      <div className="pb-20 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">No place selected</p>
          <button
            onClick={() => setCurrentScreen('home')}
            className="mt-4 text-coral font-medium"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const handleBack = () => {
    setSelectedPlace(null);
    setCurrentScreen('home');
  };

  const handleNavigate = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${selectedPlace.lat},${selectedPlace.lng}`;
    window.open(url, '_blank');
  };

  const handlePlayAudio = () => {
    // Implement audio playback
    console.log('Playing audio for', selectedPlace.title);
  };

  const handleAddToTour = () => {
    // Implement add to tour functionality
    console.log('Adding to tour:', selectedPlace.title);
  };

  return (
    <div className="pb-20">
      <div className="relative">
        {/* Hero Image */}
        <div className="h-80 relative">
          <img
            src={selectedPlace.imageUrl || '/placeholder-image.jpg'}
            alt={selectedPlace.title}
            className="w-full h-full object-cover"
          />
          
          {/* Back Button */}
          <button
            onClick={handleBack}
            className="absolute top-4 left-4 w-10 h-10 bg-white bg-opacity-90 rounded-full flex items-center justify-center text-gray-800 hover:bg-opacity-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          {/* Favorite Button */}
          <button className="absolute top-4 right-4 w-10 h-10 bg-white bg-opacity-90 rounded-full flex items-center justify-center text-gray-800 hover:bg-opacity-100 transition-colors">
            <Heart className="w-5 h-5" />
          </button>

          {/* Audio Play Button */}
          <button
            onClick={handlePlayAudio}
            className="absolute bottom-4 right-4 w-14 h-14 bg-coral rounded-full flex items-center justify-center text-white shadow-lg hover:bg-coral-dark transition-colors"
          >
            <Play className="w-6 h-6 ml-1" />
          </button>
        </div>

        {/* Content */}
        <div className="px-4 py-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{selectedPlace.title}</h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 mr-1" />
                  <span>{selectedPlace.rating || '4.6'}</span>
                  <span className="ml-1">(12,847 reviews)</span>
                </div>
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 text-coral mr-1" />
                  <span>2.3 km away</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-coral">{selectedPlace.price}</p>
              <p className="text-xs text-gray-600">per person</p>
            </div>
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <Clock className="w-5 h-5 text-coral mb-1 mx-auto" />
              <p className="text-xs font-medium text-gray-900">{selectedPlace.duration}</p>
              <p className="text-xs text-gray-600">Duration</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <Footprints className="w-5 h-5 text-coral mb-1 mx-auto" />
              <p className="text-xs font-medium text-gray-900">Moderate</p>
              <p className="text-xs text-gray-600">Footprints</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <Users className="w-5 h-5 text-coral mb-1 mx-auto" />
              <p className="text-xs font-medium text-gray-900">Busy</p>
              <p className="text-xs text-gray-600">Crowds</p>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">About this place</h3>
            <p className="text-gray-700 leading-relaxed">{selectedPlace.description}</p>
          </div>

          {/* Opening Hours */}
          {selectedPlace.openingHours && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Hours & Info</h3>
              <div className="space-y-2">
                {Object.entries(selectedPlace.openingHours).slice(0, 3).map(([day, hours]) => (
                  <div key={day} className="flex justify-between items-center">
                    <span className="text-gray-600">{day}</span>
                    <span className="font-medium text-gray-900">{hours}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Best time to visit</span>
                  <span className="font-medium text-gray-900">Early morning</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Estimated wait</span>
                  <span className="font-medium text-coral">15-30 minutes</span>
                </div>
              </div>
            </div>
          )}

          {/* Tips */}
          {selectedPlace.tips && selectedPlace.tips.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Local Tips</h3>
              <div className="space-y-3">
                {selectedPlace.tips.map((tip, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <i className="fas fa-lightbulb text-coral mt-1 text-sm"></i>
                    <p className="text-sm text-gray-700">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 mt-8">
            <button
              onClick={handleNavigate}
              className="bg-coral text-white py-4 px-4 rounded-xl font-semibold flex items-center justify-center space-x-2"
            >
              <Navigation className="w-5 h-5" />
              <span>Navigate</span>
            </button>
            <button
              onClick={handleAddToTour}
              className="border-2 border-coral text-coral py-4 px-4 rounded-xl font-semibold flex items-center justify-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Add to Tour</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
