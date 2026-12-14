// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=3677d8cb3f';
import { installFacilityList } from './facilities/markers.js?v=3677d8cb3f';
import { installScalePanel } from './interface/panel.js?v=3677d8cb3f';
import './interface/landscape.js?v=3677d8cb3f';
import './interface/tour.js?v=3677d8cb3f';
import { installTimeDock } from './time/ui.js?v=3677d8cb3f';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=3677d8cb3f';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
