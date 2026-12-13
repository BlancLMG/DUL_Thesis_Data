// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** A date exactly as precisely as the record gives it: YYYY, YYYY-MM or YYYY-MM-DD. No month or day is ever invented. */
export function formatDate(v) {
    if (!v)
        return '';
    const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(v.trim());
    if (!m)
        return v;
    const mon = m[2] ? MONTHS[Number(m[2]) - 1] : '';
    if (m[3])
        return `${Number(m[3])} ${mon} ${m[1]}`;
    return mon ? `${mon} ${m[1]}` : m[1];
}
const STATE_LABEL = {
    operational_documented: 'Operating: documented',
    operational_documented_by_period: 'Operating: documented for this period',
    documented_by_or_inferred: 'Operating: documented by an evidence bound or inferred from the parent facility (provisional)',
    operational_provisional: 'Operating: provisional (prior research, not independently verified)',
    documentation_window: 'Uncertain: inside a documentation window, so it is not drawn as operating',
    activation_window: 'Uncertain: inside an activation window, so it is not drawn as operating',
    provisional_service_year_window: 'Uncertain: inside the provisional service year, so it is not drawn as operating',
    possible_not_confirmed: 'Uncertain: possible but not confirmed, so it is not drawn as operating',
    continuous_activation_not_yet_documented: 'Unknown: no documented activation, which does not mean it did not exist',
    unknown: 'Unknown: status not documented, which does not mean it did not exist',
    not_yet_operational: 'Not yet operating in this month',
    before_earliest_possible: 'Not yet operating: before the earliest possible date',
    not_operational_in_2007: 'Not operating in this month',
};
export const stateLabel = (s) => STATE_LABEL[s] ?? 'Unknown: status not documented';
const EVIDENCE_LABEL = {
    operator: 'Confirmed by the operator',
    prior_research: 'Prior research (not independently verified here)',
    provisional: 'Provisional',
    parent_inference: 'Inferred from the parent facility (provisional)',
    excluded_duplicate: 'Excluded: duplicate record',
};
export const evidenceLabel = (e) => (e ? (EVIDENCE_LABEL[e] ?? e.replace(/_/g, ' ')) : 'Not recorded');
const str = (v) => (typeof v === 'string' ? v : '');
/** Collects the dates, upgrades, operating periods, evidence and sources for one facility. `state` is the raw master state for the selected month (null in the 2025 reference). */
export function summariseFacility(f, h, state) {
    const rf = h?.research_followup ?? {};
    const rows = [];
    const started = str(rf.construction_started), completed = str(rf.construction_completed);
    const construction = f.construction_date || (started || completed ? [started && `started ${formatDate(started)}`, completed && `completed ${formatDate(completed)}`].filter(Boolean).join(', ') : '');
    rows.push({ label: 'Construction', value: f.construction_date ? formatDate(f.construction_date) : construction || 'not documented' });
    const commissioning = f.commissioning_date || str(rf.inauguration_date);
    rows.push({ label: 'Commissioning / commencement', value: commissioning ? formatDate(commissioning) : 'not documented' });
    const first = f.first_operational_date || h?.first_operational_date || '';
    rows.push({ label: 'Earliest documented operation', value: first ? formatDate(first) : 'not documented' });
    const threshold = f.historical_activation_threshold || h?.activation_threshold || '';
    const evidence = f.historical_activation_evidence || h?.activation_evidence || h?.evidence_status || '';
    const confirmed = evidence === 'operator' || evidence === 'prior_research';
    const win = h?.activation_window_start && h.activation_window_end ? ` (window ${formatDate(h.activation_window_start)} to ${formatDate(h.activation_window_end)})` : '';
    rows.push({
        label: confirmed ? 'Activation threshold in the model' : 'Provisional activation threshold',
        value: threshold ? `${formatDate(threshold)}${confirmed ? '' : ' (provisional, not a commissioning date)'}${win}` : 'none: the facility is not drawn in past months until it is documented',
    });
    if (state !== null)
        rows.push({ label: 'This month', value: stateLabel(state) });
    const upgrades = (h?.capacity_history ?? []).filter((c) => c.from).map((c) => `${formatDate(c.from)}${typeof c.hm3_year === 'number' ? `: rated capacity ${c.hm3_year} hm³/year` : ''}`);
    const periods = (Array.isArray(rf.reported_operational_periods) ? rf.reported_operational_periods : []).map((p) => {
        const o = (p ?? {});
        return `${formatDate(str(o.start))} to ${formatDate(str(o.end)) || 'present'}${str(o.status) ? ` (${str(o.status).replace(/_/g, ' ')})` : ''}`;
    });
    const sources = [h?.source, ...(Array.isArray(rf.source_urls) ? rf.source_urls : [])].filter((s) => typeof s === 'string' && s.length > 0);
    const note = [f.historical_activation_note || h?.activation_note, str(rf.limitations)].filter(Boolean).join(' ');
    return { rows, upgrades, periods, evidence: evidenceLabel(evidence), sources: [...new Set(sources)], note };
}
