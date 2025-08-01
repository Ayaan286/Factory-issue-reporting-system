import { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import ErrorBoundary from './ErrorBoundary';

interface LocationPickerProps {
  onLocationSelect: (location: { lat: number; lng: number; address: string }) => void;
  initialLocation?: string;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

// Create a singleton for script loading
const loadGoogleMapsScript = (() => {
  let isLoading = false;
  let isLoaded = false;
  let loadPromise: Promise<void> | null = null;

  return () => {
    if (isLoaded) {
      return Promise.resolve();
    }

    if (loadPromise) {
      return loadPromise;
    }

    loadPromise = new Promise<void>((resolve, reject) => {
      if (window.google) {
        isLoaded = true;
        resolve();
        return;
      }

      if (isLoading) {
        return;
      }

      isLoading = true;
      const script = document.createElement('script');
      const apiKey = 'AIzaSyDGkABbYMCijiO6FprZfbGH-ZZoGuFLbls';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap`;
      script.async = true;
      script.defer = true;

      window.initMap = () => {
        isLoaded = true;
        isLoading = false;
        resolve();
      };

      script.onerror = () => {
        isLoading = false;
        loadPromise = null;
        reject(new Error('Failed to load Google Maps script'));
      };

      document.head.appendChild(script);
    });

    return loadPromise;
  };
})();

const LocationPickerComponent = ({ onLocationSelect, initialLocation }: LocationPickerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mapRefs = useRef<{ map: any; marker: any } | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Check if the container is visible
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    let timeoutId: NodeJS.Timeout;

    const initializeMap = async () => {
      try {
        if (!mapRef.current || mapRefs.current || !isVisible) return;

        // Add a small delay to ensure the container is fully rendered
        await new Promise(resolve => {
          timeoutId = setTimeout(resolve, 100);
        });

        await loadGoogleMapsScript();

        const defaultLocation = { lat: 20.5937, lng: 78.9629 }; // Default to center of India
        const initialPosition = initialLocation
          ? initialLocation.split(',').map(Number)
          : [defaultLocation.lat, defaultLocation.lng];

        const map = new window.google.maps.Map(mapRef.current, {
          center: { lat: initialPosition[0], lng: initialPosition[1] },
          zoom: 15,
          mapTypeControl: false,
          streetViewControl: false,
        });

        const marker = new window.google.maps.Marker({
          position: { lat: initialPosition[0], lng: initialPosition[1] },
          map: map,
          draggable: true,
        });

        marker.addListener('dragend', () => {
          const position = marker.getPosition();
          const geocoder = new window.google.maps.Geocoder();
          
          geocoder.geocode({ location: position }, (results: any, status: any) => {
            if (status === 'OK' && results[0]) {
              onLocationSelect({
                lat: position.lat(),
                lng: position.lng(),
                address: results[0].formatted_address,
              });
            }
          });
        });

        if (isMounted) {
          mapRefs.current = { map, marker };
          setError(null);
        }
      } catch (err) {
        console.error('Map initialization error:', err);
        if (isMounted) {
          setError('Failed to initialize Google Maps. Please check your API key settings.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (isVisible) {
      initializeMap();
    }

    return () => {
      isMounted = false;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (mapRefs.current) {
        const { marker } = mapRefs.current;
        if (marker) {
          marker.setMap(null);
        }
        mapRefs.current = null;
      }
    };
  }, [initialLocation, onLocationSelect, isVisible]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        if (mapRefs.current) {
          const { map, marker } = mapRefs.current;
          map.setCenter(pos);
          marker.setPosition(pos);

          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ location: pos }, (results: any, status: any) => {
            if (status === 'OK' && results[0]) {
              onLocationSelect({
                lat: pos.lat,
                lng: pos.lng,
                address: results[0].formatted_address,
              });
            }
          });
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        setError('Failed to get current location');
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-gray-700">Location</h3>
        <button
          type="button"
          onClick={getCurrentLocation}
          className="btn-outline flex items-center text-sm"
          disabled={!!error}
        >
          <MapPin className="h-4 w-4 mr-1" />
          Use Current Location
        </button>
      </div>
      <div ref={containerRef} className="w-full h-[300px] rounded-lg border border-gray-200 relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
            <div className="text-red-500 text-center p-4">
              {error}
            </div>
          </div>
        )}
        <div ref={mapRef} className="w-full h-full" />
      </div>
    </div>
  );
};

// Wrap the component with ErrorBoundary
const LocationPicker = (props: LocationPickerProps) => (
  <ErrorBoundary>
    <LocationPickerComponent {...props} />
  </ErrorBoundary>
);

export default LocationPicker; 