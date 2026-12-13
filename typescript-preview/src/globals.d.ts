import type maplibregl from 'maplibre-gl';
import type Papa from 'papaparse';
import type { Facility, LngLat } from './types.js';

/** A facility icon displaced from its exact coordinate (used to draw leader lines). */
interface SiteShift { k: string; d: LngLat }

/**
 * MapLibre GL JS and PapaParse are loaded from CDN <script> tags in index.html, and a number of
 * modules publish small cross-module hooks on `window`. They are declared once here.
 */
declare global {
  interface Window {
    maplibregl: typeof maplibregl;
    Papa: typeof Papa;

    /* Cross-module hooks. Each is installed by one module and called by others, so every
       call site tests for presence first. */
    /** engine.ts: re-fit the flow canvas after the camera moved. */
    __flowRefit?: () => unknown;
    /** engine.ts: hold the pipe animation while the camera is moving. */
    __pipeHold?: (hold: boolean) => void;
    /** engine.ts: the water stage (1-5) currently displayed. */
    __waterView?: number;
    /** engine.ts: refresh pipes after `__waterView` changed. */
    __waterViewChanged?: () => void;
    /** panel.ts: the selected cycle step (0 = none). */
    __cycleStep?: number;
    /** panel.ts: zoom of the whole-city view, or null before the map is ready. */
    __cityZoom?: () => number | null;
    /** panel.ts: fly the camera to a coordinate at a zoom, then run a callback. */
    __zoomTo?: (c: LngLat, zoom: number, cb?: () => void) => void;
    __isSpreadView?: () => boolean;
    __isCityView?: () => boolean;
    __goCity?: () => boolean;
    /** time/ui.ts: width in px the floating organism card takes at the right edge (0 when collapsed). */
    __rightInset?: () => number;
    __journeyStep?: (id: string, dur: number, from: number) => boolean;
    __zoomToConnection?: (id: string) => boolean;
    __journeyReset?: () => void;
    /** time/ui.ts: height in px the organism takes at the bottom on narrow screens. */
    __bottomInset?: () => number;
    /** markers.ts */
    __layerFocus?: (n: number) => void;
    __highlightFacility?: (name: string | null) => boolean;
    __searchFacilities?: (query: string) => { name: string; kind: string; go: () => void }[];
    __flyToCoord?: (c: LngLat) => void;
    __setSiteShifts?: (list: SiteShift[]) => void;
  }

  interface WindowEventMap {
    /** panel.ts: a cycle step was selected (detail = step number, 0 = none). */
    'cycle-step': CustomEvent<number>;
    /** markers.ts: the facility selection changed (detail = selected facility names). */
    'facility-selected': CustomEvent<string[]>;
  }
}
export {};
