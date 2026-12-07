import 'maplibre-gl/dist/maplibre-gl.css';
import './styles/main.css';
import { startMap } from './map/map';
import { installFacilityList } from './facilities/markers';
import { installScalePanel } from './interface/panel';
import { setupStage, setupEstimateNote } from './interface/bootstrap';

setupStage();
setupEstimateNote();
installFacilityList();
installScalePanel();
startMap();
