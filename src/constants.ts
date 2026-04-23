import { Shipment } from "./types";

export const MOCK_SHIPMENTS: Shipment[] = [
  {
    id: "XP-9012",
    type: "Vaccines",
    origin: "Berlin, DE",
    destination: "Nairobi, KE",
    status: "In Transit",
    currentLocation: { lat: 25.276987, lng: 55.296249, city: "Dubai, AE" },
    telemetry: {
      temp: 4.2,
      humidity: 45,
      shock: 0.1,
      lastUpdate: new Date().toISOString()
    },
    limits: {
      maxTemp: 8,
      minTemp: 2,
      maxShock: 1.5
    },
    route: ["Berlin", "Istanbul", "Dubai", "Nairobi"],
    pathData: {
      planned: [
        { id: 'w1', city: 'Berlin', lat: 52.52, lng: 13.405, type: 'planned' },
        { id: 'w2', city: 'Istanbul', lat: 41.008, lng: 28.978, type: 'planned' },
        { id: 'w3', city: 'Nairobi', lat: -1.292, lng: 36.821, type: 'planned' }
      ],
      actual: [
        { id: 'w1', city: 'Berlin', lat: 52.52, lng: 13.405, type: 'actual', timestamp: '08:00' },
        { id: 'w2', city: 'Istanbul', lat: 41.008, lng: 28.978, type: 'actual', timestamp: '14:00' },
        { id: 'w4', city: 'Dubai', lat: 25.276, lng: 55.296, type: 'reroute', timestamp: '20:00' }
      ]
    }
  },
  {
    id: "XP-4432",
    type: "Organ Transplant",
    origin: "Tokyo, JP",
    destination: "San Francisco, US",
    status: "Delayed",
    currentLocation: { lat: 37.774929, lng: -122.419416, city: "San Francisco, US" },
    telemetry: {
      temp: 0.5,
      humidity: 80,
      shock: 0.8,
      lastUpdate: new Date().toISOString()
    },
    limits: {
      maxTemp: 4,
      minTemp: 0,
      maxShock: 2.0
    },
    route: ["Tokyo", "Honolulu", "San Francisco"],
    pathData: {
      planned: [
        { id: 'w1', city: 'Tokyo', lat: 35.676, lng: 139.65, type: 'planned' },
        { id: 'w2', city: 'Honolulu', lat: 21.306, lng: -157.858, type: 'planned' },
        { id: 'w3', city: 'San Francisco', lat: 37.774, lng: -122.419, type: 'planned' }
      ],
      actual: [
        { id: 'w1', city: 'Tokyo', lat: 35.676, lng: 139.65, type: 'actual', timestamp: '02:00' },
        { id: 'w2', city: 'Honolulu', lat: 21.306, lng: -157.858, type: 'actual', timestamp: '09:00' },
        { id: 'w3', city: 'San Francisco', lat: 37.774, lng: -122.419, type: 'actual', timestamp: '16:00' }
      ]
    }
  },
  {
    id: "XP-7112",
    type: "Premium Seafood",
    origin: "Oslo, NO",
    destination: "Bangkok, TH",
    status: "Hub Stagnation",
    currentLocation: { lat: 52.3676, lng: 4.9041, city: "Amsterdam, NL" },
    telemetry: {
      temp: -12.1,
      humidity: 30,
      shock: 0.05,
      lastUpdate: new Date().toISOString()
    },
    limits: {
      maxTemp: -10,
      minTemp: -30,
      maxShock: 5.0
    },
    route: ["Oslo", "Amsterdam", "Doha", "Bangkok"],
    pathData: {
      planned: [
        { id: 'w1', city: 'Oslo', lat: 59.913, lng: 10.752, type: 'planned' },
        { id: 'w2', city: 'Dubai', lat: 25.276, lng: 55.296, type: 'planned' },
        { id: 'w3', city: 'Bangkok', lat: 13.756, lng: 100.501, type: 'planned' }
      ],
      actual: [
        { id: 'w1', city: 'Oslo', lat: 59.913, lng: 10.752, type: 'actual', timestamp: '01:00' },
        { id: 'w4', city: 'Amsterdam', lat: 52.367, lng: 4.904, type: 'reroute', timestamp: '05:00' }
      ]
    }
  }
];
