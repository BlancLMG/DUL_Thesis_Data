// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=96a4cf3712';
import { installFacilityList } from './facilities/markers.js?v=96a4cf3712';
import { installScalePanel } from './interface/panel.js?v=96a4cf3712';
import './interface/landscape.js?v=96a4cf3712';
import './interface/tour.js?v=96a4cf3712';
import { installTimeDock } from './time/ui.js?v=96a4cf3712';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=96a4cf3712';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
