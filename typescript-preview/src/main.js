

import { startMap } from './map/map.js?v=20261210u';
import { installFacilityList } from './facilities/markers.js?v=20261210u';
import { installScalePanel } from './interface/panel.js?v=20261210u';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261210u';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
