import Papa from 'papaparse';
import rawFacilities from '../../barcelona_facilities_2025.json';
import rawConnections from '../../barcelona_water_connections_2025.csv?raw';
import cityGeometry from './city.json';
import districtGeometry from './districts.json';
import type { Facility, WaterConnection, ConnectionSummary, ConnectionRoute, Coordinates } from './types';
export const city = cityGeometry;
export const districts = districtGeometry;
export const facilityData: Facility[] = rawFacilities as Facility[];
export function nullableNumber(value: string): number | null {
  if (value == null || value.trim() === '') return null;
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error('Invalid numeric value: ' + value);
  return number;
}
const parsed = Papa.parse<WaterConnection>(rawConnections, {header:true,skipEmptyLines:'greedy'});
if (parsed.errors.length) throw new Error('Connection CSV: '+JSON.stringify(parsed.errors));
const rows=parsed.data;
export const waterConnectionData: ConnectionSummary[] = rows
  .filter(x=>x.record_status!=='superseded_by_registered_destination')
  .map(x=>({origin:x.origin,destination:x.destination,status:x.relationship_status,map:x.map_status,amount:nullableNumber(x.annual_quantity_hm3),direction:x.directionality}));
function point(lon: string,lat: string): Coordinates {
  const x=nullableNumber(lon),y=nullableNumber(lat);
  if(x===null||y===null||Math.abs(x)>180||Math.abs(y)>90)throw new Error('Invalid mapped coordinates');
  return [x,y];
}
export const connectionRoutes: ConnectionRoute[] = rows
 .filter(x=>x.map_status==='schematic_endpoint_link'&&x.record_status!=='superseded_by_registered_destination')
 .map(x=>({id:x.connection_id,key:x.layer,coords:[point(x.visual_origin_longitude,x.visual_origin_latitude),point(x.visual_destination_longitude,x.visual_destination_latitude)],amount:nullableNumber(x.annual_quantity_hm3),schematic:true,reversible:x.directionality==='reversible'}));
