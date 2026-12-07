export type Coordinates = [longitude: number, latitude: number];
export interface Facility {
  name: string;
  kind: string;
  coordinates: Coordinates | null;
  year: number | null;
  volume_hm3: number | null;
  barcelona_only_hm3: number | null;
  storage_capacity_m3: number | null;
  reservoir_capacity_hm3: number | null;
  role: string;
  scope: string;
  source: string;
  location_status: string;
  [key: string]: unknown;
}
export interface WaterConnection {
  connection_id: string;
  origin: string;
  destination: string;
  annual_quantity_hm3: string;
  quantity_year: string;
  quantity_scope: string;
  relationship_status: string;
  geometry_status: string;
  map_status: string;
  record_status: string;
  directionality: string;
  layer: string;
  visual_origin_longitude: string;
  visual_origin_latitude: string;
  visual_destination_longitude: string;
  visual_destination_latitude: string;
  [key: string]: string;
}
export interface ConnectionSummary {
  origin: string; destination: string; status: string; map: string;
  amount: number | null; direction: string;
}
export interface ConnectionRoute {
  id: string; key: string; coords: [Coordinates, Coordinates];
  amount: number | null; schematic: true; reversible: boolean;
}
