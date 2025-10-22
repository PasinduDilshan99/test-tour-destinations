"use client";

import { useEffect, useRef } from "react";
import L, { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";

type Location = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  image: string;
};

interface TestMapProps {
  locations: Location[];
  returnToStart?: boolean;
}

// Constants
const MAP_CONFIG = {
  tileLayer: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  routeStyle: { color: "#3b82f6", weight: 5, opacity: 0.7 },
  returnRouteStyle: { color: "#ef4444", weight: 5, opacity: 0.7, dashArray: "5, 10" },
  boundsPadding: [50, 50] as [number, number]
};

export default function TestMap({ locations, returnToStart = false }: TestMapProps) {
  const mapRef = useRef<LeafletMap | null>(null);
  const routingControlsRef = useRef<L.Routing.Control[]>([]);

  useEffect(() => {
    if (!locations || locations.length < 2) return;

    // Initialize map
    mapRef.current = L.map("map");
    const map = mapRef.current;

    // Add OpenStreetMap tiles
    L.tileLayer(MAP_CONFIG.tileLayer, {
      attribution: MAP_CONFIG.attribution,
    }).addTo(map);

    // Convert locations to Leaflet waypoints for forward journey
    const waypoints = locations.map((loc) => L.latLng(loc.lat, loc.lng));

    // Create routing control for forward journey
    const forwardRoutingControl = L.Routing.control({
      waypoints,
      addWaypoints: false,
      draggableWaypoints: false,
      routeWhileDragging: false,
      show: false,
      lineOptions: {
        styles: [MAP_CONFIG.routeStyle],
      },
      createMarker: () => null, // We'll add custom markers
    }).addTo(map);

    routingControlsRef.current.push(forwardRoutingControl);

    // Remove default directions container for forward journey
    const forwardDirectionsContainer = forwardRoutingControl.getContainer();
    forwardDirectionsContainer?.parentNode?.removeChild(forwardDirectionsContainer);

    // Create return journey if returnToStart is true
    if (returnToStart && locations.length >= 2) {
      const returnWaypoints = [
        L.latLng(locations[locations.length - 1].lat, locations[locations.length - 1].lng), // Last location
        L.latLng(locations[0].lat, locations[0].lng) // Back to first location
      ];

      const returnRoutingControl = L.Routing.control({
        waypoints: returnWaypoints,
        addWaypoints: false,
        draggableWaypoints: false,
        routeWhileDragging: false,
        show: false,
        lineOptions: {
          styles: [MAP_CONFIG.returnRouteStyle],
        },
        createMarker: () => null,
      }).addTo(map);

      routingControlsRef.current.push(returnRoutingControl);

      // Remove default directions container for return journey
      const returnDirectionsContainer = returnRoutingControl.getContainer();
      returnDirectionsContainer?.parentNode?.removeChild(returnDirectionsContainer);
    }

    // Add custom photo markers
    const bounds: L.LatLngExpression[] = [];
    
    locations.forEach((location, index) => {
      createPhotoMarker(map, location, index, locations.length);
      bounds.push([location.lat, location.lng]);
    });

    // Fit map to show all markers
    map.fitBounds(bounds, { padding: MAP_CONFIG.boundsPadding });

    return () => {
      // Clean up routing controls
      routingControlsRef.current.forEach(control => {
        map.removeControl(control);
      });
      routingControlsRef.current = [];
      
      map.remove();
      mapRef.current = null;
    };
  }, [locations, returnToStart]);

  return (
    <div 
      id="map" 
      className="h-[600px] w-full rounded-2xl overflow-hidden shadow-lg border border-gray-200"
    />
  );
}

// Helper function to create photo markers with start/end indicators
function createPhotoMarker(map: LeafletMap, location: Location, index: number, totalLocations: number) {
  const isStart = index === 0;
  const isEnd = index === totalLocations - 1;
  
  const getMarkerBadge = () => {
    if (isStart) return `
      <div class="absolute -top-1 -right-1 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
        START
      </div>
    `;
    if (isEnd) return `
      <div class="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
        END
      </div>
    `;
    return `
      <div class="absolute -top-1 -right-1 bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
        ${index + 1}
      </div>
    `;
  };

  const iconHtml = `
    <div class="relative w-15 h-15 rounded-xl overflow-hidden border-2 border-white shadow-lg transition-transform duration-200 hover:scale-105">
      <img 
        src="${location.image}" 
        alt="${location.name}" 
        class="w-full h-full object-cover"
      />
      ${getMarkerBadge()}
    </div>
  `;

  const customIcon = L.divIcon({
    html: iconHtml,
    className: "custom-photo-icon",
    iconSize: [60, 60],
    iconAnchor: [30, 30],
  });

  const marker = L.marker([location.lat, location.lng], { icon: customIcon }).addTo(map);
  
  const popupContent = `
    <div class="text-center w-48 p-2">
      <img 
        src="${location.image}" 
        alt="${location.name}" 
        class="w-full h-28 object-cover rounded-lg"
      />
      <h3 class="mt-2 text-lg font-semibold text-gray-800">${location.name}</h3>
      <p class="text-xs text-gray-500 mt-1">ID: ${location.id}</p>
      <div class="mt-2 flex justify-center items-center gap-2">
        ${isStart ? '<span class="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">🚩 Start Point</span>' : ''}
        ${isEnd ? '<span class="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">🏁 End Point</span>' : ''}
        ${!isStart && !isEnd ? `<span class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">📍 Stop ${index + 1}</span>` : ''}
      </div>
    </div>
  `;

  marker.bindPopup(popupContent);

  return marker;
}