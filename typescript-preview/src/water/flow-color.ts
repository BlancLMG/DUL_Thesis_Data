export interface FacilityDisplayData {
  kind: string;
  year?: number | null;
  volume_hm3?: number | null;
  storage_capacity_m3?: number | null;
  reservoir_capacity_hm3?: number | null;
  research_update_20261210?: { display_flow_proxy_hm3_year?: number | null; display_status?: string | null } | null;
}
function finiteNonnegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
// Shared quantitative colour scale for annual flow, not storage capacity.
export const FLOW_STOPS=[0,5,20,60,175];
export const FLOW_COLORS=['#6ea8f9','#3e84f0','#1056dd','#0429c0','#010b9a'];
export const INACTIVE_COLOR='#171717';
export const UNKNOWN_COLOR='#9438d8';
export function flowColor(value: number | null | undefined): string{
 if(value==null||!Number.isFinite(value)||value<0)return UNKNOWN_COLOR;
 if(value>=FLOW_STOPS[4])return FLOW_COLORS[4];
 let i=0;while(i<3&&value>FLOW_STOPS[i+1])i++;
 const t=(value-FLOW_STOPS[i])/(FLOW_STOPS[i+1]-FLOW_STOPS[i]);
 const a=parseInt(FLOW_COLORS[i].slice(1),16),b=parseInt(FLOW_COLORS[i+1].slice(1),16);
 return '#'+[16,8,0].map(k=>Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t).toString(16).padStart(2,'0')).join('');
}
export const CONTEXT_COLOR='#929aa2';
export function annualThroughput(f: FacilityDisplayData): number | null{const proxy=f.research_update_20261210?.display_flow_proxy_hm3_year;if(finiteNonnegative(proxy))return proxy;return f.year===2025&&finiteNonnegative(f.volume_hm3)?f.volume_hm3:null}

// Separate capacity scales for natural dams (hm³) and distribution tanks (m³).
export const STORAGE_STOPS=[0,10000,30000,70000,120000];
export function distributionStorage(f: FacilityDisplayData): number | null{
 if(!['Distribution','Distribution reservoir'].includes(f.kind))return null;
 if(finiteNonnegative(f.storage_capacity_m3))return f.storage_capacity_m3;
 return null;
}
export function storageColor(value: number | null | undefined): string{
 if(value==null||!Number.isFinite(value)||value<0)return UNKNOWN_COLOR;
 if(value>=STORAGE_STOPS[4])return FLOW_COLORS[4];
 let i=0;while(i<3&&value>STORAGE_STOPS[i+1])i++;
 const t=(value-STORAGE_STOPS[i])/(STORAGE_STOPS[i+1]-STORAGE_STOPS[i]);
 return flowColor(FLOW_STOPS[i]+t*(FLOW_STOPS[i+1]-FLOW_STOPS[i]));
}
export const RESERVOIR_STORAGE_STOPS=[0,25,75,150,225];
export function reservoirStorage(f: FacilityDisplayData): number | null{return f.kind==='Reservoir'&&finiteNonnegative(f.reservoir_capacity_hm3)?f.reservoir_capacity_hm3:null}
export function reservoirStorageColor(value: number | null | undefined): string{
 if(value==null||!Number.isFinite(value)||value<0)return UNKNOWN_COLOR;
 if(value>=RESERVOIR_STORAGE_STOPS[4])return FLOW_COLORS[4];
 let i=0;while(i<3&&value>RESERVOIR_STORAGE_STOPS[i+1])i++;
 const t=(value-RESERVOIR_STORAGE_STOPS[i])/(RESERVOIR_STORAGE_STOPS[i+1]-RESERVOIR_STORAGE_STOPS[i]);
 return flowColor(FLOW_STOPS[i]+t*(FLOW_STOPS[i+1]-FLOW_STOPS[i]));
}
export function facilityDisplayColor(f: FacilityDisplayData): string{
 if(f.research_update_20261210?.display_status==='grey')return CONTEXT_COLOR;
 const reservoir=reservoirStorage(f);
 if(reservoir!==null)return reservoirStorageColor(reservoir);
 const storage=distributionStorage(f);
 return storage!==null?storageColor(storage):flowColor(annualThroughput(f));
}
