

import { startMap } from './map/map.js?v=20261209-five-cycle';
import { installFacilityList } from './facilities/markers.js?v=20261209-five-cycle';
import { installScalePanel } from './interface/panel.js?v=20261209-five-cycle';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261210';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
