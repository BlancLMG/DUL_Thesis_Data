// @ts-nocheck
// Compatibility migration: original renderer logic retained. Gradual strict typing is a follow-up.
const maplibregl = window.maplibregl;
import { initial, style, status, fitCurrentView } from './camera.js?v=20261211b';
import { installFacilities } from '../facilities/markers.js?v=20261211-all-reservoir-capacity';
import { installWater } from '../water/engine.js?v=20261211-all-reservoir-capacity';
export function startMap(){
try{const map=new maplibregl.Map({container:'map',style,center:initial.center,zoom:initial.zoom,pitch:0,bearing:0,interactive:false,renderWorldCopies:false,canvasContextAttributes:{antialias:true},attributionControl:true});let loaded=false;map.on('load',()=>{loaded=true;map.resize();fitCurrentView(map);status.hidden=true;document.getElementById('fallback').style.display='none';setTimeout(()=>{map.resize();fitCurrentView(map);try{installFacilities(map)}catch(e){console.warn(e)}try{installWater(map)}catch(e){console.error('Water layer setup',e);document.getElementById('watergroups').textContent='Water layers could not initialize; the city remains available.'}},600) });map.on('error',e=>{console.warn(e.error);if(!loaded)status.textContent='Live map unavailable; showing official boundary preview. Open this file in Chrome or Firefox and reload.';});let rzT=0;window.addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{try{map.resize();fitCurrentView(map);if(window.__flowRefit)window.__flowRefit()}catch(e){console.warn(e)}},350)});setTimeout(()=>{if(!loaded)status.textContent='Live map still loading; official boundary preview shown.'},15000);}catch(e){status.textContent='Live 3D unavailable; showing official boundary preview. Try opening the downloaded file in Chrome or Firefox.';console.error(e);}

}
