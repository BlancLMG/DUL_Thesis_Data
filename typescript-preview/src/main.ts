

import { startMap } from './map/map.js';
import { installFacilityList } from './facilities/markers.js';
import { installScalePanel } from './interface/panel.js';
import './interface/landscape.js';
import './interface/tour.js';
import { installTimeDock } from './time/ui.js';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js';

setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
