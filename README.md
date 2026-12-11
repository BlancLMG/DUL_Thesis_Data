# Barcelona water twin — data export
Volumes in hm³ (million cubic metres). Facility figures are full-service-area production or treatment, not allocations to Barcelona. Empty/null values mean unknown, not zero. District figures reproduce existing model estimates and are not freshly reconciled. Eixample and Sant Martí daily rates require verification. Existing map anchors are not independently verified; facilities with no coordinate are available in the directory only. BCASA section 4.5 water balance diagram refers to 2025, except metro groundwater extraction (5.9 hm³/year), which refers to 2024, as clarified by the project owner. Source reports: BCASA El consumo de agua en Barcelona 2025, Aigües de Barcelona Memoria de explotación 2025, ATL Memòria 2025. No closed water balance is claimed.


## Source links
Each CSV includes source URLs or input-source URLs for derived figures. Facility JSON includes separate Barcelona-only and location references. The existing values are preserved; links do not certify every model calculation. Monthly figures transcribed from BCASA Table 10.

- BCASA: https://bcnroc.ajuntament.barcelona.cat/jspui/bitstream/11703/146440/1/Consum%20Aigua%202025-ES_DEF.pdf
- ERA5-Land: https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land-monthly-means?tab=download
- Population: https://opendata-ajuntament.barcelona.cat/data/dataset/pad_mdb_nacionalitat-regio_sexe
- Administrative units: https://datos.gob.es/es/catalogo/l01080193-unidades-administrativas-de-la-ciudad-de-barcelona
- AMB water statistics: https://www.amb.cat/s/es/web/area-metropolitana/dades-estadistiques/medi-ambient/aigua.html
- ACA Ter diversion (2026, context only): https://aca.gencat.cat/ca/laigua/proteccio-i-conservacio/cabals-de-manteniment/compromis-amb-el-ter/
- OSM: https://www.openstreetmap.org/copyright

Facility report URLs retained from earlier source register; source PDFs inspected locally for production and wastewater numbers. 


## Active prototype

The one authoritative prototype is [typescript-preview](typescript-preview/README.md) (strict TypeScript). Development rules for all assistants and contributors are in [AGENTS.md](AGENTS.md); `CLAUDE.md` simply points there. The root `index.html` is the frozen original prototype, kept only for its old URL; the original source is also recoverable at git tag `archive/pre-typescript-2026-12-11`.
