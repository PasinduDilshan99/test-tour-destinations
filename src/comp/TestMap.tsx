"use client";

import { useEffect, useRef } from "react";
import L, { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";

type Image = {
  id: string;
  url: string;
  name: string;
  description?: string;
};

type Location = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description?: string;
  images: Image[];
};

interface TestMapProps {
  locations: Location[];
  returnToStart?: boolean;
}

// Constants
const MAP_CONFIG = {
  tileLayer: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  routeStyle: { color: "#3b82f6", weight: 5, opacity: 0.7 },
  returnRouteStyle: {
    color: "#ef4444",
    weight: 5,
    opacity: 0.7,
    dashArray: "5, 10",
  },
  boundsPadding: [50, 50] as [number, number],
};

export default function TestMap({
  locations,
  returnToStart = false,
}: TestMapProps) {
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
    forwardDirectionsContainer?.parentNode?.removeChild(
      forwardDirectionsContainer
    );

    // Create return journey if returnToStart is true
    if (returnToStart && locations.length >= 2) {
      const returnWaypoints = [
        L.latLng(
          locations[locations.length - 1].lat,
          locations[locations.length - 1].lng
        ), // Last location
        L.latLng(locations[0].lat, locations[0].lng), // Back to first location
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
      returnDirectionsContainer?.parentNode?.removeChild(
        returnDirectionsContainer
      );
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
      routingControlsRef.current.forEach((control) => {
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

// Helper function to create photo markers with advanced popup
function createPhotoMarker(
  map: LeafletMap,
  location: Location,
  index: number,
  totalLocations: number
) {
  const isStart = index === 0;
  const isEnd = index === totalLocations - 1;

  const getMarkerBadge = () => {
    if (isStart)
      return `
      <div class="absolute -top-1 -right-1 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
        START
      </div>
    `;
    if (isEnd)
      return `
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

  // Use first image as marker icon
  const markerImage = location.images[0]?.url || "/placeholder-image.jpg";

  const iconHtml = `
    <div class="relative w-15 h-15 rounded-xl overflow-hidden border-2 border-white shadow-lg transition-transform duration-200 hover:scale-105">
      <img 
        src="${markerImage}" 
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

  const marker = L.marker([location.lat, location.lng], {
    icon: customIcon,
  }).addTo(map);

  // Create advanced popup content with carousel
  const popupContent = createPopupContent(location, index, totalLocations);

  const popup = L.popup({
    maxWidth: 400,
    className: "custom-popup",
  }).setContent(popupContent);

  marker.bindPopup(popup);

  // Add event listener for when popup opens to initialize carousel
  marker.on("popupopen", () => {
    initializeCarousel(location.id);
  });

  return marker;
}

// Function to create advanced popup content with carousel
function createPopupContent(
  location: Location,
  index: number,
  totalLocations: number
) {
  const isStart = index === 0;
  const isEnd = index === totalLocations - 1;

  const carouselId = `carousel-${location.id}`;
  const hasMultipleImages = location.images.length > 1;

  // Carousel CSS styles
  const carouselStyles = `
    <style>
      .carousel-item {
        display: none;
        transition: opacity 0.7s ease-in-out;
      }
      .carousel-item.active {
        display: block;
      }
      .carousel-indicator {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        cursor: pointer;
        transition: background-color 0.3s ease;
      }
      .carousel-indicator.active {
        background-color: #2563eb;
      }
      .carousel-control {
        position: absolute;
        top: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        cursor: pointer;
        transition: background-color 0.3s ease;
        z-index: 40;
      }
      .carousel-control:hover {
        background-color: rgba(255, 255, 255, 0.2);
      }
      .carousel-control.prev {
        left: 0;
      }
      .carousel-control.next {
        right: 0;
      }
      .carousel-image {
        position: absolute;
        width: 100%;
        height: 256px;
        object-fit: cover;
        border-radius: 8px;
      }
      .carousel-caption {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
        padding: 16px;
        border-radius: 0 0 8px 8px;
        z-index: 30;
      }
      .carousel-indicators-container {
        position: absolute;
        z-index: 30;
        display: flex;
        gap: 8px;
        bottom: 16px;
        left: 50%;
        transform: translateX(-50%);
      }
    </style>
  `;

  // Carousel indicators
  const carouselIndicators = location.images
    .map(
      (_, imgIndex) => `
    <button type="button" 
      class="carousel-indicator ${
        imgIndex === 0 ? "active bg-blue-600" : "bg-gray-300"
      }" 
      data-carousel-index="${imgIndex}"
    ></button>
  `
    )
    .join("");

  // Carousel items
  const carouselItems = location.images
    .map(
      (image, imgIndex) => `
    <div class="carousel-item ${
      imgIndex === 0 ? "active" : ""
    }" data-carousel-item="${imgIndex}">
      <img src="${image.url}" class="carousel-image" alt="${image.name}">
      <div class="carousel-caption">
        <h4 class="text-white font-semibold text-sm">${image.name}</h4>
        ${
          image.description
            ? `<p class="text-white/80 text-xs mt-1">${image.description}</p>`
            : ""
        }
      </div>
    </div>
  `
    )
    .join("");

  // Carousel controls
  const carouselControls = hasMultipleImages
    ? `
    <div class="carousel-control prev" data-carousel-prev>
      <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/30 hover:bg-white/50">
        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
        </svg>
      </span>
    </div>
    <div class="carousel-control next" data-carousel-next>
      <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/30 hover:bg-white/50">
        <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
        </svg>
      </span>
    </div>
  `
    : "";

  return `
    ${carouselStyles}
    <div class="w-80 bg-white rounded-xl shadow-xl overflow-hidden" data-location-id="${
      location.id
    }">
      <!-- Carousel Section -->
      <div id="${carouselId}" class="relative overflow-hidden rounded-t-xl">
        <div class="relative h-64 overflow-hidden rounded-t-xl">
          ${carouselItems}
        </div>
        ${carouselControls}
        
        <!-- Carousel Indicators -->
        ${
          hasMultipleImages
            ? `
          <div class="carousel-indicators-container">
            ${carouselIndicators}
          </div>
        `
            : ""
        }
      </div>

      <!-- Location Details -->
      <div class="p-4">
        <div class="flex items-start justify-between mb-3">
          <div>
            <h3 class="text-xl font-bold text-gray-800">${location.name}</h3>
            <div class="flex items-center gap-2 mt-1">
              ${
                isStart
                  ? '<span class="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">🚩 Start Point</span>'
                  : ""
              }
              ${
                isEnd
                  ? '<span class="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">🏁 End Point</span>'
                  : ""
              }
              ${
                !isStart && !isEnd
                  ? `<span class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">📍 Stop ${
                      index + 1
                    }</span>`
                  : ""
              }
            </div>
          </div>
          <span class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">ID: ${
            location.id
          }</span>
        </div>

        ${
          location.description
            ? `
          <div class="mb-4">
            <p class="text-gray-600 text-sm leading-relaxed">${location.description}</p>
          </div>
        `
            : ""
        }

        <!-- Images Counter -->
        <div class="flex items-center justify-between text-sm text-gray-500 border-t border-gray-100 pt-3">
          <span class="flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
            ${location.images.length} ${
    location.images.length === 1 ? "image" : "images"
  }
          </span>
          <span class="text-xs bg-gray-100 px-2 py-1 rounded">
            Coordinates: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}
          </span>
        </div>
      </div>
    </div>
  `;
}

// Carousel initialization function
function initializeCarousel(locationId: string) {
  const carouselId = `carousel-${locationId}`;
  const carousel = document.getElementById(carouselId);

  if (!carousel) return;

  const items = carousel.querySelectorAll("[data-carousel-item]");
  const indicators = carousel.querySelectorAll("[data-carousel-index]");
  const prevButton = carousel.querySelector("[data-carousel-prev]");
  const nextButton = carousel.querySelector("[data-carousel-next]");

  let currentIndex = 0;

  const switchCarouselImage = (index: number) => {
    // Remove active class from all items and indicators
    items.forEach((item) => item.classList.remove("active"));
    indicators.forEach((indicator) => {
      indicator.classList.remove("active", "bg-blue-600");
      indicator.classList.add("bg-gray-300");
    });

    // Add active class to current item and indicator
    items[index].classList.add("active");
    indicators[index].classList.add("active", "bg-blue-600");
    indicators[index].classList.remove("bg-gray-300");

    currentIndex = index;
  };

  const nextCarouselImage = () => {
    const nextIndex = (currentIndex + 1) % items.length;
    switchCarouselImage(nextIndex);
  };

  const prevCarouselImage = () => {
    const prevIndex = (currentIndex - 1 + items.length) % items.length;
    switchCarouselImage(prevIndex);
  };

  // Add event listeners to controls
  if (prevButton) {
    prevButton.addEventListener("click", prevCarouselImage);
  }

  if (nextButton) {
    nextButton.addEventListener("click", nextCarouselImage);
  }

  // Add event listeners to indicators
  indicators.forEach((indicator, index) => {
    indicator.addEventListener("click", () => switchCarouselImage(index));
  });

  // Initialize first image
  switchCarouselImage(0);
}
