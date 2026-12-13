// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=41869e75cc';
import { installFacilityList } from './facilities/markers.js?v=41869e75cc';
import { installScalePanel } from './interface/panel.js?v=41869e75cc';
import './interface/landscape.js?v=41869e75cc';
import './interface/tour.js?v=41869e75cc';
import { installTimeDock } from './time/ui.js?v=41869e75cc';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=41869e75cc';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
