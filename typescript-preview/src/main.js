

import { startMap } from './map/map.js?v=20261208';
import { installFacilityList } from './facilities/markers.js?v=20261208';
import { installScalePanel } from './interface/panel.js?v=20261208';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261208';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
