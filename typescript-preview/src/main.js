

import { startMap } from './map/map.js?v=20261207';
import { installFacilityList } from './facilities/markers.js?v=20261207';
import { installScalePanel } from './interface/panel.js?v=20261207';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261207';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
