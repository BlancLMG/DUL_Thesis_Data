// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=5b3e30d075';
import { installFacilityList } from './facilities/markers.js?v=5b3e30d075';
import { installScalePanel } from './interface/panel.js?v=5b3e30d075';
import './interface/landscape.js?v=5b3e30d075';
import './interface/tour.js?v=5b3e30d075';
import { installTimeDock } from './time/ui.js?v=5b3e30d075';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=5b3e30d075';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
