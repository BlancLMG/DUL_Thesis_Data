

import { startMap } from './map/map.js?v=20261211-all-reservoir-capacity';
import { installFacilityList } from './facilities/markers.js?v=20261211-all-reservoir-capacity';
import { installScalePanel } from './interface/panel.js?v=20261211-all-reservoir-capacity';
import './interface/landscape.js?v=20261211b';
import './interface/tour.js?v=20261211b';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261211b';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
