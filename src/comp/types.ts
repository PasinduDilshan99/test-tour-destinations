export type Image = {
  id: string;
  url: string;
  name: string;
  description?: string;
};

export type Location = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  description?: string;
  images: Image[];
};

export interface TestMapProps {
  locations: Location[];
  returnToStart?: boolean;
}

// Constants
export const MAP_CONFIG = {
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
