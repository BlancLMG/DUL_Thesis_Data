// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=58d81c6273';
import { installFacilityList } from './facilities/markers.js?v=58d81c6273';
import { installScalePanel } from './interface/panel.js?v=58d81c6273';
import './interface/landscape.js?v=58d81c6273';
import './interface/tour.js?v=58d81c6273';
import { installTimeDock } from './time/ui.js?v=58d81c6273';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=58d81c6273';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
