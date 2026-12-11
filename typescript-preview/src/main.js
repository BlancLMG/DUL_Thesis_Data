// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=6b15472958';
import { installFacilityList } from './facilities/markers.js?v=6b15472958';
import { installScalePanel } from './interface/panel.js?v=6b15472958';
import './interface/landscape.js?v=6b15472958';
import './interface/tour.js?v=6b15472958';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=6b15472958';
setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
