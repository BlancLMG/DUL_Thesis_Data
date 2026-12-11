// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { byId } from '../dom.js?v=6b15472958';
export function setupStage() { (() => { const st = document.createElement('div'); st.id = 'stage'; document.body.prepend(st); for (const id of ['map', 'hydrocanvas', 'fallback', 'fade', 'status', 'tools']) {
    const e = document.getElementById(id);
    if (e)
        st.append(e);
} })(); }
export function setupEstimateNote() { (() => { const wrap = byId('estimate-note'), button = byId('estimate-toggle'), panel = byId('estimate-panel'); let pinned = false; const show = () => { panel.hidden = false; button.setAttribute('aria-expanded', 'true'); }; const hide = () => { panel.hidden = true; button.setAttribute('aria-expanded', 'false'); }; button.addEventListener('mouseenter', show); wrap.addEventListener('mouseleave', () => { if (!pinned && !wrap.contains(document.activeElement))
    hide(); }); button.addEventListener('focus', show); button.addEventListener('click', () => { pinned = !pinned; pinned ? show() : hide(); }); wrap.addEventListener('focusout', e => { if (!pinned && !wrap.contains(e.relatedTarget))
    hide(); }); document.addEventListener('pointerdown', e => { if (!wrap.contains(e.target)) {
    pinned = false;
    hide();
} }); wrap.addEventListener('keydown', e => { if (e.key === 'Escape') {
    pinned = false;
    hide();
} }); })(); }
