
export interface Waypoint {
  id: string;
  city: string;
  lat: number;
  lng: number;
  timestamp?: string;
  type: 'planned' | 'actual' | 'reroute';
}

export interface NeuralAlert {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'alert' | 'critical';
  message: string;
  source: string;
}

export interface Shipment {
  id: string;
  type: 'Vaccines' | 'Organ Transplant' | 'Premium Seafood' | 'Biological Samples' | 'Solar Components' | 'Luxury Electronics' | 'Industrial Enzymes';
  origin: string;
  destination: string;
  status: 'In Transit' | 'Hub Stagnation' | 'Delayed' | 'Critical';
  currentLocation: { lat: number; lng: number; city: string };
  telemetry: {
    temp: number;
    humidity: number;
    shock: number;
    lastUpdate: string;
  };
  limits: {
    maxTemp: number;
    minTemp: number;
    maxShock: number;
  };
  route: string[]; // Generic names
  pathData: {
    planned: Waypoint[];
    actual: Waypoint[];
    preview?: Waypoint[];
    suggested?: Waypoint[];
  };
  aiReasoning?: string;
}

export interface RiskAnalysis {
  status: 'On-time' | 'Delayed' | 'Critical';
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  riskScore: number;
  issue: 'Delay' | 'Reroute' | 'None';
  expectedDelay: string;
  suggestedRoute?: string;
  recommendation: string;
  reason: string;
  socialImpact?: string;
  confidence: number;
}

export interface AutoHealResult {
  status: 'On-time' | 'Delayed' | 'Critical';
  expectedDelay: string;
  suggestedRoute: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  riskScore: number;
  reason: string;
  estimatedImpact: string;
  confidence: number;
}
