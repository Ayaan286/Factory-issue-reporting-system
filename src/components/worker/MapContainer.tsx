import React, { useEffect, useRef, useState } from 'react';

interface MapContainerProps {
  onError: (error: string) => void;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

export const MapContainer: React.FC<MapContainerProps> = ({ onError }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadGoogleMaps = async () => {
      try {
        // Check if Google Maps is already loaded
        if (window.google && window.google.maps) {
          initializeMap();
          return;
        }

        // Load Google Maps script
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&callback=initMap`;
        script.async = true;
        script.defer = true;
        
        // Define the callback function
        window.initMap = () => {
          console.log('Google Maps script loaded successfully');
          initializeMap();
        };

        script.onerror = () => {
          console.error('Failed to load Google Maps script');
          onError('Failed to load Google Maps. Please check your API key and try again.');
          setIsLoading(false);
        };

        document.head.appendChild(script);
      } catch (error) {
        console.error('Error loading Google Maps:', error);
        onError('Error loading Google Maps. Please try again later.');
        setIsLoading(false);
      }
    };

    const initializeMap = () => {
      if (!mapRef.current) return;

      try {
        const map = new window.google.maps.Map(mapRef.current, {
          center: { lat: 20.2961, lng: 85.8245 }, // Default to Bhubaneswar coordinates
          zoom: 12,
          mapTypeControl: true,
          streetViewControl: true,
          fullscreenControl: true,
        });

        // Add a marker at the center
        new window.google.maps.Marker({
          position: { lat: 20.2961, lng: 85.8245 },
          map: map,
          title: 'Bhubaneswar',
        });

        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing map:', error);
        onError('Error initializing map. Please try again later.');
        setIsLoading(false);
      }
    };

    loadGoogleMaps();

    return () => {
      // Cleanup
      if (window.initMap) {
        delete window.initMap;
      }
    };
  }, [onError]);

  return (
    <div className="w-full h-[600px] bg-gray-100 rounded-lg overflow-hidden relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading map...</p>
          </div>
        </div>
      )}
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
}; 