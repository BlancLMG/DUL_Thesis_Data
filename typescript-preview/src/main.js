// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=8000158161';
import { installFacilityList } from './facilities/markers.js?v=8000158161';
import { installScalePanel } from './interface/panel.js?v=8000158161';
import './interface/landscape.js?v=8000158161';
import './interface/tour.js?v=8000158161';
import { installTimeDock } from './time/ui.js?v=8000158161';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=8000158161';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
