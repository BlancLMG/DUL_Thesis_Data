// Generated from TypeScript by scripts/build.mjs; edit the adjacent .ts file instead.
import { startMap } from './map/map.js?v=f29b491f45';
import { installFacilityList } from './facilities/markers.js?v=f29b491f45';
import { installScalePanel } from './interface/panel.js?v=f29b491f45';
import './interface/landscape.js?v=f29b491f45';
import './interface/tour.js?v=f29b491f45';
import { installTimeDock } from './time/ui.js?v=f29b491f45';
import { setupStage, setupEstimateNote } from './interface/bootstrap.js?v=f29b491f45';
setupStage();
installTimeDock();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
