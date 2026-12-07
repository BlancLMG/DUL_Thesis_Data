

import { startMap } from './map/map.js';
import { installFacilityList } from './facilities/markers.js';
import { installScalePanel } from './interface/panel.js';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
