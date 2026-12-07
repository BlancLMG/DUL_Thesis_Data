import { defineConfig } from 'vite';
import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
const dataFiles = ["AMB_water_cycle_2025.csv","barcelona_city_water_2025.csv","barcelona_distribution_reservoirs.csv","barcelona_districts_2025.csv","barcelona_facilities_2025.csv","barcelona_facilities_2025.json","barcelona_monthly_consumption_2025.csv","barcelona_regeneration_2025_sources.csv","barcelona_registered_discharges.csv","barcelona_water_connections_2025.csv","barcelona_water_quality_2025.csv","routes_baked.json"];
export default defineConfig({
 base:'/DUL_Thesis_Data/',
 plugins:[{name:'publish-root-datasets',closeBundle(){for(const name of dataFiles)copyFileSync(resolve(name),resolve('dist',name));}}],
 build:{target:'es2022'}
});
