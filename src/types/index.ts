export interface Location {
  name: string;
  lat: number;
  lng: number;
}

export interface Bin {
  id: string;
  location: Location;
  fillLevel: number;
  lastUpdated: Date;
  status: 'normal' | 'medium' | 'full' | 'scheduled';
  assignedTruckId?: number;
}

export interface Truck {
  id: number;
  name: string;
  driver: string;
  status: 'available' | 'busy';
  assignedBins: string[];
}

export interface CollectionStats {
  urgentBins: number;
  totalBins: number;
  availableTrucks: number;
  collectedToday: number;
}

export interface MwanainchiSubmission {
  id: string;
  locationName: string;
  coordinates: { lat: number; lng: number };
  photo: string;
  submittedBy: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string;
}

export interface DatabaseData {
  bins: Bin[];
  trucks: Truck[];
  collectedToday: number;
  nextTruckId: number;
  lastSaved: string;
  mwanainchiSubmissions: MwanainchiSubmission[];
}

export type TabType = 'monitor' | 'collection' | 'trucks' | 'analytics' | 'map' | 'settings' | 'mwanainchi';
