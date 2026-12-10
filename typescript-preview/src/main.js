

import { startMap } from './map/map.js?v=20261210-capacity-labels';
import { installFacilityList } from './facilities/markers.js?v=20261210-capacity-labels';
import { installScalePanel } from './interface/panel.js?v=20261210-capacity-labels';
import './interface/landscape.js?v=20261210z';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261210z';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
