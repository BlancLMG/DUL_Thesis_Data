/** Shared domain types for the Barcelona water digital twin. */

/** [longitude, latitude] in degrees (WGS84). */
export type LngLat = [number, number];
/** [x, y] in screen pixels. */
export type Px = [number, number];

/**
 * Free-form research blobs attached to facility records (evidence text, change logs, technical
 * profiles). Their shape differs between facilities, so values stay loosely typed here and are
 * narrowed where they are read.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type JsonRecord = Record<string, any>;

export interface Facility {
  name: string;
  kind: string;
  year: number | null;
  volume_hm3: number | null;
  barcelona_only_hm3: number | null;
  role: string;
  scope: string;
  source: string | null;
  coordinates: LngLat | null;
  location_source: string | null;
  location_status: string;
  barcelona_only_source_url: string | null;
  volume_source_reference: string | null;
  location_source_note: string;
  distribution_flow_m3_s: number | null;
  max_distribution_capacity_m3_s: number | null;
  pumping_to_abrera_m3_s: number | null;
  pumping_to_trinitat_m3_s: number | null;
  storage_capacity_m3: number | null;
  interconnection_tunnel_km: number | null;
  technical_source_url: string | null;
  technical_reference_date: string | null;
  technical_note: string | null;
  wastewater_scope_source_url: string | null;
  reservoir_capacity_hm3: number | null;
  capacity_note: string | null;
  municipality: string | null;
  downstream_connection: string | null;
  research_update_20261210?: JsonRecord;
  adopted_research_20261210?: JsonRecord;
  adopted_technical_specs?: JsonRecord;
  additional_operational_profile?: JsonRecord;
  reported_typical_reuse_hm3_year?: number;
  network?: string;
  official_search_term?: string;
  parent_facility_complex?: string;
  dms_coordinates?: string;
  official_reference_url?: string;
  user_supplied_technical_notes?: string;
  reported_discharge_activity_2025?: JsonRecord;
  /** Construction start or completion as documented (YYYY, YYYY-MM or YYYY-MM-DD). Year-only values carry no invented month. */
  construction_date?: string | null;
  /** Commissioning or commencement of operation as documented. */
  commissioning_date?: string | null;
  /** Earliest documented operation, which can precede or equal the commissioning date. */
  first_operational_date?: string | null;
  /** Provisional activation threshold used by the historical model; not necessarily a confirmed commissioning date. */
  historical_activation_threshold?: string | null;
  historical_activation_note?: string | null;
  /** operator, prior_research, provisional, parent_inference, excluded_duplicate, ... */
  historical_activation_evidence?: string | null;
  historical_activation_parent?: string | null;
}

export type PolygonCoords = number[][][];
export type CityGeometry =
  | { type: 'Polygon'; coordinates: PolygonCoords }
  | { type: 'MultiPolygon'; coordinates: PolygonCoords[] };

export interface District {
  name: string;
  center: LngLat;
  geometry: CityGeometry;
  /** Annual district figures in the order used by the panel. */
  values: number[];
}

/** One row of barcelona_water_connections_2025.csv as exposed to the interface. */
export interface WaterConnection {
  origin: string;
  destination: string;
  status: string;
  map: string;
  amount: number | null;
  direction: string;
  notes: string;
  referenceYear: string | null;
  quantityYear: string | null;
  statement: string;
  sourceReference: string;
  sourceDataset: string;
  id: string;
}

/** A drawable connection between two coordinates. */
export interface ConnectionRoute {
  id: string;
  key: string;
  coords: LngLat[];
  amount: number | null;
  schematic: boolean;
  reversible: boolean;
  straight?: boolean;
}

/** Raw CSV row (all fields are strings; blanks are empty strings). */
export type CsvRow = Record<string, string>;
