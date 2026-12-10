

import { startMap } from './map/map.js?v=20261210t';
import { installFacilityList } from './facilities/markers.js?v=20261210t';
import { installScalePanel } from './interface/panel.js?v=20261210t';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261210t';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
