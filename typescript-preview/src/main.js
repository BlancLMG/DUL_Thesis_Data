// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=e8262bff70';
import { installFacilityList } from './facilities/markers.js?v=e8262bff70';
import { installScalePanel } from './interface/panel.js?v=e8262bff70';
import './interface/landscape.js?v=e8262bff70';
import './interface/tour.js?v=e8262bff70';
import { installTimeDock } from './time/ui.js?v=e8262bff70';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=e8262bff70';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
