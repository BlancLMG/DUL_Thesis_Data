// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=05b1f38914';
import { installFacilityList } from './facilities/markers.js?v=05b1f38914';
import { installScalePanel } from './interface/panel.js?v=05b1f38914';
import './interface/landscape.js?v=05b1f38914';
import './interface/tour.js?v=05b1f38914';
import { installTimeDock } from './time/ui.js?v=05b1f38914';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=05b1f38914';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
