// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=fe0c485c24';
import { installFacilityList } from './facilities/markers.js?v=fe0c485c24';
import { installScalePanel } from './interface/panel.js?v=fe0c485c24';
import './interface/landscape.js?v=fe0c485c24';
import './interface/tour.js?v=fe0c485c24';
import { installTimeDock } from './time/ui.js?v=fe0c485c24';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=fe0c485c24';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
