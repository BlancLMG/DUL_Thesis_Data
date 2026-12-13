// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { time, historyFacility } from '../time/shared.js?v=f29b491f45';
import { summariseFacility } from '../time/history.js?v=f29b491f45';
const maplibregl = window.maplibregl;
import { facilityData, waterConnectionData, connectionRoutes, city, districts } from '../data/loader.js?v=f29b491f45';
import { cameraState, fitCurrentView, baseFitCurrentView, CITY_BOUNDS, TERRITORY_BOUNDS, FIT_PAD, TERRITORY_PAD } from '../map/camera.js?v=f29b491f45';
import { byId, maybeId, qs } from '../dom.js?v=f29b491f45';
import { flowColor, annualThroughput, INACTIVE_COLOR, UNKNOWN_COLOR, CONTEXT_COLOR, distributionStorage, storageColor, facilityDisplayColor, reservoirStorage, reservoirStorageColor } from '../water/flow-color.js?v=f29b491f45';
const operational2025 = { "Pantà de Sau": { "operational_year": 2025, "source": ["https://aca.gencat.cat/ca/laigua/infraestructures/preses-i-embassaments/"], "note": "ACA inventory updated July 2025, identifies operating reservoir system.", "quantity_status": "unknown" }, "Pantà de Susqueda": { "operational_year": 2025, "source": ["https://aca.gencat.cat/ca/laigua/infraestructures/preses-i-embassaments/"], "note": "ACA inventory updated July 2025, identifies operating reservoir system.", "quantity_status": "unknown" }, "Pantà del Pasteral": { "operational_year": 2025, "source": ["https://aca.gencat.cat/ca/laigua/infraestructures/preses-i-embassaments/"], "note": "ACA inventory updated July 2025, identifies operating reservoir system.", "quantity_status": "unknown" }, "Pantà de la Baells": { "operational_year": 2025, "source": ["https://aca.gencat.cat/ca/laigua/infraestructures/preses-i-embassaments/"], "note": "ACA inventory updated July 2025, identifies operating reservoir system.", "quantity_status": "unknown" }, "Pantà de la Llosa del Cavall": { "operational_year": 2025, "source": ["https://aca.gencat.cat/ca/laigua/infraestructures/preses-i-embassaments/"], "note": "ACA inventory updated July 2025, identifies operating reservoir system.", "quantity_status": "unknown" }, "Pantà de Sant Ponç": { "operational_year": 2025, "source": ["https://aca.gencat.cat/ca/laigua/infraestructures/preses-i-embassaments/"], "note": "ACA inventory updated July 2025, identifies operating reservoir system.", "quantity_status": "unknown" }, "Fontsanta Cota 55": { "operational_year": 2025, "source": ["https://www.atl.cat/ca/estacio-distribuidora-de-fontsanta_3537"], "note": "January 2025 operator description confirms storage complex, not separate tank identity.", "quantity_status": "unknown" }, "Trinitat Cota 70": { "operational_year": 2025, "source": ["https://www.atl.cat/es/estacion-distribuidora-de-la-trinitat_3498"], "note": "January 2025 operator description confirms pressure tiers and pumping complex; separate chamber activity not measured.", "quantity_status": "unknown" }, "Trinitat Cota 100": { "operational_year": 2025, "source": ["https://www.atl.cat/es/estacion-distribuidora-de-la-trinitat_3498"], "note": "January 2025 operator description confirms pressure tiers and pumping complex; separate chamber activity not measured.", "quantity_status": "unknown" }, "Trinitat Cota 200": { "operational_year": 2025, "source": ["https://www.atl.cat/es/estacion-distribuidora-de-la-trinitat_3498"], "note": "January 2025 operator description confirms pressure tiers and pumping complex; separate chamber activity not measured.", "quantity_status": "unknown" }, "Masquefa reservoir": { "operational_year": 2025, "source": ["https://www.atl.cat/memoria-d-activitats-2025_64751.pdf#page=39"], "note": "2025 annual report network diagram identifies operating system; individual throughput unknown.", "quantity_status": "unknown" }, "Cota 250 reservoirs": { "operational_year": 2025, "source": ["https://www.atl.cat/memoria-d-activitats-2025_64751.pdf#page=39"], "note": "2025 annual report network diagram identifies operating system; individual throughput unknown.", "quantity_status": "unknown" }, "Sant Quirze pumping station": { "operational_year": 2025, "source": ["https://www.atl.cat/memoria-d-activitats-2025_64751.pdf#page=39"], "note": "2025 annual report network diagram identifies operating system; individual throughput unknown.", "quantity_status": "unknown" }, "Relleu Cota 54": { "operational_year": 2025, "source": ["https://contractacio.aiguesdebarcelona.cat/licitacion/descargaAdjuntoPub?idAdjunto=56882", "https://contractacio.aiguesdebarcelona.cat/licitacion/fichaExpte.do?idExpediente=3435"], "note": "Existing assets in 2025 operator maintenance procurement; continuity at named complex level, not proof of daily operation or individual chamber identity.", "quantity_status": "unknown" }, "Central Cornellà Cota 10": { "operational_year": 2025, "source": ["https://contractacio.aiguesdebarcelona.cat/licitacion/descargaAdjuntoPub?idAdjunto=56882", "https://contractacio.aiguesdebarcelona.cat/licitacion/fichaExpte.do?idExpediente=3435"], "note": "Existing assets in 2025 operator maintenance procurement; continuity at named complex level, not proof of daily operation or individual chamber identity.", "quantity_status": "unknown" }, "Finestrelles Cota 130": { "operational_year": 2025, "source": ["https://contractacio.aiguesdebarcelona.cat/licitacion/descargaAdjuntoPub?idAdjunto=56882", "https://contractacio.aiguesdebarcelona.cat/licitacion/fichaExpte.do?idExpediente=3435"], "note": "Existing assets in 2025 operator maintenance procurement; continuity at named complex level, not proof of daily operation or individual chamber identity.", "quantity_status": "unknown" }, "Finestrelles Cota 200": { "operational_year": 2025, "source": ["https://contractacio.aiguesdebarcelona.cat/licitacion/descargaAdjuntoPub?idAdjunto=56882", "https://contractacio.aiguesdebarcelona.cat/licitacion/fichaExpte.do?idExpediente=3435"], "note": "Existing assets in 2025 operator maintenance procurement; continuity at named complex level, not proof of daily operation or individual chamber identity.", "quantity_status": "unknown" }, "Santa Maria de Montcada reservoir": { "operational_year": 2025, "source": ["https://contractacio.aiguesdebarcelona.cat/licitacion/descargaAdjuntoPub?idAdjunto=56882", "https://contractacio.aiguesdebarcelona.cat/licitacion/fichaExpte.do?idExpediente=3435"], "note": "Existing assets in 2025 operator maintenance procurement; continuity at named complex level, not proof of daily operation or individual chamber identity.", "quantity_status": "unknown" }, "Esplugues Cota 100": { "operational_year": 2025, "source": ["https://www.esplugues.cat/wp-content/uploads/2025/07/Duprocim-Ajuntament-Esplugues-Juliol-2025-lq.pdf#page=20", "https://contractacio.aiguesdebarcelona.cat/licitacion/descargaAdjuntoPub?idAdjunto=56882", "https://contractacio.aiguesdebarcelona.cat/licitacion/fichaExpte.do?idExpediente=3435"], "note": "July 2025 municipal protection plan identifies supply system; operator maintenance inventory corroborates existing assets; individual chamber activity unknown.", "quantity_status": "unknown" }, "Sant Pere Màrtir Cota 300": { "operational_year": 2025, "source": ["https://www.esplugues.cat/wp-content/uploads/2025/07/Duprocim-Ajuntament-Esplugues-Juliol-2025-lq.pdf#page=20", "https://contractacio.aiguesdebarcelona.cat/licitacion/descargaAdjuntoPub?idAdjunto=56882", "https://contractacio.aiguesdebarcelona.cat/licitacion/fichaExpte.do?idExpediente=3435"], "note": "July 2025 municipal protection plan identifies supply system; operator maintenance inventory corroborates existing assets; individual chamber activity unknown.", "quantity_status": "unknown" } };
export function studyClass(f) { if (f.research_update_20261210?.display_status === 'grey')
    return 'Grey context — review pending'; if (f.name === 'Pantà de la Llosa del Cavall')
    return '2025 reported release subtotal — provisional'; if (operational2025[f.name])
    return 'Active in 2025 — annual throughput unknown'; if (f.name === 'Besòs pumping station')
    return 'Historical installation — excluded'; if (f.year === 2025)
    return f.volume_hm3 == null ? '2025 facility — annual throughput unknown' : f.adopted_research_20261210?.volume_basis ? '2025 supplied estimate' : '2025 reference'; if (f.year === 2023)
    return '2023 reference — 2025 continuity unverified'; if ((f.year ?? 0) > 2025)
    return 'Post-2025 register — 2025 status unverified'; return 'Undated reference — 2025 status unverified'; }
export function studyIncluded(f) { return (f.year === 2025 || !!operational2025[f.name] || f.research_update_20261210?.display_status === 'grey') && f.name !== 'Besòs pumping station'; }
const escPopup = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const popupNumber = (v) => Number(v).toLocaleString('en-US', { maximumFractionDigits: 6 });
const popupLine = (label, value) => value == null || value === '' ? '' : '<p><b>' + escPopup(label) + ':</b> ' + escPopup(value) + '</p>';
// Dates identify construction/commissioning only, never the study year or a reference date.
const reservoirDownstream = {
    'Pantà de Sant Ponç': 'Releases water through a turbine into the Cardener River, not direct potable pipes. The river path leads toward Cardona, Manresa, Abrera and its ETAP, Sant Joan Despí and its ETAP, and other irrigation systems.',
    'Pantà de Sau': 'Releases water through its 55 MW hydroelectric station into the Ter River toward Susqueda and El Pasteral, serving the ETAP del Ter, Girona/Costa Brava intakes and irrigation systems.',
    'Pantà de Susqueda': 'Releases water through its 86.2 MW hydroelectric station into the Ter River toward El Pasteral, supporting the ETAP del Ter and other regional municipal and irrigation intakes.',
    'Pantà del Pasteral': 'Regulates daily releases from Susqueda and diverts water through dedicated pipelines toward ETAP del Ter (Cardedeu) and ETAP Montfullà (Girona/Costa Brava). Also supplies downstream Ter irrigation canals and its 6.5 MW hydroelectric station.',
    'Pantà de la Baells': 'Releases water through its hydroelectric station into the Llobregat River, toward the Abrera and Sant Joan Despí treatment plants, other municipal intakes and irrigation canals.',
    'Pantà de la Llosa del Cavall': 'Supplies ETAP Cardener via a dedicated intake pipeline and pumping station; releases water downstream into the Cardener River toward Sant Ponç.'
};
const conciseProfiles = {
    'Sant Joan Despí': 'Treats Llobregat surface water and groundwater using ozone, activated carbon and reverse osmosis. Supplies the metropolitan network through Cornellà and Relleu.',
    'Ter — Cardedeu': 'Treats Ter water arriving from El Pasteral through a 56 km intake gallery. Supplies Trinitat via a 22.4 km main and the interconnected metropolitan network, including Barcelona, Vallès and Maresme.',
    'Llobregat — Abrera': 'Treats Llobregat River water. Supplies the Fontsanta–Trinitat system, Cota 250/Vallès Occidental and Masquefa.',
    'Llobregat desalination': 'Desalinates Mediterranean seawater and pumps treated water to Fontsanta via a 12 km pipe for the shared Barcelona metropolitan grid.',
    'Tordera desalination': 'Supplies coastal municipalities in La Selva and northern Maresme; surplus water reinforces the Ter–Cardedeu system.',
    'ETAP Estrella': 'New groundwater treatment plant under construction in 2025. Existing connections are retained as reference but hidden from the 2025 map.',
    'La Llagosta': 'Drought-support groundwater plant treating water from the Cubeta de la Llagosta aquifer by air stripping and reverse osmosis. Reinforces the northern metropolitan supply network.',
    'Besòs drinking water plant': 'Treats groundwater for northern and eastern Barcelona and nearby municipalities. The 2025 plant had a rated capacity of 300 L/s; the 2026 expansion adds surface-water intake and increases rated capacity to 800–1,000 L/s.',
    'ETAP Cardener — Navès': 'Treats raw water from Llosa del Cavall and supplies Solsonès, Anoia, Bages and Masquefa/Penedès–Garraf. No direct Barcelona city supply.',
    'Fontsanta': 'Blends Llobregat, Ter and desalinated water. Links Abrera and Trinitat through the reversible metropolitan network and supplies Barcelona and Baix Llobregat.',
    'Fontsanta Cota 55': 'Regulating reservoir within the Fontsanta complex. Blends water from Abrera, El Prat and the Trinitat/Ter system.',
    'Trinitat': 'Regulates blended Ter and Llobregat supply across five reservoirs and elevation tiers, using gravity, pumping and hydroelectric energy recovery.',
    'Trinitat Cota 70': 'Two regulation tanks receive water from Cota 130 through turbines and supply lower Barcelona and northern coastal municipalities.',
    'Relleu Cota 54': 'Receives water from Sant Joan Despí and Fontsanta. Pumps to Esplugues C100 and supplies Barcelona and southern Baix Llobregat.',
    'Esplugues Cota 100': 'Receives water from Relleu C54 and supplies middle and upper Barcelona pressure zones, Esplugues/L’Hospitalet and higher booster stations.',
    'Central Cornellà Cota 10': 'Receives water from Sant Joan Despí and local aquifer wells. Supplies low-lying Barcelona, Cornellà, L’Hospitalet and El Prat.',
    'Finestrelles Cota 130': 'Three regulating chambers receive water from Esplugues C100 and supply upper-slope neighborhoods and the C200 booster tier.',
    'Finestrelles Cota 200': 'Receives water from Esplugues and Finestrelles C130. Supplies upper foothill neighborhoods and pumps to Sant Pere Màrtir C300.',
    'Sant Pere Màrtir Cota 300': 'Mountain-excavated reservoir supplied by Finestrelles C200. Serves high-elevation neighborhoods and booster systems toward Vallvidrera and Tibidabo.',
    'Masquefa reservoir': 'Receives water from Abrera and Cardener; serves Anoia, Baix Llobregat Nord, Alt Penedès and Garraf. No direct Barcelona city supply.',
    'Cota 250 reservoirs': 'Two 25,000 m³ tanks receive water from Abrera through a reported 27 km main and supply Vallès Occidental by gravity. No direct Barcelona city supply.',
    'Santa Maria de Montcada reservoir': 'Possible local pressure-regulation tanks for Terra Nostra. The mapped facility identity remains unresolved; retained as context with connections hidden.',
    'Besòs': 'EDAR del Fòrum treats metropolitan wastewater and releases biological effluent through a reported 3 km submarine outfall. Potable reuse is not established for 2025.',
    'Baix Llobregat': 'Treats wastewater from nine municipalities. Effluent supplies the associated regeneration plant or is discharged through a reported 3.2 km submarine outfall.',
    'Gavà-Viladecans': 'Treats wastewater from six communities outside Barcelona city. Reclaimed water supports agriculture and wetlands; remaining effluent is discharged through a reported 1.5 km marine outfall.',
    'Begues': 'Treats local wastewater and returns effluent to Riera de Begues. Sludge is transferred to Gavà–Viladecans. No Barcelona city wastewater.',
    'Sant Feliu de Llobregat': 'Treats wastewater from 16 inland municipalities. Discharge to the Llobregat and local reuse can indirectly support downstream drinking-water resources; no direct potable pipe or Barcelona city sewage.',
    'Vallvidrera': 'Treats wastewater from Barcelona’s mountain neighborhoods using biological and membrane processes. Discharges to Riera de Vallvidrera and sends sludge to Sant Feliu.',
    'Montcada i Reixac': 'Treats wastewater from Vallès–Besòs municipalities. Effluent and wetland-polished water return to the Besòs River. The downstream direct river intake expansion belongs to 2026.'
};
const popupHidden = new Set(['C014', 'C015', 'C025', 'C033', 'C059', 'C133', 'C134', 'C135']);
function popupConnections(f, incoming) {
    return waterConnectionData.filter(r => r.origin && r.destination && r.amount !== 0 && !['C111', 'C112'].includes(r.id) && (incoming ? (r.destination === f.name || r.direction === 'reversible' && r.origin === f.name) : (r.origin === f.name || r.direction === 'reversible' && r.destination === f.name)));
}
function connectionClass(r) {
    if (popupHidden.has(r.id))
        return 'Reference only · hidden on 2025 map';
    if (r.status === 'user_verified_research_adopted' || String(r.quantityYear) === '2025' || String(r.referenceYear) === '2025')
        return '2025 evidence';
    if (r.id === 'C061')
        return 'Contingency connection · 2025 activation unknown';
    if (Number(r.referenceYear) > 2025)
        return '2026 register reference';
    if (String(r.referenceYear) === '2023')
        return '2023 network reference';
    return 'Recorded relationship';
}
function conciseConnection(r) {
    const n = Number(r.id.slice(1));
    if ([1, 2, 4, 5, 6, 7, 8].includes(n))
        return 'River/hydroelectric release and downstream intake relationship, not a direct dedicated potable-water pipeline; downstream municipal and irrigation diversions not quantified.';
    if (n === 3)
        return 'Raw-water diversion to ETAP del Ter, not treated output or Barcelona-only allocation.';
    if (n === 92)
        return 'Dedicated raw-water intake pipeline and pumping station.';
    if (n === 17)
        return 'Reported direct transfer to Fontsanta; estimated 50–58 hm³/year.';
    if (n === 32)
        return 'Biological effluent via a reported 3 km submarine outfall; exact offshore coordinates unknown.';
    if (n >= 67 && n <= 76)
        return 'Registered discharge point; actual 2025 quantity and precise outfall alignment not established.';
    if (n >= 77 && n <= 91)
        return 'Facility-level annual reuse category; not a specific pipe allocation.';
    if (n === 45 || n === 46)
        return 'Barcelona municipality wastewater; sewer alignment is schematic.';
    if (n === 54)
        return 'Surplus desalinated water reinforces the Ter system.';
    if (n === 98 || n === 99 || n === 61)
        return 'Drought-support groundwater connection; actual annual activation and transfer unknown.';
    if (n === 93)
        return 'Regional bidirectional pipeline; annual transfer unknown.';
    if (n === 139 || n === 140)
        return 'Elevation-tier supply relationship; exact direct pipeline alignment not established.';
    if (n === 143 || n === 144 || n === 145 || n === 146)
        return 'Treated effluent returned to the receiving river or stream.';
    if (n === 147 || n === 148)
        return 'Submarine outfall; exact offshore coordinates unknown.';
    if (popupHidden.has(r.id))
        return 'Retained for reference; facility commissioning, identity or future operation requires review.';
    if (r.direction === 'reversible')
        return 'Reversible hydraulic connection; actual direction may vary.';
    const statement = (r.statement || '').trim();
    if (statement && statement.length < 190 && !/unverified|user.supplied|research update|not drawn|csv/i.test(statement))
        return statement;
    return '';
}
export function connectionInfo(f) {
    const render = (r) => { const other = r.origin === f.name ? r.destination : r.origin; const amount = r.amount == null ? 'Annual transfer quantity unknown' : r.id === 'C017' ? '≈50–58 hm³/year' : (r.id === 'C006' ? '≈' : '') + popupNumber(r.amount) + ' hm³/year'; const note = conciseConnection(r); return '<p class="popup-connection"><b>' + escPopup(other) + '</b> · ' + escPopup(amount) + '<br><small>' + escPopup(connectionClass(r)) + (r.direction === 'reversible' ? ' · ↔' : '') + (note ? ' · ' + escPopup(note) : '') + '</small></p>'; };
    return '<div class="popup-connections">' + [true, false].map(incoming => { const rows = popupConnections(f, incoming); return '<section><h4>' + (incoming ? 'Incoming connections' : 'Outgoing connections') + '</h4>' + (rows.map(render).join('') || '<p class="popup-muted">No specific connection recorded.</p>') + '</section>'; }).join('') + '</div>';
}
function popupReferences(f) {
    const p = f.research_update_20261210 || {}, a = f.additional_operational_profile || {}, d = f.reported_discharge_activity_2025 || {};
    const connectionRefs = [...popupConnections(f, true), ...popupConnections(f, false)].flatMap(r => [r.sourceReference, r.sourceDataset]);
    const raw = [f.source, ...summariseFacility(f, historyFacility(f.name), null).sources, f.technical_source_url, f.barcelona_only_source_url, f.wastewater_scope_source_url, f.official_reference_url, f.location_source, ...(operational2025[f.name]?.source || []), ...(p.sources || []), ...(a.sources || []), ...(d.sources || []), ...connectionRefs];
    const refs = new Map();
    for (const entry of raw) {
        if (typeof entry !== 'string' || !entry.trim())
            continue;
        const bits = entry.split(/\s+;\s+/);
        for (let item of bits) {
            item = item.trim();
            if (!item)
                continue;
            const key = item.replace(/\/$/, '');
            if (!refs.has(key))
                refs.set(key, item);
        }
    }
    if (!refs.size)
        return '';
    return '<details class="popup-references"><summary>References (' + refs.size + ')</summary><ul>' + [...refs.values()].map(s => '<li>' + (/^https?:\/\/[^\s]+$/i.test(s) ? '<a href="' + escPopup(s) + '" target="_blank" rel="noopener noreferrer">' + escPopup(s) + '</a>' : escPopup(s)) + '</li>').join('') + '</ul></details>';
}
/** Dates, availability, upgrades, operating periods, evidence and sources: each kept distinct, from the facility inventory and data/drought-history.json. */
function historySection(f) {
    const sum = summariseFacility(f, historyFacility(f.name), time.facilityState(f.name));
    const row = (r) => '<div class="hist-row"><dt>' + escPopup(r.label) + '</dt><dd>' + escPopup(r.value) + '</dd></div>';
    let out = '<details class="popup-history" open><summary>History and evidence</summary><dl>' + sum.rows.map(row).join('');
    if (sum.upgrades.length)
        out += row({ label: 'Upgrades', value: sum.upgrades.join('; ') });
    out += row({ label: 'Operating periods', value: sum.periods.length ? sum.periods.join('; ') : 'no inactive or reactivation periods documented' });
    out += row({ label: 'Evidence status', value: sum.evidence });
    out += '</dl>';
    if (sum.note)
        out += '<p class="popup-muted">' + escPopup(sum.note) + '</p>';
    return out + '</details>';
}
export function facilityContent(f) {
    const p = f.research_update_20261210 || {}, a = f.additional_operational_profile || {}, d = f.reported_discharge_activity_2025 || {}, s = f.adopted_technical_specs || {}, ad = f.adopted_research_20261210 || {};
    const date = f.kind === 'Registered discharge' ? 'Registered in 2026' : '';
    let out = '<div class="facility-popup"><strong class="popup-facility-name">' + escPopup(f.name) + '</strong><p class="popup-muted">' + escPopup(f.kind) + (date ? ' · ' + escPopup(date) : '') + '</p>' + historySection(f);
    const description = conciseProfiles[f.name] || f.role;
    if (description)
        out += '<p>' + escPopup(description) + '</p>';
    if (f.kind === 'Reservoir' && Number.isFinite(f.reservoir_capacity_hm3))
        out += popupLine('Storage capacity', f.name === 'Pantà del Pasteral' ? '1.4–2 hm³' : popupNumber(f.reservoir_capacity_hm3) + ' hm³');
    if (Number.isFinite(f.storage_capacity_m3))
        out += popupLine('Storage capacity', popupNumber(f.storage_capacity_m3) + ' m³');
    if (f.kind === 'Reservoir' && reservoirDownstream[f.name])
        out += popupLine('Downstream connection', reservoirDownstream[f.name]);
    if (f.kind === 'Reservoir' && f.name === 'Pantà de la Llosa del Cavall')
        out += popupLine('2025 reported release subtotal', '≈47.87 hm³/year (two outlets)');
    if (Number.isFinite(f.volume_hm3)) {
        const v = ad.volume_range_hm3 ? '≈' + ad.volume_range_hm3.join('–') : (ad.volume_basis ? '≈' : '') + popupNumber(f.volume_hm3);
        out += popupLine('2025 annual throughput', v + ' hm³/year');
    }
    if (Number.isFinite(f.barcelona_only_hm3))
        out += popupLine(f.kind === 'Wastewater treatment' ? 'Barcelona wastewater' : 'Direct Barcelona allocation', popupNumber(f.barcelona_only_hm3) + ' hm³/year');
    const specs = [['Rated treatment capacity', s.rated_treatment_m3_s ?? p.rated_treatment_m3_s, 'm³/s'], ['Rated treatment capacity', s.rated_l_s ?? p.rated_l_s ?? s.rated_2025_l_s ?? p.rated_2025_l_s, 'L/s'], ['Rated production capacity', s.rated_hm3_year ?? p.rated_hm3_year, 'hm³/year'], ['Rated treatment capacity', s.rated_m3_day ?? p.rated_m3_day, 'm³/day'], ['Distribution flow', f.distribution_flow_m3_s, 'm³/s'], ['Maximum distribution capacity', f.max_distribution_capacity_m3_s, 'm³/s'], ['Pumping toward Abrera', f.pumping_to_abrera_m3_s, 'm³/s'], ['Pumping toward Trinitat', f.pumping_to_trinitat_m3_s, 'm³/s'], ['Interconnection tunnel', f.interconnection_tunnel_km, 'km'], ['2025 raw intake', s.reported_raw_intake_hm3 ?? p.reported_raw_intake_hm3, 'hm³/year'], ['2025 EDR treatment', s.reported_edr_hm3 ?? p.reported_edr_hm3, 'hm³/year']];
    for (const [label, v, unit] of specs)
        if (Number.isFinite(v))
            out += popupLine(label, popupNumber(v) + ' ' + unit);
    if (p.display_flow_proxy_hm3_year != null && f.name === 'La Llagosta')
        out += popupLine('Temporary colour basis', '4.415 hm³/year annualised rated capacity, not measured output');
    if (a.incoming_supply)
        out += popupLine('Incoming supply', a.incoming_supply);
    if (a.service_area && !conciseProfiles[f.name])
        out += popupLine('Service area', a.service_area);
    if (a.current_reuse_and_transfers && !conciseProfiles[f.name])
        out += popupLine('Reuse and transfers', a.current_reuse_and_transfers);
    if (f.user_supplied_technical_notes && !conciseProfiles[f.name] && f.kind !== 'Reservoir')
        out += '<p>' + escPopup(f.user_supplied_technical_notes) + '</p>';
    if (d.aca_authorization_id)
        out += popupLine('Authorization', d.aca_authorization_id);
    if (d.receiving_water_body)
        out += popupLine('Reported receiving water', d.receiving_water_body);
    let follow = p.review_note || '';
    if (d.reconciliation_note)
        follow += (follow ? ' ' : '') + d.reconciliation_note;
    if (follow)
        out += '<p class="popup-followup"><i><b>Follow-up:</b> ' + escPopup(follow) + '</i></p>';
    return out + '</div>';
}
export function facilityPopup(f) { return facilityContent(f) + connectionInfo(f) + popupReferences(f); }
export function facilityIcon(f, iconColor = INACTIVE_COLOR) { let color = iconColor, shape = '<path d="M31 7 C25 18 13 30 14 41 C13 52 22 58 32 57 C43 57 51 49 50 39 C49 29 38 17 31 7Z"/><path d="M20 39 Q18 48 27 51"/>'; if (f.kind === 'Registered discharge') {
    shape = '<circle cx="32" cy="32" r="11"/><path d="M16 48Q24 42 32 48T48 48 M32 12V21 M27 17L32 22L37 17"/>';
}
else if (f.kind === 'Reservoir' && ['Pantà de Sau', 'Pantà de Susqueda', 'Pantà del Pasteral', 'Pantà de la Baells', 'Pantà de la Llosa del Cavall', 'Pantà de Sant Ponç'].includes(f.name ?? '')) {
    shape = '<g transform="translate(-.6 0)"><path d="M7 45L12 5H20V14H25V18 M20 8H51 M7 45Q18 40 29 44T49 46Q56 45 60 41 M48 46L54 5H59V43 M12 43C11 34 15 24 20 15 M21 42C19 34 23 23 29 12H35V18 M23 42C22 34 26 23 31 16 M30 43C28 33 32 23 39 12H45V18 M32 44C31 33 35 23 40 16 M42 45C40 35 43 26 45 18" stroke-width="1.65"/><path d="M11 49Q17 46 23 48T35 48Q31 52 24 50T11 49Z M30 51Q36 54 43 51T56 53Q50 51 44 54T30 51Z M2 59Q16 49 31 55T60 55Q48 64 31 58T2 59Z" fill="${iconColor}" stroke="none"/></g>'.replace('${iconColor}', iconColor);
}
else if (f.kind === 'Reservoir' || f.kind === 'Distribution reservoir') {
    shape = '<path d="M15 12V28 M49 12V28 M15 33V43Q15 51 23 51H41Q49 51 49 43V33 M15 19Q18 19 20 21T27 21T34 21T41 21T49 21 M11 28H20Q27 28 27 38H23Q23 33 18 32H11 M53 28H44Q37 28 37 38H41Q41 33 46 32H53"/>';
}
else if (f.kind === 'Water regeneration') {
    shape = '<path d="M13 30 A19 19 0 0 1 46 17 L51 24 M51 13 L51 24 L40 24 M51 34 A19 19 0 0 1 18 47 L13 40 M13 51 L13 40 L24 40"/>';
}
else if (f.kind === 'Desalination') {
    shape = '<path d="M5 46 Q16 44 24 26 C36 4 59 20 52 33 C49 23 37 25 36 34 Q37 44 59 46"/><path d="M6 53 Q14 48 23 53 T42 53 T59 53"/><path d="M12 35 Q18 31 20 23 M45 13 L47 8"/>';
}
else if (f.kind === 'Distribution') {
    shape = '<path d="M8 24 L28 24 L28 16 L38 16 L38 24 Q55 22 55 38 L55 40 L44 40 L44 35 Q43 33 37 34 L8 34Z"/><path d="M33 16 L33 8 M23 8 Q33 10 43 8 M8 21 L8 37"/><path d="M49 44 Q41 54 46 58 Q52 62 54 55 Q55 51 49 44Z"/>';
}
else if (f.kind === 'Wastewater treatment') {
    shape = '<ellipse cx="22" cy="24" rx="12" ry="17"/><path d="M22 7H32C40 7 45 14 45 24S40 41 32 41H22 M43 11H54C60 11 63 18 63 24S60 37 54 37H43 M29 12C20 17 20 24 24 30 M11 31H29 M12 35H25 M15 39H21 M12 35V51 M16 39V53 M21 41V54 M3 51Q7 51 10 54T18 54T26 54T34 54 M3 58Q7 58 10 61T18 61T26 61T34 61"/>';
} return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="' + iconColor + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + shape + '</g></svg>'; }
export function installFacilities(map) {
    const toggle = byId('facility-visible'), entries = [];
    const overlay = document.createElement('div');
    overlay.id = 'facility-edge-overlay';
    document.body.append(overlay);
    const popup = document.createElement('div');
    popup.id = 'facility-priority-popup';
    popup.hidden = true;
    popup.setAttribute('role', 'region');
    popup.setAttribute('aria-label', 'Facility information');
    document.body.append(popup);
    let timer = 0, pinned = false, selected = null, focusN = Number(window.__cycleStep || 0);
    // a scale selected in the circle keeps its own facilities in full colour and fades the rest (they stay visible and clickable)
    const seaOrigins = new Set(waterConnectionData.filter(r => /sea/i.test(r.destination || '')).map(r => r.origin));
    const FOCUS_KINDS = { 1: ['Reservoir'], 2: ['Drinking water production', 'Desalination'], 4: ['Wastewater treatment'], 5: ['Water regeneration', 'Registered discharge'] };
    function recMatch(r) { if (!focusN)
        return true; if (focusN === 3)
        return r.kind === 'Distribution reservoir' || r.kind === 'Distribution' || r.name === 'Fontsanta' || r.name === 'Trinitat' || (r.network || '').startsWith('ATL') || (r.network || '').startsWith('Aigües de Barcelona'); if ((FOCUS_KINDS[focusN] || []).includes(r.kind))
        return true; return focusN === 5 && r.kind === 'Wastewater treatment' && seaOrigins.has(r.name); }
    window.__layerFocus = (n) => { focusN = n || 0; applyFocus(); };
    function close() { clearTimeout(timer); popup.hidden = true; pinned = false; selected = null; window.dispatchEvent(new CustomEvent('facility-selected', { detail: [] })); }
    function hideLater() { clearTimeout(timer); if (!pinned)
        timer = window.setTimeout(close, 300); }
    /** Records at a shared coordinate that exist in the selected month (all of them in the 2025 reference). */
    function availRecs(f) { return (siteGroups.get(f.coordinates.join(',')) || [f]).filter(r => { const c = time.facilityClass(r.name); return c === null || c === 'on'; }); }
    function show(f, anchor, pin = false) { clearTimeout(timer); if (pinned && !pin && selected !== f)
        return; if (pin && pinned && selected === f) {
        close();
        return;
    } pinned = pin || pinned; selected = f; window.dispatchEvent(new CustomEvent('facility-selected', { detail: availRecs(f).map(r => r.name) })); popup.innerHTML = '<button class="facility-close" type="button" aria-label="Close facility information">×</button>' + availRecs(f).map(r => facilityPopup(r)).join('<hr>'); qs(popup, 'button').onclick = close; popup.hidden = false; const ls = document.getElementById('landscape'), lr = ls && !ls.hidden ? ls.getBoundingClientRect() : null; popup.style.left = 'auto'; popup.style.top = 'auto'; popup.style.right = (18 + (window.__rightInset ? window.__rightInset() : 0)) + 'px'; popup.style.bottom = (lr ? Math.round(innerHeight - lr.top + 10) : 84) + 'px'; }
    popup.addEventListener('mouseenter', () => clearTimeout(timer));
    popup.addEventListener('mouseleave', hideLater);
    document.addEventListener('keydown', e => { if (e.key === 'Escape')
        close(); });
    const siteGroups = new Map();
    for (const f of facilityData) {
        if (!f.coordinates || !studyIncluded(f))
            continue;
        const k = f.coordinates.join(',');
        if (!siteGroups.has(k))
            siteGroups.set(k, []);
        siteGroups.get(k).push(f);
    }
    function facilityZoom(f) {
        const c = f.coordinates;
        let best = 1e9;
        for (const k of siteGroups.keys()) {
            const [x, y] = k.split(',').map(Number);
            if (x === c[0] && y === c[1])
                continue;
            const d = Math.hypot((x - c[0]) * 83500, (y - c[1]) * 111200);
            if (d < best)
                best = d;
        }
        const z = Math.log2(156543.03 * Math.cos(c[1] * Math.PI / 180) * 62 / Math.max(best, 30));
        const cz = window.__cityZoom && window.__cityZoom();
        return Math.max(10.5, Math.min(cz ? cz + 1 : 12.5, z));
    }
    function flyToFacility(f) {
        close();
        const z = facilityZoom(f);
        const after = () => { if (selected === f && !popup.hidden)
            return; const en = entries.find(x => x.f === f); show(f, (en && en.e) || document.body, true); };
        if (window.__zoomTo && window.__cityZoom && window.__cityZoom() != null)
            window.__zoomTo(f.coordinates, z, after);
        else {
            const c = map.getCenter();
            if (Math.abs(map.getZoom() - z) < .02 && Math.hypot(c.lng - f.coordinates[0], c.lat - f.coordinates[1]) < 1e-4)
                after();
            else {
                map.once('moveend', after);
                map.flyTo({ center: f.coordinates, zoom: z, duration: 1800, essential: true });
            }
        }
    }
    const normS = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    window.__highlightFacility = (name) => {
        for (const x of entries) {
            x.e.classList.remove('fac-hl');
            x.arrow && x.arrow.classList.remove('fac-hl');
        }
        if (!name)
            return false;
        const x = entries.find(x => (siteGroups.get(x.f.coordinates.join(',')) || [x.f]).some(r => r.name === name));
        if (!x)
            return false;
        x.e.classList.add('fac-hl');
        x.arrow && x.arrow.classList.add('fac-hl');
        return true;
    };
    window.__flyToCoord = (c) => { close(); map.flyTo({ center: c, zoom: Math.max(map.getZoom(), 12.2), duration: 1600, essential: true }); };
    window.__searchFacilities = (q) => { const t = normS(q).split(/\s+/).filter(Boolean); if (!t.length)
        return []; return facilityData.filter(f => f.coordinates && studyIncluded(f) && t.every(w => normS(f.name + ' ' + f.kind).includes(w))).sort((x, y) => normS(x.name).startsWith(t[0]) === normS(y.name).startsWith(t[0]) ? x.name.localeCompare(y.name) : normS(x.name).startsWith(t[0]) ? -1 : 1).map(f => ({ name: f.name, kind: f.kind, go: () => flyToFacility(f) })); };
    function bind(el, f) { el.addEventListener('click', e => { e.stopPropagation(); flyToFacility(f); }); }
    byId('facility-overview').onclick = () => { close(); cameraState.view = 'territory'; fitCurrentView(map); if (window.__flowRefit)
        window.__flowRefit(); };
    byId('facility-city').onclick = () => { close(); cameraState.view = 'city'; fitCurrentView(map); if (window.__flowRefit)
        window.__flowRefit(); };
    byId('territory-home').onclick = byId('facility-overview').onclick;
    for (const records of siteGroups.values()) {
        const f = records[0];
        const e = document.createElement('button');
        e.type = 'button';
        e.className = 'facility-doodle-marker';
        e.setAttribute('aria-label', records.map(r => r.name + ' — ' + r.kind).join(' / '));
        e.style.cssText = 'width:44px;height:44px;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;cursor:pointer;line-height:0;z-index:3;';
        const img = document.createElement('img');
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(facilityIcon(f));
        img.alt = '';
        img.draggable = false;
        img.style.cssText = 'display:block;width:44px;height:44px;pointer-events:auto;cursor:pointer;filter:drop-shadow(0 0 1px white);';
        e.appendChild(img);
        if (f.kind === 'Reservoir') {
            e.classList.add('reservoir-marker');
            const label = document.createElement('span');
            label.className = 'reservoir-label';
            label.textContent = f.name.replace(/^Pantà (de la |del |de )/, '');
            e.appendChild(label);
        }
        new maplibregl.Marker({ element: e, anchor: 'center', pitchAlignment: 'viewport', rotationAlignment: 'viewport' }).setLngLat(f.coordinates).addTo(map);
        const arrow = document.createElement('button');
        arrow.type = 'button';
        arrow.className = 'facility-edge-arrow';
        arrow.hidden = true;
        arrow.setAttribute('aria-label', records.map(r => r.name).join(' / ') + ' — off-screen facility');
        arrow.innerHTML = '<img alt="" draggable="false" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(facilityIcon(f)) + '"><span class="dir"><i></i></span>';
        overlay.append(arrow);
        bind(e, f);
        bind(arrow, f);
        entries.push({ f, e, arrow });
    }
    function recordColor(f) { if (f.research_update_20261210?.display_status === 'grey')
        return CONTEXT_COLOR; return focusN && recMatch(f) ? facilityDisplayColor(f) : INACTIVE_COLOR; }
    function siteColor(records) { if (records.every(f => f.research_update_20261210?.display_status === 'grey'))
        return CONTEXT_COLOR; const active = focusN ? records.filter(f => recMatch(f) && f.research_update_20261210?.display_status !== 'grey') : []; if (!active.length)
        return INACTIVE_COLOR; if (active.length === 1)
        return recordColor(active[0]); const natural = active.map(reservoirStorage).filter(v => v !== null); if (natural.length)
        return reservoirStorageColor(Math.max(...natural)); const capacities = active.map(distributionStorage).filter(v => v !== null); if (capacities.length)
        return storageColor(Math.max(...capacities)); const colors = new Set(active.map(recordColor)); return colors.size === 1 ? [...colors][0] : UNKNOWN_COLOR; }
    function applyFocus() { for (const { f, e, arrow } of entries) {
        const recs = siteGroups.get(f.coordinates.join(',')) || [f], color = siteColor(recs);
        const uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(facilityIcon(f, color));
        for (const node of [e, arrow]) {
            node.classList.remove('fac-faded');
            const img = node.querySelector('img');
            if (img && img.getAttribute('src') !== uri)
                img.src = uri;
            node.style.setProperty('--facility-flow-color', color);
        }
    } clusterPass(); }
    /** Historical month, default network: a site shows only while at least one of its records is documented or provisionally operational that month.
        Absent, unresolved and uncertain-window records are not drawn as operational (unknown never means "did not exist", it means "not shown"). */
    function histSite(f) { if (time.getState().mode !== 'historical')
        return null; const cls = (siteGroups.get(f.coordinates.join(',')) || [f]).map(r => time.facilityClass(r.name)).filter((c) => c !== null); if (!cls.length)
        return null; return cls.some(c => c === 'on') ? null : 'absent'; }
    time.subscribe(() => {
        // an open facility panel follows the shared month: unavailable sites clear the selection, the rest re-read their state
        if (selected && !popup.hidden) {
            const f = selected;
            if (histSite(f) === 'absent')
                close();
            else {
                const body = availRecs(f).map(r => facilityPopup(r)).join('<hr>');
                window.dispatchEvent(new CustomEvent('facility-selected', { detail: availRecs(f).map(r => r.name) }));
                const btn = popup.querySelector('button');
                popup.innerHTML = '';
                if (btn)
                    popup.append(btn);
                popup.insertAdjacentHTML('beforeend', body);
            }
        }
        refresh();
    });
    function refreshBase() {
        const rect = map.getContainer().getBoundingClientRect(), board = byId('waterboard'), br = board.getBoundingClientRect(), cb = (maybeId('scale-chips') || board).getBoundingClientRect();
        const L = rect.left + 22, R = rect.right - 22 - (window.__rightInset ? window.__rightInset() : 0), T = rect.top + 22, B = rect.bottom - 22 - (window.__bottomInset ? window.__bottomInset() : 0), cx = (L + R) / 2, cy = (T + B) / 2, used = [];
        for (const { f, e, arrow } of entries) {
            const p = map.project(f.coordinates), x = p.x + rect.left, y = p.y + rect.top;
            const off = x < L || x > R || y < T || y > B;
            const hs = histSite(f);
            e.setAttribute('aria-label', availRecs(f).map(r => r.name + ' — ' + r.kind).join(' / '));
            e.style.display = toggle.checked && !off && hs !== 'absent' ? '' : 'none';
            e.classList.toggle('fac-hist-unsure', hs === 'unsure');
            arrow.hidden = !toggle.checked || !off || hs === 'absent';
            arrow.classList.toggle('fac-hist-unsure', hs === 'unsure');
            if (arrow.hidden)
                continue;
            const dx = x - cx, dy = y - cy, t = Math.min(dx > 0 ? (R - cx) / dx : dx < 0 ? (L - cx) / dx : Infinity, dy > 0 ? (B - cy) / dy : dy < 0 ? (T - cy) / dy : Infinity);
            let ax = cx + dx * t, ay = cy + dy * t;
            const vertical = Math.abs(ax - L) < 1 || Math.abs(ax - R) < 1;
            const blocked = (xx, yy) => (!board.hidden && xx > br.left - 20 && xx < br.right + 20 && yy > br.top - 20 && yy < br.bottom + 20) || (xx > cb.left - 24 && xx < cb.right + 24 && yy > cb.top - 24 && yy < cb.bottom + 24);
            const free = (xx, yy) => !blocked(xx, yy) && used.every(q => Math.hypot(xx - q[0], yy - q[1]) >= 36);
            let best = null;
            for (let i = 0; i < 80; i++) {
                const delta = (i === 0 ? 0 : Math.ceil(i / 2) * 38 * (i % 2 ? 1 : -1));
                let xx = vertical ? ax : Math.max(L, Math.min(R, ax + delta)), yy = vertical ? Math.max(T, Math.min(B, ay + delta)) : ay;
                if (free(xx, yy)) {
                    best = [xx, yy];
                    break;
                }
            }
            if (!best) {
                for (let i = 0; i < 80; i++) {
                    let xx = R, yy = T + i * 38;
                    if (yy > B)
                        break;
                    if (free(xx, yy)) {
                        best = [xx, yy];
                        break;
                    }
                }
            }
            if (best) {
                [ax, ay] = best;
            }
            used.push([ax, ay]);
            arrow.style.left = ax + 'px';
            arrow.style.top = ay + 'px';
            qs(arrow, '.dir').style.transform = 'rotate(' + Math.atan2(y - ay, x - ax) * 180 / Math.PI + 'deg)';
        }
    }
    /* ===== clusters: facilities too close to show separately merge into a counter that opens as you zoom in ===== */
    let CL_THR = 46, CL_LO = 26, curSize = 44;
    const clusterLayer = document.createElement('div');
    clusterLayer.id = 'facility-cluster-layer';
    map.getContainer().appendChild(clusterLayer);
    const badgePool = [];
    function getBadge(i) {
        if (badgePool[i])
            return badgePool[i];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fc-badge';
        b.innerHTML = '<span class="fc-halo"></span><span class="fc-n"></span><span class="fc-pips"></span>';
        b.addEventListener('click', e => { e.stopPropagation(); zoomCluster(b); });
        clusterLayer.append(b);
        badgePool[i] = b;
        return b;
    }
    function zoomCluster(b) {
        const i = b._z;
        if (!i)
            return;
        close();
        const cz = window.__cityZoom && window.__cityZoom();
        if ((b._items || []).length >= 8 && window.__goCity && window.__goCity())
            return;
        const dz = Math.max(.8, Math.min(6, Math.log2(62 / Math.max(i.md, .5)))), target = Math.min(cz || 14.7, i.z + dz);
        if (window.__zoomTo)
            window.__zoomTo(i.c, target);
        else
            map.flyTo({ center: i.c, zoom: target, duration: 1800, essential: true });
    }
    function showCluster(b) {
        const items = b._items || [];
        clearTimeout(timer);
        if (pinned && selected === b) {
            close();
            return;
        }
        pinned = true;
        selected = b;
        popup.innerHTML = '<button class="facility-close" type="button" aria-label="Close">×</button><strong>' + items.length + ' facilities close together</strong><p style="margin:4px 0 6px;color:#526574">Zoom in to see them separately.</p><ul style="margin:0;padding-left:16px">' + items.map(r => '<li>' + r.name + ' <span style="color:#647583">· ' + r.kind + '</span></li>').join('') + '</ul>';
        qs(popup, 'button').onclick = close;
        popup.hidden = false;
        const r = b.getBoundingClientRect(), w = popup.offsetWidth, h = popup.offsetHeight;
        let x = r.right + 12;
        if (x + w > innerWidth - 12)
            x = r.left - w - 12;
        popup.style.left = Math.max(12, Math.min(innerWidth - w - 12, x)) + 'px';
        popup.style.top = Math.max(12, Math.min(innerHeight - h - 12, r.top + r.height / 2 - h / 2)) + 'px';
    }
    const leadSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    leadSvg.setAttribute('style', 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none');
    clusterLayer.prepend(leadSvg);
    function applySize(sz) { if (sz === curSize)
        return; curSize = sz; for (const x of entries) {
        x.e.style.width = x.e.style.height = sz + 'px';
        const im = qs(x.e, 'img');
        if (im)
            im.style.width = im.style.height = sz + 'px';
    } }
    function relax(P, s) { const Q = P.map(p => [p[0], p[1]]), m = s + 4; for (let it = 0; it < 80; it++) {
        for (let i = 0; i < Q.length; i++)
            for (let j = i + 1; j < Q.length; j++) {
                let dx = Q[j][0] - Q[i][0], dy = Q[j][1] - Q[i][1], dd = Math.hypot(dx, dy);
                if (dd < 1e-6) {
                    dx = Math.cos(i * 2.4 + j);
                    dy = Math.sin(i * 2.4 + j);
                    dd = 1;
                }
                if (dd < m) {
                    const k = (m - dd) / 2 / dd;
                    Q[i][0] -= dx * k;
                    Q[i][1] -= dy * k;
                    Q[j][0] += dx * k;
                    Q[j][1] += dy * k;
                }
            }
        for (let i = 0; i < Q.length; i++) {
            Q[i][0] += (P[i][0] - Q[i][0]) * .03;
            Q[i][1] += (P[i][1] - Q[i][1]) * .03;
        }
    } return Q; }
    const SPREAD_Z = 11;
    function clusterPass() {
        const shifts = [], zoomNow = map.getZoom(), sv = !!window.__isSpreadView && window.__isSpreadView(), sz = sv ? 26 : Math.round(Math.max(26, Math.min(44, 44 - 18 * (zoomNow - 9.5) / 1.5))), spreadMode = sv || zoomNow >= SPREAD_Z;
        CL_THR = sz + 2;
        CL_LO = Math.round(sz * .6);
        applySize(sz);
        const allVis = entries.filter(x => x.e.style.display !== 'none'), rv = cameraState.view === 'territory' ? allVis.filter(x => x.f.kind === 'Reservoir') : [], vis = rv.length ? allVis.filter(x => !rv.includes(x)) : allVis, n = vis.length;
        const P = vis.map((x) => { const p = map.project(x.f.coordinates); return [p.x, p.y]; });
        const thr = (map.getZoom() >= 14.5 || spreadMode) ? 0 : CL_THR, par = vis.map((_, i) => i), find = (i) => par[i] === i ? i : (par[i] = find(par[i])), nn = new Array(n).fill(1e9);
        for (let i = 0; i < n; i++)
            for (let j = i + 1; j < n; j++) {
                const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
                if (d < nn[i])
                    nn[i] = d;
                if (d < nn[j])
                    nn[j] = d;
                if (d < thr)
                    par[find(i)] = find(j);
            }
        const groups = new Map();
        for (let i = 0; i < n; i++) {
            const r = find(i);
            if (!groups.has(r))
                groups.set(r, []);
            groups.get(r).push(i);
        }
        let bi = 0;
        for (const idx of groups.values()) {
            if (idx.length === 1) {
                const x = vis[idx[0]], img = qs(x.e, 'img');
                img.style.transform = '';
                img.style.opacity = '';
                img.style.pointerEvents = 'auto';
                const lb = x.e.querySelector('.reservoir-label');
                if (lb) {
                    lb.style.opacity = '';
                    lb.style.transform = '';
                }
                continue;
            }
            const cx = idx.reduce((a, i) => a + P[i][0], 0) / idx.length, cy = idx.reduce((a, i) => a + P[i][1], 0) / idx.length;
            let msum = 0;
            const items = [], kinds = new Set();
            for (const i of idx) {
                const x = vis[i], m = Math.max(0, Math.min(1, (nn[i] - CL_LO) / (CL_THR - CL_LO))), e = m * m * (3 - 2 * m);
                msum += e;
                const img = qs(x.e, 'img'), dx = (cx - P[i][0]) * (1 - e), dy = (cy - P[i][1]) * (1 - e);
                if (Math.hypot(dx, dy) > .3) {
                    const q = map.unproject([P[i][0] + dx, P[i][1] + dy]);
                    shifts.push({ k: x.f.coordinates.join(','), d: [q.lng, q.lat] });
                }
                img.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + (.4 + .6 * e).toFixed(3) + ')';
                img.style.opacity = Math.max(0, Math.min(1, (e - .05) / .85)).toFixed(2);
                img.style.pointerEvents = e < .55 ? 'none' : 'auto';
                const lb = x.e.querySelector('.reservoir-label');
                if (lb) {
                    lb.style.transform = '';
                    lb.style.opacity = Math.max(0, (e - .6) / .4).toFixed(2);
                }
                for (const r of (siteGroups.get(x.f.coordinates.join(',')) || [x.f])) {
                    items.push(r);
                    kinds.add(r.kind);
                }
            }
            let md = 1e9;
            for (let a = 0; a < idx.length; a++)
                for (let c = a + 1; c < idx.length; c++)
                    md = Math.min(md, Math.hypot(P[idx[a]][0] - P[idx[c]][0], P[idx[a]][1] - P[idx[c]][1]));
            const lc = idx.reduce((a, i) => [a[0] + vis[i].f.coordinates[0] / idx.length, a[1] + vis[i].f.coordinates[1] / idx.length], [0, 0]);
            const ea = msum / idx.length, op = 1 - ea;
            if (op < .02)
                continue;
            const b = getBadge(bi++), size = 36;
            b.classList.remove('fac-faded');
            b._items = items;
            b._z = { md, z: map.getZoom(), c: lc };
            b.style.display = '';
            b.style.transform = 'translate(' + (cx - size / 2).toFixed(1) + 'px,' + (cy - size / 2).toFixed(1) + 'px) scale(' + (.72 + .28 * op).toFixed(3) + ')';
            b.style.opacity = op.toFixed(2);
            b.style.pointerEvents = op < .4 ? 'none' : 'auto';
            qs(b, '.fc-n').textContent = String(items.length);
            const ks = [...new Set(items.map(recordColor))].sort(), sig = ks.join('|');
            if (b._sig !== sig) {
                b._sig = sig;
                const pips = qs(b, '.fc-pips');
                pips.innerHTML = ks.map((color, i) => { const a = 2 * Math.PI * i / ks.length - Math.PI / 2; return '<i style="left:' + (18 + 22 * Math.cos(a) - 3.5).toFixed(1) + 'px;top:' + (18 + 22 * Math.sin(a) - 3.5).toFixed(1) + 'px;background:' + color + '"></i>'; }).join('');
            }
            b.setAttribute('aria-label', items.length + ' facilities close together: ' + items.map(r => r.name).join(', '));
        }
        for (let k = bi; k < badgePool.length; k++) {
            badgePool[k].style.display = 'none';
        }
        let lead = '';
        if (spreadMode && n) {
            const Q = relax(P, sz);
            for (let i = 0; i < n; i++) {
                const dx = Q[i][0] - P[i][0], dy = Q[i][1] - P[i][1], dist = Math.hypot(dx, dy), img = qs(vis[i].e, 'img');
                if (dist > .5) {
                    img.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
                    const q = map.unproject([Q[i][0], Q[i][1]]);
                    shifts.push({ k: vis[i].f.coordinates.join(','), d: [q.lng, q.lat] });
                }
                else
                    img.style.transform = '';
                if (dist > 4) {
                    const ux = dx / dist, uy = dy / dist, ex = Q[i][0] - ux * sz * .5, ey = Q[i][1] - uy * sz * .5;
                    lead += '<line x1="' + P[i][0].toFixed(1) + '" y1="' + P[i][1].toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="' + siteColor(siteGroups.get(vis[i].f.coordinates.join(',')) || [vis[i].f]) + '" stroke-width="1.2"/><circle cx="' + P[i][0].toFixed(1) + '" cy="' + P[i][1].toFixed(1) + '" r="2.4" fill="' + siteColor(siteGroups.get(vis[i].f.coordinates.join(',')) || [vis[i].f]) + '" stroke="#fff" stroke-width="1"/>';
                }
            }
        }
        if (rv.length) { // basin scale: every reservoir stays an individual icon, set slightly aside with a leader to its exact spot
            const PR = rv.map((x) => { const p = map.project(x.f.coordinates); return [p.x, p.y]; }), QR = relax(PR, sz + 20);
            rv.forEach((x, i) => {
                const img = qs(x.e, 'img'), lb = x.e.querySelector('.reservoir-label'), dx = QR[i][0] - PR[i][0], dy = QR[i][1] - PR[i][1], dist = Math.hypot(dx, dy);
                img.style.opacity = '';
                img.style.pointerEvents = 'auto';
                if (lb)
                    lb.style.opacity = '';
                const tr = dist > .5 ? 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)' : '';
                img.style.transform = tr;
                if (lb)
                    lb.style.transform = (tr ? tr + ' ' : '') + 'translateX(-50%)';
                if (dist > .5) {
                    const q = map.unproject([QR[i][0], QR[i][1]]);
                    shifts.push({ k: x.f.coordinates.join(','), d: [q.lng, q.lat] });
                }
                if (dist > 4) {
                    const ux = dx / dist, uy = dy / dist, ex = QR[i][0] - ux * sz * .5, ey = QR[i][1] - uy * sz * .5, col = siteColor(siteGroups.get(x.f.coordinates.join(',')) || [x.f]);
                    lead += '<line x1="' + PR[i][0].toFixed(1) + '" y1="' + PR[i][1].toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="' + col + '" stroke-width="1.2"/><circle cx="' + PR[i][0].toFixed(1) + '" cy="' + PR[i][1].toFixed(1) + '" r="2.4" fill="' + col + '" stroke="#fff" stroke-width="1"/>';
                }
            });
        }
        leadSvg.innerHTML = lead;
        if (window.__setSiteShifts)
            window.__setSiteShifts(shifts);
    }
    function refresh() { refreshBase(); clusterPass(); }
    toggle.onchange = () => { close(); refresh(); };
    map.on('move', refresh);
    map.on('resize', refresh);
    byId('hidewater').addEventListener('click', refresh);
    byId('wateropen').addEventListener('click', refresh);
    refresh();
    applyFocus();
}
export function installFacilityList() { (() => { const list = byId('facility-list'), detail = byId('facility-detail'); document.querySelectorAll('[data-icon-kind]').forEach(el => { const span = document.createElement('span'); span.style.cssText = 'display:inline-block;width:20px;height:20px;flex:none'; span.innerHTML = facilityIcon({ kind: el.dataset.iconKind ?? '' }); const svgEl = qs(span, ':scope > *'); svgEl.setAttribute('width', '20'); svgEl.setAttribute('height', '20'); el.prepend(span); }); for (const f of facilityData) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = f.name + ' · ' + studyClass(f) + (f.coordinates ? '' : ' · location pending');
    b.onclick = () => { detail.hidden = false; detail.innerHTML = facilityPopup(f); };
    list.append(b);
} })(); }
