

import { startMap } from './map/map.js?v=network-geo1';
import { installFacilityList } from './facilities/markers.js?v=network-geo1';
import { installScalePanel } from './interface/panel.js?v=network-geo1';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261209';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
