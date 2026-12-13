// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=ce0d0c9b50';
import { installFacilityList } from './facilities/markers.js?v=ce0d0c9b50';
import { installScalePanel } from './interface/panel.js?v=ce0d0c9b50';
import './interface/landscape.js?v=ce0d0c9b50';
import './interface/tour.js?v=ce0d0c9b50';
import { installTimeDock } from './time/ui.js?v=ce0d0c9b50';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=ce0d0c9b50';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
