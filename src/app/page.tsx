"use client"
import TestMap from "@/comp/TestMap";
import { useState } from "react";

const SAMPLE_LOCATIONS = [
  {
    id: "1",
    name: "Colombo",
    lat: 6.9271,
    lng: 79.8612,
    image:
      "https://upload.wikimedia.org/wikipedia/commons/3/3a/Colombo_skyline.jpg",
  },
  {
    id: "2",
    name: "Kandy",
    lat: 7.2906,
    lng: 80.6337,
    image: "https://upload.wikimedia.org/wikipedia/commons/1/1e/Kandy_Lake.jpg",
  },
  {
    id: "3",
    name: "Dambulla",
    lat: 7.8731,
    lng: 80.7718,
    image:
      "https://upload.wikimedia.org/wikipedia/commons/7/70/Dambulla_Cave_Temple_02.jpg",
  },
  {
    id: "4",
    name: "Trincomalee",
    lat: 8.5775,
    lng: 81.2347,
    image:
      "https://upload.wikimedia.org/wikipedia/commons/5/59/Trincomalee_Beach.jpg",
  },
];

export default function Home() {
  const [returnToStart, setReturnToStart] = useState(false);

  return (
    <div className="p-5 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          📸 Trip Route Map
        </h1>
        <p className="text-gray-600">
          Explore the journey through these beautiful locations in Sri Lanka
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
              Return to Start Point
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

      {/* Locations Summary */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {SAMPLE_LOCATIONS.map((location, index) => (
          <div
            key={location.id}
            className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200 relative"
          >
            {/* Location Badge */}
            <div
              className={`absolute top-2 right-2 text-white text-xs font-bold px-2 py-1 rounded-full z-10 ${
                index === 0
                  ? "bg-green-500"
                  : index === SAMPLE_LOCATIONS.length - 1
                  ? "bg-red-500"
                  : "bg-blue-500"
              }`}
            >
              {index === 0
                ? "START"
                : index === SAMPLE_LOCATIONS.length - 1
                ? "END"
                : `STOP ${index + 1}`}
            </div>

            <img
              src={location.image}
              alt={location.name}
              className="w-full h-32 object-cover"
            />
            <div className="p-3">
              <h3 className="font-semibold text-gray-800">{location.name}</h3>
              <p className="text-xs text-gray-500 mt-1">ID: {location.id}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
