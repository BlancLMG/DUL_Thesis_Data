

import { startMap } from './map/map.js?v=20261210x';
import { installFacilityList } from './facilities/markers.js?v=20261210x';
import { installScalePanel } from './interface/panel.js?v=20261210x';
import './interface/landscape.js?v=20261210x';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261210x';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
