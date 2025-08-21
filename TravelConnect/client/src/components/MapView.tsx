import { useEffect, useRef, useState } from 'react';
import { MapsService, MapMarker } from '../services/maps';
import { StopWithPlace } from '@shared/schema';

interface MapViewProps {
  stops: StopWithPlace[];
  activeStopId?: string | null;
  onMarkerClick?: (stopId: string) => void;
  className?: string;
}

export function MapView({ stops, activeStopId, onMarkerClick, className = "h-64" }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapsServiceRef = useRef<MapsService | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initMap = async () => {
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        setError('Google Maps API key not configured');
        return;
      }

      try {
        // Dynamically load Google Maps API
        if (!window.google) {
          await loadGoogleMapsScript(apiKey);
        }

        if (mapRef.current && !mapsServiceRef.current) {
          mapsServiceRef.current = new MapsService();
          
          // Default to Barcelona center if no stops
          const center = stops.length > 0 
            ? { lat: stops[0].place.lat, lng: stops[0].place.lng }
            : { lat: 41.3851, lng: 2.1734 }; // Barcelona

          await mapsServiceRef.current.initializeMap('travel-map', center);
          setIsLoaded(true);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load map');
      }
    };

    initMap();
  }, []);

  useEffect(() => {
    if (isLoaded && mapsServiceRef.current && stops.length > 0) {
      const markers: MapMarker[] = stops.map(stop => ({
        id: stop.id,
        lat: stop.place.lat,
        lng: stop.place.lng,
        title: stop.place.title,
        order: stop.order
      }));

      mapsServiceRef.current.addMarkers(markers, (marker) => {
        onMarkerClick?.(marker.id);
      });

      mapsServiceRef.current.drawRoute(markers);
    }
  }, [isLoaded, stops, onMarkerClick]);

  useEffect(() => {
    if (isLoaded && mapsServiceRef.current && activeStopId) {
      mapsServiceRef.current.centerOnMarker(activeStopId);
    }
  }, [isLoaded, activeStopId]);

  if (error) {
    return (
      <div className={`${className} bg-gray-100 rounded-xl flex items-center justify-center`}>
        <div className="text-center p-6">
          <div className="text-gray-400 mb-2">
            <i className="fas fa-map text-4xl"></i>
          </div>
          <p className="text-gray-600 text-sm">{error}</p>
          <p className="text-xs text-gray-500 mt-2">
            Add VITE_GOOGLE_MAPS_API_KEY to your environment
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className} bg-gray-100 rounded-xl relative overflow-hidden`}>
      <div ref={mapRef} id="travel-map" className="w-full h-full" />
      
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-coral mb-2"></div>
            <p className="text-gray-600 text-sm">Loading map...</p>
          </div>
        </div>
      )}

      {/* Map Controls */}
      {isLoaded && (
        <div className="absolute top-4 right-4 space-y-2">
          <button
            onClick={() => mapsServiceRef.current?.centerOnCurrentLocation()}
            className="w-10 h-10 bg-white rounded-lg shadow-md flex items-center justify-center text-gray-600 hover:text-coral transition-colors"
          >
            <i className="fas fa-location-arrow text-sm"></i>
          </button>
        </div>
      )}
    </div>
  );
}

function loadGoogleMapsScript(apiKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;

    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Maps API'));

    document.head.appendChild(script);
  });
}
