# TypeScript migration (preview branch)

This branch is a compatibility-first port of the current single-file website, not a fully strict-typed rewrite. Main and the published GitHub Pages site are unchanged.

## Run
Node.js 22, then `npm install`, `npm run dev` (open the URL printed by Vite), or `npm run build` and `npm run preview`.

## Data
The root CSVs and JSON remain the research sources. Facilities are imported directly from the JSON, route records and popup summaries are generated from the connection CSV (empty numeric cells are null, measured zeros are preserved). City and district geometries were extracted without numerical alteration. Other existing datasets are copied into dist at build time, preserving download URLs and route-cache loading. City water-balance UI constants and legacy local animations are preserved, not yet derived from all CSVs.

## Modules
- src/data: typed source loader, city/district geometry
- src/map: basemap, camera state and map initialization
- src/facilities: icons, markers, clustering and popups
- src/water: existing route rendering, Canvas overlays, district and natural-water animations
- src/interface: bootstrap and scale panel
- src/styles: extracted original CSS

The legacy renderer files deliberately use @ts-nocheck during this stage. The data loader and schema are strictly typed. The branch build workflow is for validation and artifact preview only; it does not deploy Pages. Browser visual parity, external tile/routing availability, camera transitions and each water layer must be checked before merging or configuring production deployment. Existing schematic route disclaimers, unknown endpoints and route exclusions are retained.

Original source blob: 96b3c14e3b4a78a979803e5a2ea86dc23ea66c37.
