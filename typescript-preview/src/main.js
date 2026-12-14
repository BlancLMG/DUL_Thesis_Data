// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=ae3f8c2d40';
import { installFacilityList } from './facilities/markers.js?v=ae3f8c2d40';
import { installScalePanel } from './interface/panel.js?v=ae3f8c2d40';
import './interface/landscape.js?v=ae3f8c2d40';
import './interface/tour.js?v=ae3f8c2d40';
import { installTimeDock } from './time/ui.js?v=ae3f8c2d40';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=ae3f8c2d40';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
