// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=dbf90ad85d';
import { installFacilityList } from './facilities/markers.js?v=dbf90ad85d';
import { installScalePanel } from './interface/panel.js?v=dbf90ad85d';
import './interface/landscape.js?v=dbf90ad85d';
import './interface/tour.js?v=dbf90ad85d';
import { installTimeDock } from './time/ui.js?v=dbf90ad85d';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=dbf90ad85d';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
