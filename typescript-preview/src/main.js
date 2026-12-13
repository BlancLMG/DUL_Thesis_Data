// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=3b9490765f';
import { installFacilityList } from './facilities/markers.js?v=3b9490765f';
import { installScalePanel } from './interface/panel.js?v=3b9490765f';
import './interface/landscape.js?v=3b9490765f';
import './interface/tour.js?v=3b9490765f';
import { installTimeDock } from './time/ui.js?v=3b9490765f';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=3b9490765f';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
