

import { startMap } from './map/map.js?v=20261210v';
import { installFacilityList } from './facilities/markers.js?v=20261210v';
import { installScalePanel } from './interface/panel.js?v=20261210v';
import './interface/landscape.js?v=20261210v';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261210v';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
