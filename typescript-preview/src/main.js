// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=e9268272ad';
import { installFacilityList } from './facilities/markers.js?v=e9268272ad';
import { installScalePanel } from './interface/panel.js?v=e9268272ad';
import './interface/landscape.js?v=e9268272ad';
import './interface/tour.js?v=e9268272ad';
import { installTimeDock } from './time/ui.js?v=e9268272ad';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=e9268272ad';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
