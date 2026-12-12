# Anatomy of a Drought — implementation brief for Claude

## Goal
Build a guided historical experience inside the existing Barcelona water digital twin. Keep Water System — 2025 unchanged as the default. A future Living Water System mode will handle broader biodiversity and treatment biology; this tour focuses on documented drought impacts, water quantities, and operational infrastructure responses.

## Data already in this branch
- `typescript-preview/data/drought-history.json`: 38 non-grey facility records, 150 connection records, 27+ preliminary historical classifications, commissioning evidence, capacity changes, original connection IDs and source references.
- `typescript-preview/data/historical-hydrology.json`: 147 historical observations (storage, dam releases, annual river volumes, ATL abstractions and desalinated output, selected treated outputs).
- `typescript-preview/drought-history.html`: standalone first map prototype; not browser-tested; replace or integrate using the existing map rather than treating this prototype as finished.
- `typescript-preview/src/data/loader.js` and adjacent TypeScript sources: existing 2025 inventory, route geometry and layer mappings. Follow repository build instructions; edit canonical source if generated JS indicates that.
- `typescript-preview/src/water/flow-color.js` and adjacent TypeScript: existing visual encoding. Reuse its icons, palette, and map interactions wherever appropriate; do not silently substitute capacity for throughput.

## Historical sequence
1. 1 January 2007: original operational system; six reservoirs already present. Five have measured storage snapshots; Pasteral missing.
2. Early 2008: depleted reservoirs, using 1 January 2008 observations as labelled snapshots; do not mistake annual 2008 river volume for drought minimum.
3. 2009–2011: El Prat/Llobregat desalination enters service 20 July 2009; Tordera capacity increases from 10 to 20 hm³/year and Cardedeu connection is documented in 2011. Modern Fontsanta–Trinitat tunnel date unresolved; do not invent one.
4. 2019–2020: Cardener/Navès enters service July 2019; 2020 pre-drought source mix and river observations.
5. 2021–2024: recent drought; changing ATL source mix, declining reservoir storage, desalination expansion in use (not installed capacity), indirect potable reuse activation late 2022, La Llagosta operating by 2023 provisionally.
6. 2025: return to existing reference-year system. Keep separate from future observations.

## Rules for scientific integrity
- Facilities appear on entry into operational service, not construction or inauguration unless the latter establishes service. Year-only dates have year precision; do not invent January 1. Distinguish documented-by, first-operation, earliest-possible, and activation bounds.
- Unknown historical facilities/connections must not be shown as operational by default. Keep optional clearly labelled unresolved context. Do not copy all current routes backwards. Distinguish river-mediated supply relationships from dedicated pipes; schematic line geometries must be labelled. Missing route coordinates remain null; do not draw to zero coordinates.
- Keep original 2025 grey/context exclusions. Keep Montcada constructed wetlands in future Living Water System mode rather than drought narrative; retain its existing facility record. General treatment upgrades unrelated to drought are out of scope.
- Storage is a stock (hm³), river volume/release/abstraction/production are flows (hm³/year when annual). Never sum overlapping sequential reservoir releases. Raw abstraction is not finished water; ATL-only figures are not Barcelona municipality totals. Do not allocate operator totals to individual pipes without evidence.
- Use actual dates and periods from the records. Never show separately dated annual minima as simultaneous. Annual mean storage is not a dated snapshot. Do not interpolate missing historical data as measured values. Avoid animating annual quantities as daily observations. 2020 was wet; comparison is not a long-term climatic baseline.
- Existing palette can be reused with explicit metric label: nominal capacity vs measured throughput vs reservoir storage. No invented quantities; unknown remains unknown. Preserve sources and verification fields in popups. Most historical PDF values are text transcriptions pending page image checks; verify before final thesis use.
- The prior register is provisional: direct source references sometimes only establish facility/corridor identity, not individual commissioning. Recheck ambiguous dates and exact route evidence. Verify current data and branch before edits.

## Biodiversity: evidence-led narrative, not simulated loss
Use documented findings, with citation and sampling period, not arbitrary biodiversity reductions. No numerical biodiversity animation has yet been validated or integrated. Do not imply causal attribution from simple before/after monitoring comparisons. Distinguish richness from biological quality.
- 2008 drought research: Boix et al., Response of community structure to sustained drought in Mediterranean rivers: https://doi.org/10.1016/j.jhydrol.2010.01.014 (upstream/downstream reservoir study; April–September 2008, no complete pre-drought biological baseline within that study; extract verified figures before mapping).
- 2021–2024 drought assessment: https://observatorinatura.cat/avaluacions/avaluacio-sequera/
- 2025 CARIMED: https://www.ub.edu/barcelonarius/web/index.php/visor-2025 and https://www.ub.edu/barcelonarius/web/index.php/riquesa-2025
- 2025 CERM recovery assessment: https://www.uvic.cat/en/news/2025-puts-an-end-to-the-general-decline-in-the-ecological-quality-of-the-rivers-and-streams-of
- ACA monitoring programme: https://aca.gencat.cat/es/plans-i-programes/programa-de-seguiment-i-control/4t-programa-de-seguiment-i-control-2025-2030/
- Daily hydrology archive pointers are in historical-hydrology.json. Full daily series not extracted.

## Implementation and acceptance
Provide timeline controls, previous/next, optional play/pause, return to 2025, and scene narrative at territory / infrastructure / biological scales. Reuse existing camera and map layers where practical. Show available measurements and evidence on click, and explicit missing-data states. Start with infrastructure and hydrology, keep biodiversity narrative source-backed only. Test build, date filters, missing values, route endpoints, mobile/desktop layout, and return to existing 2025 mode. Report remaining data gaps and test results. Keep changes on drought-history branch / draft PR #2 unless user explicitly requests merge.


## Approved sensorial and visual direction (latest; supersedes earlier presentation suggestions)
Read `typescript-preview/data/drought-narrative.json` first. It is the scene manifest and joins the existing evidence files without overwriting them. `historical-climate.json` contains signed annual rainfall anomalies and 36-month totals for upper Ter, upper Llobregat and Catalonia, plus drought persistence. It is not a monthly rainfall series. Published recent Llobregat annual components do not sum to the printed total; preserve both as reported and flag this issue.

The guiding sequence is rainfall → hydrological contraction → biological transformation → infrastructural adaptation → transformed 2025 network. Make a short map-led geographical documentary, not a dashboard; alternate territory, infrastructure and organism imagery, with dates, location and one short caption or statistic per scene. Prioritize actual archival photographs with dates, location, attribution and permission; generic imagery must be marked illustrative. Avoid moral colour or harmony/dissonance judgments.

- Rainfall: rhythmic percussion; use signed anomalies for relative artistic modulation, not measured rainfall frequency.
- Water: ambient depth/intensity, with separately calibrated storage and discharge visuals.
- Fish, macroinvertebrates, diatoms: independent melodic layers and abstract note dots; composition changes the melody. Richness may inform note variety where supported. Biological abundance determines volume/density only if comparable abundance observations exist. Otherwise use neutral volume/density or explicitly artistic choices. Never infer mortality from rainfall or water decline.
- 2008 published community dissimilarity values inform the magnitude of an artistic motif transformation; they are not a literal percentage of notes/species replaced. No same-study pre-drought biology.
- Recent drought: use documented fish shifts and programme-wide invertebrate richness as context, not equivalent dissimilarity measurements. Diatom change magnitude remains unknown. Do not fabricate numeric counterparts.
- Infrastructure: use operational dates and existing map symbols; distinguish nominal capacity from measured output. Keep 2025 as default and return to it.
- Annual 2025 urban natural-cycle estimates are separate from historical catchment climate data; historical evaporation/transpiration are optional later layers.

Use the current Claude sensorial prototype if supplied; do not rebuild it unnecessarily. Keep captions short, evidence and caveats available on demand, and include a concise methodological note distinguishing recorded quantities and interpretive biological melodies. Missing measurements must not be encoded as zero. Monthly rainfall and dated storage would improve the experience but are not blockers. The new JSON files are data/implementation guidance, not a running audiovisual implementation. Check sources and schema, test the actual prototype, and report any unverified figures. No merge to main without user approval.
