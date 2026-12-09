

import { startMap } from './map/map.js?v=20261209-route-hover';
import { installFacilityList } from './facilities/markers.js?v=20261210';
import { installScalePanel } from './interface/panel.js?v=20261209-cycle-legend';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261210';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
