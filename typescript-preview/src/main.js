

import { startMap } from './map/map.js?v=20261210w';
import { installFacilityList } from './facilities/markers.js?v=20261210w';
import { installScalePanel } from './interface/panel.js?v=20261210w';
import './interface/landscape.js?v=20261210w';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=20261210w';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
