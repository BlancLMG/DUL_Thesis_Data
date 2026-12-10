

import { startMap } from './map/map.js?v=20261210-storage-colours';
import { installFacilityList } from './facilities/markers.js?v=20261210-storage-colours';
import { installScalePanel } from './interface/panel.js?v=20261210-storage-colours';
import './interface/landscape.js?v=20261211a';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261211a';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
