

import { startMap } from './map/map.js';
import { installFacilityList } from './facilities/markers.js';
import { installScalePanel } from './interface/panel.js';
import './interface/landscape.js';
import './interface/tour.js';
import { installTimeDock } from './time/ui.js';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js';

/** The organism card, its time bar and the coast layout are switched off for now (not requested); set to true to bring them back. */
const SHOW_ORGANISM_CARD = false;

setupStage();
if (SHOW_ORGANISM_CARD) installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
