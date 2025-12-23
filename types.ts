export interface Location {
  id: number;
  name: string;
  lat: number;
  lng: number;
  status: 'pending' | 'completed' | 'skipped';
  checkInTime?: string;
  devices: Device[];
}

export interface Device {
  id: string;
  name: string;
  type: 'analog_gauge' | 'digital_meter' | 'switch_status';
  value: string; // The reading
  image?: string; // Base64 image
  status: 'pending' | 'ok' | 'alert';
  lastChecked?: string;
}

export interface InspectionReport {
  id: string;
  inspectorName: string;
  supervisorName: string;
  startTime: string;
  endTime: string | null;
  locations: Location[];
  inspectorSignature?: string; // Base64
  supervisorSignature?: string; // Base64
  completed: boolean;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  INSPECTION = 'INSPECTION',
  REVIEW = 'REVIEW',
}