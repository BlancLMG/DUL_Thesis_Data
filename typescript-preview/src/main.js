// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=fbd99fe741';
import { installFacilityList } from './facilities/markers.js?v=fbd99fe741';
import { installScalePanel } from './interface/panel.js?v=fbd99fe741';
import './interface/landscape.js?v=fbd99fe741';
import './interface/tour.js?v=fbd99fe741';
import { installTimeDock } from './time/ui.js?v=fbd99fe741';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=fbd99fe741';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
