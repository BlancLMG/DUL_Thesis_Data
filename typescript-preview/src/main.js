

import { startMap } from './map/map.js?v=20261209-throughput-colors';
import { installFacilityList } from './facilities/markers.js?v=20261209-throughput-colors';
import { installScalePanel } from './interface/panel.js?v=20261209-throughput-colors';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261210';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
