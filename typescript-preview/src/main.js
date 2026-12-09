

import { startMap } from './map/map.js?v=20261209-recordednetwork';
import { installFacilityList } from './facilities/markers.js?v=20261209-dischargeclaims';
import { installScalePanel } from './interface/panel.js?v=20261209-dischargeclaims';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261209';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
