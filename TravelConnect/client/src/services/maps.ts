// Declare global Google Maps types
declare global {
  interface Window {
    google: any;
  }
  const google: any;
}

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  order?: number;
}

export class MapsService {
  private map: any = null;
  private markers: any[] = [];
  private polyline: any = null;
  private infoWindow: any = null;

  async initializeMap(containerId: string, center: { lat: number; lng: number }) {
    if (!window.google) {
      throw new Error('Google Maps API not loaded');
    }

    const mapElement = document.getElementById(containerId);
    if (!mapElement) {
      throw new Error(`Map container with id '${containerId}' not found`);
    }

    this.map = new google.maps.Map(mapElement, {
      center,
      zoom: 13,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ],
      disableDefaultUI: true,
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    });

    this.infoWindow = new google.maps.InfoWindow();

    return this.map;
  }

  clearMarkers() {
    this.markers.forEach(marker => marker.setMap(null));
    this.markers = [];
  }

  clearPolyline() {
    if (this.polyline) {
      this.polyline.setMap(null);
      this.polyline = null;
    }
  }

  addMarkers(markers: MapMarker[], onMarkerClick?: (marker: MapMarker) => void) {
    if (!this.map) return;

    this.clearMarkers();

    markers.forEach((markerData) => {
      const marker = new google.maps.Marker({
        position: { lat: markerData.lat, lng: markerData.lng },
        map: this.map,
        title: markerData.title,
        label: markerData.order ? {
          text: markerData.order.toString(),
          color: 'white',
          fontWeight: 'bold',
          fontSize: '14px'
        } : undefined,
        icon: markerData.order ? {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" fill="#E46A5E" stroke="white" stroke-width="2"/>
              <text x="16" y="20" text-anchor="middle" fill="white" font-family="Arial" font-size="12" font-weight="bold">
                ${markerData.order}
              </text>
            </svg>
          `),
          scaledSize: new google.maps.Size(32, 32),
          anchor: new google.maps.Point(16, 16)
        } : undefined
      });

      marker.addListener('click', () => {
        if (this.infoWindow) {
          this.infoWindow.setContent(`
            <div style="padding: 8px;">
              <h3 style="margin: 0 0 4px 0; font-size: 14px; font-weight: bold;">
                ${markerData.title}
              </h3>
              ${markerData.order ? `<p style="margin: 0; font-size: 12px; color: #666;">Stop ${markerData.order}</p>` : ''}
            </div>
          `);
          this.infoWindow.open(this.map, marker);
        }
        
        if (onMarkerClick) {
          onMarkerClick(markerData);
        }
      });

      this.markers.push(marker);
    });
  }

  drawRoute(markers: MapMarker[]) {
    if (!this.map || markers.length < 2) return;

    this.clearPolyline();

    const path = markers.map(marker => ({ lat: marker.lat, lng: marker.lng }));

    this.polyline = new google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: '#E46A5E',
      strokeOpacity: 1.0,
      strokeWeight: 3,
      map: this.map
    });

    // Fit bounds to show all markers
    const bounds = new google.maps.LatLngBounds();
    markers.forEach(marker => {
      bounds.extend({ lat: marker.lat, lng: marker.lng });
    });
    this.map.fitBounds(bounds);
  }

  setMapClickHandler(callback: (lat: number, lng: number) => void) {
    if (!this.map) return;
    
    this.map.addListener('click', (event: any) => {
      if (event.latLng) {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        callback(lat, lng);
      }
    });
  }

  centerOnMarker(markerId: string) {
    if (!this.map) return;

    const marker = this.markers.find(m => m.getTitle() === markerId);
    if (marker) {
      this.map.setCenter(marker.getPosition()!);
      this.map.setZoom(16);
    }
  }

  getCurrentLocation(): Promise<{ lat: number; lng: number }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  centerOnCurrentLocation() {
    if (!this.map) return;

    this.getCurrentLocation()
      .then(position => {
        this.map!.setCenter(position);
        this.map!.setZoom(15);
      })
      .catch(error => {
        console.warn('Could not get current location:', error);
      });
  }
}

// Load Google Maps API
export function loadGoogleMapsAPI(apiKey: string): Promise<void> {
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
