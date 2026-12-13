// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=221c584a00';
import { installFacilityList } from './facilities/markers.js?v=221c584a00';
import { installScalePanel } from './interface/panel.js?v=221c584a00';
import './interface/landscape.js?v=221c584a00';
import './interface/tour.js?v=221c584a00';
import { installTimeDock } from './time/ui.js?v=221c584a00';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=221c584a00';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
