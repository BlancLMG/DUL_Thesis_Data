

import { startMap } from './map/map.js?v=20261209-profiles';
import { installFacilityList } from './facilities/markers.js?v=20261209-profiles';
import { installScalePanel } from './interface/panel.js?v=20261209-profiles';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261209';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
