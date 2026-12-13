// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=cc9b1b3b8f';
import { installFacilityList } from './facilities/markers.js?v=cc9b1b3b8f';
import { installScalePanel } from './interface/panel.js?v=cc9b1b3b8f';
import './interface/landscape.js?v=cc9b1b3b8f';
import './interface/tour.js?v=cc9b1b3b8f';
import { installTimeDock } from './time/ui.js?v=cc9b1b3b8f';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=cc9b1b3b8f';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
