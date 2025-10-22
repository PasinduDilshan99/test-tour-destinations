"use client";
import TestMap from "@/comp/TestMap";
import { useState } from "react";

export interface Image {
  id: string;
  url: string;
  name: string;
  description?: string;
}

export interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description?: string;
  images: Image[];
}

interface TestMapProps {
  locations: Location[];
  returnToStart?: boolean;
}

const SAMPLE_LOCATIONS: Location[] = [
  {
    id: "1",
    name: "Colombo City Center",
    lat: 6.9271,
    lng: 79.8612,
    description:
      "The bustling commercial capital of Sri Lanka, known for its vibrant city life, historical landmarks, and beautiful coastline.",
    images: [
      {
        id: "colombo-1",
        url: "https://upload.wikimedia.org/wikipedia/commons/3/3a/Colombo_skyline.jpg",
        name: "Colombo Skyline",
        description: "Modern skyline of Colombo city",
      },
      {
        id: "colombo-2",
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Gangaramaya_Temple_%2839314131475%29.jpg/800px-Gangaramaya_Temple_%2839314131475%29.jpg",
        name: "Gangaramaya Temple",
        description: "Famous Buddhist temple in Colombo",
      },
      {
        id: "colombo-3",
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Galle_Face_Green.jpg/800px-Galle_Face_Green.jpg",
        name: "Galle Face Green",
        description: "Urban park overlooking the Indian Ocean",
      },
    ],
  },
  {
    id: "2",
    name: "Kandy Lake View",
    lat: 7.2906,
    lng: 80.6337,
    description:
      "Sacred city surrounded by mountains, home to the Temple of the Sacred Tooth Relic and beautiful Kandy Lake.",
    images: [
      {
        id: "kandy-1",
        url: "https://upload.wikimedia.org/wikipedia/commons/1/1e/Kandy_Lake.jpg",
        name: "Kandy Lake",
        description: "Serene lake in the heart of Kandy",
      },
      {
        id: "kandy-2",
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Dalada_Maligawa%2C_Kandy%2C_Sri_Lanka.jpg/800px-Dalada_Maligawa%2C_Kandy%2C_Sri_Lanka.jpg",
        name: "Temple of the Sacred Tooth",
        description: "UNESCO World Heritage Site",
      },
    ],
  },
  {
    id: "3",
    name: "Dambulla Cave Temple",
    lat: 7.8731,
    lng: 80.7718,
    description:
      "Magnificent rock temple complex with ancient Buddhist murals and statues, a UNESCO World Heritage site.",
    images: [
      {
        id: "dambulla-1",
        url: "https://upload.wikimedia.org/wikipedia/commons/7/70/Dambulla_Cave_Temple_02.jpg",
        name: "Golden Temple",
        description: "The iconic golden Buddha statue",
      },
      {
        id: "dambulla-2",
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Dambulla_cave_temple_%28Sri_Lanka%29_11.jpg/800px-Dambulla_cave_temple_%28Sri_Lanka%29_11.jpg",
        name: "Cave Interior",
        description: "Ancient Buddhist murals inside the caves",
      },
      {
        id: "dambulla-3",
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Dambulla_view.jpg/800px-Dambulla_view.jpg",
        name: "Panoramic View",
        description: "Breathtaking view from the temple complex",
      },
    ],
  },
  {
    id: "4",
    name: "Trincomalee Beach",
    lat: 8.5775,
    lng: 81.2347,
    description:
      "Pristine natural harbor with beautiful beaches, coral reefs, and rich historical significance.",
    images: [
      {
        id: "trinco-1",
        url: "https://upload.wikimedia.org/wikipedia/commons/5/59/Trincomalee_Beach.jpg",
        name: "Nilaveli Beach",
        description: "One of the most beautiful beaches in Sri Lanka",
      },
      {
        id: "trinco-2",
        url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Koneswaram_Temple%2C_Trincomalee%2C_Sri_Lanka.jpg/800px-Koneswaram_Temple%2C_Trincomalee%2C_Sri_Lanka.jpg",
        name: "Koneswaram Temple",
        description: "Ancient Hindu temple on Swami Rock",
      },
    ],
  },
];

export default function Home() {
  const [returnToStart, setReturnToStart] = useState(false);

  return (
    <div className="p-5 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          🗺️ Advanced Trip Planner
        </h1>
        <p className="text-gray-600">
          Explore destinations with detailed information and image galleries
        </p>

        {/* Return to Start Toggle */}
        <div className="mt-4 flex items-center gap-3 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
          <label className="flex items-center cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                className="sr-only"
                checked={returnToStart}
                onChange={(e) => setReturnToStart(e.target.checked)}
              />
              <div
                className={`block w-14 h-8 rounded-full transition-colors duration-200 ${
                  returnToStart ? "bg-red-500" : "bg-gray-300"
                }`}
              ></div>
              <div
                className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform duration-200 ${
                  returnToStart ? "transform translate-x-6" : ""
                }`}
              ></div>
            </div>
            <div className="ml-3 text-gray-700 font-medium">
              Include Return Journey
            </div>
          </label>

          {/* Legend */}
          <div className="ml-6 flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-1 bg-blue-500 rounded"></div>
              <span>Forward Journey</span>
            </div>
            {returnToStart && (
              <div className="flex items-center gap-2">
                <div className="w-4 h-1 bg-red-500 rounded border border-red-300 border-dashed"></div>
                <span>Return Journey</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-1">
        <TestMap locations={SAMPLE_LOCATIONS} returnToStart={returnToStart} />
      </div>

      {/* 
        Trip Destinations Section - Uncomment to show destination cards below the map
        This section provides a summary of all locations in the trip with their details
        
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Trip Destinations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAMPLE_LOCATIONS.map((location, index) => (
            <div 
              key={location.id}
              className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200 relative group"
            >
              <div className={`absolute top-2 right-2 text-white text-xs font-bold px-2 py-1 rounded-full z-10 ${
                index === 0 ? 'bg-green-500' : 
                index === SAMPLE_LOCATIONS.length - 1 ? 'bg-red-500' : 
                'bg-blue-500'
              }`}>
                {index === 0 ? 'START' : index === SAMPLE_LOCATIONS.length - 1 ? 'END' : `STOP ${index + 1}`}
              </div>
              
              <img 
                src={location.images[0].url} 
                alt={location.name}
                className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="p-3">
                <h3 className="font-semibold text-gray-800">{location.name}</h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{location.description}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">{location.images.length} images</span>
                  <span className="text-xs text-gray-400">ID: {location.id}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      */}
    </div>
  );
}
