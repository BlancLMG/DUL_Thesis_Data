// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=b9325c97db';
import { installFacilityList } from './facilities/markers.js?v=b9325c97db';
import { installScalePanel } from './interface/panel.js?v=b9325c97db';
import './interface/landscape.js?v=b9325c97db';
import './interface/tour.js?v=b9325c97db';
import { installTimeDock } from './time/ui.js?v=b9325c97db';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=b9325c97db';
/** The organism card, its time bar and the coast layout are switched off for now (not requested); set to true to bring them back. */
const SHOW_ORGANISM_CARD = false;
setupStage();
if (SHOW_ORGANISM_CARD)
    installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
