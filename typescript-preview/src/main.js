// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=a9f7ef80d9';
import { installFacilityList } from './facilities/markers.js?v=a9f7ef80d9';
import { installScalePanel } from './interface/panel.js?v=a9f7ef80d9';
import './interface/landscape.js?v=a9f7ef80d9';
import './interface/tour.js?v=a9f7ef80d9';
import { installTimeDock } from './time/ui.js?v=a9f7ef80d9';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=a9f7ef80d9';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
