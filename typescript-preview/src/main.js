// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=27da4e45ff';
import { installFacilityList } from './facilities/markers.js?v=27da4e45ff';
import { installScalePanel } from './interface/panel.js?v=27da4e45ff';
import './interface/landscape.js?v=27da4e45ff';
import './interface/tour.js?v=27da4e45ff';
import { installTimeDock } from './time/ui.js?v=27da4e45ff';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=27da4e45ff';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
