export type ConditionStatus = 'Baik' | 'Rusak Ringan' | 'Rusak Berat';

export type ResolutionStatus =
  | 'Dilaporkan'
  | 'Diverifikasi'
  | 'Dalam Penanganan'
  | 'Selesai';

export type InfraCategory =
  | 'Jalan'
  | 'Jembatan'
  | 'Drainase'
  | 'Lampu Jalan'
  | 'Trotoar';

export type IncidentType = 'Kerusakan' | 'Inspeksi' | 'Perbaikan';

export interface IncidentEvent {
  id: string;
  date: string; // ISO YYYY-MM-DD
  title: string;
  description: string;
  type: IncidentType;
  condition: ConditionStatus;
  resolutionStatus: ResolutionStatus;
  reporter: string;
  category: InfraCategory;
  photoUrl?: string;
}

export interface InfrastructureItem {
  id: string;
  name: string;
  category: InfraCategory;
  address: string;
  district: string;
  lat: number;
  lng: number;
  condition: ConditionStatus;
  resolutionStatus: ResolutionStatus;
  lastUpdated: string; // ISO YYYY-MM-DD
  thumbnailUrl: string;
  beforePhotoUrl: string;
  afterPhotoUrl: string;
  beforeCaption: string;
  afterCaption: string;
  summary: string;
  incidents: IncidentEvent[];
}

export type AppMode = 'public' | 'management';

export type AppView = 'landing' | 'app';

export type DashboardTab =
  | 'overview'
  | 'map'
  | 'detail'
  | 'documentation'
  | 'analytics'
  | 'reports'
  | 'settings';

export interface NewIncidentReportInput {
  /** Existing infrastructure ID, or omit / pass 'new' to create a new location */
  existingInfraId?: string;
  /** Required when creating a new infrastructure location */
  locationName?: string;
  address?: string;
  district?: string;
  lat?: number;
  lng?: number;
  category: InfraCategory;
  title: string;
  description: string;
  type: IncidentType;
  condition: ConditionStatus;
  reporter: string;
  date?: string;
  photoUrl?: string;
}

export interface ConditionBreakdownItem {
  condition: ConditionStatus;
  count: number;
  percentage: number;
}

export interface MonthlyTrendItem {
  month: string; // YYYY-MM
  label: string; // e.g. "Jan 2026"
  kerusakan: number;
  perbaikan: number;
  inspeksi: number;
  total: number;
}

export interface CategoryDistributionItem {
  category: InfraCategory;
  count: number;
  incidentCount: number;
}

export interface DistrictHotspotItem {
  district: string;
  totalLocations: number;
  recurringLocations: number;
  damageIncidents: number;
}
