export const CITY_COORDS: Record<string, [number, number]> = {
  "Singapore": [1.3521, 103.8198],
  "Suez": [29.9668, 32.5498],
  "Rotterdam": [51.9225, 4.4792],
  "Shanghai": [31.2304, 121.4737],
  "Tokyo": [35.6762, 139.6503],
  "Los Angeles": [34.0522, -118.2437],
  "Hamburg": [53.5511, 9.9937],
  "Dubai": [25.2048, 55.2708],
  "Istanbul": [41.0082, 28.9784],
  "Berlin": [52.5200, 13.4050],
  "Nairobi": [-1.2921, 36.8219],
  "Paris": [48.8566, 2.3522],
  "New York": [40.7128, -74.0060],
  "San Francisco": [37.7749, -122.4194],
  "Amsterdam": [52.3676, 4.9041],
  "Oslo": [59.9139, 10.7522],
  "Bangkok": [13.7563, 100.5018]
};

import { Shipment } from './types';

export const MOCK_SHIPMENTS: Shipment[] = [
  {
    id: "SHIP-882-QX",
    type: "Vaccines",
    origin: "Shanghai Terminal",
    destination: "Rotterdam Harbor",
    status: "In Transit",
    currentLocation: { lat: 1.3521, lng: 103.8198, city: "Singapore" },
    telemetry: { temp: 4.2, humidity: 45, shock: 0.1, lastUpdate: "2 mins ago" },
    limits: { maxTemp: 8, minTemp: 2, maxShock: 1.5 },
    route: ["Shanghai", "Singapore", "Suez", "Rotterdam"],
    pathData: {
      planned: [
        { id: "p1", city: "Shanghai", lat: 31.2304, lng: 121.4737, type: "planned" },
        { id: "p2", city: "Singapore", lat: 1.3521, lng: 103.8198, type: "planned" },
        { id: "p3", city: "Suez", lat: 29.9668, lng: 32.5498, type: "planned" },
        { id: "p4", city: "Rotterdam", lat: 51.9225, lng: 4.4792, type: "planned" }
      ],
      actual: [
        { id: "a1", city: "Shanghai", lat: 31.2304, lng: 121.4737, timestamp: "08:15", type: "actual" },
        { id: "a2", city: "Singapore", lat: 1.3521, lng: 103.8198, timestamp: "14:40", type: "actual" }
      ]
    },
    aiReasoning: "Historical patterns suggest Suez congestion. Predictive analytics maintaining current vector but monitoring alternate Rail-Link routes."
  },
  {
    id: "SHIP-104-VL",
    type: "Premium Seafood",
    origin: "Tokyo Pulse Node",
    destination: "Los Angeles Hub",
    status: "Delayed",
    currentLocation: { lat: 35.6762, lng: 139.6503, city: "Tokyo" },
    telemetry: { temp: -18.5, humidity: 30, shock: 1.8, lastUpdate: "Just now" },
    limits: { maxTemp: -15, minTemp: -25, maxShock: 2.0 },
    route: ["Tokyo", "San Francisco", "Los Angeles"],
    pathData: {
        planned: [
            { id: "t1", city: "Tokyo", lat: 35.6762, lng: 139.6503, type: "planned" },
            { id: "t2", city: "San Francisco", lat: 37.7749, lng: -122.4194, type: "planned" },
            { id: "t3", city: "Los Angeles", lat: 34.0522, lng: -118.2437, type: "planned" }
        ],
        actual: [
            { id: "ta1", city: "Tokyo", lat: 35.6762, lng: 139.6503, timestamp: "06:00", type: "actual" }
      ]
    },
    aiReasoning: "Ambient air temp in cargo bay rising. System recommended active cooling boost. Risk vector 24% for metabolic degradation."
  },
  {
    id: "SHIP-773-ML",
    type: "Organ Transplant",
    origin: "Berlin Med-Hub",
    destination: "Nairobi Health",
    status: "Critical",
    currentLocation: { lat: 52.5200, lng: 13.4050, city: "Berlin" },
    telemetry: { temp: 1.2, humidity: 40, shock: 0.8, lastUpdate: "30s ago" },
    limits: { maxTemp: 4, minTemp: 0, maxShock: 1.0 },
    route: ["Berlin", "Istanbul", "Nairobi"],
    pathData: {
      planned: [
        { id: "b1", city: "Berlin", lat: 52.52, lng: 13.405, type: "planned" },
        { id: "b2", city: "Istanbul", lat: 41.0082, lng: 28.9784, type: "planned" },
        { id: "b3", city: "Nairobi", lat: -1.2921, lng: 36.8219, type: "planned" }
      ],
      actual: [
        { id: "ba1", city: "Berlin", lat: 52.52, lng: 13.405, timestamp: "10:30", type: "actual" }
      ]
    },
    aiReasoning: "CRITICAL: Temperature spike in Nairobi corridor. Automated reroute advised via Berlin Med-Hub backup supply chain."
  },
  {
    id: "SHIP-290-ZW",
    type: "Biological Samples",
    origin: "Paris Research",
    destination: "New York Hub",
    status: "In Transit",
    currentLocation: { lat: 48.8566, lng: 2.3522, city: "Paris" },
    telemetry: { temp: -68.4, humidity: 20, shock: 0.2, lastUpdate: "1 min ago" },
    limits: { maxTemp: -60, minTemp: -80, maxShock: 0.5 },
    route: ["Paris", "Amsterdam", "New York"],
    pathData: {
      planned: [
        { id: "p1", city: "Paris", lat: 48.8566, lng: 2.3522, type: "planned" },
        { id: "p2", city: "Amsterdam", lat: 52.3676, lng: 4.9041, type: "planned" },
        { id: "p3", city: "New York", lat: 40.7128, lng: -74.0060, type: "planned" }
      ],
      actual: [
        { id: "pa1", city: "Paris", lat: 48.8566, lng: 2.3522, timestamp: "11:00", type: "actual" }
      ]
    },
    aiReasoning: "Nominal stability. Shock sensor reported minor turbulence over Atlantic, well within safety threshold for biological samples."
  },
  {
    id: "SHIP-991-BT",
    type: "Solar Components",
    origin: "Bangkok Port",
    destination: "Hamburg Hub",
    status: "In Transit",
    currentLocation: { lat: 13.7563, lng: 100.5018, city: "Bangkok" },
    telemetry: { temp: 46.2, humidity: 82, shock: 0.1, lastUpdate: "5 mins ago" },
    limits: { maxTemp: 45, minTemp: 5, maxShock: 4.0 },
    route: ["Bangkok", "Singapore", "Hamburg"],
    pathData: {
      planned: [
        { id: "s1", city: "Bangkok", lat: 13.7563, lng: 100.5018, type: "planned" },
        { id: "s2", city: "Singapore", lat: 1.3521, lng: 103.8198, type: "planned" },
        { id: "s3", city: "Hamburg", lat: 53.5511, lng: 9.9937, type: "planned" }
      ],
      actual: [
        { id: "sa1", city: "Bangkok", lat: 13.7563, lng: 100.5018, timestamp: "09:00", type: "actual" }
      ]
    }
  },
  {
    id: "SHIP-445-ND",
    type: "Luxury Electronics",
    origin: "Dubai Logistics City",
    destination: "Amsterdam Schiphol",
    status: "In Transit",
    currentLocation: { lat: 25.2048, lng: 55.2708, city: "Dubai" },
    telemetry: { temp: 22.1, humidity: 40, shock: 0.05, lastUpdate: "12 mins ago" },
    limits: { maxTemp: 35, minTemp: 10, maxShock: 1.5 },
    route: ["Dubai", "Istanbul", "Amsterdam"],
    pathData: {
      planned: [
        { id: "d1", city: "Dubai", lat: 25.2048, lng: 55.2708, type: "planned" },
        { id: "d2", city: "Istanbul", lat: 41.0082, lng: 28.9784, type: "planned" },
        { id: "d3", city: "Amsterdam", lat: 52.3676, lng: 4.9041, type: "planned" }
      ],
      actual: [
        { id: "da1", city: "Dubai", lat: 25.2048, lng: 55.2708, timestamp: "22:15", type: "actual" }
      ]
    }
  },
  {
    id: "SHIP-312-RM",
    type: "Industrial Enzymes",
    origin: "Oslo Science Park",
    destination: "San Francisco Lab",
    status: "Delayed",
    currentLocation: { lat: 59.9139, lng: 10.7522, city: "Oslo" },
    telemetry: { temp: 4.8, humidity: 55, shock: 0.1, lastUpdate: "Just now" },
    limits: { maxTemp: 6, minTemp: 2, maxShock: 1.0 },
    route: ["Oslo", "New York", "San Francisco"],
    pathData: {
      planned: [
        { id: "o1", city: "Oslo", lat: 59.9139, lng: 10.7522, type: "planned" },
        { id: "o2", city: "New York", lat: 40.7128, lng: -74.006, type: "planned" },
        { id: "o3", city: "San Francisco", lat: 37.7749, lng: -122.4194, type: "planned" }
      ],
      actual: [
        { id: "oa1", city: "Oslo", lat: 59.9139, lng: 10.7522, timestamp: "04:30", type: "actual" }
      ]
    }
  }
];
