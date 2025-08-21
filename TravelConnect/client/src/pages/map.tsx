import { useState, useEffect, useRef } from 'react';
import { Plus, X, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { useTravelStore } from '@/store/travel-store';
import { MapsService } from '@/services/maps';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import type { Place } from '@shared/schema';

interface NewStop {
  title: string;
  description: string;
  lat: number;
  lng: number;
}

export default function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapsServiceRef = useRef<MapsService | null>(null);
  const [isAddStopMode, setIsAddStopMode] = useState(false);
  const [newStop, setNewStop] = useState<NewStop>({ title: '', description: '', lat: 0, lng: 0 });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { userPreferences, currentItinerary } = useTravelStore();

  // Load places for current city
  const { data: places = [] } = useQuery<Place[]>({
    queryKey: ['/api/places', userPreferences?.destination],
    enabled: !!userPreferences?.destination,
  });

  // Add new place mutation
  const addPlaceMutation = useMutation({
    mutationFn: async (placeData: any) => {
      const response = await fetch('/api/places', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: placeData.title,
          description: placeData.description,
          city: userPreferences?.destination || 'Barcelona',
          lat: placeData.lat,
          lng: placeData.lng,
          category: 'custom',
        }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/places'] });
      setIsDialogOpen(false);
      setNewStop({ title: '', description: '', lat: 0, lng: 0 });
      setIsAddStopMode(false);
    },
  });

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) return;

    const initializeMap = async () => {
      if (!mapsServiceRef.current) {
        mapsServiceRef.current = new MapsService();
      }

      const cityCenter = userPreferences?.destination === 'Barcelona' 
        ? { lat: 41.3851, lng: 2.1734 }
        : { lat: 48.8566, lng: 2.3522 }; // Paris fallback

      try {
        if (mapRef.current) {
          await mapsServiceRef.current.initializeMap(mapRef.current, cityCenter);
        }
        
        // Add existing places as markers
        if (places.length > 0) {
          const markers = places.map((place, index) => ({
            id: place.id,
            lat: place.lat,
            lng: place.lng,
            title: place.title,
            order: index + 1,
          }));

          mapsServiceRef.current.addMarkers(markers);
          mapsServiceRef.current.drawRoute(markers);
        }

        // Handle map clicks for adding new stops
        mapsServiceRef.current.setMapClickHandler((lat: number, lng: number) => {
          if (isAddStopMode) {
            setNewStop(prev => ({ ...prev, lat, lng }));
            setIsDialogOpen(true);
          }
        });

      } catch (error) {
        console.error('Failed to initialize map:', error);
      }
    };

    // Wait for Google Maps to load
    const checkGoogleMaps = () => {
      if (window.google && window.google.maps) {
        initializeMap();
      } else {
        setTimeout(checkGoogleMaps, 100);
      }
    };

    checkGoogleMaps();
  }, [places, userPreferences?.destination, isAddStopMode]);

  // Update markers when places change
  useEffect(() => {
    if (mapsServiceRef.current && places.length > 0) {
      const markers = places.map((place, index) => ({
        id: place.id,
        lat: place.lat,
        lng: place.lng,
        title: place.title,
        order: index + 1,
      }));

      mapsServiceRef.current.clearMarkers();
      mapsServiceRef.current.addMarkers(markers);
      mapsServiceRef.current.drawRoute(markers);
    }
  }, [places]);

  const handleRemovePlace = async (placeId: string) => {
    try {
      await fetch(`/api/places/${placeId}`, { method: 'DELETE' });
      queryClient.invalidateQueries({ queryKey: ['/api/places'] });
    } catch (error) {
      console.error('Failed to remove place:', error);
    }
  };

  const handleAddStop = () => {
    if (newStop.title && newStop.lat && newStop.lng) {
      addPlaceMutation.mutate(newStop);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-blue-pink">
        <div>
          <h1 className="text-lg font-semibold text-white">
            {userPreferences?.destination || 'Your Tour'} Map
          </h1>
          <p className="text-white/80 text-sm">
            {places.length} stops planned
          </p>
        </div>
        <Button
          size="sm"
          variant={isAddStopMode ? "destructive" : "secondary"}
          onClick={() => setIsAddStopMode(!isAddStopMode)}
          className="bg-white/20 hover:bg-white/30 text-white border-white/30"
        >
          {isAddStopMode ? (
            <>
              <X size={16} className="mr-2" />
              Cancel
            </>
          ) : (
            <>
              <Plus size={16} className="mr-2" />
              Add Stop
            </>
          )}
        </Button>
      </div>

      {/* Add stop instruction */}
      {isAddStopMode && (
        <div className="bg-gradient-blue-pink-subtle border border-primary/20 p-3 m-4 rounded-lg">
          <p className="text-sm text-primary font-medium flex items-center">
            <MapPin size={16} className="mr-2" />
            Tap anywhere on the map to add a new stop
          </p>
        </div>
      )}

      {/* Map container */}
      <div className="flex-1 relative">
        <div ref={mapRef} className="w-full h-full" />
        
        {/* Google Maps script */}
        <script
          async
          defer
          src={`https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=places`}
        />
      </div>

      {/* Places list */}
      <div className="bg-white dark:bg-gray-900 border-t p-4 max-h-48 overflow-y-auto">
        <h3 className="font-medium text-sm text-muted-foreground mb-3">Tour Stops</h3>
        <div className="space-y-2">
          {places.map((place, index) => (
            <Card key={place.id} className="p-3">
              <CardContent className="p-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 rounded-full gradient-blue-pink text-white text-xs flex items-center justify-center font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">{place.title}</h4>
                      <p className="text-xs text-muted-foreground">{place.category}</p>
                    </div>
                  </div>
                  {place.category === 'custom' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleRemovePlace(place.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <X size={16} />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Add Stop Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle>Add New Stop</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Input
                placeholder="Stop title (e.g., Local Market)"
                value={newStop.title}
                onChange={(e) => setNewStop(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div>
              <Textarea
                placeholder="Brief description (optional)"
                value={newStop.description}
                onChange={(e) => setNewStop(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setNewStop({ title: '', description: '', lat: 0, lng: 0 });
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddStop}
                disabled={!newStop.title || addPlaceMutation.isPending}
                className="flex-1 gradient-blue-pink text-white"
              >
                {addPlaceMutation.isPending ? 'Adding...' : 'Add Stop'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}